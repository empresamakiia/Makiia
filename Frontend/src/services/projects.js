// API de projetos da Makiia (rotas /projetos do back-end).
// Atenção: a listagem e a criação usam "/projetos/" COM barra no final, como no back-end.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function request(path, token, options = {}) {
  if (!token) {
    const error = new Error("Entre na sua conta para ver seus projetos.");
    error.status = 401;
    throw error;
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    const error = new Error("Não foi possível conectar ao servidor. Verifique sua conexão.");
    error.status = 0;
    throw error;
  }
  if (!response.ok) {
    let detail;
    try { detail = (await response.json()).detail; } catch { /* resposta sem JSON */ }
    const message = typeof detail === "string" ? detail : `Erro ${response.status} ao acessar projetos.`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) return null;
  return response.json();
}

export const listProjects = (token) => request("/projetos/", token);
export const getProject = (id, token) => request(`/projetos/${encodeURIComponent(id)}`, token);
export const createProject = (dados, token) => request("/projetos/", token, { method: "POST", body: dados });
export const updateProject = (id, dados, token) => request(`/projetos/${encodeURIComponent(id)}`, token, { method: "PUT", body: dados });
export const deleteProject = (id, token) => request(`/projetos/${encodeURIComponent(id)}`, token, { method: "DELETE" });

/** Situações usadas nas telas. O back-end aceita texto livre; "ativo" é o padrão. */
export const PROJECT_STATUS = [
  { value: "ativo", label: "Ativo" },
  { value: "pausado", label: "Pausado" },
  { value: "concluido", label: "Concluído" },
];

export function statusLabel(value) {
  return PROJECT_STATUS.find(s => s.value === value)?.label || value || "Ativo";
}
