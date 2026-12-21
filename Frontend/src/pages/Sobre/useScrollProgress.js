import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../Home/useInView.js";

/** Cena presa na tela (sticky): vai de 0 a 1 enquanto a seção alta passa. */
export const pinned = (rect, height) => -rect.top / Math.max(1, rect.height - height);

/** Trecho comum: vai de 0 (entrando por baixo) a 1 (o fim chega perto do meio da tela). */
export const passing = (rect, height) => (height * 0.85 - rect.top) / (rect.height + height * 0.3);

/**
 * Chama `onProgress` com um número de 0 a 1 conforme a rolagem.
 * Com "reduzir movimento" ligado no sistema, chama uma vez com 1 (estado final).
 */
export default function useScrollProgress(ref, measure, onProgress) {
    const callback = useRef(onProgress);
    useEffect(() => { callback.current = onProgress; });

    useEffect(() => {
        if (prefersReducedMotion()) {
            callback.current(1);
            return;
        }
        let frame = 0;
        const update = () => {
            frame = 0;
            const progress = measure(ref.current.getBoundingClientRect(), window.innerHeight);
            callback.current(Math.min(1, Math.max(0, progress)));
        };
        const request = () => { frame ||= requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", request, { passive: true });
        window.addEventListener("resize", request);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", request);
            window.removeEventListener("resize", request);
        };
    }, [ref, measure]);
}
