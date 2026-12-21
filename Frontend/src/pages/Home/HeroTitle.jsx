import { useEffect, useState } from "react";

/*
 * Título do hero digitado letra por letra, com cada letra surgindo suavemente.
 * - O texto completo fica invisível por baixo e reserva o espaço: a página não "pula".
 * - Leitores de tela recebem a frase inteira (aria-label); as letras animadas ficam escondidas deles.
 * - Com "reduzir movimento", aparece pronto.
 */
const LINES = [
  [{ text: "Sua campanha, criada " }],
  [{ text: "na velocidade da " }, { text: "ideia", grad: true }],
];
const FULL = LINES.map(l => l.map(p => p.text).join("")).join("").trim();
const TOTAL = LINES.reduce((n, l) => n + l.reduce((m, p) => m + p.text.length, 0), 0);
const CHARS = LINES.flatMap(l => l.flatMap(p => [...p.text]));

function prefersReduced() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/* ritmo de quem digita: pausa depois de vírgula, um respiro entre palavras, letras quase constantes */
function delayAfter(index) {
  if (index === 0) return 600;
  const prev = CHARS[index - 1];
  if (prev === ",") return 260;
  if (prev === " ") return 90 + Math.random() * 40;
  return 55 + Math.random() * 35;
}

export default function HeroTitle() {
  const [count, setCount] = useState(() => (prefersReduced() ? TOTAL : 0));
  const done = count >= TOTAL;

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setCount(c => c + 1), delayAfter(count));
    return () => clearTimeout(t);
  }, [count, done]);

  // Monta as letras já digitadas, trecho por trecho, e marca onde fica o cursor.
  const typed = [];
  let index = 0;
  let caretPlaced = false;
  for (const line of LINES) {
    const parts = [];
    for (const p of line) {
      const chars = [];
      for (const ch of p.text) {
        if (index < count) chars.push({ ch, i: index });
        index++;
      }
      const caret = !caretPlaced && (index >= count);
      if (caret) caretPlaced = true;
      parts.push({ ...p, chars, caret });
    }
    typed.push(parts);
  }

  return (
    <h1 className="ht" aria-label={FULL}>
      <span className="ht-ghost" aria-hidden="true">
        {LINES.map((line, i) => (
          <span className="ht-line" key={i}>
            {line.map((p, j) => <span key={j} className={p.grad ? "gt" : undefined}>{p.text}</span>)}
          </span>
        ))}
      </span>
      <span className="ht-typed" aria-hidden="true">
        {typed.map((line, i) => (
          <span className="ht-line" key={i}>
            {line.map((p, j) => (
              <span key={j}>
                <span className={p.grad ? "gt" : undefined}>
                  {p.chars.map(c => <span key={c.i} className="ht-ch">{c.ch}</span>)}
                </span>
                {p.caret && <i className={`ht-caret ${done ? "is-done" : ""}`} />}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}
