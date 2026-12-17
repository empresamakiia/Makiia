import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.erros import email_nao_verificado, estado_invalido, usuario_inativo
from app.models.oauth_states import OAuthState
from app.models.perfis import Perfil
from app.models.usuarios import Usuario
from app.routers.auth import PERFIL_PADRAO_CADASTRO
from app.schemas.auth_google import GoogleCallbackRequest, GoogleTokenResponse
from app.services.seguranca import gerar_hash_senha
from app.services.token import criar_token_acesso
from app.services.google_auth import montar_url_autorizacao, trocar_code_por_usuario

router = APIRouter(prefix="/auth/google", tags=["Autenticação"])

VALIDADE_ESTADO = 600  # 10 minutos


def _hash_do_state(state: str) -> str:
    """SHA-256 do state. Sem salt: o state já tem 256 bits de entropia."""
    return hashlib.sha256(state.encode("utf-8")).hexdigest()


@router.get(
    "/url",
    summary="Gera a URL de autorização do Google",
    description=(
        "Primeira etapa do login com Google. Devolve a `url` para onde o front deve "
        "redirecionar o usuário e o `state`, que precisa ser enviado de volta no callback. "
        "O state é de uso único e expira em 10 minutos."
    ),
)
def obter_url_autorizacao(db: Session = Depends(get_db)):
    # Limpeza oportunista: apaga os states já expirados a cada novo login.
    # Dispensa cron e mantém a tabela com poucas linhas.
    db.query(OAuthState).filter(OAuthState.expira_em < func.now()).delete(
        synchronize_session=False
    )

    state = secrets.token_urlsafe(32)
    db.add(
        OAuthState(
            state_hash=_hash_do_state(state),
            expira_em=datetime.now(timezone.utc) + timedelta(seconds=VALIDADE_ESTADO),
        )
    )
    db.commit()

    return {"url": montar_url_autorizacao(state), "state": state}


@router.post(
    "/callback",
    response_model=GoogleTokenResponse,
    summary="Conclui o login com o código do Google",
    description=(
        "Segunda etapa do login com Google. Recebe o `code` e o `state` devolvidos pelo "
        "Google, valida o state, troca o código pelos dados da conta e devolve o "
        "`access_token` usado no botão **Authorize**.\n\n"
        "Se for o primeiro acesso do e-mail, a conta é criada automaticamente com o "
        "perfil padrão. Erros: **400** para state inválido, expirado ou já usado, "
        "**401** para e-mail do Google não verificado, **403** para usuário inativo."
    ),
)
def callback_google(payload: GoogleCallbackRequest, db: Session = Depends(get_db)):
    # Valida e consome o state numa única operação atômica.
    # O UPDATE condicional evita a corrida de dois callbacks simultâneos:
    # só um encontra usado_em IS NULL e recebe rowcount 1.
    consumidos = (
        db.query(OAuthState)
        .filter(
            OAuthState.state_hash == _hash_do_state(payload.state),
            OAuthState.usado_em.is_(None),
            OAuthState.expira_em > func.now(),
        )
        .update({OAuthState.usado_em: func.now()}, synchronize_session=False)
    )
    db.commit()

    if consumidos != 1:
        raise estado_invalido()

    dados = trocar_code_por_usuario(payload.code)

    email = (dados.get("email") or "").lower()
    if not email or not dados.get("email_verified"):
        raise email_nao_verificado()

    usuario = db.query(Usuario).filter(Usuario.email == email).first()

    if usuario is None:
        # Mesmo perfil padrão do cadastro por e-mail; cria se ainda não existir
        perfil = db.query(Perfil).filter(Perfil.nome == PERFIL_PADRAO_CADASTRO).first()
        if not perfil:
            perfil = Perfil(
                nome=PERFIL_PADRAO_CADASTRO,
                descricao="Perfil padrão de quem cria a conta pelo site",
            )
            db.add(perfil)
            db.flush()

        usuario = Usuario(
            nome=dados.get("name") or email.split("@")[0],
            email=email,
            senha_hash=gerar_hash_senha(secrets.token_urlsafe(48)),
            id_perfil=perfil.id_perfil,
            ativo=True,
        )
        db.add(usuario)
        db.commit()
        db.refresh(usuario)

    if not usuario.ativo:
        raise usuario_inativo()

    token = criar_token_acesso(usuario.id_usuario)
    return {"access_token": token, "token_type": "bearer"}