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

    # Origens extras liberadas no CORS (ex.: URL do front na Vercel).
    # Separe várias por vírgula: "https://app.vercel.app,https://makiia.com.br"
    CORS_ORIGINS: str = ""

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
