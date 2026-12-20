import { useEffect, useRef, useState } from "react";
import { photo } from "../Home/vitrine.js";
import useInView, { prefersReducedMotion } from "../Home/useInView.js";
import "./IdeaMosaic.css";

const COLS = 7;
const ROWS = 5;
const PHOTOS = ["gelato-principal", "folhas", "cafe-forte", "tenis"];
// Formas possíveis de cada peça (border-radius)
const SHAPES = ["0%", "50%", "50% 0 50% 50%", "100% 0 0 0", "0 100% 0 0", "50% 50% 0 0", "50% 0 50% 0", "0 50% 0 50%", "0 0 0 100%"];

// As quatro colunas de baixo à esquerda ficam livres para o texto.
const TILES = Array.from({ length: COLS * ROWS }, (_, i) => ({ col: i % COLS, row: Math.floor(i / COLS) }))
    .filter(({ col, row }) => !(col < 4 && row > 2));

/** Sorteio repetível: a mesma peça na mesma rodada tem sempre a mesma forma. */
function shapeOf(col, row, round) {
    const n = Math.sin(col * 12.9898 + row * 78.233 + round * 37.719) * 43758.5453;
    return SHAPES[Math.floor((n - Math.floor(n)) * SHAPES.length)];
}

/** Uma peça: some, troca de foto e de forma, e volta. `delay` faz a troca se espalhar em onda. */
function Tile({ col, row, round, delay }) {
    const [shown, setShown] = useState(round);
    useEffect(() => {
        if (shown === round) return;
        const timer = setTimeout(() => setShown(round), delay + 240);
        return () => clearTimeout(timer);
    }, [shown, round, delay]);
    const changing = shown !== round;

    return (
        <span className="im-tile" data-col={col} data-row={row} style={{ gridColumn: col + 1, gridRow: row + 1 }}>
            <span
                className="im-shape"
                style={{
                    borderRadius: shapeOf(col, row, shown),
                    transform: changing ? "scale(0)" : undefined,
                    transitionDelay: changing ? `${delay}ms` : "0ms",
                }}
            >
                <img
                    src={photo(PHOTOS[shown % PHOTOS.length])}
                    alt=""
                    draggable="false"
                    style={{ width: `${COLS * 100}%`, height: `${ROWS * 100}%`, left: `${-col * 100}%`, top: `${-row * 100}%` }}
                />
            </span>
        </span>
    );
}

/**
 * Card "Uma ideia. Mil formas.": uma foto recortada em peças. As peças fogem do mouse,
 * e cada clique (ou alguns segundos parado) cria outra composição.
 */
export default function IdeaMosaic() {
    const ref = useRef(null);
    const inView = useInView(ref, 0.3);
    const [hovering, setHovering] = useState(false);
    const [{ round, origin }, setScene] = useState({ round: 0, origin: { col: 6, row: 0 } });

    useEffect(() => {
        if (!inView || hovering || prefersReducedMotion()) return;
        const timer = setInterval(() => setScene((scene) => ({ round: scene.round + 1, origin: { col: 6, row: 0 } })), 4200);
        return () => clearInterval(timer);
    }, [inView, hovering]);

    /** Posição do mouse em colunas e linhas. */
    function cellAt(event) {
        const box = ref.current.getBoundingClientRect();
        return { col: ((event.clientX - box.left) / box.width) * COLS - 0.5, row: ((event.clientY - box.top) / box.height) * ROWS - 0.5 };
    }

    function push(event) {
        if (event.pointerType === "touch" || prefersReducedMotion()) return;
        const { col, row } = cellAt(event);
        for (const tile of ref.current.querySelectorAll(".im-tile")) {
            const dx = tile.dataset.col - col;
            const dy = tile.dataset.row - row;
            const distance = Math.hypot(dx, dy);
            const force = Math.max(0, 1 - distance / 2.4);
            tile.style.transform = force
                ? `translate(${(dx / (distance || 1)) * force * 14}px, ${(dy / (distance || 1)) * force * 14}px) scale(${1 - force * 0.35}) rotate(${force * 50}deg)`
                : "";
        }
    }

    function release() {
        setHovering(false);
        for (const tile of ref.current.querySelectorAll(".im-tile")) tile.style.transform = "";
    }

    function next(event) {
        // Pelo teclado não há posição do mouse: a onda sai do canto.
        const from = event.detail ? cellAt(event) : { col: 6, row: 0 };
        setScene((scene) => ({ round: scene.round + 1, origin: from }));
    }

    return (
        <button
            type="button"
            ref={ref}
            className="im"
            aria-label="Uma ideia. Mil formas. Criar outra composição"
            onClick={next}
            onPointerEnter={() => setHovering(true)}
            onPointerMove={push}
            onPointerLeave={release}
        >
            <span className="im-grid" aria-hidden="true">
                {TILES.map(({ col, row }) => (
                    <Tile
                        key={`${col}-${row}`}
                        col={col}
                        row={row}
                        round={round}
                        delay={Math.round(Math.hypot(col - origin.col, row - origin.row) * 65)}
                    />
                ))}
            </span>
            <span className="im-copy">
                <strong>Uma ideia.<br />Mil formas.</strong>
                <small>Clique para criar outra</small>
            </span>
        </button>
    );
}
