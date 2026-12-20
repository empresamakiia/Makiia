import { useEffect, useId, useRef } from "react";
import { BeanMark, PosterStamp } from "./HomeArt.jsx";
import brasaPosterBg from "../../assets/brasa-poster-bg.png";
import { photo } from "./vitrine.js";
import "./HeroShowcase.css";

/*
 * Vitrine do hero: faixa de peças "criadas pela MAKIIA" que desliza sozinha.
 * - Rolagem da página: a faixa começa inclinada e se endireita, e os cartões andam mais rápido.
 * - Nunca para: passar o mouse só destaca o cartão.
 * - Com "reduzir movimento" ligado no sistema, fica parada e rola com o dedo/trackpad.
 * As marcas são fictícias; as fotos (Pexels) ficam em src/assets/vitrine (ver LEIA-ME.md).
 */

/* ---------- artes dos cartões (marcas fictícias) ---------- */

function PosterCafe() {
  return (
    <div className="hs-art hs-cafe">
      <img src={brasaPosterBg} alt="" loading="lazy" decoding="async" />
      <div className="hs-cafe-shade" />
      <div className="hs-cafe-top">
        <span><BeanMark size={14} /> Grão &amp; Prosa</span>
        <span>CAFETERIA</span>
      </div>
      <div className="hs-cafe-stamp"><PosterStamp /></div>
      <div className="hs-cafe-copy">
        <small>CAFÉS DE ORIGEM · TORRA ARTESANAL</small>
        <strong>O tempo pede<br />um bom café.</strong>
        <span className="hs-cafe-foot"><span>R. Augusta, 1200</span><span>7h – 19h</span></span>
      </div>
    </div>
  );
}

/* post no feed: vela artesanal fotografada em estúdio */
function InstaCandle() {
  return (
    <div className="hs-art hs-insta">
      <div className="hs-insta-head">
        <i className="hs-insta-avatar">L</i>
        <span><b>lumi.velas</b><small>Patrocinado</small></span>
        <em>•••</em>
      </div>
      <div className="hs-insta-photo">
        <span className="hs-insta-kicker">Nova coleção</span>
        <strong className="hs-insta-title">Âmbar &amp;<br />Baunilha</strong>
        {photo("vela") ? (
          <img className="hs-photo" src={photo("vela")} alt="" loading="lazy" decoding="async" />
        ) : (
          <div className="hs-candle" aria-hidden="true">
            <i className="hs-candle-glow" />
            <i className="hs-candle-flame" />
            <i className="hs-candle-wick" />
            <div className="hs-candle-jar"><span>LUMI</span><small>250 g · 45 h</small></div>
            <i className="hs-candle-shadow" />
          </div>
        )}
      </div>
      <div className="hs-insta-actions">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" /></svg>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3 11l7 2 2 7 9-16Z" /></svg>
        <span className="hs-insta-btn">Comprar</span>
      </div>
      <div className="hs-insta-meta"><b>1.284 curtidas</b><span><b>lumi.velas</b> Aromas que acendem a casa ✨</span></div>
    </div>
  );
}

/* slide de apresentação com KPIs e gráfico */
function SlideReport() {
  const gid = "hs-area" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className="hs-art hs-slide">
      <img className="hs-slide-photo" src={photo("bolo-caramelo")} alt="" loading="lazy" decoding="async" />
      <div className="hs-slide-head">
        <span className="hs-slide-brand"><i />Caramella</span>
        <span>Resultados · 3º trimestre</span>
      </div>
      <strong className="hs-slide-title">A campanha de inverno dobrou as vendas online.</strong>
      <div className="hs-slide-grid">
        <div className="hs-slide-kpis">
          <div><b>+148%</b><span>alcance</span></div>
          <div><b>R$ 82 mil</b><span>em vendas</span></div>
          <div><b>4,7%</b><span>conversão</span></div>
        </div>
        <svg className="hs-slide-chart" viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c73a68" stopOpacity=".35" />
              <stop offset="1" stopColor="#c73a68" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 78 L28 70 L56 72 L84 58 L112 50 L140 34 L168 26 L200 8 L200 90 L0 90Z" fill={`url(#${gid})`} />
          <path d="M0 78 L28 70 L56 72 L84 58 L112 50 L140 34 L168 26 L200 8" fill="none" stroke="#c73a68" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          <path d="M0 82 L28 80 L56 79 L84 76 L112 74 L140 72 L168 70 L200 66" fill="none" stroke="#c9c2dd" strokeWidth="1.6" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="hs-slide-foot"><span>Jul</span><span>Ago</span><span>Set</span><span className="hs-slide-page">07</span></div>
    </div>
  );
}

/* story do Instagram: Black Friday de loja de tênis */
function StoryBlack() {
  return (
    <div className="hs-art hs-story">
      <div className="hs-story-bars"><i className="is-full" /><i className="is-half" /><i /></div>
      <div className="hs-story-head"><i>V</i><b>volta.run</b><small>Patrocinado</small></div>
      <span className="hs-story-kicker">BLACK FRIDAY</span>
      <strong className="hs-story-off">-50<span>%</span></strong>
      {photo("tenis") ? (
        <img className="hs-shoe-photo" src={photo("tenis")} alt="" loading="lazy" decoding="async" />
      ) : (
        <svg className="hs-shoe" viewBox="0 0 120 70" aria-hidden="true">
          {/* tênis de corrida de perfil: cano, cadarço, biqueira e solado */}
          <path d="M13 50c-1-10 0-20 6-25 5-4 11-3 15 1l4 4 16 2c8 1 14 5 20 9 11 2 25 4 34 9 4 2 5 6 3 9l-1 1H16c-2 0-3-4-3-10Z" fill="#f4f4f5" />
          <path d="M19 25c4-3 10-3 14 1l4 4c-5 2-11 1-15-2Z" fill="#d4d4d8" />
          <path d="M74 41c11 2 25 4 34 9 4 2 5 6 3 9l-1 1H86c-4-8-8-14-12-19Z" fill="#e4e4e7" />
          <path d="M46 32l5 8M53 32l5 8M60 34l4 7" stroke="#0b0b0d" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 46c14-6 34-6 52-1" stroke="#c73a68" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M12 58h101c1 3 0 7-4 7H17c-4 0-6-3-5-7Z" fill="#ff8a4c" />
          <path d="M12 58h101" stroke="#0b0b0d" strokeOpacity=".25" strokeWidth="1" />
        </svg>
      )}
      <span className="hs-story-price"><s>R$ 399</s> <b>R$ 199</b></span>
      <span className="hs-story-cta">Comprar agora</span>
    </div>
  );
}

/* brand board da Studio Aurora */
function BrandBoard() {
  const gid = "hs-aur" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className="hs-art hs-board">
      <div className="hs-board-hero">
      <div className="hs-board-logo">
        <svg viewBox="0 0 64 40" aria-hidden="true">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5b3cf5" />
              <stop offset="1" stopColor="#ff8a4c" />
            </linearGradient>
          </defs>
          <path d="M6 36a26 26 0 0 1 52 0" fill="none" stroke={`url(#${gid})`} strokeWidth="6" strokeLinecap="round" />
          <path d="M18 36a14 14 0 0 1 28 0" fill="none" stroke={`url(#${gid})`} strokeWidth="6" strokeLinecap="round" />
        </svg>
        <strong>aurora</strong>
        <small>FOTOGRAFIA</small>
      </div>
      <img className="hs-board-photo" src={photo("set-estudio")} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="hs-board-colors">
        <span style={{ background: "#1b1530" }}><small>#1B1530</small></span>
        <span style={{ background: "#5b3cf5" }}><small>#5B3CF5</small></span>
        <span style={{ background: "#ff8a4c" }}><small>#FF8A4C</small></span>
        <span style={{ background: "#f6f1ea", color: "#1b1530" }}><small>#F6F1EA</small></span>
      </div>
      <div className="hs-board-row">
        <div className="hs-board-type"><b>Aa</b><span>Sora<br /><small>600 · 400</small></span></div>
        <div className="hs-board-icon"><span /></div>
      </div>
    </div>
  );
}

/* cardápio de restaurante */
function MenuCard() {
  const pratos = [
    ["Burrata com tomates assados", "48"],
    ["Tagliatelle da nonna", "62"],
    ["Ragu de costela, 8 horas", "74"],
    ["Tiramisù da casa", "32"],
  ];
  return (
    <div className="hs-art hs-menu">
      <img className="hs-menu-photo" src={photo("massa")} alt="" loading="lazy" decoding="async" />
      <strong className="hs-menu-title">Nonna Lia</strong>
      <small className="hs-menu-sub">TRATTORIA · DESDE 1987</small>
      <span className="hs-menu-section">Menu da semana</span>
      <ul>
        {pratos.map(([nome, preco]) => (
          <li key={nome}><span>{nome}</span><i /><b>{preco}</b></li>
        ))}
      </ul>
      <small className="hs-menu-foot">Vinho da casa em taça · 28</small>
    </div>
  );
}

/* landing page no navegador */
function LandingPage() {
  return (
    <div className="hs-art hs-web">
      <div className="hs-web-bar">
        <span className="hs-web-dots"><i /><i /><i /></span>
        <span className="hs-web-url">aurorafoto.com.br</span>
      </div>
      <div className="hs-web-page">
        <div className="hs-web-nav"><b>aurora</b><span>Portfólio</span><span>Cursos</span><span>Contato</span></div>
        <div className="hs-web-hero">
          <div className="hs-web-copy">
            <small>NOVA TURMA · MARÇO</small>
            <strong>Fotografia de produto que vende.</strong>
            <span className="hs-web-btn">Garantir minha vaga</span>
          </div>
          <div className="hs-web-photo" aria-hidden="true">
            {photo("produto-estudio") ? (
              <img className="hs-photo" src={photo("produto-estudio")} alt="" loading="lazy" decoding="async" />
            ) : (
              <><i className="hs-web-sun" /><i className="hs-web-podium" /><i className="hs-web-bottle" /></>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* embalagem de café (saco kraft com rótulo) */
function CoffeeBag() {
  const gid = "hs-kraft" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const foto = photo("embalagem-cafe");
  if (foto) {
    return (
      <div className="hs-art hs-bag is-photo">
        <img className="hs-photo" src={foto} alt="" loading="lazy" decoding="async" />
        <div className="hs-bag-tag"><BeanMark size={14} /><b>Grão &amp; Prosa</b><span>Bourbon Amarelo · 250 g</span></div>
      </div>
    );
  }
  return (
    <div className="hs-art hs-bag">
      <svg className="hs-bag-svg" viewBox="0 0 120 160" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a87a4f" />
            <stop offset=".45" stopColor="#c9986a" />
            <stop offset="1" stopColor="#9a6c43" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="152" rx="44" ry="5" fill="#000" opacity=".22" />
        <path d="M22 22h76l6 126H16Z" fill={`url(#${gid})`} />
        <path d="M22 22h76v10H22Z" fill="#8c5f38" />
        <path d="M30 14h60l8 8H22Z" fill="#b5875b" />
        <circle cx="60" cy="40" r="3.4" fill="#5d3d22" />
        <rect x="30" y="58" width="60" height="70" rx="3" fill="#f4e6cf" />
        <path d="M30 70h60" stroke="#2a160d" strokeWidth=".6" opacity=".4" />
      </svg>
      <div className="hs-bag-label">
        <BeanMark size={16} />
        <b>Grão &amp; Prosa</b>
        <span>Bourbon Amarelo</span>
        <small>caramelo · cacau · laranja</small>
        <em>250 g</em>
      </div>
    </div>
  );
}

/* cartões de visita (frente e verso) */
function BusinessCards() {
  return (
    <div className="hs-art hs-cards">
      <img className="hs-photo" src={photo("folhas")} alt="" loading="lazy" decoding="async" />
      <div className="hs-bc hs-bc-back">
        <b>Marina Costa</b>
        <span>Paisagista</span>
        <small>(11) 9 0000-0000<br />verdevivo.com.br</small>
      </div>
      <div className="hs-bc hs-bc-front">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M12 52C12 26 28 12 54 10c-2 26-16 42-42 42Z" fill="#b8e0a1" />
          <path d="M14 50 44 20" stroke="#1d4b32" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <strong>Verde Vivo</strong>
        <span>PAISAGISMO URBANO</span>
      </div>
    </div>
  );
}

const CARDS = [
  { id: "cafe", type: "Cartaz", brand: "Grão & Prosa", shape: "tall", Art: PosterCafe },
  { id: "insta", type: "Post", brand: "Lumi Velas", shape: "post", Art: InstaCandle },
  { id: "slide", type: "Apresentação", brand: "Caramella", shape: "wide", Art: SlideReport },
  { id: "story", type: "Story", brand: "Volta Run", shape: "story", Art: StoryBlack },
  { id: "board", type: "Identidade visual", brand: "Studio Aurora", shape: "square", Art: BrandBoard },
  { id: "menu", type: "Cardápio", brand: "Nonna Lia", shape: "tall", Art: MenuCard },
  { id: "web", type: "Landing page", brand: "Studio Aurora", shape: "wide", Art: LandingPage },
  { id: "bag", type: "Embalagem", brand: "Grão & Prosa", shape: "tall", Art: CoffeeBag },
  { id: "cards", type: "Cartão de visita", brand: "Verde Vivo", shape: "wide", Art: BusinessCards },
];

/* ---------- componente ---------- */

export default function HeroShowcase() {
  const rootRef = useRef(null);

  // Liga a rolagem da página às variáveis CSS --p (0 → 1: endireita) e --shift (desloca a faixa).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 quando a faixa está entrando na tela; 1 quando chega perto do meio.
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.75) - 0.35));
      root.style.setProperty("--p", p.toFixed(3));
      root.style.setProperty("--shift", `${Math.round(Math.min(window.scrollY, 1600) * 0.35)}px`);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const renderCards = (copy) =>
    CARDS.map(({ id, type, brand, shape, Art }, i) => (
      <figure
        key={`${copy}-${id}`}
        className={`hs-card is-${shape}`}
        style={{ "--i": i }}
        aria-hidden={copy > 0 || undefined}
        aria-label={copy === 0 ? `${type} criado para ${brand}` : undefined}
      >
        <div className="hs-card-inner"><Art /></div>
        <figcaption className="hs-caption">
          <i aria-hidden="true" /> {type} · {brand}
        </figcaption>
      </figure>
    ));

  return (
    <section
      ref={rootRef}
      className="hs"
      aria-label="Exemplos de peças criadas com a MAKIIA"
    >
      <div className="hs-glow" aria-hidden="true" />
      <div className="hs-stage">
        <div className="hs-tilt">
          <div className="hs-shift">
            <div className="hs-track">
              {renderCards(0)}
              {renderCards(1)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
