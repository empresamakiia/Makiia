import { useEffect, useState } from "react";

/** true enquanto o elemento estiver visível (por padrão, 35% dele na tela). */
export default function useInView(ref, threshold = 0.35) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}

/** true se a pessoa pediu ao sistema para reduzir animações. */
export function prefersReducedMotion() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Executa um roteiro de animação (função async) enquanto `active` for true.
 * O roteiro recebe `wait(ms)`, que é interrompido quando `active` vira false ou o componente sai.
 */
export function useScript(active, script) {
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timers = new Set();
    const wait = (ms) => new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (cancelled) reject(new Error("cancelado")); else resolve();
      }, ms);
      timers.add(t);
    });
    script(wait, () => cancelled).catch(() => { /* interrompido: tudo certo */ });
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // o roteiro é fixo; só `active` controla quando começa e para
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}
