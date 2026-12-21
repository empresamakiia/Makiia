import { useEffect, useMemo, useRef, useState } from "react";
import initLanding from "../Home/Main.js";
import SiteNav from "../../components/SiteNav/SiteNav.jsx";
import SiteFooter from "../../components/SiteFooter/SiteFooter.jsx";
import PostCard from "./PostCard.jsx";
import Reveal from "../../components/Reveal/Reveal.jsx";
import useCopy from "./useCopy.js";
import { blogPhoto } from "./photos.js";
import posts, { CATEGORIES, getPost, HIGHLIGHTS, PALETTES, TRAIL } from "./posts.js";
import "../Home/Home.css";
import "./Blog.css";

const highlights = HIGHLIGHTS.map(getPost);
const trail = TRAIL.map((step) => ({ ...step, post: getPost(step.id) }));

// Na lista, primeiro as matérias que ainda não apareceram na página.
const trailIds = TRAIL.map((step) => step.id);
const library = [
    ...posts.filter((post) => !HIGHLIGHTS.includes(post.id) && !trailIds.includes(post.id)),
    ...trail.map((step) => step.post),
    ...highlights,
];
const FIRST_PAGE = 7;

const normalize = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Trilha de leitura: o texto fica parado enquanto as matérias passam ao lado. */
function Trail() {
    const listRef = useRef(null);
    const lineRef = useRef(null);
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const middle = window.innerHeight / 2;
            const items = [...listRef.current.children].map((item) => item.getBoundingClientRect());
            const distances = items.map((rect) => Math.abs(rect.top + rect.height / 2 - middle));
            setCurrent(distances.indexOf(Math.min(...distances)));
            const start = items[0].top + items[0].height / 2;
            const end = items.at(-1).top + items.at(-1).height / 2;
            const progress = end > start ? Math.min(1, Math.max(0, (middle - start) / (end - start))) : 0;
            lineRef.current.style.transform = `scaleX(${progress})`;
        };
        const onScroll = () => { frame ||= requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    const total = trail.reduce((sum, step) => sum + step.post.minutes, 0);

    return (
        <section className="blog-trail w" aria-labelledby="blog-trail-title">
            <div className="blog-trail-side">
                <Reveal effect="left">
                    <h2 id="blog-trail-title">Sua primeira campanha, em <span className="gt">cinco leituras</span></h2>
                    <p>Do pedido escrito ao arquivo no tamanho certo. Leia na ordem: cada matéria prepara a próxima.</p>
                    <div className="blog-trail-progress" aria-hidden="true">
                        <i ref={lineRef} />
                    </div>
                    <p className="blog-trail-count">
                        <span aria-hidden="true">{current + 1} de {trail.length}</span>
                        <span>{total} minutos no total</span>
                    </p>
                    <a className="btn pri" href={`/blog/${trail[0].id}`}>Começar pela primeira</a>
                </Reveal>
            </div>
            <ol className="blog-trail-list" ref={listRef}>
                {trail.map(({ post, gain }, i) => (
                    <li key={post.id} className={i === current ? "is-current" : undefined}>
                        <Reveal effect="photo">
                            <a className="blog-trail-item" href={`/blog/${post.id}`}>
                                <span className="blog-trail-photo reveal-photo">
                                    <img src={blogPhoto(post.cover)} alt="" loading="lazy" decoding="async" />
                                </span>
                                <span className="blog-trail-text">
                                    <span className="blog-trail-number" aria-hidden="true">{i + 1}</span>
                                    <strong>{post.title}</strong>
                                    <span>{gain}</span>
                                    <small>{post.minutes} min de leitura</small>
                                </span>
                            </a>
                        </Reveal>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function Library() {
    const [category, setCategory] = useState(() => {
        const theme = new URLSearchParams(window.location.search).get("tema");
        return CATEGORIES.includes(theme) ? theme : "Todos";
    });
    const [search, setSearch] = useState("");
    const [showAll, setShowAll] = useState(false);

    const found = useMemo(() => {
        const term = normalize(search.trim());
        return library.filter((post) =>
            (category === "Todos" || post.category === category) &&
            normalize(`${post.title} ${post.summary} ${post.category}`).includes(term));
    }, [category, search]);

    const filtering = category !== "Todos" || search.trim() !== "";
    const visible = filtering || showAll ? found : found.slice(0, FIRST_PAGE);
    const countOf = (name) => (name === "Todos" ? posts : posts.filter((post) => post.category === name)).length;

    return (
        <section className="blog-library w" id="materias" aria-labelledby="blog-library-title">
            <Reveal className="blog-library-head">
                <h2 id="blog-library-title">Todas as matérias</h2>
                <label className="blog-search">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 5 5" /></svg>
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por assunto" aria-label="Buscar no blog" />
                </label>
            </Reveal>
            <Reveal className="blog-filters" role="group" aria-label="Filtrar por tema" delay={80}>
                {["Todos", ...CATEGORIES].map((name) => (
                    <button
                        type="button"
                        key={name}
                        className={`blog-filter${category === name ? " is-active" : ""}`}
                        aria-pressed={category === name}
                        onClick={() => setCategory(name)}
                    >
                        {name} <small>{countOf(name)}</small>
                    </button>
                ))}
            </Reveal>

            <p className="blog-visually-hidden" role="status">
                {found.length} {found.length === 1 ? "matéria encontrada" : "matérias encontradas"}
            </p>

            {found.length > 0 ? (
                // A chave recria os cartões a cada filtro, para eles surgirem de novo
                <ul className={`blog-grid${filtering ? "" : " is-mosaic"}`} key={`${category}-${filtering}`}>
                    {visible.map((post, i) => (
                        <Reveal as="li" key={post.id} delay={(i % 3) * 90}><PostCard post={post} /></Reveal>
                    ))}
                </ul>
            ) : (
                <div className="blog-empty">
                    <p>Nenhuma matéria sobre “{search.trim()}”{category !== "Todos" && ` em ${category}`}.</p>
                    <button className="btn" type="button" onClick={() => { setCategory("Todos"); setSearch(""); }}>Ver todas</button>
                </div>
            )}

            {visible.length < found.length && (
                <div className="blog-more">
                    <button className="btn" type="button" onClick={() => setShowAll(true)}>
                        Mostrar mais {found.length - visible.length}
                    </button>
                </div>
            )}
        </section>
    );
}

function Palettes() {
    const [copied, copy] = useCopy();
    return (
        <section className="blog-palettes w" aria-labelledby="blog-palettes-title">
            <Reveal className="blog-palettes-head">
                <h2 id="blog-palettes-title">Paletas que saíram de <span className="gt">fotos</span></h2>
                <p>Clique em uma cor para copiar o código. Para montar a sua, veja <a href="/blog/paleta">como escolher a paleta da campanha</a>.</p>
            </Reveal>
            <ul className="blog-palette-list">
                {PALETTES.map((palette, i) => (
                    <Reveal as="li" key={palette.name} className="blog-palette" delay={i * 120}>
                        <div className="blog-palette-photo">
                            <img src={blogPhoto(palette.photo)} alt={palette.alt} loading="lazy" decoding="async" data-speed="0.06" />
                        </div>
                        <div className="blog-swatches">
                            {palette.colors.map((color, j) => (
                                <button
                                    type="button"
                                    key={color}
                                    style={{ "--color": color, "--i": j }}
                                    onClick={() => copy(color)}
                                    aria-label={`Copiar a cor ${color}`}
                                >
                                    <span>{copied === color ? "Copiado" : color}</span>
                                </button>
                            ))}
                        </div>
                        <h3>{palette.name}</h3>
                        <p>{palette.use}</p>
                    </Reveal>
                ))}
            </ul>
            <p className="blog-visually-hidden" role="status">{copied && `Cor ${copied} copiada`}</p>
        </section>
    );
}

function Newsletter() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        // TODO: enviar para o back-end quando existir uma rota de inscrição.
        setMessage("As inscrições ainda não abriram. Seu e-mail não foi salvo.");
    }

    return (
        <section className="blog-newsletter-section w">
            <div data-grow="0.92">
                <div className="blog-newsletter">
                    <img src={blogPhoto("consistencia-papelaria")} alt="" loading="lazy" decoding="async" data-speed="0.06" />
                    <div className="blog-newsletter-content">
                        <h2>Uma boa leitura no seu e-mail</h2>
                        <p>Ideias, referências e novidades sobre campanhas e criatividade. Sem spam.</p>
                        <form onSubmit={handleSubmit} className="blog-subscribe">
                            <label className="blog-visually-hidden" htmlFor="blog-email">Seu e-mail</label>
                            <input id="blog-email" type="email" required placeholder="Seu melhor e-mail" value={email} onChange={(e) => { setEmail(e.target.value); setMessage(""); }} />
                            <button type="submit" className="btn pri">Quero receber</button>
                        </form>
                        <p className="blog-form-message" role="status">{message}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default function Blog() {
    useEffect(() => initLanding(), []);
    useEffect(() => { document.title = "Blog | MAKIIA"; }, []);
    // O navegador procura o #trecho do endereço antes de a página ser montada; aqui ela já existe.
    useEffect(() => { document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, []);

    return <div className="blog-page">
        <canvas id="bg" aria-hidden="true" />
        <div className="grid-bg" aria-hidden="true" />
        <div id="cursor" aria-hidden="true" />
        <div className="progress" aria-hidden="true"><i /></div>

        <SiteNav active="/blog" />

        <main id="top">
            <header className="w hero blog-hero">
                <span className="pill rv"><b>BLOG</b>O universo criativo da MAKIIA</span>
                <h1 data-split>Ideias que inspiram. <span className="gt">Campanhas que ficam.</span></h1>
                <p className="rv" style={{ "--d": ".25s" }}>Branding, design e criatividade em matérias curtas, com exemplos prontos para usar no seu negócio.</p>
            </header>

            <section className="blog-highlights w" aria-label="Destaques">
                {highlights.map((post, i) => (
                    <Reveal key={post.id} effect="photo" delay={i * 140} className={i === 0 ? "is-cover" : ""}>
                        <a className="blog-highlight reveal-photo" href={`/blog/${post.id}`}>
                            <img src={blogPhoto(post.cover)} alt="" decoding="async" data-speed="0.05" />
                            <span className="blog-highlight-text">
                                <span className="blog-meta"><b>{post.category}</b>{post.minutes} min de leitura</span>
                                <strong>{post.title}</strong>
                                {i === 0 && <span className="blog-highlight-summary">{post.summary}</span>}
                            </span>
                        </a>
                    </Reveal>
                ))}
            </section>

            <Trail />
            <Library />
            <Palettes />
            <Newsletter />
        </main>

        <SiteFooter active="/blog" />
    </div>;
}
