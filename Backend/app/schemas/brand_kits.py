from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

# Cor no formato hexadecimal: #RRGGBB
HEX = r"^#[0-9A-Fa-f]{6}$"


class BrandKitCreate(BaseModel):
    """Dados que a API aceita para criar um Brand Kit."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "nome": "Makiia — identidade principal",
                "descricao": "Kit de marca usado nos posts e apresentações.",
                "cor_primaria": "#1F3864",
                "cor_secundaria": "#F2F2F2",
                "cor_acento": "#FFB800",
                "fonte_titulo": "Montserrat",
                "fonte_corpo": "Inter",
            }
        }
    )

    nome: str = Field(
        min_length=2,
        max_length=120,
        examples=["Makiia — identidade principal"],
        description="Nome do kit, entre 2 e 120 caracteres.",
    )
    descricao: Optional[str] = Field(
        default=None,
        examples=["Kit de marca usado nos posts e apresentações."],
        description="Descrição livre do kit. Opcional.",
    )
    cor_primaria: str = Field(
        pattern=HEX,
        examples=["#1F3864"],
        description="Cor principal em hexadecimal, no formato `#RRGGBB`. Obrigatória.",
    )
    cor_secundaria: Optional[str] = Field(
        default=None,
        pattern=HEX,
        examples=["#F2F2F2"],
        description="Cor secundária em hexadecimal (`#RRGGBB`). Opcional.",
    )
    cor_acento: Optional[str] = Field(
        default=None,
        pattern=HEX,
        examples=["#FFB800"],
        description="Cor de destaque em hexadecimal (`#RRGGBB`). Opcional.",
    )
    fonte_titulo: Optional[str] = Field(
        default=None,
        max_length=80,
        examples=["Montserrat"],
        description="Nome da fonte usada em títulos. Opcional.",
    )
    fonte_corpo: Optional[str] = Field(
        default=None,
        max_length=80,
        examples=["Inter"],
        description="Nome da fonte usada no corpo do texto. Opcional.",
    )
    logo_url: Optional[str] = Field(
        default=None,
        max_length=500,
        description=(
            "Deixe em branco na criação. O logo é enviado depois pelo endpoint "
            "`POST /brand-kits/{id_brand_kit}/logo`, que preenche este campo."
        ),
    )


class BrandKitUpdate(BaseModel):
    """Todos opcionais: o PUT altera só o que for enviado."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "cor_acento": "#E0362C",
                "fonte_titulo": "Poppins",
            }
        }
    )

    nome: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=120,
        examples=["Makiia — identidade principal"],
    )
    descricao: Optional[str] = Field(
        default=None,
        examples=["Descrição atualizada do kit."],
    )
    cor_primaria: Optional[str] = Field(
        default=None,
        pattern=HEX,
        examples=["#1F3864"],
        description="Hexadecimal no formato `#RRGGBB`.",
    )
    cor_secundaria: Optional[str] = Field(
        default=None,
        pattern=HEX,
        examples=["#F2F2F2"],
        description="Hexadecimal no formato `#RRGGBB`.",
    )
    cor_acento: Optional[str] = Field(
        default=None,
        pattern=HEX,
        examples=["#E0362C"],
        description="Hexadecimal no formato `#RRGGBB`.",
    )
    fonte_titulo: Optional[str] = Field(default=None, max_length=80, examples=["Poppins"])
    fonte_corpo: Optional[str] = Field(default=None, max_length=80, examples=["Inter"])
    logo_url: Optional[str] = Field(
        default=None,
        max_length=500,
        description=(
            "Normalmente não deve ser alterado por aqui: o upload de logo já "
            "atualiza este campo automaticamente."
        ),
    )


class BrandKitRead(BaseModel):
    """Dados que a API devolve de um Brand Kit."""
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id_brand_kit": 1,
                "id_usuario": 1,
                "nome": "Makiia — identidade principal",
                "descricao": "Kit de marca usado nos posts e apresentações.",
                "cor_primaria": "#1F3864",
                "cor_secundaria": "#F2F2F2",
                "cor_acento": "#FFB800",
                "fonte_titulo": "Montserrat",
                "fonte_corpo": "Inter",
                "logo_url": "/brand-kits/1/logo",
                "data_criacao": "2026-01-15T10:30:00",
                "data_atualizacao": "2026-01-15T10:30:00",
            }
        },
    )

    id_brand_kit: int
    id_usuario: int
    nome: str
    descricao: Optional[str]
    cor_primaria: str
    cor_secundaria: Optional[str]
    cor_acento: Optional[str]
    fonte_titulo: Optional[str]
    fonte_corpo: Optional[str]
    logo_url: Optional[str]
    data_criacao: datetime
    data_atualizacao: datetime