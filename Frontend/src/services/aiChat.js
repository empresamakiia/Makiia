/*
 * Geração de respostas da IA no chat.
 *
 * Enquanto a rota do back-end não existe, funciona em MODO SIMULADO:
 * responde com um texto de exemplo depois de um pequeno atraso.
 * Para testar o estado de erro no modo simulado, inclua "#erro" na mensagem.
 *
 * Para ligar na API real, defina no Frontend/.env:
 *   VITE_AI_SEND_PATH=/conversas/{id}/gerar
 * ({id} é trocado pelo id da conversa). Ajuste o caminho e os campos do corpo
 * (montarCorpo) conforme o contrato publicado pelo João no /docs.
 *
 * Premissa: o front salva a mensagem do usuário (POST /conversas/{id}/mensagens)
 * e a rota de geração grava a resposta do assistente na conversa e a devolve.
 */

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const SEND_PATH = (import.meta.env.VITE_AI_SEND_PATH || "").trim();
const TIMEOUT_MS = 90_000;

/** true enquanto a rota real não estiver configurada. */
export const isAiMock = !SEND_PATH;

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
    // CONTRATO PROVÁVEL — confirmar com o João.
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
            "Quando a rota de geração estiver pronta no back-end, esta resposta virá da IA escolhida no seletor.",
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