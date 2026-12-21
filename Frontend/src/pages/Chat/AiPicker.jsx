import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CATEGORIES, OTHER_CATEGORY } from "../../services/aiModels";

// Cor e ícone por categoria (paleta da marca)
const CATEGORY_META = {
  Texto: { tone: "text", icon: <path d="M5 7h14M5 12h14M5 17h9" /> },
  Imagem: { tone: "image", icon: <><rect x="4" y="5" width="16" height="14" rx="3" /><circle cx="9.5" cy="10" r="1.6" /><path d="m5 17 5-5 4 4 2-2 3 3" /></> },
  Vídeo: { tone: "video", icon: <><rect x="3.5" y="6" width="12" height="12" rx="3" /><path d="m15.5 10.5 5-3v9l-5-3z" /></> },
  Áudio: { tone: "audio", icon: <path d="M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2" /> },
  Edição: { tone: "edit", icon: <><circle cx="7" cy="7" r="2.6" /><circle cx="7" cy="17" r="2.6" /><path d="M9 8.5 20 17M9 15.5 20 7" /></> },
  [OTHER_CATEGORY]: { tone: "text", icon: <><circle cx="12" cy="12" r="8" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></> },
};

// O catálogo é renderizado no <body> (portal): assim não herda regras do cabeçalho do chat
// e o "position: fixed" não fica preso a ancestrais com filtros/transformações.
// No celular ele vira uma gaveta que sobe do rodapé.
const SHEET_QUERY = "(max-width: 660px)";
const subscribeSheet = (callback) => {
  const media = window.matchMedia(SHEET_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const useIsSheet = () => useSyncExternalStore(subscribeSheet, () => window.matchMedia(SHEET_QUERY).matches, () => false);

const normalize = (value) => value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[̀-ͯ]/g, "");

function CategoryIcon({ category, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {CATEGORY_META[category]?.icon}
    </svg>
  );
}

/**
 * Seletor de IA do chat: botão no cabeçalho + catálogo.
 * Desktop: painel suspenso com grupos em duas colunas. Celular: gaveta que sobe do rodapé.
 *
 * A lista vem do Chat.jsx (GET /ia/modelos), no formato de toPickerModel (services/aiModels.js).
 * status: "loading" | "ready" | "error". demo: true quando não há sessão (catálogo de exemplo).
 */
export default function AiPicker({ selectedId, onSelect, open, onOpenChange, models = [], status = "ready", demo = false, onRetry }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const [anchor, setAnchor] = useState(null);
  const searchRef = useRef(null);
  const isSheet = useIsSheet();
  const selected = models.find((model) => model.id === selectedId);
  // Só as categorias que têm alguma IA; com uma só, os filtros nem aparecem.
  const categories = useMemo(
    () => [...CATEGORIES, OTHER_CATEGORY].filter((c) => models.some((m) => m.category === c)),
    [models],
  );

  // Esc fecha; clique fora fecha; o foco vai para a busca ao abrir.
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => { if (event.key === "Escape") onOpenChange(false); };
    const onPointer = (event) => {
      const inside = rootRef.current?.contains(event.target) || panelRef.current?.contains(event.target);
      if (!inside) onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    const focus = window.setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.clearTimeout(focus);
    };
  }, [open, onOpenChange]);

  // Posição do painel no desktop: logo abaixo do botão, alinhado à direita dele.
  const measureAnchor = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setAnchor({ top: rect.bottom + 10, right: Math.max(16, window.innerWidth - rect.right) });
  };

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", measureAnchor);
    return () => window.removeEventListener("resize", measureAnchor);
  }, [open]);

  function toggle() {
    if (!open) measureAnchor();
    onOpenChange(!open);
  }

  const term = normalize(query.trim());
  const matches = useMemo(
    () => models.filter((model) => !term || normalize(`${model.name} ${model.description} ${model.category} ${model.provider}`).includes(term)),
    [term, models],
  );
  const counts = useMemo(() => {
    const result = { Todas: matches.length };
    categories.forEach((c) => { result[c] = matches.filter((m) => m.category === c).length; });
    return result;
  }, [matches, categories]);
  const visibleGroups = categories
    .filter((c) => category === "Todas" || c === category)
    .map((c) => [c, matches.filter((m) => m.category === c)])
    .filter(([, items]) => items.length);

  const panelStyle = !isSheet && anchor
    ? { top: anchor.top, right: anchor.right, maxHeight: `min(640px, calc(100dvh - ${Math.round(anchor.top) + 16}px))` }
    : undefined;

  function choose(model) {
    onSelect(model);
    onOpenChange(false);
  }

  return (
    <div className={`ai-picker ${open ? "is-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        ref={triggerRef}
        className="ai-trigger"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`IA selecionada: ${selected?.name || "nenhuma"}. Abrir catálogo de IAs`}
      >
        <span className={`ai-trigger-icon tone-${CATEGORY_META[selected?.category]?.tone || "text"}`}>
          <CategoryIcon category={selected?.category || "Texto"} size={15} />
        </span>
        <span className="ai-trigger-name">{selected?.name || (status === "loading" ? "Carregando IAs..." : "Selecionar IA")}</span>
        <svg className="ai-trigger-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>

      {open && createPortal(
        <div className="ai-layer">
          <button type="button" className="ai-sheet-backdrop" aria-label="Fechar catálogo" onClick={() => onOpenChange(false)} />
          <div className="ai-panel" ref={panelRef} style={panelStyle} role="dialog" aria-modal={isSheet || undefined} aria-label="Catálogo de inteligências artificiais">
            <span className="ai-sheet-grip" aria-hidden="true" />
            <div className="ai-panel-head">
              <div>
                <strong>Escolher IA</strong>
                <small>
                  {demo ? `${models.length} IAs · prévia (entre para usar)`
                    : status === "loading" ? "Carregando IAs disponíveis..."
                      : status === "error" ? "Não foi possível carregar as IAs"
                        : `${models.filter((m) => m.available).length} IAs disponíveis`}
                </small>
              </div>
              <button type="button" className="ai-close" onClick={() => onOpenChange(false)} aria-label="Fechar catálogo">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>

            <label className="ai-search">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
              <span className="mk-sr-only">Buscar IA</span>
              <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou uso (ex.: campanha)" />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Limpar busca">×</button>
              )}
            </label>

            {categories.length > 1 && <div className="ai-filters" role="group" aria-label="Filtrar por categoria">
              {["Todas", ...categories].map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`${category === c ? "active" : ""} ${c !== "Todas" ? `tone-${CATEGORY_META[c]?.tone || "text"}` : ""}`}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  disabled={status !== "ready" || (c !== "Todas" && counts[c] === 0)}
                >
                  {c !== "Todas" && <CategoryIcon category={c} size={13} />}
                  {c}
                  <span className="ai-count">{counts[c]}</span>
                </button>
              ))}
            </div>}

            <div className="ai-results">
              {status === "loading" && (
                <div className="ai-state" aria-label="Carregando IAs">
                  <span className="ai-skeleton" /><span className="ai-skeleton" /><span className="ai-skeleton" />
                </div>
              )}
              {status === "error" && (
                <div className="ai-state" role="alert">
                  <p>Não foi possível carregar a lista de IAs.</p>
                  {onRetry && <button type="button" className="ai-retry" onClick={onRetry}>Tentar novamente</button>}
                </div>
              )}
              {status === "ready" && !models.length && (
                <p className="ai-empty">Nenhuma IA disponível no momento.</p>
              )}
              {status === "ready" && visibleGroups.map(([groupName, items]) => (
                <div key={groupName} className="ai-group" role="group" aria-label={groupName}>
                  <h4 className={`tone-${CATEGORY_META[groupName]?.tone || "text"}`}>
                    <CategoryIcon category={groupName} size={13} /> {groupName}
                  </h4>
                  <div className="ai-grid">
                    {items.map((model) => (
                      <button
                        key={model.id}
                        type="button"
                        className={`ai-option tone-${CATEGORY_META[model.category]?.tone || "text"} ${selectedId === model.id ? "chosen" : ""}`}
                        onClick={() => choose(model)}
                        aria-pressed={selectedId === model.id}
                        disabled={!model.available}
                      >
                        <span className="ai-monogram" aria-hidden="true">{model.name.slice(0, 1).toUpperCase()}</span>
                        <span className="ai-option-info">
                          <strong>{model.name}</strong>
                          <small>{model.available ? model.description : "Indisponível no momento"}</small>
                        </span>
                        {selectedId === model.id && (
                          <svg className="ai-check" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {status === "ready" && models.length > 0 && !visibleGroups.length && (
                <p className="ai-empty">
                  Nenhuma IA encontrada para “{query}”.{" "}
                  <button type="button" onClick={() => { setQuery(""); setCategory("Todas"); }}>Ver todas</button>
                </p>
              )}
            </div>

            <p className="ai-footnote">
              {demo
                ? "Prévia do catálogo. Entre na sua conta para escolher a IA que responde no chat."
                : "A IA escolhida responde às próximas mensagens do chat."}
            </p>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
