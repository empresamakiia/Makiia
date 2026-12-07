from fastapi import APIRouter

from app.config import settings

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    summary="Verifica se a API está no ar",
    description=(
        "Endpoint de monitoramento. Não exige autenticação e não toca no banco: "
        "devolve `status`, nome da aplicação e versão. "
        "Use para confirmar que o servidor subiu ou em checagens automáticas de disponibilidade."
    ),
    responses={
        200: {
            "description": "Aplicação no ar",
            "content": {
                "application/json": {
                    "example": {
                        "status": "ok",
                        "app": "Makiia",
                        "version": "0.1.0",
                    }
                }
            },
        }
    },
)
def health_check():
    """Endpoint de verificação de saúde da aplicação."""
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }