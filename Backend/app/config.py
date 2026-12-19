from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configurações centralizadas da aplicação."""

    APP_NAME: str = "Makiia Backend"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False
    UPLOAD_DIR: str = "uploads"
    database_url: str

    # Autenticação / JWT
    # Obrigatória: sem ela o servidor não sobe. Isso evita subir em produção
    # assinando tokens com uma chave conhecida publicamente.
    SECRET_KEY: str = Field(min_length=32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 8  # 8 horas, uma jornada de trabalho

    # Login com Google
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:5173/auth/google/callback"

    # Envio de e-mails (recuperação de senha). Sem SMTP_HOST nada é enviado.
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""  # vazio: usa o SMTP_USER

        # Geração de conteúdo por IA
    IA_MODELO_PADRAO: str = "gemini"
    IA_TIMEOUT_SEGUNDOS: float = 60.0
    IA_MAX_TOKENS: int = 2048
    IA_TEMPERATURA: float = 0.7
    GEMINI_API_KEY: str = ""
    DEEPSEEK_API_KEY: str = ""
    GROQ_API_KEY: str = ""

    # Origens extras liberadas no CORS (ex.: URL do front na Vercel).
    # Separe várias por vírgula: "https://app.vercel.app,https://makiia.com.br"
    CORS_ORIGINS: str = ""

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
