import { useEffect, useRef, useState } from "react";
import "./Reveal.css";

/**
 * Faz o conteúdo surgir quando entra na tela. Diferente do `.rv` da Home, funciona também
 * com itens criados depois que a página abriu (filtro, "mostrar mais").
 * effect: "up" (sobe), "left" / "right" (vem do lado), "photo" (a foto se abre)
 */
export default function Reveal({ as: Tag = "div", effect = "up", delay = 0, className = "", style, children, ...rest }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(() => typeof IntersectionObserver === "undefined");

    useEffect(() => {
        if (shown) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setShown(true);
        }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [shown]);

    return (
        <Tag
            ref={ref}
            className={`reveal is-${effect}${shown ? " is-in" : ""} ${className}`}
            style={{ ...style, "--delay": `${delay}ms` }}
            {...rest}
        >
            {children}
        </Tag>
    );
}
