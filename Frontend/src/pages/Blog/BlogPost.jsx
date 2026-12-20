import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import initLanding from "../Home/Main.js";
import SiteNav from "../../components/SiteNav/SiteNav.jsx";
import SiteFooter from "../../components/SiteFooter/SiteFooter.jsx";
import CampaignCta from "../../components/CampaignCta/CampaignCta.jsx";
import PostCard from "./PostCard.jsx";
import Reveal from "../../components/Reveal/Reveal.jsx";
import useCopy from "./useCopy.js";
import { blogPhoto } from "./photos.js";
import { getPost } from "./posts.js";
import "../Home/Home.css";
import "./Blog.css";
import "./BlogPost.css";

/** Texto com destaque opcional no começo: "texto" ou ["destaque", "texto"]. */
function Item({ value }) {
    return Array.isArray(value) ? <><strong>{value[0]}</strong> {value[1]}</> : value;
}

function Figure({ name, alt, caption }) {
    return (
        <Reveal as="figure" effect="photo" className="post-figure">
            <div className="reveal-photo">
                <img src={blogPhoto(name)} alt={alt} loading="lazy" decoding="async" />
            </div>
            <figcaption>{caption}</figcaption>
        </Reveal>
    );
}

/** Um bloco do texto (os tipos estão descritos em posts.js). */
function Block({ block }) {
    if (block.p) return <Reveal as="p">{block.p}</Reveal>;
    if (block.quote) return <Reveal as="blockquote" effect="left">{block.quote}</Reveal>;
    if (block.list) {
        return <ul className="post-list">{block.list.map((item, i) => <Reveal as="li" key={i} delay={i * 60}><Item value={item} /></Reveal>)}</ul>;
    }
    if (block.steps) {
        return <ol className="post-steps">{block.steps.map((item, i) => <Reveal as="li" key={i} delay={i * 60}><div><Item value={item} /></div></Reveal>)}</ol>;
    }
    if (block.figure) return <Figure name={block.figure} alt={block.alt} caption={block.caption} />;
    if (block.figures) {
        return (
            <div className="post-figures">
                {block.figures.map((item) => <Figure key={item.photo} name={item.photo} alt={item.alt} caption={item.caption} />)}
            </div>
        );
    }
    if (block.compare) {
        return (
            <div className="post-compare">
                <Reveal effect="left"><b>Evite</b><p>{block.compare.bad}</p></Reveal>
                <Reveal effect="right" className="is-good"><b>Prefira</b><p>{block.compare.good}</p></Reveal>
            </div>
        );
    }
    if (block.table) {
        return (
            <Reveal className="post-table">
                <table>
                    <thead><tr>{block.table.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
                    <tbody>{block.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
                </table>
            </Reveal>
        );
    }
    return null;
}

/** Índice lateral, com a parte que está sendo lida em destaque. */
function Contents({ sections }) {
    const [current, setCurrent] = useState(0);
    useEffect(() => {
        const update = () => {
            const tops = sections.map((_, i) => document.getElementById(`parte-${i + 1}`).getBoundingClientRect().top);
            const passed = tops.filter((top) => top < window.innerHeight * 0.4).length;
            setCurrent(Math.max(0, passed - 1));
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, [sections]);

    return (
        <nav className="post-contents" aria-label="Nesta matéria">
            <h2>Nesta matéria</h2>
            <ol>
                {sections.map((section, i) => (
                    <li key={section.title}>
                        <a href={`#parte-${i + 1}`} aria-current={i === current ? "true" : undefined}>{section.title}</a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}

function Article({ post }) {
    const [copied, copy] = useCopy();
    return (
        <>
            <article>
                <header className="w post-header">
                    <p className="blog-meta rv">
                        <a href="/blog">Blog</a>
                        <a href={`/blog?tema=${post.category}#materias`}><b>{post.category}</b></a>
                        {post.minutes} min de leitura
                    </p>
                    <h1 data-split>{post.title}</h1>
                    <p className="post-summary rv" style={{ "--d": ".2s" }}>{post.summary}</p>
                </header>

                <Reveal effect="photo" className="w post-cover">
                    <div className="reveal-photo">
                        <img src={blogPhoto(post.cover)} alt={post.coverAlt} data-speed="0.07" />
                    </div>
                </Reveal>

                <div className="w post-layout">
                    <Contents sections={post.sections} />
                    <div className="post-body">
                        <Reveal className="post-takeaways">
                            <h2>Em resumo</h2>
                            <ul>{post.takeaways.map((text) => <li key={text}>{text}</li>)}</ul>
                        </Reveal>

                        {post.sections.map((section, i) => (
                            <section key={section.title} id={`parte-${i + 1}`}>
                                <Reveal as="h2">{section.title}</Reveal>
                                {section.blocks.map((block, j) => <Block key={j} block={block} />)}
                            </section>
                        ))}

                        <Reveal className="post-prompt">
                            <h2>Faça agora</h2>
                            <p>Copie este pedido, troque o que está entre colchetes e envie no chat da MAKIIA.</p>
                            <blockquote>{post.prompt}</blockquote>
                            <div className="post-prompt-actions">
                                <button type="button" className="btn pri" onClick={() => copy(post.prompt)}>
                                    {copied ? "Copiado" : "Copiar pedido"}
                                </button>
                                <a className="btn" href="/chat">Abrir o chat</a>
                            </div>
                            <p className="blog-visually-hidden" role="status">{copied && "Pedido copiado"}</p>
                        </Reveal>
                    </div>
                </div>
            </article>

            <section className="w post-related" aria-labelledby="post-related-title">
                <Reveal as="h2" id="post-related-title">Continue lendo</Reveal>
                <ul className="blog-grid">
                    {post.related.map((id, i) => <Reveal as="li" key={id} delay={i * 90}><PostCard post={getPost(id)} /></Reveal>)}
                </ul>
            </section>

            <CampaignCta />
        </>
    );
}

/** Página de uma matéria (/blog/:id). */
export default function BlogPost() {
    const { id } = useParams();
    const post = getPost(id);

    useEffect(() => initLanding(), []);
    useEffect(() => {
        document.title = `${post ? post.title : "Matéria não encontrada"} | MAKIIA`;
    }, [post]);
    // O navegador procura o #trecho do endereço antes de a página ser montada; aqui ela já existe.
    useEffect(() => { document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, []);

    return (
        <div className="blog-page">
            <canvas id="bg" aria-hidden="true" />
            <div className="grid-bg" aria-hidden="true" />
            <div id="cursor" aria-hidden="true" />
            <div className="progress" aria-hidden="true"><i /></div>

            <SiteNav active="/blog" />
            <main id="top">
                {post ? <Article post={post} /> : (
                    <div className="w post-missing">
                        <h1>Não encontramos esta matéria</h1>
                        <p>O endereço pode ter mudado. As outras matérias continuam no blog.</p>
                        <a className="btn pri" href="/blog">Ver o blog</a>
                    </div>
                )}
            </main>
            <SiteFooter />
        </div>
    );
}
