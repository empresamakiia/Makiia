"""Gemini: resposta em partes, troca de modelo e mensagens de erro. Nada sai para a rede."""

import json

import httpx
import pytest

from app.config import settings
from app.erros import ErroAPI
from app.services import ia_provider

PRIMEIRO, RESERVA = ia_provider.MODELOS_GEMINI


def pedaco(texto):
    return {"candidates": [{"content": {"parts": [{"text": texto}]}}]}


SUCESSO = [pedaco("Olá"), pedaco("!"), {"candidates": [{"finishReason": "STOP"}]}]


@pytest.fixture
def gemini(monkeypatch):
    """Simula o Google: cada modelo devolve o que o teste definir."""
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "chave-de-teste")
    respostas, chamados = {}, []

    def atender(requisicao: httpx.Request) -> httpx.Response:
        modelo = requisicao.url.path.split("/")[-1].split(":")[0]
        chamados.append(modelo)
        resposta = respostas[modelo]
        if isinstance(resposta, Exception):
            raise resposta
        status, corpo = resposta
        if status != 200:
            return httpx.Response(status, json=corpo)
        eventos = "".join(f"data: {json.dumps(e)}\r\n\r\n" for e in corpo)
        return httpx.Response(200, text=eventos)

    cliente_real = httpx.Client
    monkeypatch.setattr(
        ia_provider.httpx,
        "Client",
        lambda **kw: cliente_real(transport=httpx.MockTransport(atender), **kw),
    )
    return respostas, chamados


def gerar():
    return ia_provider.gerar_texto(
        "gemini", None, [{"papel": "usuario", "conteudo": "Oi"}]
    )


def test_entrega_o_texto_em_partes(gemini):
    respostas, _ = gemini
    respostas[PRIMEIRO] = (200, [pedaco("\n"), *SUCESSO])
    partes = ia_provider.gerar_texto_em_partes(
        "gemini", None, [{"papel": "usuario", "conteudo": "Oi"}]
    )
    assert list(partes) == ["Olá", "!"]


def test_resposta_sem_texto_e_erro(gemini):
    respostas, _ = gemini
    respostas[PRIMEIRO] = (200, [{"candidates": [{"finishReason": "SAFETY"}]}])
    with pytest.raises(ErroAPI) as erro:
        gerar()
    assert erro.value.corpo()["codigo"] == "IA_RESPOSTA_INVALIDA"


def test_falha_no_meio_nao_recomeca_em_outro_modelo(gemini):
    respostas, chamados = gemini
    respostas[PRIMEIRO] = (200, [pedaco("Olá"), {"error": {"code": 503}}])
    with pytest.raises(ErroAPI):
        gerar()
    assert chamados == [PRIMEIRO]


def test_usa_so_o_primeiro_modelo_quando_ele_responde(gemini):
    respostas, chamados = gemini
    respostas[PRIMEIRO] = (200, SUCESSO)
    assert gerar() == "Olá!"
    assert chamados == [PRIMEIRO]


@pytest.mark.parametrize(
    "falha", [(503, {}), (404, {}), httpx.ReadTimeout("demorou")]
)
def test_usa_o_reserva_quando_o_primeiro_falha(gemini, falha):
    respostas, chamados = gemini
    respostas.update({PRIMEIRO: falha, RESERVA: (200, SUCESSO)})
    assert gerar() == "Olá!"
    assert chamados == [PRIMEIRO, RESERVA]


@pytest.mark.parametrize(
    ("falha", "status", "codigo"),
    [
        ((503, {}), 503, "IA_INDISPONIVEL"),
        (httpx.ReadTimeout("demorou"), 504, "IA_TEMPO_ESGOTADO"),
    ],
)
def test_erro_claro_quando_todos_falham(gemini, falha, status, codigo):
    respostas, chamados = gemini
    respostas.update({PRIMEIRO: falha, RESERVA: falha})
    with pytest.raises(ErroAPI) as erro:
        gerar()
    assert erro.value.status_code == status
    assert erro.value.corpo()["codigo"] == codigo
    assert chamados == [PRIMEIRO, RESERVA]


def test_chave_invalida_nao_tenta_outro_modelo(gemini):
    respostas, chamados = gemini
    respostas[PRIMEIRO] = (
        400,
        {"error": {"details": [{"reason": "API_KEY_INVALID"}]}},
    )
    with pytest.raises(ErroAPI) as erro:
        gerar()
    assert erro.value.status_code == 503
    assert "chave" in erro.value.corpo()["detail"]
    assert chamados == [PRIMEIRO]
