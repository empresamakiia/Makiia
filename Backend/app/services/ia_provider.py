"""Cliente dos provedores de IA que geram texto.

Só a categoria "Texto" passa por aqui. Imagem, vídeo, áudio e edição têm
contratos próprios e são recusados na rota de geração.

O texto é lido aos poucos (streaming), para o chat mostrar a resposta enquanto
ela é escrita. `gerar_texto` junta tudo, para quem só quer o resultado final.

Toda falha externa vira um ErroAPI com código estável (RN07). O corpo cru da
resposta do provedor nunca chega ao usuário.
"""

import json
import logging
from collections.abc import Iterator

import httpx

from app.config import settings
from app.erros import (
    ia_indisponivel,
    ia_limite_requisicoes,
    ia_provedor_nao_implementado,
    ia_resposta_invalida,
    ia_tempo_limite,
)

logger = logging.getLogger(__name__)

# Modelos do Gemini, em ordem de preferência. Se um estiver sobrecarregado, lento
# ou tiver sido desativado pelo Google, o próximo da lista é usado.
# Os nomes mudam com o tempo: se o log mostrar 404, troque só aqui.
MODELOS_GEMINI = ("gemini-3.5-flash-lite", "gemini-3.1-flash-lite")

URL_GEMINI = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "{modelo}:streamGenerateContent?alt=sse"
)

# Falhas do modelo (e não do pedido): vale tentar o próximo da lista.
STATUS_TENTAR_OUTRO = {404, 500, 502, 503, 504}

# Provedores com API compatível com a da OpenAI (mesmo formato de corpo).
COMPATIVEIS_OPENAI = {
    "deepseek": {
        "url": "https://api.deepseek.com/chat/completions",
        "modelo": "deepseek-chat",
    },
    "groq": {
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "modelo": "llama-3.3-70b-versatile",
    },
}


def _chave_openai(identificador: str) -> str:
    return {
        "deepseek": settings.DEEPSEEK_API_KEY,
        "groq": settings.GROQ_API_KEY,
    }.get(identificador, "")


def _tratar_falha_transporte(exc: httpx.HTTPError) -> None:
    if isinstance(exc, httpx.TimeoutException):
        raise ia_tempo_limite()
    raise ia_indisponivel()


def _tratar_status(resposta: httpx.Response) -> None:
    # Só no log do servidor: ajuda a descobrir o motivo de um 400/404 do provedor.
    logger.warning(
        "Provedor de IA respondeu %s: %s", resposta.status_code, resposta.text[:800]
    )
    if resposta.status_code == 429:
        raise ia_limite_requisicoes()
    # O Gemini responde 400 (e não 401) quando a chave é inválida.
    if resposta.status_code in (401, 403) or "API_KEY_INVALID" in resposta.text:
        raise ia_indisponivel("A chave do provedor de IA foi recusada")
    if resposta.status_code in (500, 502, 503, 504):
        raise ia_indisponivel(
            "A IA está sobrecarregada no momento. Tente novamente em instantes"
        )
    raise ia_resposta_invalida(
        f"O provedor de IA respondeu com status {resposta.status_code}"
    )


def _ler_eventos(resposta: httpx.Response) -> Iterator[dict]:
    """Lê os eventos `data: {...}` que os provedores enviam durante o streaming."""
    for linha in resposta.iter_lines():
        if not linha.startswith("data:"):
            continue
        dado = linha[len("data:") :].strip()
        if dado == "[DONE]":
            return
        try:
            evento = json.loads(dado)
        except ValueError:
            raise ia_resposta_invalida()
        if not isinstance(evento, dict):
            raise ia_resposta_invalida()
        if "error" in evento:
            logger.warning("Provedor de IA falhou no meio da resposta: %s", dado[:800])
            raise ia_indisponivel()
        yield evento


def _texto_gemini(evento: dict) -> str:
    # O último evento pode vir sem texto (só com o motivo do fim da resposta).
    try:
        partes = evento["candidates"][0]["content"]["parts"]
    except (KeyError, IndexError, TypeError):
        return ""
    return "".join(
        parte.get("text", "")
        for parte in partes
        if isinstance(parte, dict) and not parte.get("thought")
    )


def _texto_openai(evento: dict) -> str:
    try:
        return evento["choices"][0]["delta"].get("content") or ""
    except (KeyError, IndexError, TypeError, AttributeError):
        return ""


def _transmitir_gemini(sistema: str | None, mensagens: list[dict]) -> Iterator[str]:
    if not settings.GEMINI_API_KEY:
        raise ia_indisponivel("A geração por IA não está configurada neste ambiente")

    corpo = {
        "contents": [
            {
                "role": "model" if m["papel"] == "assistente" else "user",
                "parts": [{"text": m["conteudo"]}],
            }
            for m in mensagens
        ],
        "generationConfig": {
            "temperature": settings.IA_TEMPERATURA,
            "maxOutputTokens": settings.IA_MAX_TOKENS,
        },
    }
    if sistema:
        corpo["systemInstruction"] = {"parts": [{"text": sistema}]}

    # O tempo limite é dividido entre os modelos, para a espera total não crescer.
    tempo_limite = settings.IA_TIMEOUT_SEGUNDOS / len(MODELOS_GEMINI)
    with httpx.Client(timeout=tempo_limite) as cliente:
        for modelo in MODELOS_GEMINI:
            ultimo = modelo == MODELOS_GEMINI[-1]
            comecou = False
            try:
                with cliente.stream(
                    "POST",
                    URL_GEMINI.format(modelo=modelo),
                    json=corpo,
                    headers={"x-goog-api-key": settings.GEMINI_API_KEY},
                ) as resposta:
                    if resposta.status_code == 200:
                        for evento in _ler_eventos(resposta):
                            texto = _texto_gemini(evento)
                            if texto:
                                comecou = True
                                yield texto
                        return
                    resposta.read()
            except httpx.HTTPError as exc:
                logger.warning("Gemini %s falhou: %s", modelo, type(exc).__name__)
                # Com parte do texto já enviada, recomeçar em outro modelo
                # misturaria duas respostas.
                if ultimo or comecou:
                    _tratar_falha_transporte(exc)
                continue

            if ultimo or resposta.status_code not in STATUS_TENTAR_OUTRO:
                _tratar_status(resposta)
            logger.warning(
                "Gemini %s respondeu %s, tentando o próximo modelo",
                modelo,
                resposta.status_code,
            )


def _transmitir_compativel_openai(
    identificador: str, sistema: str | None, mensagens: list[dict]
) -> Iterator[str]:
    chave = _chave_openai(identificador)
    if not chave:
        raise ia_indisponivel(
            f"A geração com {identificador} não está configurada neste ambiente"
        )

    config = COMPATIVEIS_OPENAI[identificador]
    corpo = {
        "model": config["modelo"],
        "messages": (
            ([{"role": "system", "content": sistema}] if sistema else [])
            + [
                {
                    "role": "assistant" if m["papel"] == "assistente" else "user",
                    "content": m["conteudo"],
                }
                for m in mensagens
            ]
        ),
        "temperature": settings.IA_TEMPERATURA,
        "max_tokens": settings.IA_MAX_TOKENS,
        "stream": True,
    }

    try:
        with (
            httpx.Client(timeout=settings.IA_TIMEOUT_SEGUNDOS) as cliente,
            cliente.stream(
                "POST",
                config["url"],
                json=corpo,
                headers={"Authorization": f"Bearer {chave}"},
            ) as resposta,
        ):
            if resposta.status_code != 200:
                resposta.read()
                _tratar_status(resposta)
            for evento in _ler_eventos(resposta):
                texto = _texto_openai(evento)
                if texto:
                    yield texto
    except httpx.HTTPError as exc:
        _tratar_falha_transporte(exc)


def gerar_texto_em_partes(
    identificador: str, sistema: str | None, mensagens: list[dict]
) -> Iterator[str]:
    """Chama o provedor e devolve o texto em pedaços, conforme ele é escrito.

    `mensagens` é uma lista de {"papel": "usuario" | "assistente", "conteudo": str}
    em ordem cronológica, já incluindo a mensagem atual do usuário.
    Levanta ErroAPI em qualquer falha, inclusive no meio da resposta.
    """
    if identificador == "gemini":
        partes = _transmitir_gemini(sistema, mensagens)
    elif identificador in COMPATIVEIS_OPENAI:
        partes = _transmitir_compativel_openai(identificador, sistema, mensagens)
    else:
        raise ia_provedor_nao_implementado(identificador)

    tem_texto = False
    for parte in partes:
        if not tem_texto:
            parte = parte.lstrip()  # a resposta não começa com linha em branco
            if not parte:
                continue
            tem_texto = True
        yield parte
    if not tem_texto:
        raise ia_resposta_invalida()


def gerar_texto(
    identificador: str, sistema: str | None, mensagens: list[dict]
) -> str:
    """Igual a `gerar_texto_em_partes`, mas devolve o texto completo de uma vez."""
    return "".join(gerar_texto_em_partes(identificador, sistema, mensagens)).strip()
