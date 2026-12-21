/*
 * Geração de respostas da IA no chat: POST /conversas/{id}/gerar (contrato do back-end).
 *
 * Fluxo: o front salva a mensagem do usuário em POST /conversas/{id}/mensagens e depois
 * chama a geração com { conteudo, modelo }. O back-end grava a resposta do assistente
 * e devolve { mensagem: MensagemRead }.
 *
 * Variáveis do Frontend/.env (opcionais):
 *   VITE_AI_MODE=mock          respostas simuladas, sem chamar a API (para testar a tela).
 *                              No modo simulado, uma mensagem com "#erro" simula uma falha.
 *   VITE_AI_SEND_PATH=...      outro caminho para a geração; {id} vira o id da conversa.
 */

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const SEND_PATH = (import.meta.env.VITE_AI_SEND_PATH || "/conversas/{id}/gerar").trim();
const TIMEOUT_MS = 90_000;

/** true quando VITE_AI_MODE=mock: as respostas são simuladas no navegador. */
export const isAiMock = (import.meta.env.VITE_AI_MODE || "").trim().toLowerCase() === "mock";

/** Erro com mensagem pronta para a tela e indicação se vale tentar de novo. */
export class AiError extends Error {
    constructor(message, { status = 0, retryable = true } = {}) {
        super(message);
        this.name = "AiError";
        this.status = status;
        this.retryable = retryable;
    }
}

// RN07: indisponibilidade e erro do provedor de IA são informados ao usuário.
function errorForStatus(status, detail) {
    if (status === 401) return new AiError("Sua sessão expirou. Entre novamente.", { status, retryable: false });
    if (status === 404) return new AiError("Conversa não encontrada.", { status, retryable: false });
    if (status === 422) return new AiError(detail || "Não foi possível processar essa mensagem.", { status, retryable: false });
    if (status === 429) return new AiError(detail || "Muitas solicitações seguidas. Aguarde um pouco e tente novamente.", { status });
    if (status === 502 || status === 503 || status === 504)
        return new AiError(detail || "A IA está indisponível no momento. Tente novamente em instantes.", { status });
    return new AiError(detail || "A IA encontrou um erro ao responder. Tente novamente.", { status });
}

function montarCorpo({ text, modelId }) {
    // Contrato de GeracaoRequest: conteudo obrigatório; modelo é o id de GET /ia/modelos.
    return { conteudo: text, modelo: modelId || undefined };
}

// Aceita MensagemRead ({ id_mensagem, conteudo }) ou { resposta } / { mensagem: {...} }.
function lerResposta(data) {
    const msg = data?.mensagem && typeof data.mensagem === "object" ? data.mensagem : data;
    const text = msg?.conteudo ?? msg?.resposta ?? msg?.texto;
    if (typeof text !== "string" || !text.trim()) {
        throw new AiError("A IA respondeu em um formato inesperado.", { retryable: false });
    }
    return { id: msg.id_mensagem ?? null, text };
}

async function generateReal({ conversationId, text, modelId, token, signal }) {
    const path = SEND_PATH.replace("{id}", encodeURIComponent(conversationId));
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
    const onAbort = () => timeout.abort();
    signal?.addEventListener("abort", onAbort);

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(montarCorpo({ text, modelId })),
            signal: timeout.signal,
        });
    } catch (error) {
        if (signal?.aborted) throw error;
        if (error?.name === "AbortError") throw new AiError("A IA demorou demais para responder. Tente novamente.");
        throw new AiError("Não foi possível conectar ao servidor. Verifique sua conexão.");
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        const detail = typeof data?.detail === "string" ? data.detail : "";
        throw errorForStatus(response.status, detail);
    }
    return lerResposta(data);
}

function wait(ms, signal) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, ms);
        signal?.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(new DOMException("Cancelado", "AbortError"));
        });
    });
}

async function generateMock({ text, signal }) {
    await wait(900 + Math.random() * 900, signal);
    if (text.toLowerCase().includes("#erro")) {
        throw new AiError("A IA está indisponível no momento. Tente novamente em instantes. (erro simulado)", { status: 503 });
    }
    return {
        id: null,
        text:
            `Resposta simulada para: "${text.slice(0, 120)}"\n\n` +
            "Modo simulado (VITE_AI_MODE=mock): esta resposta não veio da IA.",
    };
}

/**
 * Pede uma resposta da IA para a conversa.
 * @returns {Promise<{ id: number|null, text: string }>}
 */
export function generateReply({ conversationId, text, modelId, token, signal }) {
    return isAiMock
        ? generateMock({ text, signal })
        : generateReal({ conversationId, text, modelId, token, signal });
}