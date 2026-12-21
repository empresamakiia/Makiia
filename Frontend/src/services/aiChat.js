/*
 * Geração de respostas da IA no chat: POST /conversas/{id}/gerar (contrato do back-end).
 *
 * Fluxo: o front salva a mensagem do usuário em POST /conversas/{id}/mensagens e depois
 * chama a geração com { conteudo, modelo }. O back-end grava a resposta do assistente.
 *
 * A resposta chega aos poucos (application/x-ndjson), uma linha JSON por evento:
 *   { tipo: "texto", texto }                 pedaço do texto (entregue em onText)
 *   { tipo: "fim", mensagem: MensagemRead }  resposta gravada
 *   { tipo: "erro", status, detail }         falha no meio; nada foi gravado
 * Se vier JSON comum, { mensagem: MensagemRead }, o texto aparece de uma vez.
 *
 * Variáveis do Frontend/.env (opcionais):
 *   VITE_AI_MODE=mock          respostas simuladas, sem chamar a API (para testar a tela).
 *                              No modo simulado, uma mensagem com "#erro" simula uma falha.
 *   VITE_AI_SEND_PATH=...      outro caminho para a geração; {id} vira o id da conversa.
 */

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const SEND_PATH = (import.meta.env.VITE_AI_SEND_PATH || "/conversas/{id}/gerar").trim();
const STREAM_TYPE = "application/x-ndjson";
const TIMEOUT_MS = 90_000; // sem receber nada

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

/** Lê os eventos do streaming; onText recebe todo o texto recebido até agora. */
async function lerStreaming(response, onText, onChunk) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    let text = "";
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        onChunk();
        pending += decoder.decode(value, { stream: true });
        const lines = pending.split("\n");
        pending = lines.pop(); // a última linha pode ter chegado pela metade
        for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line);
            if (event.tipo === "erro") throw errorForStatus(event.status, event.detail);
            if (event.tipo === "fim") return lerResposta(event);
            if (event.tipo === "texto") {
                text += event.texto;
                onText?.(text);
            }
        }
    }
    throw new AiError("A resposta foi interrompida antes de terminar. Tente novamente.");
}

async function generateReal({ conversationId, text, modelId, token, signal, onText }) {
    const path = SEND_PATH.replace("{id}", encodeURIComponent(conversationId));
    const timeout = new AbortController();
    let timer;
    const restartTimer = () => {
        clearTimeout(timer);
        timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
    };
    const onAbort = () => timeout.abort();
    signal?.addEventListener("abort", onAbort);
    restartTimer();

    try {
        const response = await fetch(`${API_URL}${path}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: `${STREAM_TYPE}, application/json`,
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(montarCorpo({ text, modelId })),
            signal: timeout.signal,
        });
        if (response.ok && response.headers?.get("content-type")?.includes(STREAM_TYPE)) {
            return await lerStreaming(response, onText, restartTimer);
        }
        const data = await response.json().catch(() => null);
        if (!response.ok) {
            const detail = typeof data?.detail === "string" ? data.detail : "";
            throw errorForStatus(response.status, detail);
        }
        return lerResposta(data);
    } catch (error) {
        if (signal?.aborted || error instanceof AiError) throw error;
        if (error?.name === "AbortError") throw new AiError("A IA demorou demais para responder. Tente novamente.");
        throw new AiError("Não foi possível conectar ao servidor. Verifique sua conexão.");
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
    }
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
 * onText(texto) é chamado enquanto a resposta chega, com tudo o que já foi recebido.
 * @returns {Promise<{ id: number|null, text: string }>}
 */
export function generateReply({ conversationId, text, modelId, token, signal, onText }) {
    return isAiMock
        ? generateMock({ text, signal })
        : generateReal({ conversationId, text, modelId, token, signal, onText });
}