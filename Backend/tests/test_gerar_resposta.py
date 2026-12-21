"""POST /conversas/{id}/gerar: resposta de uma vez e aos poucos. A IA é simulada."""

import json

import pytest

from app.erros import ia_indisponivel
from app.models.ferramentas_ia import FerramentaIA
from app.routers import conversas

AOS_POUCOS = {"Accept": "application/x-ndjson, application/json"}


@pytest.fixture
def dono(criar_conta):
    return criar_conta()


@pytest.fixture
def conversa(client, dono, db):
    db.add(
        FerramentaIA(
            nome="Google Gemini",
            provedor="Google",
            tipo_servico="Texto",
            ativa=True,
            identificador_externo="gemini",
        )
    )
    db.commit()
    return client.post("/conversas", json={"titulo": "Café"}, headers=dono).json()[
        "id_conversa"
    ]


@pytest.fixture
def ia(monkeypatch):
    """Define o que a IA simulada escreve; um erro na lista interrompe a resposta."""

    def definir(*partes):
        def gerar(*_):
            for parte in partes:
                if isinstance(parte, Exception):
                    raise parte
                yield parte

        monkeypatch.setattr(conversas, "gerar_texto_em_partes", gerar)
        monkeypatch.setattr(conversas, "gerar_texto", lambda *_: "".join(gerar()))

    return definir


def pedir(client, conversa, headers):
    return client.post(
        f"/conversas/{conversa}/gerar",
        json={"conteudo": "Oi", "modelo": "gemini"},
        headers=headers,
    )


def gravadas(client, conversa, dono):
    detalhe = client.get(f"/conversas/{conversa}", headers=dono).json()
    return [m["conteudo"] for m in detalhe["mensagens"] if m["papel"] == "assistente"]


def test_sem_o_cabecalho_responde_de_uma_vez(client, dono, conversa, ia):
    ia("Olá, ", "mundo")
    resposta = pedir(client, conversa, dono)
    assert resposta.status_code == 200
    assert resposta.json()["mensagem"]["conteudo"] == "Olá, mundo"
    assert gravadas(client, conversa, dono) == ["Olá, mundo"]


def test_aos_poucos_envia_as_partes_e_grava_no_fim(client, dono, conversa, ia):
    ia("Olá, ", "mundo\n")
    resposta = pedir(client, conversa, dono | AOS_POUCOS)
    assert resposta.status_code == 200
    assert resposta.headers["content-type"].startswith("application/x-ndjson")
    *partes, fim = [json.loads(linha) for linha in resposta.text.splitlines()]
    assert partes == [
        {"tipo": "texto", "texto": "Olá, "},
        {"tipo": "texto", "texto": "mundo\n"},
    ]
    assert fim["tipo"] == "fim"
    assert fim["mensagem"]["conteudo"] == "Olá, mundo"
    assert fim["mensagem"]["id_mensagem"]
    assert gravadas(client, conversa, dono) == ["Olá, mundo"]


def test_erro_antes_do_texto_mantem_o_status_http(client, dono, conversa, ia):
    ia(ia_indisponivel())
    resposta = pedir(client, conversa, dono | AOS_POUCOS)
    assert resposta.status_code == 503
    assert resposta.json()["codigo"] == "IA_INDISPONIVEL"


def test_erro_no_meio_avisa_e_nao_grava(client, dono, conversa, ia):
    ia("Olá", ia_indisponivel())
    resposta = pedir(client, conversa, dono | AOS_POUCOS)
    fim = json.loads(resposta.text.splitlines()[-1])
    assert (fim["tipo"], fim["status"], fim["codigo"]) == ("erro", 503, "IA_INDISPONIVEL")
    assert gravadas(client, conversa, dono) == []


def test_conversa_de_outra_pessoa_responde_404(client, criar_conta, conversa, ia):
    ia("Olá")
    outra = criar_conta(email="bia@exemplo.com")
    assert pedir(client, conversa, outra | AOS_POUCOS).status_code == 404
