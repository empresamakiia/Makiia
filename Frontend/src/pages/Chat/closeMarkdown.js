/**
 * Fecha a formatação que ainda está pela metade enquanto a resposta é escrita.
 * Sem isso, "**Rei do" apareceria com os asteriscos até chegar o "**" final.
 */
export function closeMarkdown(text) {
  // Dentro de um bloco de código aberto (```), asterisco é texto comum.
  if ((text.match(/^\s*```/gm) || []).length % 2) return text;

  const start = text.lastIndexOf("\n") + 1;
  const before = text.slice(0, start);
  // Marcador solto no fim da linha: ainda não dá para saber o que ele abre.
  let line = text.slice(start).replace(/(^|[\s("“])[*_`]+$/, "$1");
  // Um "-" sozinho viraria sublinhado de título da linha de cima até o item chegar.
  if (/^\s*[-=]+\s*$/.test(line)) return before;

  if ((line.match(/`/g) || []).length % 2) return `${before}${line}\``;

  // Ignora o que está em `código` e o "* " de item de lista.
  const plain = line.replace(/`[^`]*`/g, "").replace(/^\s*\*\s/, "");
  const open = [];
  for (const { 0: mark, index } of plain.matchAll(/\*+/g)) {
    const atEnd = index + mark.length === plain.length;
    let rest = mark.length;
    while (rest > 0) {
      const last = open.at(-1);
      if (last && last.length <= rest) {
        open.pop();
        rest -= last.length;
      } else {
        const next = rest >= 2 ? "**" : "*";
        // "**texto*": metade do fechamento já chegou, falta só um asterisco.
        if (last === "**" && next === "*" && atEnd) {
          return `${before}${line}*`;
        }
        open.push(next);
        rest -= next.length;
      }
    }
  }
  if (!open.length) return before + line;
  line = line.trimEnd(); // "**Rei do **" não é negrito: o fechamento precisa encostar no texto
  return before + line + open.reverse().join("");
}
