import AppIcon from "./AppIcon";

// Cada atalho só preenche a caixa de texto: a pessoa completa a frase e envia.
const STARTERS = [
  { icon: "image", title: "Posts para Instagram", sub: "Três ideias com legenda", prompt: "Crie três ideias de post para Instagram, com legenda, sobre " },
  { icon: "sparkles", title: "Slogan", sub: "Opções curtas e marcantes", prompt: "Sugira cinco opções de slogan para " },
  { icon: "presentation", title: "Cartaz", sub: "Chamada, apoio e convite", prompt: "Escreva os textos de um cartaz para " },
  { icon: "volume", title: "Tom de voz", sub: "Como a sua marca fala", prompt: "Defina o tom de voz de uma marca de " },
];

/** Tela inicial de uma conversa nova, antes da primeira mensagem. */
export default function ChatWelcome({ firstName, projectName, onPick }) {
  return (
    <div className="mk-welcome">
      <h1>{firstName ? `Olá, ${firstName}.` : "Olá."} O que vamos criar hoje?</h1>
      <p>
        {projectName
          ? <>Esta conversa será salva no projeto <strong>{projectName}</strong>.</>
          : "Escolha um ponto de partida ou descreva a sua ideia."}
      </p>
      <div className="mk-starters">
        {STARTERS.map(item => (
          <button type="button" key={item.title} onClick={() => onPick(item.prompt)}>
            <AppIcon name={item.icon} size={19} />
            <span>
              <strong>{item.title}</strong>
              <small>{item.sub}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
