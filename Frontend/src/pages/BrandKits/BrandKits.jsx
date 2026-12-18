import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../components/BrandLogo/BrandLogo";
import { getToken, clearSession } from "../../services/auth";
import { brandColors, deleteBrandKit, listBrandKits } from "../../services/brandKits";
import { ProjectsTopbar } from "../Projetos/Projetos";
// Reaproveita o visual das telas de projetos (cartões, botões, formulário).
import "../Projetos/Projetos.css";
import "./BrandKits.css";

/** Tela "Brand kits" (/brand-kits): as marcas cadastradas pela pessoa. */
export default function BrandKits() {
    const navigate = useNavigate();
    const location = useLocation();
    const [kits, setKits] = useState([]);
    const [status, setStatus] = useState("loading"); // loading | ready | error
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [confirmId, setConfirmId] = useState(null);
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(location.state?.notice || "");
    const [highlightId] = useState(location.state?.highlightId ?? null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        if (!getToken()) navigate("/login", { replace: true });
    }, [navigate]);

    // Limpa o aviso vindo do formulário, para não reaparecer ao recarregar.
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
        listBrandKits(token)
            .then(items => {
                if (cancelled) return;
                setKits([...items].sort((a, b) => new Date(b.data_atualizacao) - new Date(a.data_atualizacao)));
                setStatus("ready");
            })
            .catch(err => {
                if (cancelled) return;
                if (err.status === 401) { clearSession(); navigate("/login", { replace: true }); return; }
                setError(err.message);
                setStatus("error");
            });
        return () => { cancelled = true; };
    }, [navigate, reloadKey]);

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        return kits.filter(k => !term
            || k.nome.toLowerCase().includes(term)
            || (k.descricao || "").toLowerCase().includes(term));
    }, [kits, search]);

    async function handleDelete(kit) {
        const id = kit.id_brand_kit;
        setBusyId(id);
        try {
            await deleteBrandKit(id, getToken());
            setNotice(`Marca "${kit.nome}" excluída.`);
        } catch (err) {
            if (err.status === 401) { clearSession(); navigate("/login", { replace: true }); return; }
            if (err.status !== 404) {
                setNotice(`Não foi possível excluir: ${err.message}`);
                return;
            }
            // 404: já não existia no servidor; segue removendo da lista.
        } finally {
            setBusyId(null);
        }
        setKits(old => old.filter(k => k.id_brand_kit !== id));
        setConfirmId(null);
    }

    function retry() {
        setStatus("loading");
        setError("");
        setReloadKey(k => k + 1);
    }

    return (
        <div className="pj-shell">
            <ProjectsTopbar current="brand-kits" />

            <main className="pj-main">
                <div className="pj-head">
                    <div>
                        <h1>Brand kits</h1>
                        <p>Guarde o logo, as cores e as fontes de cada marca para usar nas conversas.</p>
                    </div>
                    <Link to="/brand-kits/novo" className="pj-btn-primary">
                        <span aria-hidden="true">+</span> Nova marca
                    </Link>
                </div>

                {status === "ready" && kits.length > 0 && (
                    <div className="pj-toolbar">
                        <label className="pj-search">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Buscar por nome ou descrição"
                                aria-label="Buscar marcas"
                            />
                        </label>
                    </div>
                )}

                {status === "loading" && (
                    <div className="pj-grid" aria-label="Carregando marcas">
                        {[0, 1, 2].map(i => <div key={i} className="pj-card pj-card-skeleton" />)}
                    </div>
                )}

                {status === "error" && (
                    <div className="pj-empty" role="alert">
                        <strong>Não foi possível carregar as marcas.</strong>
                        <p>{error}</p>
                        <button type="button" className="pj-btn-ghost" onClick={retry}>Tentar novamente</button>
                    </div>
                )}

                {status === "ready" && kits.length === 0 && (
                    <div className="pj-empty">
                        <strong>Você ainda não tem marcas</strong>
                        <p>Cadastre o logo, as cores e as fontes da primeira.</p>
                        <Link to="/brand-kits/novo" className="pj-btn-primary">Criar primeira marca</Link>
                    </div>
                )}

                {status === "ready" && kits.length > 0 && visible.length === 0 && (
                    <div className="pj-empty">
                        <strong>Nenhuma marca encontrada</strong>
                        <p>Tente outro termo de busca.</p>
                    </div>
                )}

                {status === "ready" && visible.length > 0 && (
                    <ul className="pj-grid">
                        {visible.map(kit => {
                            const id = kit.id_brand_kit;
                            const fonts = [kit.fonte_titulo, kit.fonte_corpo].filter(Boolean).join(" · ");
                            return (
                                <li key={id} className={`pj-card ${highlightId === id ? "is-new" : ""}`}>
                                    {confirmId === id ? (
                                        <div className="pj-confirm" role="alertdialog" aria-label="Confirmar exclusão">
                                            <strong>Excluir "{kit.nome}"?</strong>
                                            <p>O logo também é apagado. As conversas continuam no histórico, só ficam sem marca.</p>
                                            <div className="pj-confirm-actions">
                                                <button type="button" className="pj-btn-danger" disabled={busyId === id} onClick={() => handleDelete(kit)}>
                                                    {busyId === id ? "Excluindo..." : "Excluir marca"}
                                                </button>
                                                <button type="button" className="pj-btn-ghost" disabled={busyId === id} onClick={() => setConfirmId(null)}>
                                                    Cancelar
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="pj-card-top">
                                                <BrandLogo kit={kit} />
                                                <div className="pj-card-actions">
                                                    <Link to={`/brand-kits/${id}/editar`} className="pj-icon" title="Editar" aria-label={`Editar ${kit.nome}`}>
                                                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
                                                    </Link>
                                                    <button type="button" className="pj-icon is-danger" title="Excluir" aria-label={`Excluir ${kit.nome}`} onClick={() => setConfirmId(id)}>
                                                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></svg>
                                                    </button>
                                                </div>
                                            </div>
                                            <h2 title={kit.nome}>{kit.nome}</h2>
                                            <p className="pj-desc">{kit.descricao || "Sem descrição."}</p>
                                            <div className="bk-strip" role="img" aria-label={`Cores: ${brandColors(kit).map(c => c.hex).join(", ")}`}>
                                                {brandColors(kit).map(c => <i key={c.name} style={{ background: c.hex }} />)}
                                            </div>
                                            <div className="pj-card-foot">
                                                <small className="bk-fonts" title={fonts}>{fonts || "Sem fontes"}</small>
                                                <Link to={`/chat?marca=${id}`} className="pj-link">Nova conversa →</Link>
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
