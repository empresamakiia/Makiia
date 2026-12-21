import { useEffect, useRef, useState } from "react";

/** Copia um texto e informa, por 2 segundos, qual foi copiado: [copiado, copiar]. */
export default function useCopy() {
    const [copied, setCopied] = useState(null);
    const timer = useRef(0);
    useEffect(() => () => clearTimeout(timer.current), []);

    async function copy(text) {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            return; // sem permissão: o texto continua na tela para copiar à mão
        }
        setCopied(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(null), 2000);
    }
    return [copied, copy];
}
