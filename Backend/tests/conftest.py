"""Configuração dos testes: banco SQLite e pasta de uploads temporários.

As variáveis são definidas ANTES de importar a aplicação e têm prioridade sobre
o .env, então os testes nunca tocam no banco de desenvolvimento.
"""

import os
import tempfile
from datetime import timezone
from pathlib import Path

_pasta = tempfile.TemporaryDirectory(prefix="makiia-testes-")
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_pasta.name) / 'teste.db'}"
os.environ["UPLOAD_DIR"] = str(Path(_pasta.name) / "uploads")
os.environ["SECRET_KEY"] = "chave-usada-somente-nos-testes-automatizados"
os.environ["DEBUG"] = "true"
os.environ["SMTP_HOST"] = ""  # nenhum teste envia e-mail de verdade

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import event  # noqa: E402
from sqlalchemy.orm.attributes import set_committed_value  # noqa: E402

import app.models  # noqa: E402, F401
from app.database.base import Base  # noqa: E402
from app.database.session import SessionLocal, engine  # noqa: E402
from app.main import app as aplicacao  # noqa: E402
from app.models.recuperacoes_senha import RecuperacaoSenha  # noqa: E402

assert engine.url.get_backend_name() == "sqlite", "Os testes só podem rodar no SQLite"

# auditoria_eventos usa JSONB, que só existe no PostgreSQL
TABELAS = [t for t in Base.metadata.sorted_tables if t.name != "auditoria_eventos"]


@event.listens_for(engine, "connect")
def _ligar_chaves_estrangeiras(conexao, _registro):
    """O SQLite só aplica CASCADE e SET NULL quando isso é ligado na conexão."""
    conexao.execute("PRAGMA foreign_keys=ON")


@event.listens_for(RecuperacaoSenha, "load")
def _restaurar_fuso(recuperacao, _contexto):
    """O SQLite descarta o fuso horário que o PostgreSQL devolve."""
    expiracao = recuperacao.data_expiracao
    if expiracao is not None and expiracao.tzinfo is None:
        set_committed_value(
            recuperacao, "data_expiracao", expiracao.replace(tzinfo=timezone.utc)
        )


@pytest.fixture(autouse=True)
def banco_limpo():
    """Cada teste começa com as tabelas vazias."""
    Base.metadata.create_all(engine, tables=TABELAS)
    yield
    Base.metadata.drop_all(engine, tables=TABELAS)


@pytest.fixture
def db():
    with SessionLocal() as sessao:
        yield sessao


@pytest.fixture
def client():
    return TestClient(aplicacao)


@pytest.fixture
def criar_conta(client):
    """Cria uma conta pela API e devolve os headers de autenticação dela."""

    def _criar(email="ana@exemplo.com", senha="SenhaSegura123"):
        resposta = client.post(
            "/auth/cadastro", json={"nome": "Ana", "email": email, "senha": senha}
        )
        assert resposta.status_code == 201, resposta.text
        return {"Authorization": f"Bearer {resposta.json()['access_token']}"}

    return _criar
