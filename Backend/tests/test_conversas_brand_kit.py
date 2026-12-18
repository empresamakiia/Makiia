import pytest


@pytest.fixture
def dono(criar_conta):
    return criar_conta("dono@exemplo.com")


def criar_kit(client, headers, nome="Minha marca"):
    resposta = client.post(
        "/brand-kits", json={"nome": nome, "cor_primaria": "#1F3864"}, headers=headers
    )
    assert resposta.status_code == 201
    return resposta.json()["id_brand_kit"]


def criar_conversa(client, headers, **dados):
    return client.post("/conversas", json={"titulo": "Post", **dados}, headers=headers)


@pytest.fixture
def kit(client, dono):
    return criar_kit(client, dono)


@pytest.fixture
def kit_alheio(client, criar_conta):
    return criar_kit(client, criar_conta("outra@exemplo.com"))


def test_conversa_nasce_sem_marca(client, dono):
    assert criar_conversa(client, dono).json()["id_brand_kit"] is None


def test_cria_com_marca_e_ela_aparece_na_lista_e_no_detalhe(client, dono, kit):
    resposta = criar_conversa(client, dono, id_brand_kit=kit)
    assert resposta.status_code == 201
    id_conversa = resposta.json()["id_conversa"]

    assert client.get(f"/conversas/{id_conversa}", headers=dono).json()["id_brand_kit"] == kit
    assert client.get("/conversas", headers=dono).json()[0]["id_brand_kit"] == kit


def test_troca_mantem_e_remove_a_marca(client, dono, kit):
    url = f"/conversas/{criar_conversa(client, dono, id_brand_kit=kit).json()['id_conversa']}"
    outro = criar_kit(client, dono, "Outra marca")

    def atualizar(dados):
        resposta = client.put(url, json=dados, headers=dono)
        assert resposta.status_code == 200
        return resposta.json()["id_brand_kit"]

    assert atualizar({"id_brand_kit": outro}) == outro
    assert atualizar({"titulo": "Novo título"}) == outro  # omitir não mexe na marca
    assert atualizar({"id_brand_kit": None}) is None


def test_marca_de_outra_pessoa_ou_inexistente_responde_404(client, dono, kit, kit_alheio):
    url = f"/conversas/{criar_conversa(client, dono, id_brand_kit=kit).json()['id_conversa']}"
    for invalido in (kit_alheio, 99999):
        assert criar_conversa(client, dono, id_brand_kit=invalido).status_code == 404
        assert client.put(url, json={"id_brand_kit": invalido}, headers=dono).status_code == 404
    assert client.get(url, headers=dono).json()["id_brand_kit"] == kit


def test_excluir_a_marca_mantem_a_conversa(client, dono, kit):
    url = f"/conversas/{criar_conversa(client, dono, id_brand_kit=kit).json()['id_conversa']}"
    assert client.delete(f"/brand-kits/{kit}", headers=dono).status_code == 200
    assert client.get(url, headers=dono).json()["id_brand_kit"] is None
