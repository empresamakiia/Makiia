/* Símbolos das marcas fictícias da página Sobre. A cor vem do texto em volta (currentColor). */

const Mark = ({ children, ...props }) => (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" {...props}>{children}</svg>
);

/** Florada: flor de seis pétalas. */
export const FloradaMark = (props) => (
    <Mark {...props}>
        {[0, 60, 120, 180, 240, 300].map((angle) => (
            <path key={angle} d="M24 20.5C18.5 15 18.5 6 24 2c5.5 4 5.5 13 0 18.5Z" transform={`rotate(${angle} 24 24)`} />
        ))}
    </Mark>
);

/** Forno Nove: arcos de um forno a lenha. */
export const FornoMark = (props) => (
    <Mark {...props}>
        <path d="M3 41V25a21 21 0 0 1 42 0v16h-7V25a14 14 0 0 0-28 0v16Z" />
        <path d="M15 41V26a9 9 0 0 1 18 0v15Z" />
    </Mark>
);

/** Pousada Maré: sol baixando entre ondas. */
export const MareMark = (props) => (
    <Mark {...props}>
        <path d="M8 24a16 16 0 0 1 32 0Z" />
        <path
            d="M4 31q5-4 10 0t10 0 10 0 10 0M10 39q3.5-3 7 0t7 0 7 0 7 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
        />
    </Mark>
);

/** Traço: círculo, quadrado e quarto de círculo. */
export const TracoMark = (props) => (
    <Mark {...props}>
        <circle cx="13" cy="13" r="10" />
        <path d="M26 3h19v20H26ZM3 45a20 20 0 0 1 20-20v20Z" />
        <path d="M26 25h19a19 20 0 0 1-19 20Z" opacity=".55" />
    </Mark>
);
