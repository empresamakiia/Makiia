import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo/Logo.jsx";
import { getToken, clearSession } from "../../services/auth";
import { listConversations } from "../../services/conversations";
import { deleteProject, listProjects, PROJECT_STATUS, statusLabel } from "../../services/projects";
import "./Projetos.css";

const FILTERS = [{ value: "todos", label: "Todos" }, ...PROJECT_STATUS];

function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

/** Barra do topo. `current`: página atual ("projetos" ou "brand-kits"). */
export function ProjectsTopbar({ current = "projetos" }) {
    return (
        <header className="pj-topbar">
            <Link to="/" className="pj-brand" aria-label="MAKIIA, página inicial">
                <Logo size={28} />
            </Link>
            <nav className="pj-nav" aria-label="Navegação do app">
                <Link to="/chat">Chat</Link>
                <Link to="/projetos" aria-current={current === "projetos" ? "page" : undefined}>Projetos</Link>
                <Link to="/brand-kits" aria-current={current === "brand-kits" ? "page" : undefined}>Brand kits</Link>
            </nav>
        </header>
    );
}

export default function Projetos() {
    const navigate = useNavigate();
    const location = useLocation();
    const [projects, setProjects] = useState([]);
    const [conversationCount, setConversationCount] = useState({});
    const [status, setStatus] = useState("loading"); // loading | ready | error
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("todos");
    const [confirmId, setConfirmId] = useState(null);
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(location.state?.notice || "");
    const [highlightId] = useState(location.state?.highlightId ?? null);
    const [reloadKey, setReloadKey] = useState(0);

    // Sem sessão, manda para o login.
    useEffect(() => {
        if (!getToken()) navigate("/login", { replace: true });
    }, [navigate]);

    // Limpa o aviso vindo da tela de criar/editar, para não reaparecer ao recarregar.
    useEffect(() => {
        if (location.state) navigate(location.pathname, { replace: true, state: null });
    }, [location, navigate]);

    useEffect(() => {
        if (!notice) return;
        const t = setTimeout(() => setNotice(""), 3600);
        return () => clearTimeout(t);
    }, [notice]);

    useEffect(() => {
        const token = getToken();
        if (!token) return;
        let cancelled = false;
        Promise.all([listProjects(token), listConversations(token).catch(() => [])])
            .then(([items, conversas]) => {
                if (cancelled) return;
                const counts = {};
                for (const c of conversas) if (c.id_projeto) counts[c.id_projeto] = (counts[c.id_projeto] || 0) + 1;
                setProjects([...items].sort((a, b) => new Date(b.data_atualizacao) - new Date(a.data_atualizacao)));
                setConversationCount(counts);
                setStatus("ready");
            })
            .catch(err => {
                if (cancelled) return;
                if (err.status === 401) {
                    clearSession();
                    navigate("/login", { replace: true });
                    return;
                }
                setError(err.message);
                setStatus("error");
            });
        return () => { cancelled = true; };
    }, [navigate, reloadKey]);

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        return projects.filter(p =>
            (filter === "todos" || (p.status || "ativo") === filter) &&
            (!term || p.nome.toLowerCase().includes(term) || (p.descricao || "").toLowerCase().includes(term)));
    }, [projects, search, filter]);

    async function handleDelete(project) {
        setBusyId(project.id_projeto);
        try {
            await deleteProject(project.id_projeto, getToken());
            setProjects(old => old.filter(p => p.id_projeto !== project.id_projeto));
            setNotice(`Projeto "${project.nome}" excluído.`);
            setConfirmId(null);
        } catch (err) {
            if (err.status === 404) {
                setProjects(old => old.filter(p => p.id_projeto !== project.id_projeto));
                setConfirmId(null);
            } else {
                setNotice(`Não foi possível excluir: ${err.message}`);
            }
        } finally {
            setBusyId(null);
        }
    }

    function retry() {
        setStatus("loading");
        setError("");
        setReloadKey(k => k + 1);
    }

    return (
        <div className="pj-shell">
            <ProjectsTopbar />

            <main className="pj-main">
                <div className="pj-head">
                    <div>
                        <h1>Projetos</h1>
                        <p>Organize suas conversas e criações por cliente, campanha ou marca.</p>
                    </div>
                    <Link to="/projetos/novo" className="pj-btn-primary">
                        <span aria-hidden="true">+</span> Novo projeto
                    </Link>
                </div>

                {status !== "error" && projects.length > 0 && (
                    <div className="pj-toolbar">
                        <label className="pj-search">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Buscar por nome ou descrição"
                                aria-label="Buscar projetos"
                            />
                        </label>
                        <div className="pj-filters" role="group" aria-label="Filtrar por situação">
                            {FILTERS.map(f => (
                                <button
                                    key={f.value}
                                    type="button"
                                    className={filter === f.value ? "is-active" : ""}
                                    aria-pressed={filter === f.value}
                                    onClick={() => setFilter(f.value)}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {status === "loading" && (
                    <div className="pj-grid" aria-label="Carregando projetos">
                        {[0, 1, 2].map(i => <div key={i} className="pj-card pj-card-skeleton" />)}
                    </div>
                )}

                {status === "error" && (
                    <div className="pj-empty" role="alert">
                        <strong>Não foi possível carregar os projetos.</strong>
                        <p>{error}</p>
                        <button type="button" className="pj-btn-ghost" onClick={retry}>Tentar novamente</button>
                    </div>
                )}

                {status === "ready" && projects.length === 0 && (
                    <div className="pj-empty">
                        <div className="pj-empty-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></svg>
                        </div>
                        <strong>Você ainda não tem projetos</strong>
                        <p>Crie um projeto para agrupar as conversas de uma marca ou campanha.</p>
                        <Link to="/projetos/novo" className="pj-btn-primary">Criar primeiro projeto</Link>
                    </div>
                )}

                {status === "ready" && projects.length > 0 && visible.length === 0 && (
                    <div className="pj-empty">
                        <strong>Nenhum projeto encontrado</strong>
                        <p>Tente outro termo de busca ou outro filtro.</p>
                    </div>
                )}

                {status === "ready" && visible.length > 0 && (
                    <ul className="pj-grid">
                        {visible.map(project => {
                            const id = project.id_projeto;
                            const total = conversationCount[id] || 0;
                            const st = project.status || "ativo";
                            return (
                                <li key={id} className={`pj-card ${highlightId === id ? "is-new" : ""}`}>
                                    {confirmId === id ? (
                                        <div className="pj-confirm" role="alertdialog" aria-label="Confirmar exclusão">
                                            <strong>Excluir "{project.nome}"?</strong>
                                            <p>As conversas deste projeto continuam no seu histórico, só deixam de pertencer a ele.</p>
                                            <div className="pj-confirm-actions">
                                                <button type="button" className="pj-btn-danger" disabled={busyId === id} onClick={() => handleDelete(project)}>
                                                    {busyId === id ? "Excluindo..." : "Excluir projeto"}
                                                </button>
                                                <button type="button" className="pj-btn-ghost" disabled={busyId === id} onClick={() => setConfirmId(null)}>
                                                    Cancelar
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="pj-card-top">
                                                <span className={`pj-status is-${st}`}>{statusLabel(st)}</span>
                                                <div className="pj-card-actions">
                                                    <Link to={`/projetos/${id}/editar`} className="pj-icon" title="Editar" aria-label={`Editar ${project.nome}`}>
                                                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
                                                    </Link>
                                                    <button type="button" className="pj-icon is-danger" title="Excluir" aria-label={`Excluir ${project.nome}`} onClick={() => setConfirmId(id)}>
                                                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></svg>
                                                    </button>
                                                </div>
                                            </div>
                                            <h2 title={project.nome}>{project.nome}</h2>
                                            <p className="pj-desc">{project.descricao || "Sem descrição."}</p>
                                            <div className="pj-card-foot">
                                                <small>
                                                    {total === 1 ? "1 conversa" : `${total} conversas`} · atualizado em {formatDate(project.data_atualizacao)}
                                                </small>
                                                <Link to={`/chat?projeto=${id}`} className="pj-link">Nova conversa →</Link>
                                            </div>
                                        </>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </main>

            {notice && <div className="pj-toast" role="status">{notice}</div>}
        </div>
    );
}
