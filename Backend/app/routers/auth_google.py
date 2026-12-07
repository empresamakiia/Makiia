import secrets
import time

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.erros import email_nao_verificado, estado_invalido, usuario_inativo
from app.models.perfis import Perfil
from app.models.usuarios import Usuario
from app.routers.auth import PERFIL_PADRAO_CADASTRO
from app.schemas.auth_google import GoogleCallbackRequest, GoogleTokenResponse
from app.services.seguranca import gerar_hash_senha          # ← novo import
from app.services.token import criar_token_acesso
from app.services.google_auth import montar_url_autorizacao, trocar_code_por_usuario

router = APIRouter(prefix="/auth/google", tags=["Autenticação"])

_estados: dict[str, float] = {}
VALIDADE_ESTADO = 600  # 10 minutos


@router.get(
    "/url",
    summary="Gera a URL de autorização do Google",
    description=(
        "Primeira etapa do login com Google. Devolve a `url` para onde o front deve "
        "redirecionar o usuário e o `state`, que precisa ser enviado de volta no callback. "
        "O state é de uso único e expira em 10 minutos."
    ),
)
def obter_url_autorizacao():
    state = secrets.token_urlsafe(32)
    _estados[state] = time.time() + VALIDADE_ESTADO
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
        "perfil padrão. Erros: **400** para state inválido ou expirado, "
        "**401** para e-mail do Google não verificado, **403** para usuário inativo."
    ),
)
def callback_google(payload: GoogleCallbackRequest, db: Session = Depends(get_db)):
    expira = _estados.pop(payload.state, None)
    if expira is None or expira < time.time():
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