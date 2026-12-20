import { photo } from "../../pages/Home/vitrine.js";
import "./CampaignCta.css";

/* Exemplo padrão: campanha da gelateria (Home e Blog). */
const GELATO = {
  brand: "Solare Gelato",
  prompt: "Campanha de verão da gelateria",
  palette: ["#d94f5c", "#f29a6b", "#f7c9d0", "#e9c48f"],
  shade: "72, 12, 26",
  pieces: [
    { src: photo("gelato-principal"), lines: ["O verão", "cabe numa", "casquinha."] },
    { src: photo("gelato-casquinhas"), lines: ["2 por 1", "toda quinta"] },
    { src: photo("gelato-mao"), lines: ["Novo:", "coco fresco"] },
  ],
};

/* Card final "Pronto para criar sua próxima campanha?". A Sobre passa outro `example` para não repetir fotos. */
export default function CampaignCta({ example = GELATO }) {
  return (
    <section id="cta" className="cta2-section">
      <div className="w">
        <div className="cta2">
          <div className="cta2-glow" aria-hidden="true" />

          <div className="cta2-copy">
            <span className="cta2-badge"><b>GRÁTIS</b> Comece sem cartão de crédito</span>
            <h2>
              Pronto para criar sua <span className="gt">próxima campanha?</span>
            </h2>
            <p>Escreva o briefing do seu jeito. Em minutos você tem logo, paleta e as primeiras peças para aprovar.</p>

            <a className="cta2-prompt" href="/login#cadastro">
              <span className="cta2-field">{example.prompt}<i aria-hidden="true" /></span>
              <span className="cta2-go">Criar meu projeto</span>
            </a>

            <p className="cta2-login">Já tem conta? <a href="/login">Entrar</a></p>
          </div>

          {/* exemplo: três peças da mesma campanha, alinhadas (decoração) */}
          <div className="cta2-art" style={{ "--shade": example.shade }} aria-hidden="true">
            {example.pieces.map(({ src, lines }, i) => (
              <div key={src} className={`cta2-piece ${i === 0 ? "is-main" : ""}`}>
                <img src={src} alt="" loading="lazy" decoding="async" />
                {i === 0 && <small>{example.brand}</small>}
                <b>{lines.map(line => <span key={line}>{line}</span>)}</b>
              </div>
            ))}
            <div className="cta2-legend">
              <span>Campanha de verão · 3 peças</span>
              <span className="cta2-dots">
                {example.palette.map(cor => <i key={cor} style={{ background: cor }} />)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
