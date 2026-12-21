import { describe, expect, it, vi } from "vitest";
import { AiError, generateReply, isAiMock } from "./aiChat";

const resposta = (status, corpo) => ({ ok: status >= 200 && status < 300, status, json: async () => corpo });
const pedir = () => generateReply({ conversationId: 7, text: "Ideias de post", modelId: "gemini", token: "tok" });

describe("aiChat (rota real)", () => {
  it("usa a rota real por padrão", () => {
    expect(isAiMock).toBe(false);
  });

  it("chama POST /conversas/{id}/gerar com conteudo e modelo", async () => {
    const fetchMock = vi.fn().mockResolvedValue(resposta(200, {
      mensagem: { id_mensagem: 99, id_conversa: 7, papel: "assistente", conteudo: "1. Teaser" },
    }));
    vi.stubGlobal("fetch", fetchMock);

    const reply = await pedir();

    const [url, opcoes] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/conversas\/7\/gerar$/);
    expect(opcoes.method).toBe("POST");
    expect(opcoes.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(opcoes.body)).toEqual({ conteudo: "Ideias de post", modelo: "gemini" });
    expect(reply).toEqual({ id: 99, text: "1. Teaser" });
  });

  it("503: mostra a mensagem do servidor e permite tentar de novo (RN07)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(503, { detail: "A geração por IA ainda não está habilitada." })));
    const erro = await pedir().catch(e => e);
    expect(erro).toBeInstanceOf(AiError);
    expect(erro).toMatchObject({ status: 503, retryable: true, message: "A geração por IA ainda não está habilitada." });
  });

  it("503 sem detalhe usa uma mensagem padrão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(503, null)));
    await expect(pedir()).rejects.toMatchObject({ message: expect.stringMatching(/indisponível/) });
  });

  it("422 (modelo inválido) não oferece tentar de novo", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(422, { detail: "A IA selecionada não está disponível." })));
    await expect(pedir()).rejects.toMatchObject({ status: 422, retryable: false });
  });

  it("422 com detail em lista (validação do FastAPI) usa a mensagem padrão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(422, { detail: [{ msg: "field required" }] })));
    await expect(pedir()).rejects.toMatchObject({ message: "Não foi possível processar essa mensagem." });
  });

  it("401 é marcado para encerrar a sessão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(401, { detail: "x" })));
    await expect(pedir()).rejects.toMatchObject({ status: 401, retryable: false });
  });

  it("429 pede para aguardar e permite tentar de novo", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(429, null)));
    await expect(pedir()).rejects.toMatchObject({ status: 429, retryable: true, message: expect.stringMatching(/Aguarde/) });
  });

  it("sem conexão mostra mensagem de rede", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(pedir()).rejects.toMatchObject({ message: expect.stringMatching(/conectar ao servidor/) });
  });

  it("resposta sem texto é tratada como formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(200, { mensagem: { conteudo: "   " } })));
    await expect(pedir()).rejects.toMatchObject({ retryable: false, message: expect.stringMatching(/formato inesperado/) });
  });

  it("cancelar (trocar de conversa) interrompe o pedido", async () => {
    vi.stubGlobal("fetch", vi.fn((_url, { signal }) => new Promise((_ok, falha) => {
      signal.addEventListener("abort", () => falha(new DOMException("Cancelado", "AbortError")));
    })));
    const controller = new AbortController();
    const pedido = generateReply({ conversationId: 7, text: "oi", token: "tok", signal: controller.signal });
    controller.abort();
    await expect(pedido).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("aiChat (resposta aos poucos)", () => {
  const bytes = new TextEncoder();
  // Entrega os pedaços como a rede entregaria, sem respeitar o fim das linhas.
  const streaming = (...pedacos) => new Response(new ReadableStream({
    start(controller) {
      pedacos.forEach(p => controller.enqueue(typeof p === "string" ? bytes.encode(p) : p));
      controller.close();
    },
  }), { status: 200, headers: { "Content-Type": "application/x-ndjson" } });
  const linha = (evento) => `${JSON.stringify(evento)}\n`;
  const pedirCom = (onText) => generateReply({ conversationId: 7, text: "oi", token: "tok", onText });

  it("entrega o texto acumulado e devolve a mensagem gravada", async () => {
    const tudo = bytes.encode(
      linha({ tipo: "texto", texto: "Olá, " }) + linha({ tipo: "texto", texto: "São João" })
      + linha({ tipo: "fim", mensagem: { id_mensagem: 5, conteudo: "Olá, São João" } }),
    );
    // Um byte por vez: corta linhas e letras acentuadas no meio.
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(streaming(...Array.from(tudo, b => new Uint8Array([b])))));
    const onText = vi.fn();
    await expect(pedirCom(onText)).resolves.toEqual({ id: 5, text: "Olá, São João" });
    expect(onText.mock.calls).toEqual([["Olá, "], ["Olá, São João"]]);
  });

  it("erro no meio da resposta mostra a mensagem do servidor", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(streaming(
      linha({ tipo: "texto", texto: "Olá" }), linha({ tipo: "erro", status: 503, detail: "A IA está sobrecarregada" }),
    )));
    await expect(pedirCom()).rejects.toMatchObject({ status: 503, retryable: true, message: "A IA está sobrecarregada" });
  });

  it("conexão encerrada antes do fim vira erro com nova tentativa", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(streaming(linha({ tipo: "texto", texto: "Olá" }))));
    await expect(pedirCom()).rejects.toMatchObject({ retryable: true, message: expect.stringMatching(/interrompida/) });
  });
});
