import { useRef, useState } from "react";
import useInView, { prefersReducedMotion, useScript } from "./useInView.js";
import "./ProductDemo.css";
import { photo } from "./vitrine.js";
import logoMakiia from "../../assets/makiia-logo.png";

/*
 * Demonstração do produto (seção "Recursos").
 * Uma janela da MAKIIA "usada sozinha": o cursor clica, digita o pedido, a IA responde,
 * mostra opções de logo, o cursor escolhe uma e a identidade aparece aplicada.
 * Começa quando a seção aparece na tela, para quando sai e recomeça em loop.
 * Com "reduzir movimento", mostra direto o resultado final, sem cursor.
 */

const PROMPT = "Crie a identidade visual da Lumi, velas artesanais. Quero algo aconchegante e premium.";
const REPLY_1 = "Pensei em três caminhos para a Lumi. Qual combina mais com a marca?";
const REPLY_2 = "Ótima escolha! Montei a identidade e já apliquei em um post:";

const STEPS = [
  { title: "Comece com uma conversa", text: "Conte o que você precisa, do jeito que falaria com um designer." },
  { title: "Escolha entre várias ideias", text: "A MAKIIA propõe caminhos diferentes de logo para você decidir." },
  { title: "Receba a identidade aplicada", text: "Paleta, tipografia e peças saem juntas, coerentes entre si." },
  { title: "Exporte e publique", text: "PNG, SVG ou PDF, nos formatos certos para cada canal." },
];

const FINAL = {
  step: 4, typed: "", sent: true, thinking: false, reply1: REPLY_1, logos: 3, chosen: 1,
  reply2: REPLY_2, brand: 3, exported: true, fading: false,
};
const START = {
  step: 1, typed: "", sent: false, thinking: false, reply1: "", logos: 0, chosen: -1,
  reply2: "", brand: 0, exported: false, fading: false,
};

function LogoOption({ variant }) {
  if (variant === 0) {
    return (
      <span className="pd-logo pd-logo-a">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="none" stroke="#e7a96a" strokeWidth="2.4" />
          <path d="M20 9c4 6 7 9 7 14a7 7 0 0 1-14 0c0-5 3-8 7-14Z" fill="#e7a96a" />
        </svg>
        <b>lumi</b>
      </span>
    );
  }
  if (variant === 1) {
    return (
      <span className="pd-logo pd-logo-b">
        <b>Lum<span>ı<i /></span></b>
        <small>VELAS ARTESANAIS</small>
      </span>
    );
  }
  return (
    <span className="pd-logo pd-logo-c">
      <i>L</i>
      <b>LUMI</b>
    </span>
  );
}

export default function ProductDemo() {
  const sectionRef = useRef(null);
  const winRef = useRef(null);
  const inputRef = useRef(null);
  const sendRef = useRef(null);
  const logoRefs = useRef([]);
  const exportRef = useRef(null);
  const reduced = prefersReducedMotion();
  const inView = useInView(sectionRef, 0.35);

  const [s, setS] = useState(reduced ? FINAL : START);
  const [cursor, setCursor] = useState({ x: 0.82, y: 0.86, visible: false, click: 0 });
  const set = (patch) => setS(old => ({ ...old, ...patch }));

  // Posição de um elemento dentro da janela, em fração (0–1), para o cursor ir até ele.
  const pointAt = (el, fx = 0.5, fy = 0.5) => {
    const win = winRef.current?.getBoundingClientRect();
    const r = el?.getBoundingClientRect();
    if (!win || !r) return null;
    return { x: (r.left - win.left + r.width * fx) / win.width, y: (r.top - win.top + r.height * fy) / win.height };
  };
  const moveTo = (el, fx, fy) => {
    const p = pointAt(el, fx, fy);
    if (p) setCursor(c => ({ ...c, ...p, visible: true }));
  };
  const click = () => setCursor(c => ({ ...c, click: c.click + 1 }));

  useScript(inView && !reduced, async (wait) => {
    for (;;) {
      setS(START);
      setCursor({ x: 0.82, y: 0.9, visible: false, click: 0 });
      await wait(700);

      // 1. clica no campo e digita
      setCursor(c => ({ ...c, visible: true }));
      await wait(200);
      moveTo(inputRef.current, 0.25, 0.5);
      await wait(900);
      click();
      await wait(250);
      for (let i = 1; i <= PROMPT.length; i++) {
        set({ typed: PROMPT.slice(0, i) });
        await wait(PROMPT[i - 1] === " " ? 40 : 22 + Math.random() * 22);
      }
      await wait(350);
      moveTo(sendRef.current);
      await wait(700);
      click();
      set({ sent: true, typed: "" });
      await wait(450);

      // 2. a IA pensa, responde e mostra opções de logo
      set({ step: 2, thinking: true });
      moveTo(winRef.current, 0.9, 0.6);
      await wait(1300);
      set({ thinking: false });
      const words = REPLY_1.split(" ");
      for (let i = 1; i <= words.length; i++) {
        set({ reply1: words.slice(0, i).join(" ") });
        await wait(55);
      }
      for (let k = 1; k <= 3; k++) {
        await wait(320);
        set({ logos: k });
      }
      await wait(700);
      moveTo(logoRefs.current[1]);
      await wait(900);
      click();
      set({ chosen: 1 });
      await wait(700);

      // 3. identidade aplicada
      set({ step: 3 });
      const words2 = REPLY_2.split(" ");
      for (let i = 1; i <= words2.length; i++) {
        set({ reply2: words2.slice(0, i).join(" ") });
        await wait(55);
      }
      for (let b = 1; b <= 3; b++) {
        await wait(480);
        set({ brand: b });
      }
      await wait(900);

      // 4. exporta
      set({ step: 4 });
      moveTo(exportRef.current);
      await wait(900);
      click();
      set({ exported: true });
      await wait(3200);

      setCursor(c => ({ ...c, visible: false }));
      set({ fading: true });
      await wait(700);
    }
  });

  return (
    <section id="recursos" className="pd" ref={sectionRef}>
      <div className="w pd-grid">
        <div className="pd-stage">
          <div className={`pd-win ${s.fading ? "is-fading" : ""}`} ref={winRef} aria-hidden="true">
            <div className="pd-bar">
              <span className="pd-dots"><i /><i /><i /></span>
              <span className="pd-title">MAKIIA · Lumi Velas</span>
              <span className="pd-model">Google Gemini</span>
            </div>

            <div className="pd-chat">
              <div className="pd-chat-stack">
              {!s.sent && (
                <div className="pd-welcome">
                  <img className="pd-welcome-mark" src={logoMakiia} alt="" />
                  <b>O que vamos criar hoje?</b>
                  <span>Logos, identidade visual, posts, cartazes…</span>
                </div>
              )}

              {s.sent && <div className="pd-msg pd-user">{PROMPT}</div>}

              {s.thinking && (
                <div className="pd-ai"><span className="pd-thinking"><i /><i /><i /> Criando ideias…</span></div>
              )}

              {s.reply1 && (
                <div className="pd-ai">
                  <p>{s.reply1}</p>
                  <div className="pd-logos">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        ref={el => { logoRefs.current[i] = el; }}
                        className={`pd-logo-card ${i < s.logos ? "is-in" : ""} ${s.chosen === i ? "is-chosen" : ""}`}
                      >
                        <LogoOption variant={i} />
                        {s.chosen === i && <span className="pd-check">✓</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {s.reply2 && (
                <div className="pd-ai">
                  <p>{s.reply2}</p>
                  <div className="pd-brand">
                    <div className={`pd-palette ${s.brand >= 1 ? "is-in" : ""}`}>
                      {["#3b2a1e", "#e7a96a", "#f3d9b1", "#fff8ee"].map(c => (
                        <span key={c} style={{ background: c }}><small>{c.toUpperCase()}</small></span>
                      ))}
                    </div>
                    <div className={`pd-type ${s.brand >= 2 ? "is-in" : ""}`}>
                      <b>Aa</b>
                      <span>Cormorant<br /><small>títulos</small></span>
                      <span>Sora<br /><small>textos</small></span>
                    </div>
                    <div className={`pd-post ${s.brand >= 3 ? "is-in" : ""}`}>
                      <div className={`pd-post-art ${photo("vela") ? "has-photo" : ""}`}>
                        {photo("vela") && <img src={photo("vela")} alt="" />}
                        <small>NOVA COLEÇÃO</small>
                        <strong>Acenda o<br />seu ritual.</strong>
                        {!photo("vela") && <span className="pd-post-candle"><i /></span>}
                        <em>Lum<span>ı</span></em>
                      </div>
                      <div className="pd-post-actions">
                        <span ref={exportRef} className={`pd-export ${s.exported ? "is-done" : ""}`}>
                          {s.exported ? "✓ PNG exportado" : "Exportar PNG"}
                        </span>
                        <span className="pd-chip">PDF</span>
                        <span className="pd-chip">SVG</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>

            <div className="pd-input" ref={inputRef}>
              <span className={s.typed ? "" : "pd-placeholder"}>
                {s.typed || "Descreva o que você quer criar…"}
                {s.typed && <i className="pd-caret" />}
              </span>
              <span className={`pd-send ${s.typed ? "is-ready" : ""}`} ref={sendRef}>↑</span>
            </div>

            {!reduced && (
              <span
                className={`pd-cursor ${cursor.visible ? "is-visible" : ""}`}
                style={{ left: `${cursor.x * 100}%`, top: `${cursor.y * 100}%` }}
              >
                <svg viewBox="0 0 24 24"><path d="M4 2l16 9.5-7 1.6-3.6 6.6z" /></svg>
                <i key={cursor.click} className={cursor.click ? "pd-ripple" : ""} />
              </span>
            )}
          </div>
        </div>

        <div className="pd-copy">
          <span className="cap ac">Recursos</span>
          <h2>Seu estúdio de criação, <span className="gt">numa conversa.</span></h2>
          <p className="pd-lead">
            Descreva o que precisa em linguagem natural. A MAKIIA propõe caminhos,
            monta a identidade e entrega as peças prontas para publicar.
          </p>
          <ol className="pd-steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className={s.step === i + 1 ? "is-active" : s.step > i + 1 ? "is-done" : ""}>
                <span className="pd-step-num">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b>{step.title}</b>
                  <span>{step.text}</span>
                </div>
              </li>
            ))}
          </ol>
          <a className="btn pri pd-cta" href="/login#cadastro">Criar a minha marca</a>
        </div>
      </div>
    </section>
  );
}
