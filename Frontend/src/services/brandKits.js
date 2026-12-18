// API de Brand Kits da Makiia (rotas /brand-kits do back-end).
import { API_URL, ApiError, apiRequest } from "./api";

const path = (id) => `/brand-kits/${encodeURIComponent(id)}`;

export const listBrandKits = (token) => apiRequest("/brand-kits", { token });
export const getBrandKit = (id, token) => apiRequest(path(id), { token });
export const createBrandKit = (dados, token) => apiRequest("/brand-kits", { method: "POST", body: dados, token });
export const updateBrandKit = (id, dados, token) => apiRequest(path(id), { method: "PUT", body: dados, token });
export const deleteBrandKit = (id, token) => apiRequest(path(id), { method: "DELETE", token });

// Mesmas regras do back-end (services/armazenamento.py)
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const LOGO_MAX_BYTES = 5 * 1024 * 1024;

// O logo não é JSON, então não passa pelo apiRequest.
async function logoRequest(id, token, options) {
  let response;
  try {
    response = await fetch(`${API_URL}${path(id)}/logo`, {
      ...options,
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError("Não foi possível conectar ao servidor. Verifique sua conexão.", 0);
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null))?.detail;
    throw new ApiError(
      typeof detail === "string" ? detail : "Não foi possível acessar o logo.",
      response.status,
    );
  }
  return response;
}

/** Envia (ou substitui) o logo. */
export async function uploadBrandLogo(id, file, token) {
  const body = new FormData();
  body.append("arquivo", file);
  return (await logoRequest(id, token, { method: "POST", body })).json();
}

/** Baixa o logo como Blob: a rota exige o token, então não serve direto em <img src>. */
export async function fetchBrandLogo(id, token, signal) {
  // no-cache: o endereço é o mesmo depois de trocar o logo, então sempre revalida.
  return (await logoRequest(id, token, { signal, cache: "no-cache" })).blob();
}

/** Cores preenchidas do kit, prontas para mostrar: [{ name, hex }]. */
export function brandColors(kit) {
  return [
    { name: "Primária", hex: kit.cor_primaria },
    { name: "Secundária", hex: kit.cor_secundaria },
    { name: "Destaque", hex: kit.cor_acento },
  ].filter(c => c.hex);
}
