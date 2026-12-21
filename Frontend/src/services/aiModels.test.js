import { describe, expect, it, vi } from "vitest";
import { DEMO_MODELS, listAiModels, loadSavedModel, normalizeCategory, pickModel, saveModel, toPickerModel } from "./aiModels";

describe("aiModels", () => {
  it("mostra na prévia só as IAs em uso", () => {
    expect(DEMO_MODELS.map(m => m.id)).toEqual(["gemini", "deepseek", "groq"]);
  });

  it("normaliza categorias com ou sem acento", () => {
    expect(normalizeCategory("Vídeo")).toBe("Vídeo");
    expect(normalizeCategory("video")).toBe("Vídeo");
    expect(normalizeCategory("EDICAO")).toBe("Edição");
    expect(normalizeCategory("3D")).toBe("Outras");
    expect(normalizeCategory(undefined)).toBe("Outras");
  });

  it("converte o item da API e completa a descrição que vem nula", () => {
    const modelo = toPickerModel({
      id: "gemini", nome: "Google Gemini", categoria: "Texto", descricao: null, provedor: "Google", disponivel: true,
    });
    expect(modelo).toEqual({
      id: "gemini", name: "Google Gemini", category: "Texto",
      description: "Textos, campanhas e análise de documentos", provider: "Google", available: true,
    });
  });

  it("usa o provedor como descrição quando a IA não é conhecida", () => {
    const modelo = toPickerModel({ id: "nova", nome: "Nova", categoria: "Texto", descricao: null, provedor: "Acme" });
    expect(modelo.description).toBe("IA da Acme");
  });

  describe("pickModel", () => {
    const modelos = [
      { id: "flux", category: "Imagem", available: true },
      { id: "gemini", category: "Texto", available: true },
      { id: "qwen", category: "Texto", available: false },
    ];

    it("mantém a escolha atual se ela estiver disponível", () => {
      expect(pickModel(modelos, "flux")).toBe("flux");
    });

    it("troca uma escolha indisponível pela primeira IA de texto", () => {
      expect(pickModel(modelos, "qwen")).toBe("gemini");
      expect(pickModel(modelos, "removida")).toBe("gemini");
    });

    it("devolve null quando nenhuma IA está disponível", () => {
      expect(pickModel([{ id: "x", category: "Texto", available: false }], "x")).toBeNull();
    });
  });

  it("guarda a IA escolhida no navegador", () => {
    expect(loadSavedModel()).toBeNull();
    saveModel("deepseek");
    expect(loadSavedModel()).toBe("deepseek");
  });

  it("busca GET /ia/modelos com o token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ modelos: [{ id: "gemini", nome: "Google Gemini", categoria: "Texto", provedor: "Google" }] }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const lista = await listAiModels("tok");
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/ia\/modelos$/),
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer tok" }) }),
    );
    expect(lista.map(m => m.id)).toEqual(["gemini"]);
  });

  it("repassa o status do erro (ex.: 401 para sessão expirada)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ detail: "Token inválido" }) }));
    await expect(listAiModels("tok")).rejects.toMatchObject({ status: 401, message: "Token inválido" });
  });

  it("avisa quando não há conexão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(listAiModels("tok")).rejects.toMatchObject({ status: 0 });
  });
});
