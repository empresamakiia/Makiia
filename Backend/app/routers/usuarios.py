from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.erros import conflito, nao_encontrado
from app.models.usuarios import Usuario
from app.schemas.usuarios import UsuarioCreate, UsuarioRead, UsuarioUpdate
from app.services.seguranca import gerar_hash_senha

router = APIRouter(prefix="/usuarios", tags=["Usuários"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _obter_usuario(db: Session, id_usuario: int) -> Usuario:
    """Busca o usuário pelo id ou responde 404."""
    usuario = db.query(Usuario).filter(Usuario.id_usuario == id_usuario).first()
    if not usuario:
        raise nao_encontrado("Usuário")
    return usuario


@router.post(
    "/",
    response_model=UsuarioRead,
    status_code=status.HTTP_201_CREATED,
    summary="Cria um usuário com perfil definido pelo cliente",
    description=(
        "Cria um usuário informando o perfil desejado em `id_perfil` — diferente do "
        "cadastro público, onde o perfil é atribuído pelo servidor. "
        "E-mail já cadastrado retorna **409**."
    ),
)
def criar_usuario(dados: UsuarioCreate, db: Session = Depends(get_db)):
    existente = db.query(Usuario).filter(Usuario.email == dados.email).first()
    if existente:
        raise conflito("Já existe um usuário com esse e-mail", "EMAIL_JA_CADASTRADO")

    novo = Usuario(
        id_perfil=dados.id_perfil,
        nome=dados.nome,
        email=dados.email,
        senha_hash=gerar_hash_senha(dados.senha),  # ← a senha vira hash AQUI
        ativo=True,
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


@router.get(
    "/",
    response_model=List[UsuarioRead],
    summary="Lista todos os usuários",
    description="Devolve todos os usuários cadastrados, ordenados por `id_usuario`.",
)
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(Usuario).order_by(Usuario.id_usuario).all()


@router.get(
    "/{id_usuario}",
    response_model=UsuarioRead,
    summary="Obtém um usuário pelo id",
    description="Busca um usuário pelo `id_usuario`. Se não existir, responde **404**.",
)
def obter_usuario(id_usuario: int, db: Session = Depends(get_db)):
    return _obter_usuario(db, id_usuario)


@router.put(
    "/{id_usuario}",
    response_model=UsuarioRead,
    summary="Atualiza um usuário pelo id",
    description=(
        "Altera apenas os campos enviados no corpo (`nome`, `id_perfil`, `ativo`). "
        "Campos omitidos ficam como estão. "
        "Usuário inexistente retorna **404**."
    ),
)
def atualizar_usuario(id_usuario: int, dados: UsuarioUpdate, db: Session = Depends(get_db)):
    usuario = _obter_usuario(db, id_usuario)

    # Só altera os campos que o cliente realmente enviou
    if dados.nome is not None:
        usuario.nome = dados.nome
    if dados.id_perfil is not None:
        usuario.id_perfil = dados.id_perfil
    if dados.ativo is not None:
        usuario.ativo = dados.ativo

    db.commit()
    db.refresh(usuario)
    return usuario


@router.delete(
    "/{id_usuario}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove um usuário pelo id",
    description=(
        "Exclui o usuário definitivamente. "
        "Sucesso responde **204** sem corpo. "
        "Usuário inexistente retorna **404**."
    ),
)
def deletar_usuario(id_usuario: int, db: Session = Depends(get_db)):
    usuario = _obter_usuario(db, id_usuario)

    db.delete(usuario)
    db.commit()
    return None