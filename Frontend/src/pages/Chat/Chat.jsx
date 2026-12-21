import { useEffect, useLayoutEffect, useRef, useState, useCallback, useSyncExternalStore } from "react";
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from "react-router-dom";
import "./Chat.css";
import "./ChatLayout.css";
import AiPicker from "./AiPicker";
import { AssistantText, StreamingText } from "./AssistantText";
import AppIcon from "./AppIcon";
import BrandKit from "./BrandKit";
import ChatWelcome from "./ChatWelcome";
import ConversationList from "./ConversationList";
import { sortByRecent } from "./conversationGroups";
import "./ChatStates.css";
import "./ChatProjects.css";
import Projetos from "../Projetos/Projetos";
import ProjetoForm from "../Projetos/ProjetoForm";
import { generateReply, isAiMock } from "../../services/aiChat";
import { DEMO_MODELS, listAiModels, loadSavedModel, pickModel, saveModel } from "../../services/aiModels";
import Logo from "../../components/Logo/Logo.jsx";
import { getToken } from "../../services/auth";
import { listConversations, getConversation, createConversation, updateConversation, deleteConversation, addMessage } from "../../services/conversations";
import { deleteProject, listProjects } from "../../services/projects";
import { listBrandKits } from "../../services/brandKits";
const initialMessages = [
  {
    role: "user",
    text: "Preciso de um logo para a churrascaria Braza. Quero algo quente e moderno.",
  },
  {
    role: "assistant",
    type: "logos",
    text: "Aqui estão três caminhos. Todos usam uma paleta quente derivada do nome, com formas simples que funcionam em tamanho pequeno.",
  },
  {
    role: "user",
    text: "Gostei do anel! Faz um cartaz de lançamento, estilo moderno e acolhedor.",
  },
  {
    role: "assistant",
    type: "poster",
    text: "Pronto. Usei o Braza Anel, a paleta quente e um tom de voz acolhedor. O conceito prioriza contraste e margens.",
  },
];
const logos = [
  { name: "Braza Anel", sub: "Variação A", icon: "ring" },
  { name: "Braza Hex", sub: "Variação B", icon: "hex" },
  { name: "Braza Chama", sub: "Variação C", icon: "flame" },
];
const colors = [
  { name: "Índigo", hex: "#603CFA" },
  { name: "Violeta", hex: "#8551F5" },
  { name: "Magenta", hex: "#C3396A" },
  { name: "Laranja", hex: "#FF884E" },
  { name: "Âmbar", hex: "#FFBD57" },
  { name: "Noite", hex: "#0B0813" },
];
const quickActions = [
  "Criar posts para Instagram",
  "Sugerir slogan",
  "Deixar mais minimalista",
];
// Dica da caixa de texto conforme o formato escolhido.
const modePlaceholders = {
  Logo: "Descreva o logo que você imagina",
  Cartaz: "Descreva o cartaz: tema, data e chamada",
  Post: "Sobre o que é o post?",
  Identidade: "Conte sobre a marca e o que ela deve transmitir",
};
const watchMedia = (query) => [
  (callback) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
  },
  () => window.matchMedia(query).matches,
];
// Larguras em que os painéis deixam de ser fixos e viram gavetas (ver ChatLayout.css).
const WIDE = watchMedia("(min-width: 1181px)"); // brand kit fixo
const SIDE_DRAWER = watchMedia("(max-width: 820px)"); // barra lateral em gaveta
// Telas de projetos: aparecem no lugar da conversa, com a barra lateral mantida.
const projectViews = {
  lista: { title: "Projetos", subtitle: "Organize suas conversas por cliente, campanha ou marca" },
  novo: { title: "Novo projeto", subtitle: "Agrupe as conversas de uma marca ou campanha" },
  editar: { title: "Editar projeto", subtitle: "Altere as informações do projeto" },
};
const toolOptions = [
  {
    id: "arquivo",
    icon: "clip",
    name: "Anexar arquivo",
    sub: "Documentos, imagens e outros arquivos",
  },
  {
    id: "imagem",
    icon: "image",
    name: "Criar imagem",
    sub: "Conceitos, peças e ilustrações",
  },
  {
    id: "desenho",
    icon: "pen",
    name: "Desenhar",
    sub: "Quadro criativo e esboços",
  },
  {
    id: "pdf",
    icon: "file",
    name: "Criar PDF",
    sub: "Relatórios, propostas e materiais",
  },
  {
    id: "apresentacao",
    icon: "presentation",
    name: "Apresentação",
    sub: "Slides e apresentações de marca",
  },
  {
    id: "plugins",
    icon: "plug",
    name: "Plugins",
    sub: "Explorar integrações disponíveis",
  },
];
const demoPlugins = [
  "Figma",
  "Canva",
  "Google Drive",
  "Notion",
  "Unsplash",
  "Brand Assets",
];
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
function readSession() {
  try {
    const raw = sessionStorage.getItem("makiia.session") || localStorage.getItem("makiia.session");
    const session = raw ? JSON.parse(raw) : null;
    return session?.token ? session : null;
  } catch { return null; }
}
function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase()).join("") || "?";
}
const posterSizes = {
  Feed: [1080, 1350],
  Story: [1080, 1920],
  A3: [1191, 1684],
};
function LogoMark({ type = "ring", size = 44 }) {
  if (type === "ring")
    return <span className="mk-ring" style={{ width: size, height: size }} />;
  if (type === "hex")
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M32 6 54 19v26L32 58 10 45V19L32 6Z"
          stroke="currentColor"
          strokeWidth="5"
        />
        <path
          d="m22 33 8 8 14-19"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 5c7 15 2 17 15 28 13 12 5 27-14 27-21 0-29-18-17-32 2 9 7 12 11 14-3-12 5-21 5-37Z"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        d="M31 35c1 7-6 9-5 15 1 9 13 9 14 0 0-6-7-10-9-15Z"
        fill="currentColor"
      />
    </svg>
  );
}
function PosterArt({
  selectedLogo,
  format,
  subtitle = "LANÇAMENTO",
  compact = false,
}) {
  return (
    <div
      className={`mk-poster-art ${compact ? "is-compact" : ""}`}
      style={{
        aspectRatio: `${posterSizes[format][0]} / ${posterSizes[format][1]}`,
      }}
    >
      <div className="mk-poster-center">
        <LogoMark type={logos[selectedLogo].icon} size={compact ? 8 : 26} />
        <strong>Braza</strong>
        <span>{subtitle}</span>
      </div>
    </div>
  );
}
function downloadFile(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function Chat() {
  const [messages, setMessages] = useState(() => readSession()?.token ? [] : initialMessages);
  const [selectedLogo, setSelectedLogo] = useState(0);
  const [format, setFormat] = useState("Feed");
  const [subtitle, setSubtitle] = useState("LANÇAMENTO");
  const [draft, setDraft] = useState("");
  const [activeProject, setActiveProject] = useState(() => readSession()?.token ? "Nova conversa" : "Identidade Braza");
  // No desktop o brand kit começa aberto; em telas menores é uma gaveta que começa fechada.
  const isWide = useSyncExternalStore(...WIDE);
  const [brandDocked, setBrandDocked] = useState(true);
  const [brandDrawer, setBrandDrawer] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const editMatch = useMatch("/projetos/:id/editar");
  let projectsView = null; // null (conversa) | lista | novo | editar
  if (editMatch) projectsView = "editar";
  else if (pathname.startsWith("/projetos/novo")) projectsView = "novo";
  else if (pathname.startsWith("/projetos")) projectsView = "lista";
  // O brand kit pertence à conversa: nas telas de projetos ele sai de cena.
  const brandOpen = !projectsView && (isWide ? brandDocked : brandDrawer);
  const setBrandOpen = isWide ? setBrandDocked : setBrandDrawer;
  // A barra lateral recolhe como o brand kit; no celular ela já é uma gaveta.
  const isSideDrawer = useSyncExternalStore(...SIDE_DRAWER);
  const [sideDocked, setSideDocked] = useState(true);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const activeRequest = useRef(0);
  // ?c=<id> na URL mantém a conversa aberta ao recarregar a página ou compartilhar o link.
  const [searchParams] = useSearchParams();
  const initialConversationId = useRef(Number(searchParams.get("c"))
    || null);
  // ?projeto=<id> guarda o projeto selecionado na barra lateral ou na tela de Projetos.
  const projectFromUrl = Number(searchParams.get("projeto")) || null;
  const [projects, setProjects] = useState([]);
  const [projectsStatus, setProjectsStatus] = useState("loading"); // loading | ready | error
  const [projectsReload, setProjectsReload] = useState(0);
  const projectLinkChecked = useRef(false);
  // Marca: a da conversa aberta fica salva nela. Numa conversa nova, a escolha fica em
  // ?marca=<id> até a primeira mensagem (também é assim que chega da tela de Brand kits).
  const brandFromUrl = Number(searchParams.get("marca")) || null;
  const [brandKits, setBrandKits] = useState([]);
  const [brandKitsStatus, setBrandKitsStatus] = useState("loading"); // loading | ready | error
  const [brandKitsReload, setBrandKitsReload] = useState(0);
  const [brandSaving, setBrandSaving] = useState(false);
  // Conversa aberta "agora", para descartar respostas que chegam depois de trocar de conversa.
  const activeConversationRef = useRef(null);
  const replyAbort = useRef(null);
  useEffect(() => { activeConversationRef.current = activeConversationId; }, [activeConversationId]);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  // IA escolhida no seletor: fica salva no navegador e é conferida com GET /ia/modelos.
  const [selectedModel, setSelectedModel] = useState(() => loadSavedModel() || "gemini");
  const [aiModels, setAiModels] = useState([]);
  const [aiModelsStatus, setAiModelsStatus] = useState("loading"); // loading | ready | error
  const [aiModelsReload, setAiModelsReload] = useState(0);
  const [session, setSession] = useState(readSession);
  const loggedIn = Boolean(session?.token);
  // Projeto que filtra "Recentes" e recebe as conversas novas. Se a lista já carregou
  // e o id da URL não está nela (excluído ou de outra conta), é ignorado.
  const selectedProjectId = loggedIn && projectFromUrl
    && (projectsStatus !== "ready" || projects.some(p => p.id_projeto === projectFromUrl))
    ? projectFromUrl : null;
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [selectedPlugins, setSelectedPlugins] = useState([]);
  const [demoMode, setDemoMode] = useState("Logo");
  const chatEnd = useRef(null);
  const composerInput = useRef(null);
  const messageCount = useRef(0);
  // A tela acompanha a resposta que está chegando, até o usuário rolar para cima.
  const chatScroll = useRef(null);
  const followReply = useRef(true);
  const lastScrollTop = useRef(0);
  const replyCount = useRef(0);
  // Usa a sessão criada pelo fluxo de login/cadastro, sem inventar usuário ou plano.
  useEffect(() => {
    const current = readSession();
    if (!current?.token) return;
    const controller = new AbortController();
    fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${current.token}` },
      signal: controller.signal,
    }).then(async response => {
      if (response.status === 401) {
        sessionStorage.removeItem("makiia.session");
        localStorage.removeItem("makiia.session");
        setSession(null);
        return;
      }
      if (response.ok) {
        const usuario = await response.json();
        setSession(old => old ? { ...old, usuario } : null);
      }
    }).catch(() => { });
    return () => controller.abort();
  }, []);
  // A caixa de texto cresce com o conteúdo (o limite está no CSS).
  useLayoutEffect(() => {
    const input = composerInput.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${input.scrollHeight}px`;
  }, [draft]);
  // Esc ou clique fora fecham os menus; Esc também fecha a janela e as gavetas.
  useEffect(() => {
    const closeMenus = () => {
      setToolsOpen(false);
      setAccountMenuOpen(false);
      setMoreOpen(false);
    };
    const onPointer = (event) => {
      if (!event.target.closest?.(".mk-tools-anchor, .mk-account-control, .mk-more")) closeMenus();
    };
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      closeMenus();
      setDialog(null);
      setMobileMenu(false);
      setBrandDrawer(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  const handleModelOpen = useCallback((value) => {
    setModelOpen(value);
    if (value) setToolsOpen(false);
  }, []);
  const logout = () => {
    sessionStorage.removeItem("makiia.session");
    localStorage.removeItem("makiia.session");
    window.location.assign("/login");
  };
  function handleChatScroll(event) {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const distance = scrollHeight - scrollTop - clientHeight;
    if (distance <= 2) followReply.current = true;
    else if (scrollTop < lastScrollTop.current) followReply.current = false;
    lastScrollTop.current = scrollTop;
  }
  const keepReplyInView = useCallback(() => {
    const box = chatScroll.current;
    if (box && followReply.current) box.scrollTop = box.scrollHeight;
  }, []);
  // Teclado do celular aberto ou tela girada: a última mensagem continua à vista.
  useEffect(() => {
    window.addEventListener("resize", keepReplyInView);
    return () => window.removeEventListener("resize", keepReplyInView);
  }, [keepReplyInView]);
  useEffect(() => {
    if (messages.length > messageCount.current)
      chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    messageCount.current = messages.length;
  }, [messages]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3600);
    return () => clearTimeout(timeout);
  }, [notice]);
  // O backend salva conversas e mensagens; nenhuma IA está conectada ainda.
  useEffect(() => {
    if (!session?.token) {
      setConversations([]);
      setActiveConversationId(null);
      setProjects([]);
      return;
    }
    let cancelled = false;
    setHistoryLoading(true);
    listConversations(session.token)
      .then(items => {
        if (cancelled) return;
        setConversations(sortByRecent(items));
        // Reabre a conversa que estava na URL (?c=<id>), uma única vez.
        const fromUrl = initialConversationId.current;
        initialConversationId.current = null;
        if (fromUrl) openConversation(fromUrl);
      })
      .catch(error => { if (!cancelled && !handleSessionError(error)) setNotice(`Histórico: ${error.message}`); })
      .finally(() => { if (!cancelled) setHistoryLoading(false); });
    return () => { cancelled = true; };
    // openConversation e handleSessionError não mudam o que este efeito precisa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token]);
  // Separado do histórico: uma falha nos projetos não atrapalha as conversas.
  useEffect(() => {
    if (!session?.token) return;
    let cancelled = false;
    listProjects(session.token)
      .then(items => {
        if (cancelled) return;
        setProjects(items);
        setProjectsStatus("ready");
        if (!projectLinkChecked.current && projectFromUrl && !items.some(p => p.id_projeto === projectFromUrl))
          setNotice("O projeto deste link não foi encontrado.");
        projectLinkChecked.current = true;
      })
      .catch(error => {
        if (cancelled) return;
        setProjectsStatus("error");
        handleSessionError(error);
      });
    return () => { cancelled = true; };
    // projectFromUrl: só o valor inicial interessa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token, projectsReload]);
  // Projetos exigem conta: sem sessão (ou se ela expirar ali), vai para o login.
  useEffect(() => {
    if (projectsView && !loggedIn) navigate("/login", { replace: true });
  }, [projectsView, loggedIn, navigate]);
  // Lista de IAs do seletor (GET /ia/modelos).
  useEffect(() => {
    if (!session?.token) return;
    const controller = new AbortController();
    listAiModels(session.token, { signal: controller.signal })
      .then(items => {
        setAiModels(items);
        setAiModelsStatus("ready");
        // Se a IA salva não existe mais ou está inativa, troca por uma disponível.
        setSelectedModel(current => pickModel(items, current) ?? current);
      })
      .catch(error => {
        if (controller.signal.aborted || handleSessionError(error)) return;
        setAiModelsStatus("error");
      });
    return () => controller.abort();
  }, [session?.token, aiModelsReload]);
  useEffect(() => {
    if (!session?.token) return;
    let cancelled = false;
    listBrandKits(session.token)
      .then(items => {
        if (cancelled) return;
        setBrandKits(items);
        setBrandKitsStatus("ready");
      })
      .catch(error => {
        if (cancelled || handleSessionError(error)) return;
        setBrandKitsStatus("error");
      });
    return () => { cancelled = true; };
  }, [session?.token, brandKitsReload]);
  /**
   * Coloca ou tira parâmetros da URL, mantendo os outros. Só cria uma entrada nova no
   * histórico do navegador quando também troca de tela (`path`). Parte da URL atual, e
   * não de `searchParams`, porque pode ser chamada depois de um await, quando aquele
   * valor já está velho.
   */
  function setUrlParams(values, path = window.location.pathname) {
    const next = new URLSearchParams(window.location.search);
    for (const [name, value] of Object.entries(values)) {
      if (value) next.set(name, String(value));
      else next.delete(name);
    }
    navigate({ pathname: path, search: next.toString() }, { replace: path === window.location.pathname });
  }
  /**
   * ?c=<id>: conversa aberta. O ?projeto continua, para manter o filtro; o ?marca sai,
   * porque só vale para a conversa nova que estava sendo montada.
   */
  function syncConversationInUrl(id) {
    setUrlParams({ c: id, marca: null });
  }
  /** Troca entre a conversa e as telas de projetos, mantendo os parâmetros da URL. */
  function goTo(path) {
    if (path !== window.location.pathname) setUrlParams({}, path);
    setMobileMenu(false);
  }
  function openProjects() {
    if (!loggedIn) {
      setNotice("Entre na sua conta para organizar suas conversas em projetos.");
      return;
    }
    goTo("/projetos");
  }
  /**
   * Abre o chat dentro do projeto: "Recentes" mostra só as conversas dele e as novas
   * entram nele. Se a conversa aberta é de outro projeto, começa uma nova.
   */
  function openProject(id) {
    const current = conversations.find(c => c.id_conversa === activeConversationId);
    if (activeConversationId && current?.id_projeto !== id && !loading) resetActiveConversation();
    setUrlParams({ projeto: id }, "/chat");
    setMobileMenu(false);
  }
  function handleProjectSaved(saved, editing) {
    setProjects(old => editing
      ? old.map(p => p.id_projeto === saved.id_projeto ? saved : p)
      : [...old, saved]);
    if (projectsStatus !== "ready") setProjectsReload(k => k + 1);
    if (editing) {
      setNotice("Projeto atualizado.");
      goTo("/projetos");
    } else {
      setNotice(`Projeto "${saved.nome}" criado.`);
      openProject(saved.id_projeto);
    }
  }
  /** Chamada pela tela de Projetos. Relança o erro para a confirmação continuar aberta. */
  async function removeProject(project) {
    const id = project.id_projeto;
    try {
      await deleteProject(id, getToken());
    } catch (error) {
      if (handleSessionError(error)) throw error;
      if (error.status !== 404) {
        setNotice(`Não foi possível excluir: ${error.message}`);
        throw error;
      }
      // 404: já não existia no servidor; segue removendo da lista.
    }
    setProjects(old => old.filter(p => p.id_projeto !== id));
    setConversations(old => old.map(c => c.id_projeto === id ? { ...c, id_projeto: null } : c));
    if (new URLSearchParams(window.location.search).get("projeto") === String(id)) setUrlParams({ projeto: null });
    setNotice(`Projeto "${project.nome}" excluído.`);
  }
  /** Associa a marca à conversa aberta ou guarda a escolha para a conversa nova. */
  async function selectBrandKit(id) {
    if (!activeConversationId) {
      setUrlParams({ marca: id });
      return;
    }
    setBrandSaving(true);
    try {
      const updated = await updateConversation(activeConversationId, { id_brand_kit: id }, getToken());
      setConversations(old => sortByRecent(old.map(c => c.id_conversa === updated.id_conversa ? updated : c)));
      setNotice(id ? "Marca associada à conversa." : "Conversa sem marca.");
    } catch (error) {
      if (handleSessionError(error)) return;
      setNotice(`Não foi possível trocar a marca: ${error.message}`);
      // 404: a marca pode ter sido excluída em outra aba; atualiza a lista.
      if (error.status === 404) setBrandKitsReload(k => k + 1);
    } finally {
      setBrandSaving(false);
    }
  }
  /** Volta o chat para o estado de "nova conversa" (sem nada aberto). */
  function resetActiveConversation() {
    replyAbort.current?.abort();
    ++activeRequest.current;
    setHistoryLoading(false); // a abertura que estava em andamento foi descartada
    setActiveConversationId(null);
    setActiveProject("Nova conversa");
    setMessages([]);
    syncConversationInUrl(null);
  }
  /** Token expirado ou inválido: encerra a sessão local. Devolve true se tratou o erro. */
  function handleSessionError(error) {
    if (error?.status !== 401) return false;
    sessionStorage.removeItem("makiia.session");
    localStorage.removeItem("makiia.session");
    setSession(null);
    setNotice("Sua sessão expirou. Entre novamente para ver suas conversas.");
    return true;
  }
  async function openConversation(id) {
    const token = getToken();
    if (!token) return;
    if (id === activeConversationId && !historyLoading) {
      setMobileMenu(false);
      return;
    }
    replyAbort.current?.abort();
    const request = ++activeRequest.current;
    setHistoryLoading(true);
    try {
      const data = await getConversation(id, token);
      if (request !== activeRequest.current) return;
      setActiveConversationId(data.id_conversa);
      setActiveProject(data.titulo);
      setMessages(data.mensagens.map(m => ({
        role: m.papel === "usuario" ? "user" : "assistant",
        text: m.conteudo,
        id: m.id_mensagem,
      })));
      syncConversationInUrl(data.id_conversa);
      setMobileMenu(false);
    } catch (error) {
      if (request !== activeRequest.current) return;
      if (handleSessionError(error)) return;
      if (error.status === 404) {
        // Foi excluída em outra aba/dispositivo ou o link é de outra conta.
        setConversations(old => old.filter(c => c.id_conversa !== id));
        resetActiveConversation();
        setNotice("Essa conversa não existe mais.");
        return;
      }
      setNotice(error.message);
    } finally {
      if (request === activeRequest.current) setHistoryLoading(false);
    }
  }
  // "Nova conversa" só limpa a tela. A conversa é criada no banco na primeira
  // mensagem (ver sendMessage), assim não ficam conversas vazias no histórico.
  function newConversation() {
    if (!getToken()) {
      setNotice("Entre na sua conta para salvar conversas.");
      return;
    }
    if (loading) return;
    goTo("/chat");
    resetActiveConversation();
    setDraft("");
    setMobileMenu(false);
  }
  // Chamadas pelo ConversationList. Relançam o erro para o componente manter
  // o campo de edição/confirmação aberto.
  async function renameConversation(conversa, titulo) {
    try {
      const updated = await updateConversation(conversa.id_conversa, { titulo }, getToken());
      setConversations(old => old.map(c => c.id_conversa === updated.id_conversa ? updated : c));
      if (activeConversationId === updated.id_conversa) setActiveProject(updated.titulo);
      setNotice("Conversa renomeada.");
    } catch (error) {
      if (!handleSessionError(error)) setNotice(`Não foi possível renomear: ${error.message}`);
      throw error;
    }
  }
  async function removeConversation(conversa) {
    try {
      await deleteConversation(conversa.id_conversa, getToken());
    } catch (error) {
      if (handleSessionError(error)) throw error;
      if (error.status !== 404) {
        setNotice(`Não foi possível excluir: ${error.message}`);
        throw error;
      }
      // 404: já não existia no servidor; segue removendo da lista.
    }
    setConversations(old => old.filter(c => c.id_conversa !== conversa.id_conversa));
    if (activeConversationId === conversa.id_conversa) resetActiveConversation();
    setNotice("Conversa excluída.");
  }
  /** Pede a resposta da IA para a conversa e mostra o resultado (ou o erro) na tela. */
  async function requestReply(conversationId, text) {
    const controller = new AbortController();
    replyAbort.current = controller;
    followReply.current = true;
    const replyKey = `resposta-${++replyCount.current}`;
    // Cria a mensagem da IA no primeiro pedaço de texto e depois só a atualiza.
    const showReply = (changes) => {
      if (controller.signal.aborted || activeConversationRef.current !== conversationId) return;
      setMessages(old => old.some(m => m.key === replyKey)
        ? old.map(m => m.key === replyKey ? { ...m, ...changes } : m)
        : [...old, { role: "assistant", key: replyKey, live: true, ...changes }]);
    };
    try {
      const reply = await generateReply({
        conversationId,
        text,
        modelId: selectedModel,
        token: getToken(),
        signal: controller.signal,
        onText: (partial) => showReply({ text: partial }),
      });
      if (activeConversationRef.current !== conversationId) return; // usuário trocou de conversa
      showReply({ text: reply.text, id: reply.id, mock: isAiMock, done: true });
      setConversations(old => sortByRecent(old.map(c =>
        c.id_conversa === conversationId ? { ...c, data_atualizacao: new Date().toISOString() } : c)));
    } catch (error) {
      if (controller.signal.aborted || activeConversationRef.current !== conversationId) return;
      if (handleSessionError(error)) return;
      // O que chegou pela metade sai da tela: o servidor não gravou.
      setMessages(old => [...old.filter(m => m.key !== replyKey), {
        role: "error",
        text: error.message,
        retryable: error.retryable !== false,
        retryText: text,
        conversationId,
      }]);
    } finally {
      if (replyAbort.current === controller) replyAbort.current = null;
    }
  }

  /** Botão "Tentar novamente" da mensagem de erro. */
  async function retryReply(errorMessage) {
    if (loading) return;
    setMessages(old => old.filter(m => m !== errorMessage));
    setLoading(true);
    try {
      await requestReply(errorMessage.conversationId, errorMessage.retryText);
    } finally {
      setLoading(false);
    }
  }

  const sendMessage = async (content = draft) => {
    const text = content.trim();
    if (!text || loading || historyLoading) return;
    if (!getToken()) {
      setNotice("Entre na sua conta para conversar com a IA.");
      return;
    }
    setLoading(true);
    try {
      let id = activeConversationId;
      if (!id) {
        const created = await createConversation(
          {
            titulo: text.slice(0, 80),
            id_projeto: selectedProjectId || undefined,
            // Antes de a lista carregar, confia no id da URL; depois, só no que existe.
            id_brand_kit: (brandKitsStatus === "ready" ? currentBrandKit?.id_brand_kit : brandFromUrl) || undefined,
          },
          getToken(),
        );
        id = created.id_conversa;
        activeConversationRef.current = id;
        setActiveConversationId(id);
        setActiveProject(created.titulo);
        setConversations(old => [created, ...old]);
        syncConversationInUrl(id);
      } else {
        const current = conversations.find(c => c.id_conversa === id);
        if (current?.titulo === "Nova conversa" && messages.length === 0) {
          const updated = await updateConversation(id, { titulo: text.slice(0, 80) }, getToken());
          setActiveProject(updated.titulo);
          setConversations(old => old.map(c => c.id_conversa === id ? updated : c));
        }
      }
      const saved = await addMessage(id, { papel: "usuario", conteudo: text }, getToken());
      setMessages(old => [...old, { role: "user", text: saved.conteudo, id: saved.id_mensagem }]);
      setDraft("");
      setConversations(old => sortByRecent(old.map(c =>
        c.id_conversa === id ? { ...c, data_atualizacao: new Date().toISOString() } : c)));
      await requestReply(id, text);
    } catch (error) {
      if (!handleSessionError(error)) setNotice(`Não foi possível enviar: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
  const exportSVG = () => {
    const logo = logos[selectedLogo];
    let shape = '<circle cx="100" cy="90" r="22" fill="white" />';
    if (logo.icon === "hex")
      shape =
        '<polygon points="100,62 124,76 124,104 100,118 76,104 76,76" fill="none" stroke="white" stroke-width="6" />';
    if (logo.icon === "flame")
      shape =
        '<path d="M100 56 C118 84 132 90 124 111 C114 137 76 130 76 105 C76 88 94 81 100 56Z" fill="white" />';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 200 200"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#ff8a4a"/><stop offset="0.52" stop-color="#ce3e76"/><stop offset="1" stop-color="#633afa"/></linearGradient></defs><rect width="200" height="200" rx="24" fill="url(#g)"/>${shape}<text x="100" y="162" fill="white" font-family="Arial,sans-serif" font-size="32" font-weight="bold" text-anchor="middle">Braza</text></svg>`;
    downloadFile(
      "braza-logo.svg",
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
    );
    setNotice("Logo SVG exportado.");
  };
  const exportPNG = () => {
    const [w, h] = posterSizes[format];
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#e75167");
    grad.addColorStop(0.35, "#ff914e");
    grad.addColorStop(0.7, "#be397e");
    grad.addColorStop(1, "#6439f8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.34, 12, 0, 2 * Math.PI);
    ctx.fill();
    ctx.font = `700 ${Math.round(w * 0.16)}px Arial, sans-serif`;
    ctx.fillText("Braza", w / 2, h * 0.55);
    ctx.font = `${Math.round(w * 0.035)}px Arial, sans-serif`;
    ctx.fillText(subtitle, w / 2, h * 0.61);
    canvas.toBlob((blob) => {
      if (blob) {
        downloadFile(`braza-${format.toLowerCase()}.png`, blob);
        setNotice("PNG exportado.");
      }
    }, "image/png");
  };
  const changeText = () => {
    const next = window.prompt("Texto do cartaz:", subtitle);
    if (next !== null && next.trim()) setSubtitle(next.trim().toUpperCase());
  };
  const openDemo = (key) => {
    setToolsOpen(false);
    setDialog(key);
  };
  const togglePlugin = (name) =>
    setSelectedPlugins((old) =>
      old.includes(name) ? old.filter((item) => item !== name) : [...old, name],
    );
  const projectNames = [
    "Identidade Braza",
    "Caramella · Lançamento",
    "Studio Aurora",
  ];
  const projectTerm = search.trim().toLowerCase();
  // A cor vem da posição na lista completa, para não mudar durante a busca.
  const visibleProjects = projects
    .map((project, i) => ({ ...project, dot: i % 3 }))
    .filter(project => project.nome.toLowerCase().includes(projectTerm));
  const visibleConversations = selectedProjectId
    ? conversations.filter(c => c.id_projeto === selectedProjectId)
    : conversations;
  // Projeto da conversa aberta ou, numa conversa nova, o que vai recebê-la.
  const currentProjectId = activeConversationId
    ? conversations.find(c => c.id_conversa === activeConversationId)?.id_projeto
    : selectedProjectId;
  const currentProjectName = projects.find(p => p.id_projeto === currentProjectId)?.nome;
  const currentBrandKitId = activeConversationId
    ? conversations.find(c => c.id_conversa === activeConversationId)?.id_brand_kit
    : brandFromUrl;
  const currentBrandKit = brandKits.find(k => k.id_brand_kit === currentBrandKitId) || null;
  const headerSubtitle = loggedIn
    ? (currentProjectName ? `Projeto: ${currentProjectName}` : "Sem projeto")
    + (currentBrandKit ? ` · Marca: ${currentBrandKit.nome}` : "")
    : "Cafeteria · logo, paleta e peças";
  const openingConversation = historyLoading && messages.length === 0 && Boolean(searchParams.get("c"));
  const showWelcome = messages.length === 0 && !activeConversationId && !loading && !openingConversation;
  const shareLink = async () => {
    setMoreOpen(false);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("Link copiado.");
    } catch {
      setNotice("Não foi possível copiar o link.");
    }
  };
  const pickStarter = (prompt) => {
    setDraft(prompt);
    composerInput.current?.focus();
  };
  return (
    <div className={`mk-shell ${isWide && brandOpen ? "has-brand" : ""} ${sideDocked ? "" : "side-closed"}`}>
      {(mobileMenu || (!isWide && brandOpen)) && (
        <button
          type="button"
          className="mk-backdrop"
          aria-label="Fechar painel"
          onClick={() => { setMobileMenu(false); setBrandDrawer(false); }}
        />
      )}
      <aside className={`mk-sidebar ${mobileMenu ? "is-open" : ""}`}>
        <div className="mk-sidebar-top">
          <a className="mk-brand-logo mk-brand-home" href="/" aria-label="MAKIIA, página inicial">
            <Logo size={38} showName={false} />
          </a>
          <button
            type="button"
            className="mk-icon-action mk-side-close"
            aria-label="Recolher barra lateral"
            title="Recolher barra lateral"
            onClick={() => (isSideDrawer ? setMobileMenu(false) : setSideDocked(false))}
          >
            <AppIcon name="close" size={15} />
          </button>
          <button
            className="mk-new-btn"
            onClick={newConversation}
            disabled={loading}
          >
            <AppIcon name="plus" /> Nova conversa
          </button>
          <button
            type="button"
            className="mk-nav-btn"
            aria-current={projectsView ? "page" : undefined}
            onClick={openProjects}
          >
            <AppIcon name="folder" /> Projetos
            {loggedIn && projectsStatus === "ready" && projects.length > 0 && <small>{projects.length}</small>}
          </button>
          <label className="mk-search">
            <input
              placeholder="Buscar conversas e projetos"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar conversas e projetos"
            />
          </label>
        </div>
        {/* Projetos e recentes rolam; topo (logo, nova conversa, busca) e rodapé (conta) ficam fixos */}
        <div className="mk-side-scroll">
          <div className="mk-side-group">
            <p className="mk-side-title">
              Projetos de marca
              <span className="mk-side-actions">
                {loggedIn && (
                  <button type="button" className="mk-side-add" aria-label="Criar projeto" title="Criar projeto" onClick={() => goTo("/projetos/novo")}>
                    <AppIcon name="plus" size={13} />
                  </button>
                )}
              </span>
            </p>
            {loggedIn && projectsStatus === "loading" && (
              <small className="mk-side-note">Carregando projetos...</small>
            )}
            {loggedIn && projectsStatus === "error" && (
              <small className="mk-side-note" role="status">Não foi possível carregar os projetos.</small>
            )}
            {loggedIn && projectsStatus === "ready" && projects.length === 0 && (
              <small className="mk-side-note">
                Nenhum projeto ainda. <Link to={`/projetos/novo?${searchParams}`}>Criar projeto</Link>
              </small>
            )}
            {loggedIn && projectsStatus === "ready" && projects.length > 0 && visibleProjects.length === 0 && (
              <small className="mk-side-note">Nenhum projeto encontrado para “{search.trim()}”.</small>
            )}
            {loggedIn && projectsStatus === "ready" && visibleProjects.map(project => {
              const selected = project.id_projeto === selectedProjectId;
              return (
                <button
                  type="button"
                  className={`mk-project ${selected ? "active" : ""}`}
                  key={project.id_projeto}
                  aria-pressed={selected}
                  title={project.nome}
                  onClick={() => (selected && !projectsView
                    ? setUrlParams({ projeto: null })
                    : openProject(project.id_projeto))}
                >
                  <span className={`mk-project-dot dot-${project.dot}`} />
                  <span className="mk-project-name">{project.nome}</span>
                </button>
              );
            })}
            {/* Sem login, continuam os projetos de demonstração */}
            {!loggedIn && projectNames
              .filter((name) => name.toLowerCase().includes(search.toLowerCase()))
              .map((name, i) => (
                <button
                  className={`mk-project ${activeProject === name ? "active" : ""}`}
                  key={name}
                  onClick={() => {
                    setActiveProject(name);
                    setMobileMenu(false);
                    if (name !== "Identidade Braza")
                      setNotice(
                        "Projeto selecionado. Os conteúdos desta demonstração são da marca Braza.",
                      );
                  }}
                >
                  <span className={`mk-project-dot dot-${i}`} />
                  <span>{name}</span>
                </button>
              ))}
          </div>
          <div className="mk-side-group mk-recents">
            <p className="mk-side-title">
              Recentes
              {selectedProjectId && (
                <button type="button" className="mk-side-clear" onClick={() => setUrlParams({ projeto: null })}>
                  Mostrar todas
                </button>
              )}
            </p>
            <ConversationList
              conversations={visibleConversations}
              emptyText={selectedProjectId ? "Nenhuma conversa neste projeto ainda." : undefined}
              activeId={activeConversationId}
              search={search}
              loading={historyLoading}
              loggedIn={loggedIn}
              onOpen={(id) => { goTo("/chat"); openConversation(id); }}
              onRename={renameConversation}
              onDelete={removeConversation}
            />
          </div>
        </div>
        <div className="mk-sidebar-bottom">
          <div className="mk-side-tools">
            <button
              onClick={() =>
                setNotice("Galeria: funcionalidade a conectar ao backend.")
              }
            >
              <AppIcon name="grid" /> Galeria
            </button>
            <button
              type="button"
              aria-pressed={brandOpen}
              onClick={() => { goTo("/chat"); setBrandOpen(!brandOpen); }}
            >
              <AppIcon name="palette" /> Brand kit
            </button>
          </div>
          <div className="mk-account-control">
            <button type="button" className="mk-account mk-account-button"
              onClick={() => setAccountMenuOpen(v => !v)}
              aria-expanded={accountMenuOpen} aria-label="Opções da conta">
              <span className="mk-avatar">{getInitials(session?.usuario?.nome)}</span>
              <span className="mk-account-details">
                <strong>{session?.usuario?.nome || "Visitante"}</strong>
                <small>{session?.usuario?.email || "Faça login para continuar"}</small>
              </span>
              <AppIcon name="chevron" size={16} />
            </button>
            {accountMenuOpen && (
              <div className="mk-account-menu">
                {session ? <button type="button" onClick={logout}>Sair da conta</button>
                  : <a href="/login">Entrar na Makiia</a>}
              </div>
            )}
          </div>
        </div>
      </aside>
      <main className="mk-main">
        <header className="mk-header">
          <div className="mk-head-title">
            <button
              type="button"
              className="mk-icon-action mk-menu-open"
              aria-label="Abrir barra lateral"
              title="Abrir barra lateral"
              onClick={() => (isSideDrawer ? setMobileMenu(true) : setSideDocked(true))}
            >
              <AppIcon name="menu" />
            </button>
            <div>
              <strong>{projectsView ? projectViews[projectsView].title : activeProject}</strong>
              <small>{projectsView ? projectViews[projectsView].subtitle : headerSubtitle}</small>
            </div>
          </div>
          {projectsView && (
            <div className="mk-header-actions">
              <button
                type="button"
                className="mk-view-btn"
                onClick={() => goTo(projectsView === "lista" ? "/chat" : "/projetos")}
              >
                {projectsView === "lista" ? <>Voltar<span> ao chat</span></> : "Ver projetos"}
              </button>
              {projectsView === "lista" && (
                <button type="button" className="mk-view-btn is-primary" onClick={() => goTo("/projetos/novo")}>
                  Novo projeto
                </button>
              )}
            </div>
          )}
          <div className="mk-header-actions" hidden={Boolean(projectsView)}>
            <button type="button" className="mk-head-btn" title="Compartilhar" aria-label="Compartilhar" onClick={shareLink}>
              <AppIcon name="share" size={15} /> <span>Compartilhar</span>
            </button>
            <button type="button" className="mk-head-btn" title="Exportar" aria-label="Exportar" onClick={exportPNG}>
              <AppIcon name="download" size={15} /> <span>Exportar</span>
            </button>
            <AiPicker
              selectedId={selectedModel}
              open={modelOpen}
              onOpenChange={handleModelOpen}
              models={loggedIn ? aiModels : DEMO_MODELS}
              status={loggedIn ? aiModelsStatus : "ready"}
              demo={!loggedIn}
              onRetry={() => { setAiModelsStatus("loading"); setAiModelsReload(n => n + 1); }}
              onSelect={(model) => {
                if (!loggedIn) {
                  setNotice("Entre na sua conta para escolher a IA que responde no chat.");
                  return;
                }
                setSelectedModel(model.id);
                saveModel(model.id);
                setNotice(`${model.name} vai responder às próximas mensagens.`);
              }}
            />
            {/* Celular: compartilhar e exportar ficam neste menu */}
            <div className="mk-more">
              <button
                type="button"
                className="mk-icon-action"
                aria-label="Mais opções"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen(v => !v)}
              >
                <AppIcon name="more" size={18} />
              </button>
              {moreOpen && (
                <div className="mk-more-menu">
                  <button type="button" onClick={() => { setMoreOpen(false); setBrandOpen(true); }}>
                    <AppIcon name="palette" size={16} /> Brand kit
                  </button>
                  <button type="button" onClick={shareLink}>
                    <AppIcon name="share" size={16} /> Compartilhar
                  </button>
                  <button type="button" onClick={() => { setMoreOpen(false); exportPNG(); }}>
                    <AppIcon name="download" size={16} /> Exportar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        {projectsView && loggedIn && (
          <div className="pj-shell pj-embed">
            {projectsView === "lista" ? (
              <Projetos
                projects={projects}
                conversations={conversations}
                status={projectsStatus}
                selectedId={selectedProjectId}
                onOpen={openProject}
                onCreate={() => goTo("/projetos/novo")}
                onEdit={(id) => goTo(`/projetos/${id}/editar`)}
                onDelete={removeProject}
                onRetry={() => { setProjectsStatus("loading"); setProjectsReload(k => k + 1); }}
              />
            ) : (
              <ProjetoForm
                key={editMatch?.params.id || "novo"}
                id={editMatch?.params.id}
                onSaved={handleProjectSaved}
                onCancel={() => goTo("/projetos")}
                onNotFound={() => { setNotice("Projeto não encontrado."); goTo("/projetos"); }}
                onSessionError={handleSessionError}
              />
            )}
          </div>
        )}
        {/* A conversa fica montada (só escondida) para não perder o texto nem a rolagem */}
        <div className="mk-chat-view" hidden={Boolean(projectsView)}>
          <div className="mk-chat-scroll" ref={chatScroll} onScroll={handleChatScroll}>
            {showWelcome && (
              <ChatWelcome
                firstName={session?.usuario?.nome?.trim().split(/\s+/)[0]}
                projectName={currentProjectName}
                onPick={pickStarter}
              />
            )}
            <div className="mk-chat-content" hidden={showWelcome}>
              {openingConversation && (
                <div className="mk-typing" role="status">
                  <span className="mk-typing-dots"><span /><span /><span /></span>
                  Abrindo conversa...
                </div>
              )}
              {messages.map((msg, index) => (
                <div key={msg.key ?? index} className={`mk-message mk-message-${msg.role}`}>
                  {msg.role === "user" ? (
                    <div className="mk-user-bubble">{msg.text}</div>
                  ) : msg.role === "error" ? (
                    <div className="mk-ai-error" role="alert">
                      <span><strong>Não foi possível responder.</strong> {msg.text}</span>
                      {msg.retryable && (
                        <button type="button" disabled={loading} onClick={() => retryReply(msg)}>
                          Tentar novamente
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mk-assistant-block">
                      {msg.type && (
                        <div className="mk-thought">
                          <span className="mk-orange-dot" /> Esculpiu por{" "}
                          {msg.type === "logos" ? 9 : 14} segundos <span>⌄</span>
                        </div>
                      )}
                      {msg.live ? (
                        <StreamingText text={msg.text} done={Boolean(msg.done)} onProgress={keepReplyInView}>
                          {msg.mock && <span className="mk-mock-tag">simulada</span>}
                        </StreamingText>
                      ) : (
                        <AssistantText text={msg.text} />
                      )}
                      {msg.type === "logos" && (
                        <>
                          <div className="mk-logo-grid">
                            {logos.map((logo, i) => (
                              <button
                                key={logo.name}
                                className={`mk-logo-card ${selectedLogo === i ? "selected" : ""}`}
                                onClick={() => setSelectedLogo(i)}
                              >
                                <div className="mk-logo-canvas">
                                  <LogoMark type={logo.icon} />
                                </div>
                                <div className="mk-logo-footer">
                                  <strong>{logo.name}</strong>
                                  <small>
                                    {selectedLogo === i ? "Escolhido" : logo.sub}
                                  </small>
                                </div>
                              </button>
                            ))}
                          </div>
                          <div className="mk-palette-inline">
                            {colors
                              .slice(0, 5)
                              .filter((c) => c.name !== "Violeta")
                              .map((c) => (
                                <span
                                  key={c.name}
                                  title={c.name}
                                  style={{ background: c.hex }}
                                />
                              ))}
                            <small>Paleta Braza</small>
                          </div>
                          <div className="mk-actions">
                            <button
                              className="mk-gradient-button"
                              onClick={() => {
                                setNotice(
                                  `${logos[selectedLogo].name} aplicado.`,
                                );
                              }}
                            >
                              Aplicar em cartaz
                            </button>
                            <button
                              onClick={() => setSelectedLogo((i) => (i + 1) % 3)}
                            >
                              <AppIcon name="refresh" size={14} /> Gerar variações
                            </button>
                            <button onClick={exportSVG}>Exportar SVG</button>
                          </div>
                        </>
                      )}
                      {msg.type === "poster" && (
                        <div className="mk-output-card">
                          <PosterArt
                            selectedLogo={selectedLogo}
                            format={format}
                            subtitle={subtitle}
                            compact
                          />
                          <div className="mk-output-data">
                            <strong>
                              Cartaz · {posterSizes[format].join(" × ")}
                            </strong>
                            <p>
                              Formato de {format.toLowerCase()}. Texto legível,
                              logo com respiro e 100% da paleta.
                            </p>
                            <div className="mk-format-options">
                              {Object.keys(posterSizes).map((name) => (
                                <button
                                  key={name}
                                  className={format === name ? "active" : ""}
                                  onClick={() => setFormat(name)}
                                >
                                  {name}
                                </button>
                              ))}
                            </div>
                            <div className="mk-actions">
                              <button onClick={changeText}>Trocar texto</button>
                              <button onClick={() => window.print()}>
                                Exportar PDF
                              </button>
                              <button onClick={exportPNG}>Exportar PNG</button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {loading && !messages.at(-1)?.live && (
                <div className="mk-message mk-message-assistant">
                  <div className="mk-typing" role="status" aria-live="polite">
                    <span className="mk-typing-dots"><span /><span /><span /></span>
                    Makiia está pensando...
                  </div>
                </div>
              )}
              <div ref={chatEnd} />
            </div>
          </div>
          <div className="mk-composer-wrap">
            <div className="mk-composer-inner">
              {messages.length > 0 && (
                <div className="mk-quick-actions">
                  {quickActions.map((action) => (
                    <button type="button" key={action} onClick={() => sendMessage(action)}>
                      {action}
                    </button>
                  ))}
                </div>
              )}
              <form
                className="mk-composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
              >
                <textarea
                  ref={composerInput}
                  rows="1"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={modePlaceholders[demoMode]}
                  aria-label="Sua mensagem"
                />
                <div className="mk-compose-bottom">
                  <div className="mk-tools-anchor">
                    <button
                      type="button"
                      className="mk-icon-action"
                      onClick={() => {
                        setToolsOpen((o) => !o);
                        setModelOpen(false);
                      }}
                      aria-label="Abrir ferramentas e anexos"
                      aria-expanded={toolsOpen}
                    >
                      <AppIcon name="plus" size={19} />
                    </button>
                    {toolsOpen && (
                      <div className="mk-tools-menu">
                        <div className="mk-popover-heading">
                          CRIAR E ADICIONAR
                        </div>
                        {toolOptions.map((option) => (
                          <button
                            type="button"
                            key={option.id}
                            className="mk-tool-option"
                            onClick={() => openDemo(option.id)}
                          >
                            <span className="mk-tool-icon">
                              <AppIcon name={option.icon} size={18} />
                            </span>
                            <span>
                              <strong>{option.name}</strong>
                              <small>{option.sub}</small>
                            </span>
                            <span className="mk-demo-tag">Demo</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="mk-compose-separator" />
                  <div className="mk-compose-pills">
                    <button
                      className="mk-pill mk-plugin-shortcut"
                      type="button"
                      onClick={() => openDemo("plugins")}
                    >
                      <AppIcon name="plug" size={14} /> Plugins
                      {selectedPlugins.length > 0
                        ? ` · ${selectedPlugins.length}`
                        : ""}
                    </button>
                    {["Logo", "Cartaz", "Post", "Identidade"].map((item) => (
                      <button
                        className={`mk-pill ${demoMode === item ? "active" : ""}`}
                        type="button"
                        aria-pressed={demoMode === item}
                        key={item}
                        onClick={() => setDemoMode(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <div className="mk-composer-right">
                    <button
                      className="mk-icon-action"
                      type="button"
                      onClick={() => openDemo("audio")}
                      aria-label="Abrir opções de áudio"
                      title="Áudio"
                    >
                      <AppIcon name="mic" size={19} />
                    </button>
                    <button
                      type="submit"
                      className="mk-send"
                      disabled={!draft.trim() || loading || historyLoading}
                      aria-label="Enviar mensagem"
                    >
                      <AppIcon name="send" size={20} />
                    </button>
                  </div>
                </div>
              </form>
              <p className="mk-disclaimer">
                {isAiMock
                  ? "Modo de teste: as respostas são simuladas até a IA ser conectada."
                  : "A Makiia pode cometer erros. Revise o conteúdo antes de publicar."}
              </p>
            </div>
          </div>
        </div>
      </main>
      <BrandKit
        colors={colors}
        loggedIn={loggedIn}
        kits={brandKits}
        status={brandKitsStatus}
        selected={currentBrandKit}
        disabled={brandSaving || loading || historyLoading}
        returnTo={`/chat?${searchParams}`}
        onSelect={selectBrandKit}
        onRetry={() => { setBrandKitsStatus("loading"); setBrandKitsReload(k => k + 1); }}
        open={brandOpen}
        onClose={() => setBrandOpen(false)}
        onNotice={setNotice}
      />
      {dialog && (
        <div
          className="mk-dialog-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDialog(null);
          }}
        >
          <section
            className="mk-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Ferramenta demonstrativa"
          >
            <div className="mk-dialog-header">
              <div className="mk-dialog-title">
                <span className="mk-dialog-emblem">
                  <AppIcon
                    name={
                      dialog === "audio"
                        ? "mic"
                        : toolOptions.find((item) => item.id === dialog)
                          ?.icon || "sparkles"
                    }
                    size={20}
                  />
                </span>
                <div>
                  <strong>
                    {dialog === "audio"
                      ? "Áudio e voz"
                      : toolOptions.find((item) => item.id === dialog)?.name ||
                      "Ferramenta"}
                  </strong>
                  <small>Prévia da funcionalidade · Sem backend</small>
                </div>
              </div>
              <button
                type="button"
                className="mk-icon-action"
                onClick={() => setDialog(null)}
                aria-label="Fechar"
              >
                <AppIcon name="close" size={18} />
              </button>
            </div>
            {dialog === "plugins" ? (
              <>
                <p className="mk-dialog-description">
                  Explore as integrações disponíveis para sua área de criação.
                  Marque quais gostaria de utilizar futuramente.
                </p>
                <div className="mk-plugins-grid">
                  {demoPlugins.map((name) => (
                    <button
                      type="button"
                      key={name}
                      className={`mk-plugin-card ${selectedPlugins.includes(name) ? "selected" : ""}`}
                      onClick={() => togglePlugin(name)}
                    >
                      <span className="mk-plugin-symbol">
                        <AppIcon name="plug" size={19} />
                      </span>
                      <strong>{name}</strong>
                      <small>
                        {selectedPlugins.includes(name)
                          ? "Selecionado"
                          : "Não conectado"}
                      </small>
                      {selectedPlugins.includes(name) && (
                        <span className="mk-selected-check">
                          <AppIcon name="check" size={13} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </>
            ) : dialog === "audio" ? (
              <>
                <p className="mk-dialog-description">
                  Escolha como gostaria de trabalhar com voz. Os recursos abaixo
                  são apenas uma simulação visual.
                </p>
                <div className="mk-demo-tiles">
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        "Gravação de áudio indisponível na demonstração.",
                      )
                    }
                  >
                    <AppIcon name="mic" size={23} />
                    <strong>Gravar mensagem</strong>
                    <small>Capturar e transcrever sua voz</small>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        "Conversação por voz indisponível na demonstração.",
                      )
                    }
                  >
                    <AppIcon name="volume" size={23} />
                    <strong>Conversa por voz</strong>
                    <small>Falar com a Makiia em tempo real</small>
                  </button>
                </div>
                <div className="mk-demo-sound">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </>
            ) : dialog === "arquivo" ? (
              <>
                <p className="mk-dialog-description">
                  Visualize como será o envio de arquivos quando o backend
                  estiver conectado.
                </p>
                <div className="mk-drop-zone">
                  <AppIcon name="clip" size={30} />
                  <strong>Arraste um arquivo para cá</strong>
                  <small>PDF, PNG, JPG, DOCX, PPTX e outros formatos</small>
                  <span>Seleção ilustrativa · Upload desativado</span>
                </div>
              </>
            ) : (
              <>
                <p className="mk-dialog-description">
                  Configure uma nova criação para o seu projeto. Esta tela
                  apresenta as opções que estarão disponíveis após a integração.
                </p>
                <div className="mk-demo-preview">
                  <AppIcon
                    name={
                      toolOptions.find((item) => item.id === dialog)?.icon ||
                      "sparkles"
                    }
                    size={35}
                  />
                  <span>Espaço de criação</span>
                  <small>
                    {dialog === "imagem"
                      ? "Geração visual e referências"
                      : dialog === "desenho"
                        ? "Canvas e ferramentas de desenho"
                        : dialog === "pdf"
                          ? "Documentos e exportação"
                          : "Layouts de apresentações e slides"}
                  </small>
                </div>
                <label className="mk-demo-field">
                  Descrição ou instruções
                  <textarea
                    placeholder="Descreva o que deseja criar..."
                    rows="3"
                  />
                </label>
              </>
            )}
            <div className="mk-dialog-footer">
              <span>
                <AppIcon name="spark" size={13} /> Disponível em breve
              </span>
              <button type="button" onClick={() => setDialog(null)}>
                Concluir
              </button>
            </div>
          </section>
        </div>
      )}
      {notice && (
        <div className="mk-toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
