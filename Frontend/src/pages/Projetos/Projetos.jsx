import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo/Logo.jsx";
import { PROJECT_STATUS, statusLabel } from "../../services/projects";
import "./Projetos.css";

const FILTERS = [{ value: "todos", label: "Todos" }, ...PROJECT_STATUS];

function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

/** Barra do topo das telas de Brand kits. `current`: página atual ("projetos" ou "brand-kits"). */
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

/**
 * Lista de projetos, mostrada dentro do chat (que cuida dos dados e da navegação).
 * - status: "loading" | "ready" | "error"
 * - selectedId: projeto selecionado no chat
 * - onOpen(id): abre o chat no projeto
 * - onDelete(project): exclui; se rejeitar, a confirmação continua aberta
 */
export default function Projetos({
    projects, conversations, status, selectedId, onOpen, onCreate, onEdit, onDelete, onRetry,
}) {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("todos");
    const [confirmId, setConfirmId] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const conversationCount = useMemo(() => {
        const counts = {};
        for (const c of conversations) if (c.id_projeto) counts[c.id_projeto] = (counts[c.id_projeto] || 0) + 1;
        return counts;
    }, [conversations]);

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        return projects
            .filter(p =>
                (filter === "todos" || (p.status || "ativo") === filter) &&
                (!term || p.nome.toLowerCase().includes(term) || (p.descricao || "").toLowerCase().includes(term)))
            .sort((a, b) => new Date(b.data_atualizacao) - new Date(a.data_atualizacao));
    }, [projects, search, filter]);

    async function handleDelete(project) {
        setBusyId(project.id_projeto);
        try {
            await onDelete(project);
            setConfirmId(null);
        } catch {
            // O chat já mostrou o motivo; a confirmação continua aberta para tentar de novo.
        } finally {
            setBusyId(null);
        }
    }

    if (status === "loading") {
        return (
            <div className="pj-grid" role="status" aria-label="Carregando projetos">
                {[0, 1, 2].map(i => <div key={i} className="pj-card pj-card-skeleton" />)}
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="pj-empty" role="alert">
                <strong>Não foi possível carregar os projetos.</strong>
                <p>Verifique sua conexão e tente de novo.</p>
                <button type="button" className="pj-btn-ghost" onClick={onRetry}>Tentar novamente</button>
            </div>
        );
    }

    if (projects.length === 0) {
        return (
            <div className="pj-empty">
                <div className="pj-empty-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></svg>
                </div>
                <strong>Você ainda não tem projetos</strong>
                <p>Crie um projeto para agrupar as conversas de uma marca ou campanha.</p>
                <button type="button" className="pj-btn-primary" onClick={onCreate}>Criar primeiro projeto</button>
            </div>
        );
    }

    return (
        <>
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

            {visible.length === 0 && (
                <div className="pj-empty">
                    <strong>Nenhum projeto encontrado</strong>
                    <p>Tente outro termo de busca ou outro filtro.</p>
                </div>
            )}

            {visible.length > 0 && (
                <ul className="pj-grid">
                    {visible.map(project => {
                        const id = project.id_projeto;
                        const total = conversationCount[id] || 0;
                        const st = project.status || "ativo";
                        return (
                            <li key={id} className={`pj-card ${selectedId === id ? "is-new" : ""}`}>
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
                                                <button type="button" className="pj-icon" title="Editar" aria-label={`Editar ${project.nome}`} onClick={() => onEdit(id)}>
                                                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
                                                </button>
                                                <button type="button" className="pj-icon is-danger" title="Excluir" aria-label={`Excluir ${project.nome}`} onClick={() => setConfirmId(id)}>
                                                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></svg>
                                                </button>
                                            </div>
                                        </div>
                                        <h2>
                                            <button type="button" className="pj-card-open" title={project.nome} onClick={() => onOpen(id)}>
                                                {project.nome}
                                            </button>
                                        </h2>
                                        <p className="pj-desc">{project.descricao || "Sem descrição."}</p>
                                        <div className="pj-card-foot">
                                            <small>
                                                {total === 1 ? "1 conversa" : `${total} conversas`} · atualizado em {formatDate(project.data_atualizacao)}
                                            </small>
                                        </div>
                                    </>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
