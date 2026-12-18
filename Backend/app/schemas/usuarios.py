from datetime import datetime

from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints


class UsuarioCreate(BaseModel):
    """Dados que a API aceita para criar um usuário."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id_perfil": 2,
                "nome": "Maria Souza",
                "email": "maria.souza@exemplo.com",
                "senha": "SenhaSegura123",
            }
        }
    )

    id_perfil: int = Field(examples=[2], description="Id de um perfil já cadastrado.")
    nome: str = Field(
        min_length=2,
        max_length=100,
        examples=["Maria Souza"],
        description="Nome do usuário, entre 2 e 100 caracteres.",
    )
    email: EmailStr = Field(
        examples=["maria.souza@exemplo.com"],
        description="E-mail único no sistema.",
    )
    senha: str = Field(
        min_length=8,
        examples=["SenhaSegura123"],
        description="Mínimo de 8 caracteres. Gravada apenas como hash.",
    )


class UsuarioRead(BaseModel):
    """Dados que a API devolve de um usuário."""
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id_usuario": 1,
                "id_perfil": 2,
                "nome": "Maria Souza",
                "email": "maria.souza@exemplo.com",
                "ativo": True,
                "data_criacao": "2026-01-15T10:30:00",
                "data_atualizacao": "2026-01-15T10:30:00",
            }
        },
    )

    id_usuario: int
    id_perfil: int
    nome: str
    email: str
    ativo: bool
    data_criacao: datetime
    data_atualizacao: datetime


class UsuarioUpdate(BaseModel):
    """Dados que o cliente pode alterar em um usuário existente."""
    model_config = ConfigDict(
        json_schema_extra={"example": {"nome": "Maria Souza Lima", "ativo": False}}
    )

    nome: str | None = Field(default=None, min_length=2, max_length=100)
    id_perfil: int | None = None
    ativo: bool | None = None


class LoginIn(BaseModel):
    """Dados que a API aceita para autenticar um usuário."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "maria.souza@exemplo.com",
                "senha": "SenhaSegura123",
            }
        }
    )

    email: EmailStr = Field(examples=["maria.souza@exemplo.com"])
    senha: str  # sem validação de tamanho aqui: falha de login é 401, não 422


class TrocarSenhaIn(BaseModel):
    """Dados que a API aceita para trocar a senha de um usuário."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "maria.souza@exemplo.com",
                "senha_atual": "SenhaSegura123",
                "senha_nova": "OutraSenha456",
            }
        }
    )

    email: EmailStr = Field(examples=["maria.souza@exemplo.com"])
    senha_atual: str = Field(
        examples=["SenhaSegura123"],
        description="Senha em uso hoje. Precisa estar correta para a troca ser aceita.",
    )
    senha_nova: str = Field(
        min_length=8,
        examples=["OutraSenha456"],
        description="Mínimo de 8 caracteres.",
    )


class LoginResponse(BaseModel):
    """Resposta do login: o crachá (token) junto com os dados do usuário."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.exemplo.assinatura",
                "token_type": "bearer",
                "usuario": {
                    "id_usuario": 1,
                    "id_perfil": 2,
                    "nome": "Maria Souza",
                    "email": "maria.souza@exemplo.com",
                    "ativo": True,
                    "data_criacao": "2026-01-15T10:30:00",
                    "data_atualizacao": "2026-01-15T10:30:00",
                },
            }
        }
    )

    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioRead


class SolicitarRecuperacaoIn(BaseModel):
    """Corpo do pedido de recuperação: só precisamos do e-mail."""
    model_config = ConfigDict(
        json_schema_extra={"example": {"email": "maria.souza@exemplo.com"}}
    )

    email: str


class RedefinirSenhaIn(BaseModel):
    """Corpo da redefinição: o token recebido + a nova senha."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "token": "xJ8kQ2mNpL4vR7sT1wY6aB3cD9eF0gH5",
                "senha_nova": "OutraSenha456",
            }
        }
    )

    token: str = Field(
        examples=["xJ8kQ2mNpL4vR7sT1wY6aB3cD9eF0gH5"],
        description="Token recebido na etapa anterior. Uso único e validade limitada.",
    )
    senha_nova: str = Field(
        min_length=8,
        max_length=72,
        examples=["OutraSenha456"],
        description="Entre 8 e 72 caracteres (72 é o limite do bcrypt).",
    )


class CadastroIn(BaseModel):
    """Dados do cadastro público (tela "Criar conta"): o perfil é definido pelo servidor."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "nome": "Maria Souza",
                "email": "maria.souza@exemplo.com",
                "senha": "SenhaSegura123",
            }
        }
    )

    nome: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=2, max_length=100),
        Field(examples=["Maria Souza"]),
    ]
    email: EmailStr = Field(examples=["maria.souza@exemplo.com"])
    senha: str = Field(
        min_length=8,
        max_length=72,
        examples=["SenhaSegura123"],
        description="Entre 8 e 72 caracteres (72 é o limite do bcrypt).",
    )  # 72: limite do bcrypt