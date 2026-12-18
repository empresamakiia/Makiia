import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AppIcon from "./AppIcon";
import BrandLogo from "../../components/BrandLogo/BrandLogo";
import { brandColors } from "../../services/brandKits";
import logo from "../../assets/makiia-logo.png";

const FONTS = [
  { name: "Sora Semibold", use: "Títulos", weight: 600 },
  { name: "Sora Regular", use: "Textos", weight: 400 },
  { name: "Sora Light", use: "Legendas", weight: 300 },
];

const TONES = [
  { name: "Acolhedor", hint: "Fala de perto, sem formalidade" },
  { name: "Moderno", hint: "Frases curtas e atuais" },
  { name: "Direto", hint: "Vai logo ao ponto" },
];

const VERSIONS = [
  { name: "Noturna", css: "linear-gradient(135deg, #603CFA, #C3396A)" },
  { name: "Quente", css: "linear-gradient(135deg, #C3396A, #FF884E)" },
  { name: "Solar", css: "linear-gradient(135deg, #FF884E, #FFBD57)" },
];

/**
 * Painel Brand kit do chat. No desktop fica fixo à direita; em telas menores é uma gaveta.
 * Com login, mostra a marca associada à conversa e permite trocá-la (API /brand-kits).
 * Sem login, mostra um exemplo.
 *
 * Props:
 * - colors: paleta do exemplo [{ name, hex }]
 * - loggedIn: se há sessão
 * - kits: marcas da pessoa; status: "loading" | "ready" | "error"
 * - selected: marca da conversa (ou null); disabled: bloqueia a troca
 * - returnTo: endereço do chat, para voltar depois de criar ou editar uma marca
 * - onSelect(id | null): associa a marca à conversa; onRetry(): recarrega as marcas
 * - open: se o painel está visível
 * - onClose(): fecha o painel
 * - onNotice(texto): mostra um aviso no chat
 */
export default function BrandKit({
  colors, loggedIn, kits, status, selected, disabled, returnTo,
  open, onSelect, onRetry, onClose, onNotice,
}) {
  const [copied, setCopied] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(name, value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      onNotice("Não foi possível copiar.");
      return;
    }
    setCopied(name);
    onNotice(`${name}: ${value.startsWith("#") ? value : "degradê em CSS"} copiado.`);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1600);
  }

  const palette = (items) => (
    <section className="mk-brand-card">
      <h3>Paleta</h3>
      <div className="mk-brand-colors">
        {items.map(c => (
          <button
            type="button"
            key={c.name}
            title={`Copiar ${c.hex}`}
            aria-label={`Copiar ${c.name}, ${c.hex}`}
            onClick={() => copy(c.name, c.hex)}
          >
            <span className="mk-swatch" style={{ background: c.hex }}>
              {copied === c.name && <AppIcon name="check" size={18} />}
            </span>
            <strong>{c.name}</strong>
            <small>{c.hex}</small>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <aside className={`mk-brandkit ${open ? "is-open" : ""}`} aria-label="Brand kit">
      <div className="mk-brandkit-inner">
        <div className="mk-brand-head">
          <strong>Brand kit</strong>
          {!loggedIn && <span className="mk-demo-tag">Exemplo</span>}
          <button type="button" className="mk-icon-action" aria-label="Fechar brand kit" title="Fechar" onClick={onClose}>
            <AppIcon name="close" size={15} />
          </button>
        </div>

        {loggedIn ? (
          <>
            {status === "loading" && <p className="mk-brand-note">Carregando marcas...</p>}

            {status === "error" && (
              <div className="mk-brand-note" role="alert">
                Não foi possível carregar suas marcas.
                <button type="button" className="mk-brand-action" onClick={onRetry}>Tentar novamente</button>
              </div>
            )}

            {status === "ready" && kits.length === 0 && (
              <div className="mk-brand-note">
                Você ainda não tem marcas. Cadastre o logo, as cores e as fontes para usar nas conversas.
                <Link className="mk-brand-action" to="/brand-kits/novo" state={{ from: returnTo }}>Criar marca</Link>
              </div>
            )}

            {status === "ready" && kits.length > 0 && (
              <label className="mk-brand-select">
                <span>Marca desta conversa</span>
                <select
                  value={selected?.id_brand_kit ?? ""}
                  disabled={disabled}
                  onChange={e => onSelect(Number(e.target.value) || null)}
                >
                  <option value="">Sem marca</option>
                  {kits.map(k => <option key={k.id_brand_kit} value={k.id_brand_kit}>{k.nome}</option>)}
                </select>
              </label>
            )}

            {selected && (
              <>
                <div className="mk-brand-hero">
                  <BrandLogo kit={selected} />
                  <span className="mk-brand-name" title={selected.nome}>{selected.nome}</span>
                  <div className="mk-brand-strip" aria-hidden="true">
                    {brandColors(selected).map(c => <i key={c.name} style={{ background: c.hex }} />)}
                  </div>
                </div>

                {palette(brandColors(selected))}

                {(selected.fonte_titulo || selected.fonte_corpo) && (
                  <section className="mk-brand-card">
                    <h3>Tipografia</h3>
                    {[
                      { use: "Títulos", name: selected.fonte_titulo, weight: 600 },
                      { use: "Textos", name: selected.fonte_corpo, weight: 400 },
                    ].filter(f => f.name).map(f => (
                      <div className="mk-font-row" key={f.use}>
                        <span className="mk-font-sample" style={{ fontWeight: f.weight }} aria-hidden="true">Aa</span>
                        <span className="mk-font-name">{f.name}</span>
                        <small>{f.use}</small>
                      </div>
                    ))}
                  </section>
                )}

                {selected.descricao && (
                  <section className="mk-brand-card">
                    <h3>Sobre a marca</h3>
                    <p className="mk-brand-about">{selected.descricao}</p>
                  </section>
                )}

                <Link
                  className="mk-brand-action"
                  to={`/brand-kits/${selected.id_brand_kit}/editar`}
                  state={{ from: returnTo }}
                >
                  Editar marca
                </Link>
              </>
            )}

            {status === "ready" && kits.length > 0 && (
              <div className="mk-brand-links">
                <Link to="/brand-kits/novo" state={{ from: returnTo }}>Nova marca</Link>
                <Link to="/brand-kits">Ver todas</Link>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mk-brand-hero">
              <img src={logo} alt="" width="44" height="44" />
              <span>Makiia</span>
              <div className="mk-brand-strip" aria-hidden="true">
                {colors.map(c => <i key={c.name} style={{ background: c.hex }} />)}
              </div>
            </div>

            {palette(colors)}

            <section className="mk-brand-card">
              <h3>Tipografia</h3>
              {FONTS.map(f => (
                <div className="mk-font-row" key={f.name}>
                  <span className="mk-font-sample" style={{ fontWeight: f.weight }} aria-hidden="true">Aa</span>
                  <span style={{ fontWeight: f.weight }}>{f.name}</span>
                  <small>{f.use}</small>
                </div>
              ))}
            </section>

            <section className="mk-brand-card">
              <h3>Tom de voz</h3>
              <ul className="mk-tone">
                {TONES.map(t => (
                  <li key={t.name}>
                    <strong>{t.name}</strong>
                    <small>{t.hint}</small>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mk-brand-card">
              <h3>Versões</h3>
              <div className="mk-versions">
                {VERSIONS.map(v => (
                  <button
                    type="button"
                    key={v.name}
                    title="Copiar degradê em CSS"
                    aria-label={`Copiar degradê da versão ${v.name}`}
                    onClick={() => copy(v.name, v.css)}
                  >
                    <span style={{ background: v.css }}>
                      {copied === v.name
                        ? <AppIcon name="check" size={20} />
                        : <img src={logo} alt="" width="26" height="26" />}
                    </span>
                    <small>{v.name}</small>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
