import { useEffect } from "react";
import initLanding from "../Home/Main.js";
import SiteNav from "../../components/SiteNav/SiteNav.jsx";
import SiteFooter from "../../components/SiteFooter/SiteFooter.jsx";
import CampaignCta from "../../components/CampaignCta/CampaignCta.jsx";
import { Audience, Briefing, Formats, PiecesScene, Purpose, Statement, Steps } from "./SobreScenes.jsx";
import { photo } from "./photos.js";
import "../Home/Home.css";
import "./Sobre.css";

/* Exemplo do bloco final, só desta página. */
const POMAR = {
    brand: "Pomar",
    prompt: "Campanha de verão da casa de sucos",
    palette: ["#0c9c8d", "#f58a1f", "#ffd36b", "#ee2550"],
    shade: "4, 44, 42",
    pieces: [
        { src: photo("laranja"), lines: ["Fruta,", "copo e", "mais nada."] },
        { src: photo("melancia"), lines: ["Melancia", "é na quinta"] },
        { src: photo("citricos"), lines: ["Novo:", "três cítricos"] },
    ],
};

export default function Sobre() {
    // Mesmo motor da landing: fundo animado, cursor, progresso, navbar e textos que surgem.
    useEffect(() => initLanding(), []);

    return (
        <>
            <canvas id="bg" aria-hidden="true"></canvas>
            <div className="grid-bg" aria-hidden="true"></div>
            <div id="cursor" aria-hidden="true"></div>
            <div className="progress" aria-hidden="true"><i></i></div>

            <SiteNav active="/sobre" />

            <main id="top" className="sobre">
                <header className="w hero sobre-hero">
                    <span className="pill rv"><b>GUIA</b>Entenda a MAKIIA em poucos minutos</span>
                    <h1 data-split>
                        Tudo para entender e começar a usar a <span className="gt">MAKIIA</span>
                    </h1>
                    <p className="rv" style={{ "--d": ".35s" }}>
                        O que ela é, para que serve e como usar, do primeiro briefing ao arquivo final.
                    </p>
                </header>

                <PiecesScene />
                <Statement />
                <Purpose />
                <Audience />
                <Steps />
                <Formats />
                <Briefing />
                <CampaignCta example={POMAR} />
            </main>

            <SiteFooter active="/sobre" />
        </>
    );
}
