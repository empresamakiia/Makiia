import { useEffect, useRef, useState } from "react";
import Reveal from "../../components/Reveal/Reveal.jsx";
import useInView, { prefersReducedMotion } from "../Home/useInView.js";
import { FloradaMark, FornoMark, MareMark, TracoMark } from "./SobreMarks.jsx";
import { photo } from "./photos.js";
import useScrollProgress, { passing, pinned } from "./useScrollProgress.js";

/*
 * Cenas da página Sobre, na ordem em que aparecem.
 * Cada cena usa uma marca fictícia e fotos próprias (src/assets/sobre), que não se repetem em outras páginas.
 */

const Img = ({ name, alt = "" }) => <img src={photo(name)} alt={alt} loading="lazy" decoding="async" />;

/* ============ 1. Uma foto vira sete peças da mesma marca ============ */

export function PiecesScene() {
    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    useScrollProgress(sectionRef, pinned, (p) => {
        const out = Math.min(1, p / 0.8); // termina antes do fim, para dar tempo de olhar
        stageRef.current.style.setProperty("--p", (1 - (1 - out) ** 3).toFixed(4));
    });

    return (
        <section ref={sectionRef} className="sb-pieces" aria-label="Exemplo: uma identidade aplicada em sete peças">
            <div className="sb-pieces-pin">
                <div className="sb-stage" ref={stageRef} aria-hidden="true">
                    <div className="sb-piece is-logo"><FloradaMark /><b>Florada</b></div>
                    <div className="sb-piece is-palette"><i /><i /><i /><i /><i /></div>
                    <div className="sb-piece is-type"><b>Aa</b><small>Cormorant + Sora</small></div>
                    <div className="sb-piece is-card"><FloradaMark /><span><b>Florada</b><small>Flores frescas, todo dia</small></span></div>
                    <div className="sb-piece is-story"><Img name="flor-rosa" /><b>Chegou a<br />primavera</b></div>
                    <div className="sb-piece is-post"><Img name="flores-banca" /><b>Colhidas<br />hoje cedo.</b></div>
                    <div className="sb-piece is-pack"><Img name="buque-kraft" /><span><FloradaMark /><b>Florada</b></span></div>
                    <div className="sb-piece is-poster">
                        <Img name="florista" />
                        <span><b>Diga com<br />flores.</b><small>Florada</small></span>
                    </div>
                </div>
                <p className="sb-pieces-note">Um briefing, uma identidade, todas as peças.</p>
            </div>
        </section>
    );
}

/* ============ 2. O que é: título que acende com a rolagem e o que dá para criar ============ */

const STATEMENT = "A ferramenta mais completa para criar a sua marca.".split(" ");

const CREATIONS = [
    {
        title: "Logos",
        text: "Símbolo, nome e versões para cada uso.",
        art: <div className="sb-logos"><FloradaMark /><FornoMark /><MareMark /><TracoMark /></div>,
    },
    {
        title: "Branding",
        text: "Paleta, tipografia e regras da marca.",
        art: (
            // svg para as marcas acompanharem os cartões em qualquer recorte da foto
            <svg className="sb-cards" viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice">
                <image href={photo("cartoes")} width="600" height="900" />
                <g transform="translate(206 506) rotate(-3)"><MareMark x="-42" y="-72" width="84" height="84" /><text y="58">Maré</text></g>
                <g transform="translate(414 370) rotate(-20)"><MareMark x="-42" y="-72" width="84" height="84" /><text y="58">Maré</text></g>
            </svg>
        ),
    },
    {
        title: "Artes",
        text: "Cartazes, posts, stories e banners.",
        art: <div className="sb-show"><Img name="show" /><b>Noite<br />Alta</b><small>Festival de música<br />12 e 13 de abril</small></div>,
    },
    {
        title: "Campanhas",
        text: "Todas as peças com a mesma direção.",
        art: <div className="sb-sun"><Img name="moda-sol" /><b>Coleção Sol</b></div>,
    },
];

export function Statement() {
    const ref = useRef(null);
    useScrollProgress(ref, passing, (p) => {
        ref.current.style.setProperty("--lit", (p * (STATEMENT.length + 2)).toFixed(2));
    });
    return (
        <section id="oque" className="w sb-about">
            <div className="sb-about-head">
                <h2 ref={ref}>
                    {STATEMENT.map((word, i) => <span key={i} style={{ "--i": i }}>{word} </span>)}
                </h2>
                <Reveal className="sb-about-text">
                    <p>Conte o que você precisa e receba tudo com a mesma paleta, tipografia e regras de uso, do primeiro post à campanha completa.</p>
                    <p>As variações, os formatos e os ajustes ficam com a MAKIIA. A direção continua sendo sua.</p>
                </Reveal>
            </div>
            <ul className="sb-creations">
                {CREATIONS.map((item, i) => (
                    <Reveal as="li" key={item.title} delay={i * 90}>
                        <div className="sb-creation-art" aria-hidden="true">{item.art}</div>
                        <h3>{item.title}</h3>
                        <p>{item.text}</p>
                    </Reveal>
                ))}
            </ul>
        </section>
    );
}

/* ============ 3. Propósito: peças soltas x mesma identidade ============ */

function Board({ loose = false }) {
    return (
        <div className={`sb-board ${loose ? "is-loose" : ""}`} aria-hidden="true">
            <div className="sb-b-post"><Img name={loose ? "croissant-bandeja" : "croissant-caixa"} /><b>{loose ? "PROMOÇÃO DE PÃES!!!" : "Saiu do forno."}</b></div>
            <div className="sb-b-story"><Img name={loose ? "croissant-vitrine" : "croissant-forno"} /><b>{loose ? "Novidade chegando" : "Croissant de manteiga"}</b></div>
            <div className="sb-b-card">{!loose && <FornoMark />}<b>{loose ? "Padaria forno nove" : "Forno Nove"}</b></div>
            <div className="sb-b-banner"><Img name={loose ? "croissant-massa" : "paes"} /><b>{loose ? "Venha conferir!" : "Pão leva tempo."}</b></div>
        </div>
    );
}

export function Purpose() {
    const ref = useRef(null);
    const inView = useInView(ref, 0.5);
    const [cut, setCut] = useState(88);
    const touched = useRef(false);

    // Ao aparecer, a divisória corre sozinha até o meio para mostrar que dá para arrastar.
    useEffect(() => {
        if (!inView || touched.current) return;
        const target = 46;
        const start = performance.now();
        const duration = prefersReducedMotion() ? 1 : 1500;
        let frame = requestAnimationFrame(function step(now) {
            if (touched.current) return;
            const t = Math.min(1, (now - start) / duration);
            setCut(88 + (target - 88) * (1 - (1 - t) ** 3));
            if (t < 1) frame = requestAnimationFrame(step);
            else touched.current = true;
        });
        return () => cancelAnimationFrame(frame);
    }, [inView]);

    return (
        <section id="proposito" className="w sb-purpose">
            <Reveal className="sb-purpose-text" effect="left">
                <h2>Campanha consistente ao alcance de <span className="gt">todo mundo</span></h2>
                <p>Muita gente tem uma boa ideia e esbarra no mesmo problema: criar uma identidade visual leva tempo e, conforme as peças se multiplicam, a coerência se perde.</p>
                <ul>
                    <li><strong>Menos retrabalho.</strong> Variações e formatos saem da mesma conversa.</li>
                    <li><strong>Campanha coerente.</strong> Cada peça mantém a identidade do projeto.</li>
                    <li><strong>Mais tempo para criar.</strong> Você decide e refina, a MAKIIA cuida do repetitivo.</li>
                </ul>
            </Reveal>
            <Reveal effect="right">
                <div className="sb-compare" ref={ref} style={{ "--cut": `${cut}%` }}>
                    <Board />
                    <div className="sb-compare-before"><Board loose /></div>
                    <span className="sb-compare-label">Peças soltas</span>
                    <span className="sb-compare-label is-after">Mesma identidade</span>
                    <i className="sb-compare-line" aria-hidden="true">
                        <svg viewBox="0 0 24 24"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
                    </i>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={Math.round(cut)}
                        onPointerDown={() => { touched.current = true; }}
                        onChange={(e) => { touched.current = true; setCut(Number(e.target.value)); }}
                        aria-label="Comparar peças soltas com peças da mesma identidade"
                    />
                </div>
            </Reveal>
        </section>
    );
}

/* ============ 4. Para quem é: painéis de foto ============ */

const AUDIENCES = [
    { title: "Designers", photo: "designer", focus: 50, text: "Ganhe velocidade para explorar caminhos e entregar formatos, sem abrir mão da sua direção." },
    { title: "Times de marketing", photo: "equipe", focus: 50, text: "Muitas peças e pouco tempo: mantenha todas no mesmo padrão, mesmo com várias pessoas criando." },
    { title: "Pequenos negócios", photo: "loja-balcao", focus: 58, text: "Ainda não tem identidade visual? Chegue a um resultado profissional apenas conversando." },
];

export function Audience() {
    const [active, setActive] = useState(0);
    return (
        <section id="quem" className="w sb-audience">
            <Reveal as="h2">Para quem cria e para quem <span className="gt">precisa criar</span></Reveal>
            <Reveal className="sb-panels" delay={100}>
                {AUDIENCES.map((item, i) => (
                    <button
                        type="button"
                        key={item.title}
                        className={`sb-panel ${i === active ? "is-open" : ""}`}
                        aria-expanded={i === active}
                        onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
                        onFocus={() => setActive(i)}
                        onClick={() => setActive(i)}
                        style={{ "--focus": `${item.focus}%` }}
                    >
                        <Img name={item.photo} />
                        <span className="sb-panel-text">
                            <strong>{item.title}</strong>
                            <span>{item.text}</span>
                        </span>
                    </button>
                ))}
            </Reveal>
        </section>
    );
}

/* ============ 5. Como usar: os passos correm na horizontal ============ */

const STEPS = [
    {
        title: "Crie sua conta e abra um projeto",
        text: "Cada campanha vira um projeto, com histórico e peças reunidos no mesmo lugar.",
        art: (
            <div className="sb-art-project">
                <div><Img name="praia" /><Img name="rede" /><Img name="quarto" /></div>
                <p><b>Pousada Maré</b><small>Campanha de férias</small></p>
            </div>
        ),
    },
    {
        title: "Conte o briefing",
        text: "Escreva com suas palavras o que precisa: o negócio, o público e o clima que você quer.",
        art: (
            <div className="sb-art-chat">
                <p>Um logo e um cartaz para uma pousada na praia. Algo leve e moderno.</p>
                <p className="is-reply">Boa! O público é mais de casais ou de famílias com crianças?</p>
            </div>
        ),
    },
    {
        title: "Escolha um caminho",
        text: "A MAKIIA mostra alguns conceitos com a mesma base. Fique com o que mais combina com a sua ideia.",
        art: (
            <div className="sb-art-options">
                <span><TracoMark /><b>MARÉ</b></span>
                <span><MareMark /><b>Maré</b></span>
                <span><FornoMark /><b>maré</b></span>
            </div>
        ),
    },
    {
        title: "Refine conversando",
        text: "Peça ajustes como falaria com uma pessoa: deixe mais minimalista, troque a cor, mude o formato.",
        art: (
            <div className="sb-art-refine">
                <div className="sb-refine-piece">
                    <Img name="onda" />
                    <b className="is-before">FÉRIAS NA PRAIA<small>Reserve já! Últimas vagas! Aproveite!</small></b>
                    <b className="is-after">Respire fundo.</b>
                </div>
                <span>Deixe mais minimalista</span>
            </div>
        ),
    },
    {
        title: "Exporte onde precisar",
        text: "Baixe em PNG, SVG ou PDF, nos tamanhos certos para gráfica ou redes sociais.",
        art: <div className="sb-art-export"><Img name="coqueiros" /><div><b>PNG</b><b>SVG</b><b>PDF</b></div></div>,
    },
];

export function Steps() {
    const sectionRef = useRef(null);
    const viewRef = useRef(null);
    const trackRef = useRef(null);
    const [current, setCurrent] = useState(0);

    useScrollProgress(sectionRef, pinned, (p) => {
        const distance = Math.max(0, trackRef.current.scrollWidth - viewRef.current.clientWidth);
        trackRef.current.style.setProperty("--x", `${(-p * distance).toFixed(1)}px`);
        sectionRef.current.style.setProperty("--p", p.toFixed(4));
        setCurrent(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
    });

    return (
        <section id="como" ref={sectionRef} className="sb-steps">
            <div className="sb-steps-pin">
                <div className="w sb-steps-head">
                    <h2>Do briefing ao arquivo final em <span className="gt">cinco passos</span></h2>
                    <div className="sb-steps-progress" aria-hidden="true"><i /></div>
                </div>
                <div className="sb-steps-view" ref={viewRef}>
                    <ol ref={trackRef}>
                        {STEPS.map((step, i) => (
                            <li key={step.title} className={i === current ? "is-current" : undefined}>
                                <div className="sb-step-art" aria-hidden="true">{step.art}</div>
                                <span className="sb-step-number" aria-hidden="true">{i + 1}</span>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}

/* ============ 6. O que criar: uma peça, vários formatos ============ */

const FORMATS = [
    { name: "Post", size: "1080 × 1350 px", ratio: 4 / 5 },
    { name: "Story", size: "1080 × 1920 px", ratio: 9 / 16 },
    { name: "Banner", size: "1920 × 1080 px", ratio: 16 / 9 },
    { name: "Quadrado", size: "1080 × 1080 px", ratio: 1 },
    { name: "Cartaz A3", size: "29,7 × 42 cm", ratio: 297 / 420 },
];

export function Formats() {
    const ref = useRef(null);
    const inView = useInView(ref, 0.4);
    const [active, setActive] = useState(0);
    const [manual, setManual] = useState(false);
    const format = FORMATS[active];

    // Troca sozinho até a pessoa escolher um formato.
    useEffect(() => {
        if (!inView || manual || prefersReducedMotion()) return;
        const timer = setInterval(() => setActive((i) => (i + 1) % FORMATS.length), 2600);
        return () => clearInterval(timer);
    }, [inView, manual]);

    return (
        <section id="criar" className="w sb-formats">
            <Reveal className="sb-formats-stage" effect="left">
                <div className="sb-format-area" ref={ref}>
                    <div className="sb-format" style={{ "--ratio": format.ratio }} aria-hidden="true">
                        <Img name="mostra" />
                        <span><b>Traço,<br />cor e<br />forma.</b><small>Mostra de design</small></span>
                    </div>
                </div>
                <p>{format.size}</p>
            </Reveal>
            <Reveal className="sb-formats-text" effect="right">
                <h2>Uma peça para <span className="gt">cada canal</span></h2>
                <p>A mesma arte se adapta a cada formato sem perder a identidade. Você também pode criar versões da peça e descobrir qual funciona melhor.</p>
                <div className="sb-format-buttons" role="group" aria-label="Escolher o formato da peça">
                    {FORMATS.map((item, i) => (
                        <button
                            type="button"
                            key={item.name}
                            className={i === active ? "is-active" : undefined}
                            aria-pressed={i === active}
                            onClick={() => { setActive(i); setManual(true); }}
                        >
                            {item.name}
                        </button>
                    ))}
                </div>
                <p className="sb-formats-files">Exporte em PNG, SVG ou PDF.</p>
            </Reveal>
        </section>
    );
}

/* ============ 7. Boas práticas: um briefing por partes ============ */

const TIPS = [
    { title: "Diga do que se trata", text: "Conte o objetivo e com quem a campanha fala.", example: "Lançamento do café gelado para universitários." },
    { title: "Descreva o clima", text: "Use palavras como quente, sério, divertido ou minimalista.", example: "Algo leve, com cores quentes e bem-humorado." },
    { title: "Peça uma coisa por vez", text: "Comece pelo logo e depois avance para cartazes e posts.", example: "Primeiro o logo. Depois, um post de lançamento." },
    { title: "Refine em frases curtas", text: "Pequenos ajustes funcionam melhor do que recomeçar.", example: "Aumente o título e troque o fundo para creme." },
];

export function Briefing() {
    const [active, setActive] = useState(0);
    const part = (i) => <mark className={i === active ? "is-active" : undefined}>{TIPS[i].example}</mark>;

    return (
        <section id="briefing" className="w sb-briefing">
            <Reveal as="h2">Como escrever um <span className="gt">bom briefing</span></Reveal>
            <div className="sb-briefing-layout">
                <ol className="sb-tips">
                    {TIPS.map((tip, i) => (
                        <Reveal as="li" key={tip.title} delay={i * 80}>
                            <button
                                type="button"
                                className={i === active ? "is-active" : undefined}
                                aria-pressed={i === active}
                                onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
                                onFocus={() => setActive(i)}
                                onClick={() => setActive(i)}
                            >
                                <strong>{tip.title}</strong>
                                <span>{tip.text}</span>
                            </button>
                        </Reveal>
                    ))}
                </ol>
                <Reveal className="sb-chat" effect="right">
                    <p className="sb-chat-me">{part(0)} {part(1)} {part(2)}</p>
                    <div className="sb-chat-reply">
                        <p>Pronto! Aqui está o post de lançamento:</p>
                        <div className={`sb-chat-piece ${active === 3 ? "is-refined" : ""}`} aria-hidden="true">
                            <Img name="cafe-gelado" />
                            <b>Gelado até<br />a última prova.</b>
                        </div>
                    </div>
                    <p className="sb-chat-me">{part(3)}</p>
                </Reveal>
            </div>
        </section>
    );
}
