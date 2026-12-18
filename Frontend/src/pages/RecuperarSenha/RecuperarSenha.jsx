import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthPanel from "../../components/AuthPanel/AuthPanel";
import Logo from "../../components/Logo/Logo.jsx";
import { requestPasswordReset, resetPassword } from "../../services/auth";
// Reaproveita o visual do login (layout, inputs, botões, painel criativo).
import "../Login/Login.css";

// Mesmas regras do backend (POST /auth/redefinir-senha)
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Recuperação de senha em duas etapas: "email" (pede o código) → "codigo" (define a nova senha). */
function RecuperarSenha() {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState(location.state?.email || "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "error" | "success", text }

  // Ao corrigir um campo, o aviso anterior deixa de valer.
  function updateField(setter) {
    return (event) => {
      setter(event.target.value);
      if (feedback) setFeedback(null);
    };
  }

  function showError(text) {
    setFeedback({ type: "error", text });
  }

  async function sendCode() {
    if (isLoading) return;
    setIsLoading(true);
    setFeedback(null);
    try {
      await requestPasswordReset(email);
      setCode("");
      setStep("codigo");
      // Não confirma se a conta existe, igual ao backend.
      setFeedback({
        type: "success",
        text: "Se o e-mail estiver cadastrado, enviamos um código válido por 30 minutos.",
      });
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleRequest(event) {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      showError("Informe um e-mail válido.");
      return;
    }
    sendCode();
  }

  async function handleReset(event) {
    event.preventDefault();
    if (isLoading) return;

    if (!code.trim()) {
      showError("Informe o código de recuperação.");
      return;
    }
    if (password.length < MIN_PASSWORD) {
      showError(`A nova senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`);
      return;
    }
    if (password.length > MAX_PASSWORD) {
      showError(`A nova senha pode ter no máximo ${MAX_PASSWORD} caracteres.`);
      return;
    }
    if (password !== confirm) {
      showError("As senhas não são iguais.");
      return;
    }

    setIsLoading(true);
    setFeedback(null);
    try {
      await resetPassword(code, password);
      navigate("/login", {
        replace: true,
        state: {
          email: email.trim(),
          notice: "Senha redefinida. Entre com a nova senha.",
        },
      });
    } catch (error) {
      // A API fala em "token"; para quem usa a tela, é o código.
      showError(error.status === 400 ? "Código inválido ou expirado." : error.message);
      setIsLoading(false);
    }
  }

  function changeEmail() {
    setFeedback(null);
    setStep("email");
  }

  const feedbackMessage = feedback && (
    <p
      className={`login-feedback is-${feedback.type}`}
      role={feedback.type === "error" ? "alert" : "status"}
    >
      {feedback.text}
    </p>
  );

  return (
    <main className="login-page">
      <section className="login-section">
        <header className="login-header">
          <a className="login-logo" href="/" aria-label="MAKIIA, página inicial">
            <Logo size={26} />
          </a>

          <a className="back-to-site" href="/">
            Voltar ao site
          </a>
        </header>

        <div className="login-content">
          <div className="login-heading">
            <h1>{step === "email" ? "Recuperar senha" : "Criar nova senha"}</h1>
            <p>
              {step === "email"
                ? "Informe o e-mail da sua conta para receber o código de recuperação."
                : `Digite o código enviado para ${email.trim()} e escolha uma nova senha.`}
            </p>
          </div>

          {/* key: cada etapa remonta o painel, para repetir a entrada e o foco inicial */}
          <div className="reset-panel" key={step}>
            {step === "email" ? (
              <form className="login-form" onSubmit={handleRequest} noValidate>
                <div className="form-field">
                  <label htmlFor="reset-email">E-MAIL</label>
                  <div className="input-wrapper">
                    <span className="input-symbol" aria-hidden="true">@</span>
                    <input
                      id="reset-email"
                      type="email"
                      placeholder="seuemail@gmail.com"
                      value={email}
                      onChange={updateField(setEmail)}
                      autoComplete="email"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                {feedbackMessage}

                <button
                  className="submit-button"
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                >
                  {isLoading ? "Enviando…" : "Enviar código"}
                </button>
              </form>
            ) : (
              <>
                <form className="login-form" onSubmit={handleReset} noValidate>
                  <div className="form-field">
                    <label htmlFor="reset-code">CÓDIGO DE RECUPERAÇÃO</label>
                    <div className="input-wrapper">
                      <span className="input-symbol" aria-hidden="true">#</span>
                      <input
                        id="reset-code"
                        type="text"
                        placeholder="Cole o código recebido"
                        value={code}
                        onChange={updateField(setCode)}
                        autoComplete="one-time-code"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="reset-password">NOVA SENHA</label>
                    <div className="input-wrapper">
                      <span className="input-symbol password-symbol" aria-hidden="true">●</span>
                      <input
                        id="reset-password"
                        type={showPassword ? "text" : "password"}
                        placeholder={`Mínimo de ${MIN_PASSWORD} caracteres`}
                        value={password}
                        onChange={updateField(setPassword)}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        className="show-password"
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showPassword ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="reset-confirm">CONFIRMAR NOVA SENHA</label>
                    <div className="input-wrapper">
                      <span className="input-symbol password-symbol" aria-hidden="true">●</span>
                      <input
                        id="reset-confirm"
                        type={showPassword ? "text" : "password"}
                        placeholder="Repita a nova senha"
                        value={confirm}
                        onChange={updateField(setConfirm)}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                  </div>

                  {feedbackMessage}

                  <button
                    className="submit-button"
                    type="submit"
                    disabled={isLoading}
                    aria-busy={isLoading}
                  >
                    {isLoading ? "Aguarde…" : "Redefinir senha"}
                  </button>
                </form>

                <button className="reset-link" type="button" onClick={sendCode} disabled={isLoading}>
                  Não recebeu? Enviar o código de novo
                </button>
                <button className="reset-back" type="button" onClick={changeEmail} disabled={isLoading}>
                  Usar outro e-mail
                </button>
              </>
            )}

            <Link className="reset-back" to="/login">
              ← Voltar para o login
            </Link>
          </div>
        </div>

        <footer className="login-footer">
          <span>© 2026 MAKIIA</span>
          <nav aria-label="Links institucionais">
            <a href="/termos">Termos</a>
            <span>·</span>
            <a href="/privacidade">Privacidade</a>
            <span>·</span>
            <a href="/ajuda">Ajuda</a>
          </nav>
        </footer>
      </section>

      <AuthPanel
        eyebrow="MAKIIA 2 · MODO CRIATIVO"
        title={
          <>
            Dê briefing à marca, <span>em minutos.</span>
          </>
        }
      />
    </main>
  );
}

export default RecuperarSenha;
