import { useEffect, useRef, useState } from "react";
import useInView, { prefersReducedMotion } from "./useInView.js";
import { BeanMark } from "./HomeArt.jsx";
import Logo from "../../components/Logo/Logo.jsx";
import brasaPosterBg from "../../assets/brasa-poster-bg.png";
import { photo } from "./vitrine.js";
import "./HowItWorks.css";

/*
 * "Como funciona": simulação fiel da tela da MAKIIA, como um vídeo sem player.
 * Alguém cria a campanha da Grão & Prosa do briefing às peças. Toca quando a seção
 * aparece, pausa fora da tela e recomeça em loop. As abas mostram a etapa e permitem pular.
 */

const BRIEF = "Campanha de inverno para a Grão & Prosa, cafeteria de bairro. Público de 25 a 40 anos, tom acolhedor e sem clichê de café.";

const STAGES = [
  { n: "01", title: "Briefing", text: "Conte sobre o negócio, o público e o tom.", dur: 6200 },
  { n: "02", title: "Conceito", text: "Escolha entre rotas criativas.", dur: 5600 },
  { n: "03", title: "Identidade", text: "Logo, cores e fontes montam o brand kit.", dur: 5200 },
  { n: "04", title: "Peças", text: "Cartaz, post e story prontos para exportar.", dur: 6200 },
];

const CONCEPTS = [
  { name: "Artesanal", colors: ["#7a4a2a", "#e6ab62"], img: "graos-cafe" },
  { name: "Editorial", colors: ["#2a160d", "#f4e6cf"], img: null },
  { name: "Minimalista", colors: ["#f4efe8", "#1c1c1c"], img: "cafe-coado" },
];

/* estado completo ao fim de cada etapa (usado ao pular de aba e no modo sem animação) */
const AFTER = [
  { typed: "", sent: true, thinking: false, ai1: false, concepts: 0, pick: -1, ai2: false, identity: 0, ai3: false, pieces: 0, exported: false },
  { typed: "", sent: true, thinking: false, ai1: true, concepts: 3, pick: 1, ai2: false, identity: 0, ai3: false, pieces: 0, exported: false },
  { typed: "", sent: true, thinking: false, ai1: true, concepts: 3, pick: 1, ai2: true, identity: 3, ai3: false, pieces: 0, exported: false },
  { typed: "", sent: true, thinking: false, ai1: true, concepts: 3, pick: 1, ai2: true, identity: 3, ai3: true, pieces: 3, exported: true },
];
const EMPTY = { typed: "", sent: false, thinking: false, ai1: false, concepts: 0, pick: -1, ai2: false, identity: 0, ai3: false, pieces: 0, exported: false };

function Thumb({ name, fallback }) {
  const src = photo(name);
  return src ? <img src={src} alt="" /> : fallback;
}

export default function HowItWorks() {
  const sectionRef = useRef(null);
  const appRef = useRef(null);
  const composerRef = useRef(null);
  const sendRef = useRef(null);
  const conceptRefs = useRef([]);
  const exportRef = useRef(null);
  const reduced = prefersReducedMotion();
  const inView = useInView(sectionRef, 0.35);
  const playing = inView && !reduced;

  const [stage, setStage] = useState(reduced ? 3 : 0);
  // etapa de onde o roteiro (re)começa; `n` muda a cada clique para reiniciar mesmo na mesma aba
  const [run, setRun] = useState({ from: 0, n: 0 });
  const [s, setS] = useState(reduced ? AFTER[3] : EMPTY);
  const [cursor, setCursor] = useState({ x: 0.7, y: 0.85, visible: false, click: 0 });
  const set = (patch) => setS(old => ({ ...old, ...patch }));

  const moveTo = (el, fx = 0.5, fy = 0.5) => {
    const app = appRef.current?.getBoundingClientRect();
    const r = el?.getBoundingClientRect();
    if (!app || !r) return;
    setCursor(c => ({ ...c, visible: true, x: (r.left - app.left + r.width * fx) / app.width, y: (r.top - app.top + r.height * fy) / app.height }));
  };
  const click = () => setCursor(c => ({ ...c, click: c.click + 1 }));

  useEffect(() => {
    if (!playing) return;
    let cancelled = false;
    const timers = new Set();
    const wait = (ms) => new Promise((resolve, reject) => {
      const t = setTimeout(() => { timers.delete(t); cancelled ? reject(new Error("x")) : resolve(); }, ms);
      timers.add(t);
    });

    const stages = [
      async () => {
        setS(EMPTY);
        await wait(500);
        moveTo(composerRef.current, 0.2, 0.5);
        await wait(850);
        click();
        await wait(200);
        for (let i = 1; i <= BRIEF.length; i++) {
          set({ typed: BRIEF.slice(0, i) });
          await wait(BRIEF[i - 1] === " " ? 28 : 16 + Math.random() * 14);
        }
        await wait(300);
        moveTo(sendRef.current);
        await wait(700);
        click();
        set({ sent: true, typed: "" });
        await wait(500);
      },
      async () => {
        set({ thinking: true });
        moveTo(appRef.current, 0.62, 0.62);
        await wait(1100);
        set({ thinking: false, ai1: true });
        for (let k = 1; k <= 3; k++) { await wait(330); set({ concepts: k }); }
        await wait(800);
        moveTo(conceptRefs.current[1]);
        await wait(900);
        click();
        set({ pick: 1 });
        await wait(900);
      },
      async () => {
        set({ ai2: true });
        moveTo(appRef.current, 0.6, 0.9);
        for (let k = 1; k <= 3; k++) { await wait(700); set({ identity: k }); }
        await wait(1800);
      },
      async () => {
        set({ ai3: true });
        for (let k = 1; k <= 3; k++) { await wait(450); set({ pieces: k }); }
        await wait(700);
        moveTo(exportRef.current);
        await wait(900);
        click();
        set({ exported: true });
        await wait(2600);
        setCursor(c => ({ ...c, visible: false }));
        await wait(500);
      },
    ];

    (async () => {
      let i = run.from;
      // ao pular para uma etapa, a tela já mostra tudo o que veio antes
      setS(i === 0 ? EMPTY : AFTER[i - 1]);
      for (; ;) {
        setStage(i);
        await stages[i]();
        i = (i + 1) % stages.length;
      }
    })().catch(() => { /* interrompido */ });

    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [playing, run]);

  const jump = (i) => {
    setStage(i);
    if (reduced) setS(AFTER[i]);
    else setRun(r => ({ from: i, n: r.n + 1 }));
  };

  return (
    <section id="como" className="hw" ref={sectionRef}>
      <div className="w">
        <div className="hw-head">
          <span className="cap ac">Como funciona</span>
          <h2>Do briefing à campanha, <span className="gt">em minutos.</span></h2>
          <p>Uma campanha de verdade sendo criada na MAKIIA, do primeiro pedido às peças prontas.</p>
        </div>

        <div className="hw-app" ref={appRef} aria-hidden="true">
          {/* barra lateral */}
          <aside className="hw-side">
            <div className="hw-side-logo"><Logo size={20} /></div>
            <span className="hw-new">+ Nova conversa</span>
            <small className="hw-side-cap">Projetos de marca</small>
            <span className="hw-proj is-on"><i style={{ background: "#e6ab62" }} />Grão &amp; Prosa</span>
            <span className="hw-proj"><i style={{ background: "#d9566e" }} />Caramella</span>
            <span className="hw-proj"><i style={{ background: "#7b4dff" }} />Studio Aurora</span>
            <small className="hw-side-cap">Recentes</small>
            <span className="hw-recent is-on">Campanha de inverno</span>
            <span className="hw-recent">Cardápio de natal</span>
            <span className="hw-recent">Posts da semana</span>
            <div className="hw-user"><i>EM</i><span>Eduardo<br /><small>Plano Pro</small></span></div>
          </aside>

          {/* conversa */}
          <div className="hw-main">
            <div className="hw-top">
              <div><b>Campanha de inverno</b><small>Projeto: Grão &amp; Prosa</small></div>
              <span className="hw-pill">Google Gemini</span>
            </div>

            <div className="hw-chat">
              <div className="hw-chat-stack">
                {!s.sent && (
                  <div className="hw-hello"><b>Olá, Eduardo</b><span>O que vamos criar para a Grão &amp; Prosa?</span></div>
                )}
                {s.sent && <div className="hw-user-msg">{BRIEF}</div>}
                {s.thinking && <div className="hw-thinking"><i /><i /><i /> Pensando em rotas criativas…</div>}

                {s.ai1 && (
                  <div className="hw-ai">
                    <p>Separei três rotas para a campanha. Qual tem mais a cara da casa?</p>
                    <div className="hw-concepts">
                      {CONCEPTS.map((c, i) => (
                        <div
                          key={c.name}
                          ref={el => { conceptRefs.current[i] = el; }}
                          className={`hw-concept ${i < s.concepts ? "is-in" : ""} ${s.pick === i ? "is-pick" : ""}`}
                        >
                          <div className="hw-concept-img">
                            {i === 1
                              ? <img src={brasaPosterBg} alt="" />
                              : <Thumb name={c.img} fallback={<span className="hw-concept-fill" style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }} />} />}
                          </div>
                          <div className="hw-concept-foot">
                            <b>{c.name}</b>
                            <span>{c.colors.map(col => <i key={col} style={{ background: col }} />)}</span>
                          </div>
                          {s.pick === i && <em>✓</em>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {s.ai2 && (
                  <div className="hw-ai">
                    <p>Rota editorial escolhida. Montei a identidade e salvei no brand kit.</p>
                    <div className={`hw-idcard ${s.identity >= 1 ? "is-in" : ""}`}>
                      <span className="hw-idlogo"><BeanMark size={30} /><b>Grão &amp; Prosa</b></span>
                      <span className="hw-idcolors">
                        {["#2a160d", "#c98c45", "#d8693f", "#f4e6cf"].map(c => <i key={c} style={{ background: c }} />)}
                      </span>
                    </div>
                  </div>
                )}

                {s.ai3 && (
                  <div className="hw-ai">
                    <p>Peças da campanha prontas, já com a identidade aplicada:</p>
                    <div className="hw-pieces">
                      <div className={`hw-pc hw-pc-story ${s.pieces >= 1 ? "is-in" : ""}`}>
                        <Thumb name="graos-cafe" fallback={<span className="hw-pc-fill" />} />
                        <b>Torra da<br />semana</b>
                        <small>STORY</small>
                      </div>
                      <div className={`hw-pc hw-pc-poster ${s.pieces >= 2 ? "is-in" : ""}`}>
                        <img src={brasaPosterBg} alt="" />
                        <b>O tempo pede<br />um bom café.</b>
                        <small>CARTAZ A3</small>
                      </div>
                      <div className={`hw-pc hw-pc-post ${s.pieces >= 3 ? "is-in" : ""}`}>
                        <Thumb name="cafe-coado" fallback={<span className="hw-pc-cup" />} />
                        <b>Coado na hora,<br />todo dia.</b>
                        <small>POST 1080×1350</small>
                      </div>
                      <span ref={exportRef} className={`hw-export ${s.exported ? "is-done" : ""}`}>
                        {s.exported ? "✓ 3 peças exportadas" : "Exportar tudo"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="hw-composer" ref={composerRef}>
              <span className={s.typed ? "" : "hw-ph"}>
                {s.typed || "Descreva a campanha, o público e o tom…"}
                {s.typed && <i className="hw-caret" />}
              </span>
              <span className={`hw-send ${s.typed ? "is-ready" : ""}`} ref={sendRef}>↑</span>
            </div>
          </div>

          {/* brand kit, preenchido na etapa de identidade */}
          <aside className="hw-kit">
            <b className="hw-kit-title">Brand kit</b>
            <small className="hw-side-cap">Logo</small>
            <div className={`hw-kit-logo ${s.identity >= 1 ? "is-in" : ""}`}>
              {s.identity >= 1 ? <><BeanMark size={26} /><b>Grão &amp; Prosa</b></> : <span>Ainda vazio</span>}
            </div>
            <small className="hw-side-cap">Paleta</small>
            <div className="hw-kit-colors">
              {["#2a160d", "#c98c45", "#d8693f", "#f4e6cf"].map((c, i) => (
                <i key={c} className={s.identity >= 2 ? "is-in" : ""} style={{ "--c": c, "--i": i }} />
              ))}
            </div>
            <small className="hw-side-cap">Tipografia</small>
            <div className={`hw-kit-type ${s.identity >= 3 ? "is-in" : ""}`}>
              <span><b className="serif">Cormorant</b><small>Títulos</small></span>
              <span><b>Sora</b><small>Textos</small></span>
            </div>
          </aside>

          {!reduced && (
            <span
              className={`hw-cursor ${cursor.visible ? "is-visible" : ""}`}
              style={{ left: `${cursor.x * 100}%`, top: `${cursor.y * 100}%` }}
            >
              <svg viewBox="0 0 24 24"><path d="M4 2l16 9.5-7 1.6-3.6 6.6z" /></svg>
              <i key={cursor.click} className={cursor.click ? "hw-ripple" : ""} />
            </span>
          )}
        </div>

        <div className="hw-tabs" role="tablist" aria-label="Etapas da criação">
          {STAGES.map((st, i) => (
            <button
              key={st.n}
              type="button"
              role="tab"
              aria-selected={stage === i}
              className={`hw-tab ${stage === i ? "is-active" : ""} ${i < stage ? "is-done" : ""}`}
              style={{ "--dur": `${st.dur}ms` }}
              onClick={() => jump(i)}
            >
              <span className="hw-tab-track">
                <i key={stage === i ? `${stage}-${run.n}-${playing}` : "idle"} className={stage === i && playing ? "is-running" : ""} />
              </span>
              <span className="hw-tab-label"><em>{st.n}</em> {st.title}</span>
              <small>{st.text}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
