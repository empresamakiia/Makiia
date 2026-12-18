import pytest

from app.models.usuarios import Usuario

DADOS = {"nome": "Maria Souza", "email": "maria@exemplo.com", "senha": "SenhaSegura123"}


def test_cadastro_cria_conta_e_ja_autentica(client):
    resposta = client.post("/auth/cadastro", json=DADOS)

    assert resposta.status_code == 201
    corpo = resposta.json()
    assert corpo["usuario"]["email"] == DADOS["email"]
    assert "senha" not in corpo["usuario"] and "senha_hash" not in corpo["usuario"]

    headers = {"Authorization": f"Bearer {corpo['access_token']}"}
    eu = client.get("/auth/me", headers=headers)
    assert eu.status_code == 200
    assert eu.json()["nome"] == DADOS["nome"]


def test_cadastro_normaliza_nome_e_email(client):
    resposta = client.post(
        "/auth/cadastro",
        json={**DADOS, "nome": "  Maria Souza  ", "email": "Maria@Exemplo.com"},
    )
    usuario = resposta.json()["usuario"]
    assert usuario["nome"] == "Maria Souza"
    assert usuario["email"] == "maria@exemplo.com"


def test_senha_e_gravada_como_hash(client, db):
    client.post("/auth/cadastro", json=DADOS)
    usuario = db.query(Usuario).one()
    assert usuario.senha_hash != DADOS["senha"]
    assert usuario.senha_hash.startswith("$2")


def test_email_repetido_retorna_409_sem_diferenciar_maiusculas(client):
    client.post("/auth/cadastro", json=DADOS)
    resposta = client.post("/auth/cadastro", json={**DADOS, "email": "MARIA@exemplo.com"})
    assert resposta.status_code == 409
    assert resposta.json()["codigo"] == "EMAIL_JA_CADASTRADO"


@pytest.mark.parametrize(
    "campo, valor",
    [
        ("nome", "M"),
        ("nome", "   "),
        ("nome", "a" * 101),
        ("email", "sem-arroba"),
        ("senha", "1234567"),
        ("senha", "a" * 73),
    ],
)
def test_dados_invalidos_retornam_422(client, campo, valor):
    resposta = client.post("/auth/cadastro", json={**DADOS, campo: valor})
    assert resposta.status_code == 422
    assert resposta.json()["detail"][0]["loc"][-1] == campo


@pytest.mark.parametrize("tamanho", [8, 72])
def test_limites_de_senha_aceitos(client, tamanho):
    resposta = client.post("/auth/cadastro", json={**DADOS, "senha": "a" * tamanho})
    assert resposta.status_code == 201


def test_login_depois_do_cadastro(client):
    client.post("/auth/cadastro", json=DADOS)
    credenciais = {"email": DADOS["email"], "senha": DADOS["senha"]}
    assert client.post("/auth/login", json=credenciais).status_code == 200
    errada = client.post("/auth/login", json={**credenciais, "senha": "outra-senha"})
    assert errada.status_code == 401
