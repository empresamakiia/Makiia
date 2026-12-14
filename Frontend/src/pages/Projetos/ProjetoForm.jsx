import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getToken, clearSession } from "../../services/auth";
import { createProject, getProject, PROJECT_STATUS, updateProject } from "../../services/projects";
import { ProjectsTopbar } from "./Projetos";
import "./Projetos.css";

const MAX_NOME = 255;
const MAX_DESCRICAO = 1000;

/** Tela "Criar projeto" (/projetos/novo) e "Editar projeto" (/projetos/:id/editar). */
export default function ProjetoForm() {
    const { id } = useParams();
    const editing = Boolean(id);
    const navigate = useNavigate();

    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [status, setStatus] = useState("ativo");
    const [loading, setLoading] = useState(editing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [touched, setTouched] = useState(false);

    useEffect(() => {
        if (!getToken()) navigate("/login", { replace: true });
    }, [navigate]);

    // No modo edição, carrega os dados atuais do projeto.
    useEffect(() => {
        if (!editing || !getToken()) return;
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
                if (err.status === 401) { clearSession(); navigate("/login", { replace: true }); return; }
                if (err.status === 404) {
                    navigate("/projetos", { replace: true, state: { notice: "Projeto não encontrado." } });
                    return;
                }
                setError(err.message);
            })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [editing, id, navigate]);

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
            navigate("/projetos", {
                state: {
                    notice: editing ? "Projeto atualizado." : `Projeto "${saved.nome}" criado.`,
                    highlightId: saved.id_projeto,
                },
            });
        } catch (err) {
            if (err.status === 401) { clearSession(); navigate("/login", { replace: true }); return; }
            setError(err.message);
            setSaving(false);
        }
    }

    return (
        <div className="pj-shell">
            <ProjectsTopbar />

            <main className="pj-main pj-main-narrow">
                <Link to="/projetos" className="pj-back">← Voltar para projetos</Link>
                <div className="pj-head">
                    <div>
                        <h1>{editing ? "Editar projeto" : "Criar projeto"}</h1>
                        <p>
                            {editing
                                ? "Altere as informações do projeto."
                                : "Dê um nome ao projeto para agrupar as conversas de uma marca ou campanha."}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="pj-form pj-card-skeleton" style={{ height: 320 }} aria-label="Carregando projeto" />
                ) : (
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
                                placeholder="Objetivo, público, tom de voz ou o que for útil para a IA e para a equipe."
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
                            <Link to="/projetos" className="pj-btn-ghost">Cancelar</Link>
                            <button type="submit" className="pj-btn-primary" disabled={saving}>
                                {saving ? "Salvando..." : editing ? "Salvar alterações" : "Criar projeto"}
                            </button>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}
