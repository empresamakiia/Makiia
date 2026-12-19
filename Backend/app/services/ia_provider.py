"""Cliente dos provedores de IA que geram texto.

Só a categoria "Texto" passa por aqui. Imagem, vídeo, áudio e edição têm
contratos próprios e são recusados na rota de geração.

Toda falha externa vira um ErroAPI com código estável (RN07). O corpo cru da
resposta do provedor nunca chega ao usuário.
"""

import httpx

from app.config import settings
from app.erros import (
    ia_indisponivel,
    ia_limite_requisicoes,
    ia_provedor_nao_implementado,
    ia_resposta_invalida,
    ia_tempo_limite,
)

# Confirme o nome do modelo no painel do Google antes do teste real: os modelos
# do Gemini mudam de nome com o tempo. Se a chamada voltar 404, troque só aqui.
MODELO_GEMINI = "gemini-2.0-flash"

URL_GEMINI = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    f"{MODELO_GEMINI}:generateContent"
)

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
    if resposta.status_code == 429:
        raise ia_limite_requisicoes()
    if resposta.status_code in (401, 403):
        raise ia_indisponivel("A chave do provedor de IA foi recusada")
    raise ia_resposta_invalida(
        f"O provedor de IA respondeu com status {resposta.status_code}"
    )


def _extrair_texto_gemini(payload: dict) -> str:
    try:
        partes = payload["candidates"][0]["content"]["parts"]
    except (KeyError, IndexError, TypeError):
        raise ia_resposta_invalida()
    texto = "".join(
        parte.get("text", "") for parte in partes if isinstance(parte, dict)
    ).strip()
    if not texto:
        raise ia_resposta_invalida()
    return texto


def _extrair_texto_openai(payload: dict) -> str:
    try:
        texto = payload["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError):
        raise ia_resposta_invalida()
    if not texto or not texto.strip():
        raise ia_resposta_invalida()
    return texto.strip()


def _chamar_gemini(sistema: str | None, mensagens: list[dict]) -> str:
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

    try:
        with httpx.Client(timeout=settings.IA_TIMEOUT_SEGUNDOS) as cliente:
            resposta = cliente.post(
                URL_GEMINI,
                json=corpo,
                headers={
                    "x-goog-api-key": settings.GEMINI_API_KEY,
                    "Content-Type": "application/json",
                },
            )
    except httpx.HTTPError as exc:
        _tratar_falha_transporte(exc)
        raise  # inalcançável, mantém o type checker satisfeito

    if resposta.status_code != 200:
        _tratar_status(resposta)
    return _extrair_texto_gemini(resposta.json())


def _chamar_compativel_openai(
    identificador: str, sistema: str | None, mensagens: list[dict]
) -> str:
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
    }

    try:
        with httpx.Client(timeout=settings.IA_TIMEOUT_SEGUNDOS) as cliente:
            resposta = cliente.post(
                config["url"],
                json=corpo,
                headers={
                    "Authorization": f"Bearer {chave}",
                    "Content-Type": "application/json",
                },
            )
    except httpx.HTTPError as exc:
        _tratar_falha_transporte(exc)
        raise

    if resposta.status_code != 200:
        _tratar_status(resposta)
    return _extrair_texto_openai(resposta.json())


def gerar_texto(
    identificador: str, sistema: str | None, mensagens: list[dict]
) -> str:
    """Chama o provedor e devolve o texto. Levanta ErroAPI em qualquer falha.

    `mensagens` é uma lista de {"papel": "usuario" | "assistente", "conteudo": str}
    em ordem cronológica, já incluindo a mensagem atual do usuário.
    """
    if identificador == "gemini":
        return _chamar_gemini(sistema, mensagens)
    if identificador in COMPATIVEIS_OPENAI:
        return _chamar_compativel_openai(identificador, sistema, mensagens)
    raise ia_provedor_nao_implementado(identificador)