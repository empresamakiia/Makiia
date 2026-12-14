import { useEffect, useRef, useState } from "react";
import AppIcon from "./AppIcon";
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
 * O conteúdo ainda é um exemplo: não vem da API /brand-kits.
 *
 * Props:
 * - colors: paleta [{ name, hex }]
 * - open: se o painel está visível
 * - onClose(): fecha o painel
 * - onNotice(texto): mostra um aviso no chat
 */
export default function BrandKit({ colors, open, onClose, onNotice }) {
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

  return (
    <aside className={`mk-brandkit ${open ? "is-open" : ""}`} aria-label="Brand kit">
      <div className="mk-brandkit-inner">
        <div className="mk-brand-head">
          <strong>Brand kit</strong>
          <span className="mk-demo-tag">Exemplo</span>
          <button type="button" className="mk-icon-action" aria-label="Fechar brand kit" title="Fechar" onClick={onClose}>
            <AppIcon name="close" size={15} />
          </button>
        </div>

        <div className="mk-brand-hero">
          <img src={logo} alt="" width="44" height="44" />
          <span>Makiia</span>
          <div className="mk-brand-strip" aria-hidden="true">
            {colors.map(c => <i key={c.name} style={{ background: c.hex }} />)}
          </div>
        </div>

        <section className="mk-brand-card">
          <h3>Paleta</h3>
          <div className="mk-brand-colors">
            {colors.map(c => (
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
      </div>
    </aside>
  );
}
