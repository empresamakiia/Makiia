from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, status
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.dependencias import get_usuario_logado
from app.erros import conflito, credenciais_invalidas, token_recuperacao_invalido
from app.models.perfis import Perfil
from app.models.recuperacoes_senha import RecuperacaoSenha
from app.models.usuarios import Usuario
from app.schemas.usuarios import (
    CadastroIn,
    LoginIn,
    LoginResponse,
    RedefinirSenhaIn,
    SolicitarRecuperacaoIn,
    TrocarSenhaIn,
    UsuarioRead,
)
from app.services.email import enviar_codigo_recuperacao
from app.services.seguranca import gerar_hash_senha, verificar_senha
from app.services.token import (
    TEMPO_EXPIRACAO_RECUPERACAO_MINUTOS,
    criar_hash_token,
    criar_token_acesso,
    gerar_token_recuperacao,
)

router = APIRouter(prefix="/auth", tags=["Autenticação"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post(
    "/login",
    response_model=LoginResponse,
    summary="Autentica com e-mail e senha",
    description=(
        "Verifica as credenciais e devolve o `access_token` junto com os dados do usuário. "
        "Use esse token no botão **Authorize**. "
        "Credenciais inválidas retornam **401** com a mesma mensagem nos dois casos, "
        "sem revelar se o e-mail existe."
    ),
)
def login(dados: LoginIn, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()

    # Mesma mensagem pros dois casos: NUNCA revelar se o e-mail existe ou não
    if not usuario or not verificar_senha(dados.senha, usuario.senha_hash):
        raise credenciais_invalidas()

    # Autenticou: emite o crachá que mantém o usuário logado
    token = criar_token_acesso(usuario.id_usuario)
    return LoginResponse(access_token=token, usuario=usuario)


# Perfil atribuído a quem cria a conta pelo site (o cliente não escolhe o perfil)
PERFIL_PADRAO_CADASTRO = "Usuário"


@router.post(
    "/cadastro",
    response_model=LoginResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Cria conta pública e já autentica",
    description=(
        "Cadastro aberto (tela Criar conta). O perfil é atribuído pelo servidor, "
        "não escolhido pelo cliente. "
        "E-mail já cadastrado retorna **409**. Sucesso devolve o token, "
        "então o usuário sai logado."
    ),
)
def cadastrar(dados: CadastroIn, db: Session = Depends(get_db)):
    """Cria a conta com o perfil padrão e já devolve o token (usuário entra logado)."""
    email = dados.email.strip().lower()

    # E-mail único sem diferenciar maiúsculas/minúsculas
    if db.query(Usuario).filter(func.lower(Usuario.email) == email).first():
        raise conflito("Já existe uma conta com esse e-mail", "EMAIL_JA_CADASTRADO")

    perfil = db.query(Perfil).filter(Perfil.nome == PERFIL_PADRAO_CADASTRO).first()
    if not perfil:
        perfil = Perfil(
            nome=PERFIL_PADRAO_CADASTRO,
            descricao="Perfil padrão de quem cria a conta pelo site",
        )
        db.add(perfil)
        db.flush()

    novo = Usuario(
        id_perfil=perfil.id_perfil,
        nome=dados.nome,
        email=email,
        senha_hash=gerar_hash_senha(dados.senha),
        ativo=True,
    )
    db.add(novo)
    try:
        db.commit()
    except IntegrityError:  # dois cadastros simultâneos com o mesmo e-mail
        db.rollback()
        raise conflito("Já existe uma conta com esse e-mail", "EMAIL_JA_CADASTRADO")

    db.refresh(novo)

    token = criar_token_acesso(novo.id_usuario)
    return LoginResponse(access_token=token, usuario=novo)


@router.get(
    "/me",
    response_model=UsuarioRead,
    summary="Devolve o usuário autenticado",
    description=(
        "Rota protegida. Retorna os dados do usuário dono do token enviado "
        "no header `Authorization`. Sem token válido responde **401**."
    ),
)
def quem_sou_eu(usuario_logado: Usuario = Depends(get_usuario_logado)):
    """Rota protegida: devolve os dados de quem está autenticado pelo token."""
    return usuario_logado


@router.post(
    "/trocar-senha",
    summary="Troca a senha usando a senha atual",
    description=(
        "Exige a senha atual correta para permitir a troca. "
        "E-mail inexistente ou senha atual errada retornam **401** com a mesma mensagem."
    ),
)
def trocar_senha(dados: TrocarSenhaIn, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()

    # A senha ATUAL precisa estar correta pra permitir a troca
    if not usuario or not verificar_senha(dados.senha_atual, usuario.senha_hash):
        raise credenciais_invalidas()

    # A nova senha entra já hasheada — nunca gravamos senha pura
    usuario.senha_hash = gerar_hash_senha(dados.senha_nova)
    db.commit()

    return {"mensagem": "Senha alterada com sucesso"}


@router.post(
    "/recuperar-senha",
    summary="Solicita token de recuperação",
    description=(
        "Início do fluxo de recuperação. A resposta é idêntica com ou sem conta cadastrada, "
        "para não revelar quem tem cadastro. O código é enviado por e-mail (SMTP). "
        "Em desenvolvimento, sem SMTP configurado, ele aparece no console do servidor."
    ),
)
def solicitar_recuperacao(
    dados: SolicitarRecuperacaoIn,
    tarefas: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """Fluxo 1: o usuário pede a recuperação informando o e-mail."""
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()

    if usuario:
        # O token CRU vai pro e-mail da pessoa; o HASH vai pro banco
        token = gerar_token_recuperacao()
        recuperacao = RecuperacaoSenha(
            id_usuario=usuario.id_usuario,
            token_hash=criar_hash_token(token),
            utilizado=False,
            data_expiracao=datetime.now(timezone.utc)
            + timedelta(minutes=TEMPO_EXPIRACAO_RECUPERACAO_MINUTOS),
        )
        db.add(recuperacao)
        db.commit()

        # Depois da resposta: a demora do envio não pode revelar que a conta existe
        tarefas.add_task(enviar_codigo_recuperacao, usuario.email, token)

    # Resposta IDÊNTICA com ou sem conta: nunca revelar quem tem cadastro
    return {"mensagem": "Se o e-mail estiver cadastrado, um token de recuperação foi enviado"}


@router.post(
    "/redefinir-senha",
    summary="Redefine a senha com o token recebido",
    description=(
        "Segunda etapa da recuperação. O token só vale se existir, "
        "não tiver sido usado e não estiver vencido — caso contrário responde **400**. "
        "Após o uso, o token é consumido."
    ),
)
def redefinir_senha(dados: RedefinirSenhaIn, db: Session = Depends(get_db)):
    """Fluxo 2: o usuário redefine a senha apresentando o token recebido."""
    token_hash = criar_hash_token(dados.token)

    recuperacao = (
        db.query(RecuperacaoSenha)
        .filter(RecuperacaoSenha.token_hash == token_hash)
        .first()
    )

    # Um token só vale se existir, não tiver sido usado e não tiver vencido
    agora = datetime.now(timezone.utc)
    if not recuperacao or recuperacao.utilizado or recuperacao.data_expiracao < agora:
        raise token_recuperacao_invalido()

    usuario = db.query(Usuario).filter(Usuario.id_usuario == recuperacao.id_usuario).first()
    if not usuario:
        raise token_recuperacao_invalido()

    # A nova senha entra já hasheada e o token é consumido (não serve de novo)
    usuario.senha_hash = gerar_hash_senha(dados.senha_nova)
    recuperacao.utilizado = True
    recuperacao.data_utilizacao = agora

    # Outros códigos pedidos antes também deixam de valer
    db.query(RecuperacaoSenha).filter(
        RecuperacaoSenha.id_usuario == usuario.id_usuario,
        RecuperacaoSenha.id_recuperacao != recuperacao.id_recuperacao,
        RecuperacaoSenha.utilizado.is_(False),
    ).update({"utilizado": True}, synchronize_session=False)
    db.commit()

    return {"mensagem": "Senha redefinida com sucesso"}