/*
 * Planos: os cards entram pelas laterais acompanhando a rolagem.
 * Desktop: Grátis vem da esquerda, Pro sobe do centro, Equipe vem da direita.
 * Celular (cards em coluna): alternam esquerda e direita.
 * Usa as propriedades `translate`, `rotate` e `scale` (e não `transform`), para não
 * brigar com os efeitos de hover que já existem nos cards.
 */
export default function initPlansMotion() {
  const wrap = document.querySelector("#planos .pr");
  if (!wrap || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => { };

  const cards = [...wrap.children];
  const narrow = window.matchMedia("(max-width: 900px)");
  let frame = 0;

  const update = () => {
    frame = 0;
    const vh = window.innerHeight || 1;
    const reach = Math.min(window.innerWidth * 0.55, 720);
    cards.forEach((card, i) => {
      const r = card.getBoundingClientRect();
      // 0 quando o card começa a aparecer; 1 quando chega a ~55% da tela
      const raw = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.5)));
      const p = 1 - Math.pow(1 - raw, 3); // desacelera no fim
      const dir = narrow.matches ? (i % 2 ? 1 : -1) : i === 0 ? -1 : i === cards.length - 1 ? 1 : 0;
      const rest = 1 - p;
      card.style.translate = dir ? `${(rest * dir * reach).toFixed(1)}px 0` : `0 ${(rest * 140).toFixed(1)}px`;
      card.style.rotate = `${(rest * dir * -7).toFixed(2)}deg`;
      card.style.scale = dir ? "" : `${(0.88 + p * 0.12).toFixed(3)}`;
      card.style.opacity = `${(0.15 + p * 0.85).toFixed(3)}`;
    });
  };

  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (frame) cancelAnimationFrame(frame);
    cards.forEach(card => {
      card.style.translate = card.style.rotate = card.style.scale = card.style.opacity = "";
    });
  };
}
