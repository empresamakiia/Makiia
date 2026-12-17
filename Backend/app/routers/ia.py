from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.dependencias import get_usuario_logado
from app.models.ferramentas_ia import FerramentaIA
from app.models.usuarios import Usuario
from app.schemas.ia import ModeloIA, ModelosResposta

router = APIRouter(prefix="/ia", tags=["IA"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get(
    "/modelos",
    response_model=ModelosResposta,
    summary="Lista as IAs disponíveis no seletor do chat",
    description=(
        "Alimenta o seletor de IA do chat. Devolve apenas as ferramentas com "
        "`ativa = true`, ordenadas por `nome`.\n\n"
        "O campo `id` é o valor que o front envia em `modelo` na rota de geração."
    ),
)
def listar_modelos(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    ferramentas = (
        db.query(FerramentaIA)
        .filter(FerramentaIA.ativa.is_(True))
        .order_by(FerramentaIA.nome)
        .all()
    )
    return ModelosResposta(
        modelos=[
            ModeloIA(
                id=f.identificador_externo or str(f.id_ferramenta),
                nome=f.nome,
                categoria=f.tipo_servico,
                descricao=None,
                provedor=f.provedor,
                disponivel=f.ativa,
            )
            for f in ferramentas
        ]
    )