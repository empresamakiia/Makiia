// IAs do seletor do chat (GET /ia/modelos).
// O campo `id` de cada modelo é o valor enviado em `modelo` na rota de geração.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const STORAGE_KEY = "makiia.modelo";

export const CATEGORIES = ["Texto", "Imagem", "Vídeo", "Áudio", "Edição"];
export const OTHER_CATEGORY = "Outras";

// A API ainda não tem descrição (vem null); estes textos aparecem enquanto isso.
const DESCRIPTIONS = {
  gemini: "Textos, campanhas e análise de documentos",
  deepseek: "Copywriting, raciocínio e planejamento",
  qwen: "Textos, classificação e dados estruturados",
  groq: "Plataforma para respostas rápidas com modelos abertos",
  flux: "Imagens publicitárias e cenas de produtos",
  ideogram: "Cartazes e imagens que incluem texto",
  "stable-diffusion": "Criação e edição de imagens",
  "kling-ai": "Animações e vídeos a partir de imagens",
  "hailuo-ai": "Vídeos curtos e cenas cinematográficas",
  seedance: "Vídeos publicitários com múltiplas cenas",
  wan: "Modelos abertos para produção de vídeo",
  elevenlabs: "Narração e vozes sintéticas",
  "sarvam-ai": "Voz, transcrição e idiomas",
  capcut: "Cortes, legendas e edição de vídeos",
  "canva-ia": "Designs, apresentações e templates",
  remotion: "Montagem de vídeos por código e templates",
};

// Catálogo de demonstração, mostrado só para quem não entrou na conta.
const DEMO = [
  ["gemini", "Google Gemini", "Texto"], ["deepseek", "DeepSeek", "Texto"], ["qwen", "Qwen", "Texto"],
  ["groq", "Groq", "Texto"], ["flux", "FLUX", "Imagem"], ["ideogram", "Ideogram", "Imagem"],
  ["stable-diffusion", "Stable Diffusion", "Imagem"], ["kling-ai", "Kling AI", "Vídeo"],
  ["hailuo-ai", "Hailuo AI", "Vídeo"], ["seedance", "SeeDance", "Vídeo"], ["wan", "Wan", "Vídeo"],
  ["elevenlabs", "ElevenLabs", "Áudio"], ["sarvam-ai", "Sarvam AI", "Áudio"],
  ["capcut", "CapCut", "Edição"], ["canva-ia", "Canva IA", "Edição"], ["remotion", "Remotion", "Edição"],
];
export const DEMO_MODELS = DEMO.map(([id, name, category]) => ({
  id, name, category, description: DESCRIPTIONS[id], provider: "", available: true,
}));

const plain = (value = "") =>
  String(value).toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

/** Aceita "Vídeo", "video", "VIDEO"...; o que não for conhecido vai para "Outras". */
export function normalizeCategory(value) {
  return CATEGORIES.find(c => plain(c) === plain(value)) || OTHER_CATEGORY;
}

/** Converte o item da API para o formato usado na tela. */
export function toPickerModel(item) {
  return {
    id: String(item.id),
    name: item.nome || String(item.id),
    category: normalizeCategory(item.categoria),
    description: item.descricao || DESCRIPTIONS[item.id] || (item.provedor ? `IA da ${item.provedor}` : ""),
    provider: item.provedor || "",
    available: item.disponivel !== false,
  };
}

export async function listAiModels(token, { signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}/ia/modelos`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    const err = new Error("Não foi possível carregar as IAs. Verifique sua conexão.");
    err.status = 0;
    throw err;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(typeof data?.detail === "string" ? data.detail : `Erro ${response.status} ao carregar as IAs.`);
    err.status = response.status;
    throw err;
  }
  const items = Array.isArray(data?.modelos) ? data.modelos : [];
  return items.map(toPickerModel);
}

/**
 * Escolhe qual IA deixar selecionada: a atual, se ainda estiver disponível;
 * senão a primeira de texto (a geração do chat é de texto); senão a primeira da lista.
 */
export function pickModel(models, currentId) {
  const usable = models.filter(m => m.available);
  if (usable.some(m => m.id === currentId)) return currentId;
  return (usable.find(m => m.category === "Texto") || usable[0])?.id ?? null;
}

export function loadSavedModel() {
  try { return localStorage.getItem(STORAGE_KEY) || null; } catch { return null; }
}

export function saveModel(id) {
  try { if (id) localStorage.setItem(STORAGE_KEY, id); } catch { /* navegação privada */ }
}
