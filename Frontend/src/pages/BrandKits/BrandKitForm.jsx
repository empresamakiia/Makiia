import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import BrandLogo from "../../components/BrandLogo/BrandLogo";
import { getToken, clearSession } from "../../services/auth";
import {
    createBrandKit,
    getBrandKit,
    LOGO_MAX_BYTES,
    LOGO_TYPES,
    updateBrandKit,
    uploadBrandLogo,
} from "../../services/brandKits";
import { ProjectsTopbar } from "../Projetos/Projetos";
import "../Projetos/Projetos.css";
import "./BrandKits.css";

const MIN_NOME = 2;
const MAX_NOME = 120;
const MAX_DESCRICAO = 1000;
const MAX_FONTE = 80;
const HEX = /^#[0-9A-F]{6}$/;

const COLOR_FIELDS = [
    { name: "cor_primaria", label: "Primária", required: true },
    { name: "cor_secundaria", label: "Secundária" },
    { name: "cor_acento", label: "Destaque" },
];
const FONT_FIELDS = [
    { name: "fonte_titulo", label: "Fonte dos títulos", placeholder: "Ex.: Montserrat" },
    { name: "fonte_corpo", label: "Fonte dos textos", placeholder: "Ex.: Inter" },
];
const FONT_SUGGESTIONS = ["Inter", "Lato", "Merriweather", "Montserrat", "Open Sans", "Playfair Display", "Poppins", "Roboto", "Sora"];

const EMPTY = {
    nome: "",
    descricao: "",
    cor_primaria: "#603CFA",
    cor_secundaria: "",
    cor_acento: "",
    fonte_titulo: "",
    fonte_corpo: "",
};

/** "ff884e" e " #ff884e " viram "#FF884E". */
function normalizeHex(value) {
    const text = value.trim().toUpperCase();
    return text && !text.startsWith("#") ? `#${text}` : text;
}

function validate(form) {
    const errors = {};
    if (form.nome.trim().length < MIN_NOME) errors.nome = `Informe o nome da marca (mínimo de ${MIN_NOME} caracteres).`;
    for (const { name, required } of COLOR_FIELDS) {
        const hex = normalizeHex(form[name]);
        if (!hex ? required : !HEX.test(hex)) errors[name] = "Use o formato #RRGGBB.";
    }
    return errors;
}

/** Tela "Nova marca" (/brand-kits/novo) e "Editar marca" (/brand-kits/:id/editar). */
export default function BrandKitForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    // Quem veio do chat volta para ele; só aceita endereços do próprio chat.
    const from = /^\/chat(\?|$)/.test(location.state?.from || "") ? location.state.from : null;

    const [form, setForm] = useState(EMPTY);
    // Kit salvo no servidor: null enquanto a marca ainda não foi criada.
    const [kit, setKit] = useState(null);
    const [logo, setLogo] = useState(null); // { file, url } escolhido e ainda não enviado
    const [loading, setLoading] = useState(Boolean(id));
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const editing = Boolean(id || kit);

    useEffect(() => {
        if (!getToken()) navigate("/login", { replace: true });
    }, [navigate]);

    useEffect(() => {
        if (!id || !getToken()) return;
        let cancelled = false;
        getBrandKit(id, getToken())
            .then(data => {
                if (cancelled) return;
                setKit(data);
                setForm(Object.fromEntries(Object.keys(EMPTY).map(key => [key, data[key] || ""])));
                setLoading(false);
            })
            .catch(err => {
                if (cancelled) return;
                if (err.status === 401) { clearSession(); navigate("/login", { replace: true }); return; }
                const notFound = err.status === 404 || err.status === 422;
                navigate("/brand-kits", {
                    replace: true,
                    state: { notice: notFound ? "Marca não encontrada." : err.message },
                });
            });
        return () => { cancelled = true; };
    }, [id, navigate]);

    useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.url); }, [logo]);

    const errors = submitted ? validate(form) : {};
    const setField = (name, value) => setForm(old => ({ ...old, [name]: value }));

    function pickLogo(event) {
        const file = event.target.files[0];
        event.target.value = ""; // permite escolher o mesmo arquivo de novo
        if (!file) return;
        if (!LOGO_TYPES.includes(file.type)) { setError("Use um logo em PNG, JPG ou WEBP."); return; }
        if (file.size > LOGO_MAX_BYTES) { setError("O logo pode ter no máximo 5 MB."); return; }
        setError("");
        setLogo({ file, url: URL.createObjectURL(file) });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSubmitted(true);
        if (saving || Object.keys(validate(form)).length) return;
        setSaving(true);
        setError("");

        // Opcional vazio vai como null: na edição, é o que limpa o campo.
        const dados = Object.fromEntries(Object.entries(form).map(([name, value]) => [
            name,
            (name.startsWith("cor_") ? normalizeHex(value) : value.trim()) || null,
        ]));

        let saved = null;
        try {
            saved = kit
                ? await updateBrandKit(kit.id_brand_kit, dados, getToken())
                : await createBrandKit(dados, getToken());
            if (logo) saved = await uploadBrandLogo(saved.id_brand_kit, logo.file, getToken());
        } catch (err) {
            if (err.status === 401) { clearSession(); navigate("/login", { replace: true }); return; }
            // Se só o logo falhou, a marca já existe: tentar de novo atualiza em vez de duplicar.
            if (saved) setKit(saved);
            setError(saved ? `A marca foi salva, mas o logo não foi enviado: ${err.message}` : err.message);
            setSaving(false);
            return;
        }

        if (from) {
            // Marca nova criada a partir de uma conversa nova: já volta selecionada.
            const params = new URLSearchParams(from.split("?")[1]);
            if (!id && !params.get("c")) params.set("marca", saved.id_brand_kit);
            navigate(`/chat?${params}`);
            return;
        }
        navigate("/brand-kits", {
            state: {
                notice: id ? "Marca atualizada." : `Marca "${saved.nome}" criada.`,
                highlightId: saved.id_brand_kit,
            },
        });
    }

    const hasLogo = Boolean(logo || kit?.logo_url);
    const backTo = from || "/brand-kits";

    return (
        <div className="pj-shell">
            <ProjectsTopbar current="brand-kits" />

            <main className="pj-main pj-main-narrow">
                <Link to={backTo} className="pj-back">← Voltar para {from ? "o chat" : "brand kits"}</Link>
                <div className="pj-head">
                    <div>
                        <h1>{editing ? "Editar marca" : "Nova marca"}</h1>
                        <p>Logo, cores e fontes que identificam a marca.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="pj-form pj-card-skeleton" style={{ height: 420 }} aria-label="Carregando marca" />
                ) : (
                    <form className="pj-form" onSubmit={handleSubmit} noValidate>
                        <label className="pj-field">
                            <span>Nome da marca <em aria-hidden="true">*</em></span>
                            <input
                                value={form.nome}
                                maxLength={MAX_NOME}
                                onChange={e => setField("nome", e.target.value)}
                                placeholder="Ex.: Café Aurora"
                                aria-invalid={Boolean(errors.nome)}
                                autoFocus
                                required
                            />
                            {errors.nome && <small className="pj-field-error">{errors.nome}</small>}
                        </label>

                        <label className="pj-field">
                            <span>Descrição <small>(opcional)</small></span>
                            <textarea
                                rows={3}
                                value={form.descricao}
                                maxLength={MAX_DESCRICAO}
                                onChange={e => setField("descricao", e.target.value)}
                                placeholder="O que a marca faz, para quem e com que tom de voz fala."
                            />
                            <small className="pj-counter">{form.descricao.length}/{MAX_DESCRICAO}</small>
                        </label>

                        <div className="pj-field">
                            <span>Logo <small>(opcional)</small></span>
                            <div className="bk-logo-row">
                                {logo
                                    ? <span className="brand-kit-logo" style={{ width: 64, height: 64 }}><img src={logo.url} alt="Prévia do logo" /></span>
                                    : <BrandLogo
                                        size={64}
                                        kit={{
                                            ...kit,
                                            nome: form.nome || "?",
                                            cor_primaria: HEX.test(normalizeHex(form.cor_primaria)) ? normalizeHex(form.cor_primaria) : "#603CFA",
                                        }}
                                    />}
                                <div>
                                    <label className="pj-btn-ghost bk-file">
                                        {hasLogo ? "Trocar logo" : "Escolher imagem"}
                                        <input type="file" accept={LOGO_TYPES.join(",")} onChange={pickLogo} />
                                    </label>
                                    <small>PNG, JPG ou WEBP de até 5 MB.</small>
                                </div>
                            </div>
                        </div>

                        <fieldset className="pj-field">
                            <legend>Cores</legend>
                            <div className="bk-colors">
                                {COLOR_FIELDS.map(({ name, label, required }) => {
                                    const hex = normalizeHex(form[name]);
                                    const valid = HEX.test(hex);
                                    return (
                                        <div key={name} className="bk-color">
                                            <label htmlFor={`bk-${name}`}>
                                                {label} {required ? <em aria-hidden="true">*</em> : <small>(opcional)</small>}
                                            </label>
                                            <div className="bk-color-input">
                                                <span className={`bk-swatch ${valid ? "" : "is-empty"}`} style={valid ? { background: hex } : undefined}>
                                                    <input
                                                        type="color"
                                                        value={valid ? hex.toLowerCase() : "#ffffff"}
                                                        onChange={e => setField(name, e.target.value.toUpperCase())}
                                                        aria-label={`Escolher cor: ${label}`}
                                                    />
                                                </span>
                                                <input
                                                    id={`bk-${name}`}
                                                    value={form[name]}
                                                    maxLength={9}
                                                    onChange={e => setField(name, e.target.value)}
                                                    onBlur={() => setField(name, normalizeHex(form[name]))}
                                                    placeholder="#RRGGBB"
                                                    aria-invalid={Boolean(errors[name])}
                                                    spellCheck={false}
                                                    autoComplete="off"
                                                />
                                            </div>
                                            {errors[name] && <small className="pj-field-error">{errors[name]}</small>}
                                        </div>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <div className="bk-font-fields">
                            {FONT_FIELDS.map(({ name, label, placeholder }) => (
                                <label key={name} className="pj-field">
                                    <span>{label} <small>(opcional)</small></span>
                                    <input
                                        list="bk-fontes"
                                        value={form[name]}
                                        maxLength={MAX_FONTE}
                                        onChange={e => setField(name, e.target.value)}
                                        placeholder={placeholder}
                                        autoComplete="off"
                                    />
                                </label>
                            ))}
                            <datalist id="bk-fontes">
                                {FONT_SUGGESTIONS.map(font => <option key={font} value={font} />)}
                            </datalist>
                        </div>

                        {error && <div className="pj-form-error" role="alert">{error}</div>}

                        <div className="pj-form-actions">
                            <Link to={backTo} className="pj-btn-ghost">Cancelar</Link>
                            <button type="submit" className="pj-btn-primary" disabled={saving}>
                                {saving ? "Salvando..." : editing ? "Salvar alterações" : "Criar marca"}
                            </button>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}
