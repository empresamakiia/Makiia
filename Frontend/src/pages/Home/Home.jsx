import { useEffect } from "react";
import initLanding from "./Main.js";
import initPlansMotion from "./plansMotion.js";
import SiteNav from "../../components/SiteNav/SiteNav.jsx";
import SiteFooter from "../../components/SiteFooter/SiteFooter.jsx";
import CampaignCta from "../../components/CampaignCta/CampaignCta.jsx";
import "./Home.css";
import "./Home-poster.css";
import "./HomeArt.css";
import HeroShowcase from "./HeroShowcase.jsx";
import HeroTitle from "./HeroTitle.jsx";
import "./HomeHero.css";
import { PraticaArt } from "./HomeArt.jsx";
import ProductDemo from "./ProductDemo.jsx";
import HowItWorks from "./HowItWorks.jsx";


export default function Home() {
  useEffect(() => initLanding(), []);
  useEffect(() => initPlansMotion(), []);

  return (
    <>
      <canvas id="bg" aria-hidden="true"></canvas>
      <div className="grid-bg is-soft" aria-hidden="true"></div>
      <div id="cursor" aria-hidden="true"></div>
      <div className="progress" aria-hidden="true">
        <i></i>
      </div>

      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5B3CF5" />
            <stop offset=".5" stopColor="#C73A68" />
            <stop offset="1" stopColor="#FF8A4C" />
          </linearGradient>
        </defs>
      </svg>

      <SiteNav active="/" />

      <main id="top">
        <header className="hero hero-v2">
          {/* fundo do hero: grade, arco de luz e brilhos (só decoração) */}
          <div className="hb" aria-hidden="true">
            <div className="hb-grid" />
            <div className="hb-orb hb-orb-a" />
            <div className="hb-orb hb-orb-b" />
            <div className="hb-arc" />
          </div>

          <div className="w hero-inner">
            <span className="pill hero-in" style={{ "--d": "0s" }}>
              <b>NOVO</b>MAKIIA 2 com raciocínio criativo estendido
            </span>
            <HeroTitle />
            <p className="hero-sub hero-in" style={{ "--d": "1.1s" }}>
              Descreva o seu negócio e receba logo, paleta, cartazes e posts
              prontos — com a mesma identidade em cada peça.
            </p>
            <div className="row hero-cta hero-in" style={{ "--d": "1.3s" }}>
              <a className="btn pri hero-btn" href="/login#cadastro">
                Começar a criar grátis
              </a>
              <a className="btn hero-btn hero-btn-ghost" href="#recursos">
                <span className="hero-play" aria-hidden="true">
                  <svg viewBox="0 0 20 20"><path d="M7 5v10l8-5z" /></svg>
                </span>
                Ver a MAKIIA em ação
              </a>
            </div>
          </div>

          <HeroShowcase />
        </header>

        <div className="mq" aria-hidden="true">
          <div className="mq-track">
            <span>Logos</span>
            <span>Identidade visual</span>
            <span>Cartazes</span>
            <span>Posts</span>
            <span>Banners</span>
            <span>Brand kit</span>
            <span>Variações</span>
            <span>Exportação</span>
          </div>
        </div>

        <ProductDemo />

        <HowItWorks />

        <section id="pratica" style={{ paddingTop: "20px" }}>
          <div className="w">
            <div className="grow" data-grow="0.9">
              <div className="show">
                <div>
                  <span className="cap ac">Na prática</span>
                  <h2 style={{ marginTop: "14px" }}>
                    Uma conversa que vira <span className="gt">design</span>
                  </h2>
                  <p className="mut" style={{ marginTop: "16px" }}>
                    Refine em linguagem natural. A MAKIIA ajusta a peça e
                    preserva a identidade.
                  </p>
                  <ul>
                    <li>
                      Peça mudanças como “mais minimalista” ou “tom mais ousado”
                    </li>
                    <li>Compare variações lado a lado</li>
                    <li>Visualize diferentes aplicações da mesma identidade</li>
                  </ul>
                  <div
                    className="row"
                    style={{ justifyContent: "flex-start", marginTop: "30px" }}
                  >
                    <a className="btn pri" href="/login#cadastro">
                      Experimentar
                    </a>
                  </div>
                </div>
                <PraticaArt />
              </div>
            </div>
            <div style={{ marginTop: "80px" }}>
              <span className="cap rv">Para quem é</span>
              <div className="pills rv" style={{ marginTop: "20px" }}>
                <span>Designers</span>
                <span>Agências de branding</span>
                <span>Social media</span>
                <span>Pequenos negócios</span>
                <span>Times de marketing</span>
              </div>
            </div>
          </div>
        </section>

        <section id="planos" style={{ paddingTop: "20px" }}>
          <div className="w">
            <div className="head c rv">
              <span className="cap ac">Planos</span>
              <h2>Comece grátis, cresça com a sua campanha</h2>
              <div
                className="bill"
                role="group"
                aria-label="Período de cobrança"
              >
                <button className="on" data-y="0">
                  Mensal
                </button>
                <button data-y="1">
                  Anual <small>−20%</small>
                </button>
              </div>
            </div>
            <div className="pr">
              <div className="cd">
                <span className="cap">Grátis</span>
                <b>R$ 0</b>
                <p>Para testar ideias</p>
                <ul>
                  <li>5 projetos por mês</li>
                  <li>Exporte em PNG</li>
                  <li>Modo criativo básico</li>
                </ul>
                <a className="btn" href="/login#cadastro">
                  Começar
                </a>
              </div>
              <div className="cd hot">
                <span className="cap ac">Pro</span>
                <b className="gt">
                  R${" "}
                  <span data-m="49" data-y="39">
                    49
                  </span>
                </b>
                <p>Para quem vive de campanha · por mês</p>
                <ul>
                  <li>Projetos ilimitados</li>
                  <li>PNG, SVG e PDF</li>
                  <li>Biblioteca de identidade visual</li>
                  <li>Raciocínio estendido</li>
                </ul>
                <a className="btn pri" href="/login#cadastro">
                  Assinar Pro
                </a>
              </div>
              <div className="cd">
                <span className="cap">Equipe</span>
                <b>Sob consulta</b>
                <p>Para agências e times</p>
                <ul>
                  <li>Brand kits compartilhados</li>
                  <li>Comentários e aprovação</li>
                  <li>Suporte prioritário</li>
                </ul>
                <a className="btn" href="/login">
                  Falar com a gente
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" style={{ paddingTop: "20px" }}>
          <div className="w faq-w">
            <div className="head c rv">
              <span className="cap ac">Dúvidas</span>
              <h2>Perguntas frequentes</h2>
            </div>
            <div className="faq rv">
              <div className="it">
                <button className="q" aria-expanded="false">
                  A MAKIIA substitui um designer?<i></i>
                </button>
                <div className="a">
                  <div>
                    <p>
                      Não. Ela acelera a criação e a exploração de ideias, e o
                      designer decide, refina e aprova. Você leva o arquivo para
                      o Figma e edita como quiser.
                    </p>
                  </div>
                </div>
              </div>
              <div className="it">
                <button className="q" aria-expanded="false">
                  Posso usar minhas próprias cores e fontes?<i></i>
                </button>
                <div className="a">
                  <div>
                    <p>
                      Sim. Cadastre o seu brand kit e suas escolhas são
                      reutilizadas nas próximas criações.
                    </p>
                  </div>
                </div>
              </div>
              <div className="it">
                <button className="q" aria-expanded="false">
                  Em quais formatos posso exportar?<i></i>
                </button>
                <div className="a">
                  <div>
                    <p>
                      PNG, SVG e PDF, nos tamanhos para feed, story, A3 e outros
                      formatos comuns.
                    </p>
                  </div>
                </div>
              </div>
              <div className="it">
                <button className="q" aria-expanded="false">
                  Preciso informar uma forma de pagamento para começar?<i></i>
                </button>
                <div className="a">
                  <div>
                    <p>
                      Não. O plano grátis pode ser usado sem cadastrar uma forma
                      de pagamento.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CampaignCta />
      </main>

      <SiteFooter active="/" />
    </>
  );
}
