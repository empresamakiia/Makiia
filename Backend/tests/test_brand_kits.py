import pytest

KIT = {"nome": "Identidade principal", "cor_primaria": "#1F3864", "fonte_titulo": "Sora"}
PNG = b"\x89PNG\r\n\x1a\nconteudo"


@pytest.fixture
def dono(criar_conta):
    return criar_conta("dono@exemplo.com")


@pytest.fixture
def outra_pessoa(criar_conta):
    return criar_conta("outra@exemplo.com")


@pytest.fixture
def url_kit(client, dono):
    resposta = client.post("/brand-kits", json=KIT, headers=dono)
    assert resposta.status_code == 201
    return f"/brand-kits/{resposta.json()['id_brand_kit']}"


def enviar_logo(client, url, headers, conteudo=PNG, tipo="image/png"):
    return client.post(
        f"{url}/logo", files={"arquivo": ("logo", conteudo, tipo)}, headers=headers
    )


def test_exige_autenticacao(client):
    assert client.get("/brand-kits").status_code == 401
    assert client.post("/brand-kits", json=KIT).status_code == 401


def test_cria_obtem_e_lista(client, dono, url_kit):
    kit = client.get(url_kit, headers=dono).json()
    assert {campo: kit[campo] for campo in KIT} == KIT
    assert kit["logo_url"] is None
    assert client.get("/brand-kits", headers=dono).json() == [kit]


@pytest.mark.parametrize(
    "mudanca",
    [
        {"nome": "M"},
        {"nome": "a" * 121},
        {"cor_primaria": "azul"},
        {"cor_primaria": "#FFF"},
        {"cor_primaria": None},
        {"cor_secundaria": "#GGGGGG"},
        {"fonte_corpo": "a" * 81},
    ],
)
def test_dados_invalidos_retornam_422(client, dono, mudanca):
    resposta = client.post("/brand-kits", json={**KIT, **mudanca}, headers=dono)
    assert resposta.status_code == 422


def test_atualiza_so_os_campos_enviados(client, dono, url_kit):
    resposta = client.put(url_kit, json={"cor_acento": "#FF884E"}, headers=dono)
    assert resposta.status_code == 200
    assert resposta.json()["cor_acento"] == "#FF884E"
    assert resposta.json()["nome"] == KIT["nome"]


def test_campo_obrigatorio_nulo_e_ignorado_e_opcional_e_limpo(client, dono, url_kit):
    resposta = client.put(url_kit, json={"nome": None, "fonte_titulo": None}, headers=dono)
    assert resposta.status_code == 200
    assert resposta.json()["nome"] == KIT["nome"]
    assert resposta.json()["fonte_titulo"] is None


def test_kit_de_outra_pessoa_responde_404(client, dono, outra_pessoa, url_kit):
    assert client.get("/brand-kits", headers=outra_pessoa).json() == []
    assert client.get(url_kit, headers=outra_pessoa).status_code == 404
    assert client.put(url_kit, json={"nome": "Meu"}, headers=outra_pessoa).status_code == 404
    assert enviar_logo(client, url_kit, outra_pessoa).status_code == 404
    assert client.get(f"{url_kit}/logo", headers=outra_pessoa).status_code == 404
    assert client.delete(url_kit, headers=outra_pessoa).status_code == 404

    # Nada mudou para quem é dono
    assert client.get(url_kit, headers=dono).json()["nome"] == KIT["nome"]


def test_remove_kit(client, dono, url_kit):
    assert client.delete(url_kit, headers=dono).status_code == 200
    assert client.get(url_kit, headers=dono).status_code == 404


def test_envia_baixa_e_substitui_logo(client, dono, url_kit):
    sem_logo = client.get(f"{url_kit}/logo", headers=dono)
    assert sem_logo.status_code == 404
    assert sem_logo.json()["codigo"] == "LOGO_NAO_ENCONTRADO"

    resposta = enviar_logo(client, url_kit, dono)
    assert resposta.status_code == 200
    assert resposta.json()["logo_url"] == f"{url_kit}/logo"
    assert client.get(f"{url_kit}/logo", headers=dono).content == PNG

    enviar_logo(client, url_kit, dono, b"novo logo", "image/webp")
    baixado = client.get(f"{url_kit}/logo", headers=dono)
    assert baixado.content == b"novo logo"
    assert baixado.headers["content-type"] == "image/webp"


def test_logo_com_formato_ou_tamanho_invalido(client, dono, url_kit):
    pdf = enviar_logo(client, url_kit, dono, b"%PDF", "application/pdf")
    assert pdf.status_code == 415
    grande = enviar_logo(client, url_kit, dono, b"0" * (5 * 1024 * 1024 + 1))
    assert grande.status_code == 413
    assert client.get(url_kit, headers=dono).json()["logo_url"] is None


def test_remover_kit_apaga_o_logo(client, dono, url_kit):
    from app.services.armazenamento import localizar_logo

    id_kit = int(url_kit.rsplit("/", 1)[1])
    enviar_logo(client, url_kit, dono)
    assert localizar_logo(id_kit) is not None
    client.delete(url_kit, headers=dono)
    assert localizar_logo(id_kit) is None
