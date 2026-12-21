import { memo, useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { closeMarkdown } from "./closeMarkdown";
import "./AssistantText.css";

const FRAME_MS = 32;
const PLUGINS = [remarkGfm];
// Imagem de endereço externo não é carregada: o texto da IA não deve abrir sites sozinho.
const BLOCKED = ["img"];
const COMPONENTS = {
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  h1: "h3",
  h2: "h3",
  h3: "h4",
  h4: "h5",
  // A tabela rola dentro da própria caixa, sem alargar a página no celular.
  table: ({ children }) => <div className="mk-md-table"><table>{children}</table></div>,
};

const Formatted = memo(function Formatted({ text }) {
  return (
    <Markdown remarkPlugins={PLUGINS} disallowedElements={BLOCKED} components={COMPONENTS}>
      {text}
    </Markdown>
  );
});

/** Resposta da IA com a formatação (negrito, títulos, listas, tabelas). */
export function AssistantText({ text, children }) {
  return (
    <div className="mk-answer mk-md">
      <Formatted text={text} />
      {children}
    </div>
  );
}

/**
 * Resposta que está chegando. A IA envia blocos de tamanho irregular; aqui eles são
 * mostrados em ritmo contínuo, acelerando quando há muito texto na fila.
 */
export function StreamingText({ text, done, onProgress, children }) {
  const [shown, setShown] = useState(0);
  const target = useRef(text);
  const progress = useRef(onProgress);
  useEffect(() => { target.current = text; progress.current = onProgress; });

  const finished = done && shown >= text.length;
  useEffect(() => {
    if (finished) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setInterval(() => {
      setShown((current) => {
        const missing = target.current.length - current;
        if (missing <= 0) return current;
        return calm ? target.current.length : current + Math.max(2, Math.ceil(missing / 14));
      });
    }, FRAME_MS);
    return () => clearInterval(timer);
  }, [finished]);

  useEffect(() => { progress.current?.(); }, [shown, finished]);

  return (
    <div className="mk-answer mk-md" aria-busy={!finished}>
      <Formatted text={finished ? text : closeMarkdown(text.slice(0, shown))} />
      {finished && children}
    </div>
  );
}
