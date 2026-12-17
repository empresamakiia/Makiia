from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.erros import registrar_handlers
from app.routers import auth, health
from app.routers import perfis
from app.routers import usuarios
from app.routers import projetos
from app.routers.brand_kits import router as brand_kits_router
from app.routers.conversas import router as conversas_router
from app.routers.ia import router as ia_router
from app.routers.auth_google import router as auth_google_router


# Metadados das tags: organizam os grupos de endpoints na documentação
tags_metadata = [
    {
        "name": "Health",
        "description": "Verificação de saúde da aplicação. Use para confirmar que a API está no ar.",
    },
    {
        "name": "Autenticação",
        "description": (
            "Login por e-mail e senha, troca de senha, recuperação de acesso "
            "e autenticação via OAuth 2.0 do Google. O login devolve o token "
            "usado no botão **Authorize**."
        ),
    },
    {
        "name": "Usuários",
        "description": "Cadastro e gestão de usuários do sistema.",
    },
    {
        "name": "Perfis",
        "description": "Perfis de acesso do sistema e suas permissões.",
    },
    {
        "name": "Projetos",
        "description": (
            "Projetos do usuário autenticado. "
            "Cada usuário enxerga e altera apenas os próprios projetos."
        ),
    },
    {
        "name": "Brand Kits",
        "description": (
            "Kits de identidade visual (cores, fontes e logo) usados na geração "
            "de conteúdo. Isolados por usuário."
        ),
    },
    {
        "name": "Conversas",
        "description": "Conversas e mensagens trocadas com as ferramentas de IA.",
    },
    {
        "name": "IA",
        "description": (
            "IAs disponíveis no seletor do chat e geração de respostas. "
            "A geração ainda não está habilitada: a rota publica o contrato "
            "e responde **503** até o serviço de provedor existir."
        ),
    },
]

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "API do sistema Makiia — back-end desenvolvido em Python e FastAPI.\n\n"
        "**Sprint 1:** ambiente, estrutura modular, health check, CORS e documentação.\n\n"
        "Use esta interface para testar os endpoints diretamente no navegador."
    ),
    contact={
        "name": "Equipe Makiia",
        "email": "contato@makiia.com.br",
    },
    openapi_tags=tags_metadata,
)

# Handler único de erro: garante o mesmo corpo em toda resposta de erro
registrar_handlers(app)

# Origens autorizadas a chamar a API (front-end em desenvolvimento)
origens_permitidas = [
    "http://localhost:3000",   # Next.js (porta padrão)
    "http://localhost:5173",   # Vite (porta padrão)
    "http://localhost:5174",   # Vite (porta alternativa, quando a 5173 já está em uso)
]

# Origens de produção vêm da variável de ambiente CORS_ORIGINS (separadas por vírgula)
origens_permitidas += [
    origem.strip().rstrip("/")
    for origem in settings.CORS_ORIGINS.split(",")
    if origem.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origens_permitidas,   # quem pode chamar
    allow_credentials=True,             # pode enviar cookies/autenticação
    allow_methods=["*"],                # quais métodos HTTP (GET, POST...)
    allow_headers=["*"],                # quais cabeçalhos podem viajar
)

app.include_router(health.router)
app.include_router(perfis.router)
app.include_router(usuarios.router)
app.include_router(auth.router)
app.include_router(projetos.router)
app.include_router(brand_kits_router)
app.include_router(conversas_router)
app.include_router(ia_router)
app.include_router(auth_google_router)