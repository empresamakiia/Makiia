from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProjetoCreate(BaseModel):
    """Dados que a API aceita para criar um projeto.

    O dono (id_usuario) NÃO vem daqui: quem decide é o token.
    """
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "nome": "Campanha de lançamento",
                "descricao": "Posts e criativos para o lançamento do produto em março.",
                "status": "ativo",
            }
        }
    )

    nome: str = Field(
        examples=["Campanha de lançamento"],
        description="Nome do projeto. Não pode ser vazio.",
    )
    descricao: str | None = Field(
        default=None,
        examples=["Posts e criativos para o lançamento do produto em março."],
        description="Descrição livre do projeto. Opcional.",
    )
    status: str = Field(
        default="ativo",
        examples=["ativo"],
        description="Situação do projeto. Valor padrão: `ativo`.",
    )


class ProjetoUpdate(BaseModel):
    """Campos opcionais: só altera o que o cliente realmente enviar."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "nome": "Campanha de lançamento (revisada)",
                "status": "concluido",
            }
        }
    )

    nome: str | None = Field(
        default=None,
        examples=["Campanha de lançamento (revisada)"],
    )
    descricao: str | None = Field(
        default=None,
        examples=["Descrição atualizada do projeto."],
    )
    status: str | None = Field(default=None, examples=["concluido"])


class ProjetoRead(BaseModel):
    """Dados que a API devolve de um projeto."""
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id_projeto": 1,
                "id_usuario": 1,
                "nome": "Campanha de lançamento",
                "descricao": "Posts e criativos para o lançamento do produto em março.",
                "status": "ativo",
                "data_criacao": "2026-01-15T10:30:00",
                "data_atualizacao": "2026-01-15T10:30:00",
            }
        },
    )

    id_projeto: int
    id_usuario: int
    nome: str
    descricao: str | None = None
    status: str
    data_criacao: datetime
    data_atualizacao: datetime