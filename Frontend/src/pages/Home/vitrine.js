/*
 * Fotos reais da vitrine (opcionais).
 * Coloque os arquivos em src/assets/vitrine/ com os nomes abaixo (.jpg, .png ou .webp).
 * Enquanto uma foto não existir, a peça usa a ilustração feita em código.
 * Instruções e prompts para gerar as fotos: src/assets/vitrine/LEIA-ME.md
 */
const files = import.meta.glob("../../assets/vitrine/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });

const byName = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase();
  byName[name] = url;
}

/** URL da foto com esse nome, ou null se ela ainda não foi colocada na pasta. */
export function photo(name) {
  return byName[name] || null;
}
