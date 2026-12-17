from typing import List

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.conversas import MensagemRead


class ModeloIA(BaseModel):
    """Item do seletor de IA. Espelha a tabela `ferramentas_ia`."""

    id: str = Field(
        examples=["gemini"],
        description="Valor enviado em `modelo` na requisição de geração.",
    )
    nome: str = Field(
        examples=["Google Gemini"],
        description="Nome exibido no seletor.",
    )
    categoria: str = Field(
        examples=["Texto"],
        description=(
            "Agrupamento no seletor. Valores usados pelo front: "
            "`Texto`, `Imagem`, `Vídeo`, `Áudio`, `Edição`."
        ),
    )
    descricao: str | None = Field(
        default=None,
        examples=["Textos, campanhas e análise de documentos"],
        description="Texto de apoio abaixo do nome. Hoje vem nulo: a tabela não tem essa coluna.",
    )
    provedor: str = Field(examples=["Google"], description="Provedor da ferramenta.")
    disponivel: bool = Field(default=True, description="Espelha `ativa`.")


class ModelosResposta(BaseModel):
    modelos: List[ModeloIA] = Field(
        description="IAs habilitadas, ordenadas por nome."
    )


class GeracaoRequest(BaseModel):
    """Corpo de POST /conversas/{id_conversa}/gerar."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "conteudo": "Sugira três ideias de post para o lançamento de março.",
                "modelo": "gemini",
            }
        }
    )

    conteudo: str = Field(
        min_length=1,
        description=(
            "Texto do usuário. O front já salvou essa mensagem em "
            "`POST /conversas/{id_conversa}/mensagens`; aqui ela serve de prompt."
        ),
    )
    modelo: str | None = Field(
        default=None,
        description="`id` de um item de `GET /ia/modelos`. Omitido usa o modelo padrão.",
    )


class GeracaoResposta(BaseModel):
    mensagem: MensagemRead = Field(description="Mensagem do assistente gravada na conversa.")