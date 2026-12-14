import { useEffect, useRef, useState } from "react";
import { groupConversations } from "./conversationGroups";
import "./ConversationList.css";

const MAX_TITLE = 255;

/**
 * Lista de conversas da barra lateral do chat.
 * Toda a comunicação com a API fica no Chat.jsx; aqui só há interface.
 *
 * Props:
 * - conversations: lista vinda de GET /conversas
 * - activeId: id da conversa aberta
 * - search: texto da busca da barra lateral
 * - loading: true enquanto o histórico carrega
 * - loggedIn: se há sessão
 * - emptyText: aviso quando a lista está vazia (ex.: projeto sem conversas)
 * - onOpen(id), onRename(conversa, titulo) e onDelete(conversa): ações; as duas últimas são async
 */
export default function ConversationList({
    conversations,
    activeId,
    search = "",
    loading = false,
    loggedIn = false,
    emptyText = "Nenhuma conversa ainda. Envie uma mensagem para começar.",
    onOpen,
    onRename,
    onDelete,
}) {
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState("");
    const [confirmId, setConfirmId] = useState(null);
    const [busyId, setBusyId] = useState(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (editingId !== null) inputRef.current?.select();
    }, [editingId]);

    if (!loggedIn) {
        return <small className="mk-conv-empty">Entre na sua conta para ver o histórico.</small>;
    }

    const term = search.trim().toLowerCase();
    const filtered = term
        ? conversations.filter(c => c.titulo.toLowerCase().includes(term))
        : conversations;
    const groups = groupConversations(filtered);

    function startEdit(conversa) {
        setConfirmId(null);
        setEditingId(conversa.id_conversa);
        setEditValue(conversa.titulo);
    }

    function cancelEdit() {
        setEditingId(null);
        setEditValue("");
    }

    async function saveEdit(conversa) {
        const titulo = editValue.trim().slice(0, MAX_TITLE);
        if (!titulo || titulo === conversa.titulo) {
            cancelEdit();
            return;
        }
        setBusyId(conversa.id_conversa);
        try {
            await onRename(conversa, titulo);
            cancelEdit();
        } catch {
            // O Chat.jsx já mostra o aviso; o campo continua aberto para tentar de novo.
            inputRef.current?.focus();
        } finally {
            setBusyId(null);
        }
    }

    async function confirmDelete(conversa) {
        setBusyId(conversa.id_conversa);
        try {
            await onDelete(conversa);
            setConfirmId(null);
        } catch {
            /* aviso já exibido pelo Chat.jsx */
        } finally {
            setBusyId(null);
        }
    }

    return (
        <div className="mk-conv-list">
            {loading && conversations.length === 0 && (
                <div className="mk-conv-skeleton" aria-label="Carregando histórico">
                    <span /><span /><span />
                </div>
            )}

            {!loading && conversations.length === 0 && (
                <small className="mk-conv-empty">{emptyText}</small>
            )}

            {conversations.length > 0 && groups.length === 0 && (
                <small className="mk-conv-empty">Nenhuma conversa encontrada para “{search.trim()}”.</small>
            )}

            {groups.map(group => (
                <section className="mk-conv-group" key={group.label} aria-label={group.label}>
                    <h3 className="mk-conv-group-title">{group.label}</h3>
                    <ul>
                        {group.items.map(conversa => {
                            const id = conversa.id_conversa;
                            const active = id === activeId;
                            const busy = busyId === id;

                            if (editingId === id) {
                                return (
                                    <li key={id} className="mk-conv-item is-editing">
                                        <form
                                            className="mk-conv-edit"
                                            onSubmit={e => { e.preventDefault(); saveEdit(conversa); }}
                                        >
                                            <input
                                                ref={inputRef}
                                                value={editValue}
                                                maxLength={MAX_TITLE}
                                                disabled={busy}
                                                aria-label="Novo título da conversa"
                                                onChange={e => setEditValue(e.target.value)}
                                                onKeyDown={e => { if (e.key === "Escape") cancelEdit(); }}
                                                onBlur={() => { if (!busy) saveEdit(conversa); }}
                                            />
                                        </form>
                                    </li>
                                );
                            }

                            if (confirmId === id) {
                                return (
                                    <li key={id} className="mk-conv-item is-confirming" role="alertdialog" aria-label="Confirmar exclusão">
                                        <span className="mk-conv-confirm-text">Excluir esta conversa?</span>
                                        <div className="mk-conv-confirm-actions">
                                            <button type="button" className="mk-conv-btn-danger" disabled={busy} onClick={() => confirmDelete(conversa)}>
                                                {busy ? "Excluindo..." : "Excluir"}
                                            </button>
                                            <button type="button" className="mk-conv-btn-ghost" disabled={busy} onClick={() => setConfirmId(null)}>
                                                Cancelar
                                            </button>
                                        </div>
                                    </li>
                                );
                            }

                            return (
                                <li key={id} className={`mk-conv-item ${active ? "is-active" : ""}`}>
                                    <button
                                        type="button"
                                        className="mk-conv-open"
                                        aria-current={active ? "page" : undefined}
                                        title={conversa.titulo}
                                        onClick={() => onOpen(id)}
                                    >
                                        {conversa.titulo}
                                    </button>
                                    <div className="mk-conv-actions">
                                        <button type="button" className="mk-conv-icon" title="Renomear" aria-label={`Renomear ${conversa.titulo}`} onClick={() => startEdit(conversa)}>
                                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
                                        </button>
                                        <button type="button" className="mk-conv-icon is-danger" title="Excluir" aria-label={`Excluir ${conversa.titulo}`} onClick={() => { cancelEdit(); setConfirmId(id); }}>
                                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></svg>
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
}