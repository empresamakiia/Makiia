from datetime import datetime
from typing import List, Literal

from pydantic import BaseModel, ConfigDict, Field


class ConversaCreate(BaseModel):
    """O dono da conversa vem do token, não do corpo."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "titulo": "Ideias de post para o lançamento",
                "id_projeto": 1,
            }
        }
    )

    titulo: str = Field(
        min_length=1,
        max_length=255,
        examples=["Ideias de post para o lançamento"],
        description="Título da conversa, entre 1 e 255 caracteres.",
    )
    id_projeto: int | None = Field(
        default=None,
        examples=[1],
        description=(
            "Projeto ao qual a conversa pertence. Opcional. "
            "Se informado, o projeto precisa ser do mesmo usuário, senão responde **404**."
        ),
    )
    id_brand_kit: int | None = Field(
        default=None,
        examples=[1],
        description=(
            "Brand Kit usado na conversa. Opcional. "
            "Se informado, o kit precisa ser do mesmo usuário, senão responde **404**."
        ),
    )


class ConversaUpdate(BaseModel):
    """Só altera o que for enviado."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {"titulo": "Ideias de post (revisado)", "id_projeto": 1}
        }
    )

    titulo: str | None = Field(
        default=None,
        min_length=1,
        max_length=255,
        examples=["Ideias de post (revisado)"],
        description="Novo título da conversa. Omitir mantém o atual.",
    )
    id_projeto: int | None = Field(
        default=None,
        examples=[1],
        description=(
            "Projeto de destino da conversa. Omitir mantém o atual. "
            "O projeto precisa ser do mesmo usuário, senão responde **404**."
        ),
    )
    id_brand_kit: int | None = Field(
        default=None,
        examples=[1],
        description=(
            "Brand Kit da conversa. Omitir mantém o atual; `null` desassocia. "
            "O kit precisa ser do mesmo usuário, senão responde **404**."
        ),
    )


class MensagemCreate(BaseModel):
    """Mensagem a ser adicionada a uma conversa."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "papel": "usuario",
                "conteudo": "Sugira três ideias de post para o lançamento de março.",
            }
        }
    )

    papel: Literal["usuario", "assistente"] = Field(
        examples=["usuario"],
        description="Quem enviou a mensagem: `usuario` ou `assistente`.",
    )
    conteudo: str = Field(
        min_length=1,
        examples=["Sugira três ideias de post para o lançamento de março."],
        description="Texto da mensagem. Não pode ser vazio.",
    )


class MensagemRead(BaseModel):
    """Dados que a API devolve de uma mensagem."""
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id_mensagem": 1,
                "id_conversa": 1,
                "papel": "usuario",
                "conteudo": "Sugira três ideias de post para o lançamento de março.",
                "data_criacao": "2026-01-15T10:30:00",
            }
        },
    )

    id_mensagem: int
    id_conversa: int
    papel: str
    conteudo: str
    data_criacao: datetime


class ConversaRead(BaseModel):
    """Dados que a API devolve de uma conversa."""
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id_conversa": 1,
                "id_usuario": 1,
                "id_projeto": 1,
                "id_brand_kit": 1,
                "titulo": "Ideias de post para o lançamento",
                "data_criacao": "2026-01-15T10:30:00",
                "data_atualizacao": "2026-01-15T11:02:00",
            }
        },
    )

    id_conversa: int
    id_usuario: int
    id_projeto: int | None = None
    id_brand_kit: int | None = None
    titulo: str
    data_criacao: datetime
    data_atualizacao: datetime


class ConversaDetalhe(ConversaRead):
    """Conversa com todas as mensagens, em ordem cronológica."""
    mensagens: List[MensagemRead] = Field(
        default=[],
        description="Mensagens da conversa, da mais antiga para a mais recente.",
    )