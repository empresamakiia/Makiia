from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.erros import conflito, nao_encontrado
from app.models.perfis import Perfil
from app.schemas.perfis import PerfilCreate, PerfilRead

router = APIRouter(prefix="/perfis", tags=["Perfis"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post(
    "/",
    response_model=PerfilRead,
    status_code=status.HTTP_201_CREATED,
    summary="Cria um perfil de acesso",
    description=(
        "Cria um perfil com nome e descrição. O nome deve ser único. "
        "Nome já cadastrado retorna **409**."
    ),
)
def criar_perfil(dados: PerfilCreate, db: Session = Depends(get_db)):
    existente = db.query(Perfil).filter(Perfil.nome == dados.nome).first()
    if existente:
        raise conflito("Já existe um perfil com esse nome", "NOME_JA_CADASTRADO")

    novo = Perfil(nome=dados.nome, descricao=dados.descricao)
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


@router.get(
    "/",
    response_model=List[PerfilRead],
    summary="Lista todos os perfis",
    description="Devolve todos os perfis cadastrados, ordenados por `id_perfil`.",
)
def listar_perfis(db: Session = Depends(get_db)):
    return db.query(Perfil).order_by(Perfil.id_perfil).all()


@router.get(
    "/{id_perfil}",
    response_model=PerfilRead,
    summary="Obtém um perfil pelo id",
    description="Busca o perfil pelo `id_perfil`. Se não existir, responde **404**.",
)
def obter_perfil(id_perfil: int, db: Session = Depends(get_db)):
    perfil = db.query(Perfil).filter(Perfil.id_perfil == id_perfil).first()
    if not perfil:
        raise nao_encontrado("Perfil")
    return perfil