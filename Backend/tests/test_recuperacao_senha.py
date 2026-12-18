import smtplib
from datetime import datetime, timedelta, timezone

import pytest

from app.config import settings
from app.models.recuperacoes_senha import RecuperacaoSenha

EMAIL = "ana@exemplo.com"
SENHA_NOVA = "OutraSenha456"


@pytest.fixture
def pedir_codigo(client, criar_conta, capsys):
    """Pede a recuperação e lê o código do "e-mail" simulado no console."""
    criar_conta(EMAIL)

    def _pedir():
        capsys.readouterr()
        assert client.post("/auth/recuperar-senha", json={"email": EMAIL}).status_code == 200
        return capsys.readouterr().out.split("Token: ")[1].split()[0]

    return _pedir


def redefinir(client, token, senha=SENHA_NOVA):
    return client.post("/auth/redefinir-senha", json={"token": token, "senha_nova": senha})


def entrar(client, senha):
    return client.post("/auth/login", json={"email": EMAIL, "senha": senha}).status_code


def test_redefine_a_senha_e_o_codigo_so_vale_uma_vez(client, pedir_codigo):
    codigo = pedir_codigo()
    assert redefinir(client, codigo).status_code == 200
    assert entrar(client, SENHA_NOVA) == 200
    assert entrar(client, "SenhaSegura123") == 401

    repetido = redefinir(client, codigo, "TerceiraSenha789")
    assert repetido.status_code == 400
    assert repetido.json()["codigo"] == "TOKEN_RECUPERACAO_INVALIDO"


def test_resposta_nao_revela_se_a_conta_existe(client, criar_conta):
    criar_conta(EMAIL)
    existe = client.post("/auth/recuperar-senha", json={"email": EMAIL})
    nao_existe = client.post("/auth/recuperar-senha", json={"email": "ninguem@exemplo.com"})
    assert existe.status_code == nao_existe.status_code == 200
    assert existe.json() == nao_existe.json()


def test_codigo_inexistente_ou_vencido(client, pedir_codigo, db):
    assert redefinir(client, "codigo-inventado").status_code == 400

    codigo = pedir_codigo()
    db.query(RecuperacaoSenha).update(
        {"data_expiracao": datetime.now(timezone.utc) - timedelta(minutes=1)}
    )
    db.commit()
    assert redefinir(client, codigo).status_code == 400


@pytest.mark.parametrize("senha", ["1234567", "a" * 73])
def test_senha_fora_do_limite_retorna_422_e_nao_gasta_o_codigo(client, pedir_codigo, senha):
    codigo = pedir_codigo()
    assert redefinir(client, codigo, senha).status_code == 422
    assert redefinir(client, codigo).status_code == 200


def test_redefinir_invalida_os_codigos_anteriores(client, pedir_codigo):
    antigo, recente = pedir_codigo(), pedir_codigo()
    assert redefinir(client, recente).status_code == 200
    assert redefinir(client, antigo).status_code == 400


class SMTPFalso:
    """Guarda o que seria enviado, na ordem em que as chamadas acontecem."""

    chamadas: list = []
    falhar = False

    def __init__(self, host, porta, **_):
        self.chamadas.append(("conectar", host, porta))

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def starttls(self, **_):
        self.chamadas.append(("starttls",))

    def login(self, usuario, senha):
        if self.falhar:
            raise smtplib.SMTPAuthenticationError(535, b"recusado")
        self.chamadas.append(("login", usuario, senha))

    def send_message(self, mensagem):
        self.chamadas.append(("enviar", mensagem))


@pytest.fixture
def smtp(monkeypatch):
    monkeypatch.setattr(SMTPFalso, "chamadas", [])
    monkeypatch.setattr(smtplib, "SMTP", SMTPFalso)
    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.exemplo.com")
    monkeypatch.setattr(settings, "SMTP_PORT", 587)
    monkeypatch.setattr(settings, "SMTP_USER", "contato@exemplo.com")
    monkeypatch.setattr(settings, "SMTP_PASSWORD", "senha-de-app")
    monkeypatch.setattr(settings, "SMTP_FROM", "")
    return SMTPFalso


def test_envia_o_codigo_para_o_email_da_pessoa(client, criar_conta, smtp, capsys):
    criar_conta(EMAIL)
    client.post("/auth/recuperar-senha", json={"email": EMAIL})

    # A conexão vira TLS antes de a senha ser enviada
    assert [c[0] for c in smtp.chamadas] == ["conectar", "starttls", "login", "enviar"]
    mensagem = smtp.chamadas[-1][1]
    assert mensagem["To"] == EMAIL
    assert mensagem["From"] == "contato@exemplo.com"

    codigo = mensagem.get_content().split("recuperação:\n\n")[1].split()[0]
    assert codigo not in capsys.readouterr().out
    assert redefinir(client, codigo).status_code == 200


def test_nao_envia_para_email_sem_conta(client, smtp):
    client.post("/auth/recuperar-senha", json={"email": "ninguem@exemplo.com"})
    assert smtp.chamadas == []


def test_falha_no_envio_nao_muda_a_resposta(client, criar_conta, smtp, monkeypatch):
    criar_conta(EMAIL)
    monkeypatch.setattr(smtp, "falhar", True)
    assert client.post("/auth/recuperar-senha", json={"email": EMAIL}).status_code == 200


def test_sem_smtp_em_producao_o_codigo_nao_vai_para_o_console(
    client, criar_conta, monkeypatch, capsys
):
    criar_conta(EMAIL)
    monkeypatch.setattr(settings, "DEBUG", False)
    client.post("/auth/recuperar-senha", json={"email": EMAIL})
    assert "Token:" not in capsys.readouterr().out
