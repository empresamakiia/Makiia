from passlib.context import CryptContext
from passlib.exc import UnknownHashError

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def gerar_hash_senha(senha_pura: str) -> str:
    """Gera o hash bcrypt da senha."""
    return pwd_context.hash(senha_pura)


def verificar_senha(senha_pura: str, senha_hash: str) -> bool:
    """Confere a senha contra o hash.

    Hash em formato desconhecido (não-bcrypt) devolve False em vez de
    levantar exceção: o login responde 401, não 500.
    """
    try:
        return pwd_context.verify(senha_pura, senha_hash)
    except (UnknownHashError, ValueError):
        return False