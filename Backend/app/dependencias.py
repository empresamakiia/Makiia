from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.erros import nao_autenticado, token_invalido, usuario_inativo
from app.models.usuarios import Usuario
from app.services.token import verificar_token

# Este esquema faz o Swagger mostrar o botão 'Authorize' (cadeado)
bearer_scheme = HTTPBearer(auto_error=False)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_usuario_logado(
    credenciais: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Usuario:
    """Protege rotas: exige um crachá válido e devolve o usuário dono dele."""

    # Caso 1: nem apresentou crachá (header Authorization ausente)
    if credenciais is None:
        raise nao_autenticado()

    # Caso 2: crachá inválido ou vencido
    id_usuario = verificar_token(credenciais.credentials)
    if id_usuario is None:
        raise token_invalido()

    # Caso 3: crachá válido, mas o usuário não existe mais ou foi desativado
    usuario = db.query(Usuario).filter(Usuario.id_usuario == id_usuario).first()
    if usuario is None or not usuario.ativo:
        raise usuario_inativo()

    return usuario