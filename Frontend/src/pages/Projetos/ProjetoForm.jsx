import { useEffect, useState } from "react";
import { getToken } from "../../services/auth";
import { createProject, getProject, PROJECT_STATUS, updateProject } from "../../services/projects";
import "./Projetos.css";

const MAX_NOME = 255;
const MAX_DESCRICAO = 1000;

/**
 * Formulário de criar (sem `id`) ou editar projeto, mostrado dentro do chat.
 * - onSaved(projeto, editing): depois de salvar
 * - onSessionError(error): devolve true se a sessão expirou e o chat já tratou
 */
export default function ProjetoForm({ id, onSaved, onCancel, onNotFound, onSessionError }) {
    const editing = Boolean(id);

    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [status, setStatus] = useState("ativo");
    const [loading, setLoading] = useState(editing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [touched, setTouched] = useState(false);

    // No modo edição, carrega os dados atuais do projeto.
    useEffect(() => {
        if (!editing) return;
        let cancelled = false;
        getProject(id, getToken())
            .then(p => {
                if (cancelled) return;
                setNome(p.nome);
                setDescricao(p.descricao || "");
                setStatus(p.status || "ativo");
            })
            .catch(err => {
                if (cancelled) return;
                if (onSessionError(err)) return;
                if (err.status === 404) onNotFound();
                else setError(err.message);
            })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
        // As funções vêm do chat e mudam a cada render; só o id define o que carregar.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editing, id]);

    const nomeLimpo = nome.trim();
    const nomeInvalido = touched && !nomeLimpo;

    async function handleSubmit(e) {
        e.preventDefault();
        setTouched(true);
        if (!nomeLimpo || saving) return;
        setSaving(true);
        setError("");
        const dados = {
            nome: nomeLimpo.slice(0, MAX_NOME),
            // Na edição, "" apaga a descrição (o back-end ignora null ao atualizar).
            descricao: descricao.trim() ? descricao.trim().slice(0, MAX_DESCRICAO) : (editing ? "" : null),
            status,
        };
        try {
            const saved = editing
                ? await updateProject(id, dados, getToken())
                : await createProject(dados, getToken());
            onSaved(saved, editing);
        } catch (err) {
            if (onSessionError(err)) return;
            setError(err.message);
            setSaving(false);
        }
    }

    if (loading) {
        return <div className="pj-form pj-card-skeleton" style={{ height: 320 }} role="status" aria-label="Carregando projeto" />;
    }

    return (
        <form className="pj-form" onSubmit={handleSubmit} noValidate>
            <label className="pj-field">
                <span>Nome do projeto <em aria-hidden="true">*</em></span>
                <input
                    value={nome}
                    maxLength={MAX_NOME}
                    onChange={e => setNome(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="Ex.: Campanha de lançamento"
                    aria-invalid={nomeInvalido}
                    aria-describedby={nomeInvalido ? "pj-nome-erro" : undefined}
                    autoFocus
                    required
                />
                {nomeInvalido && <small id="pj-nome-erro" className="pj-field-error">Informe o nome do projeto.</small>}
            </label>

            <label className="pj-field">
                <span>Descrição <small>(opcional)</small></span>
                <textarea
                    rows={4}
                    value={descricao}
                    maxLength={MAX_DESCRICAO}
                    onChange={e => setDescricao(e.target.value)}
                    placeholder="Objetivo, público, tom de voz ou o que for útil para a criação e para a equipe."
                />
                <small className="pj-counter">{descricao.length}/{MAX_DESCRICAO}</small>
            </label>

            <fieldset className="pj-field">
                <legend>Situação</legend>
                <div className="pj-status-options">
                    {PROJECT_STATUS.map(s => (
                        <label key={s.value} className={`pj-status-option ${status === s.value ? "is-active" : ""}`}>
                            <input
                                type="radio"
                                name="status"
                                value={s.value}
                                checked={status === s.value}
                                onChange={() => setStatus(s.value)}
                            />
                            <span className={`pj-dot is-${s.value}`} aria-hidden="true" />
                            {s.label}
                        </label>
                    ))}
                </div>
            </fieldset>

            {error && <div className="pj-form-error" role="alert">{error}</div>}

            <div className="pj-form-actions">
                <button type="button" className="pj-btn-ghost" onClick={onCancel}>Cancelar</button>
                <button type="submit" className="pj-btn-primary" disabled={saving}>
                    {saving ? "Salvando..." : editing ? "Salvar alterações" : "Criar projeto"}
                </button>
            </div>
        </form>
    );
}
