"""Erros padronizados da API.

Todo erro de domínio devolvido pela API passa a ter o mesmo corpo:

    {
        "detail": "Mensagem legível para o usuário final.",
        "codigo": "CODIGO_ESTAVEL_PARA_O_FRONT"
    }

O campo `detail` continua sendo uma string, igual ao padrão do FastAPI, para não
quebrar cliente que já leia esse campo. O campo `codigo` é o que o front deve
testar: ele não muda quando o texto da mensagem muda.
"""

from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class ErroAPI(HTTPException):
    """HTTPException com código estável e corpo padronizado."""

    def __init__(
        self,
        status_code: int,
        codigo: str,
        mensagem: str,
        headers: dict[str, str] | None = None,
        detalhes: object | None = None,
    ) -> None:
        super().__init__(status_code=status_code, detail=mensagem, headers=headers)
        self.codigo = codigo
        self.mensagem = mensagem
        self.detalhes = detalhes

    def corpo(self) -> dict:
        corpo = {"detail": self.mensagem, "codigo": self.codigo}
        if self.detalhes is not None:
            corpo["detalhes"] = self.detalhes
        return corpo


# Header exigido pelo padrão HTTP em toda resposta 401
AUTENTICACAO = {"WWW-Authenticate": "Bearer"}


def nao_autenticado(mensagem: str = "Não autenticado") -> ErroAPI:
    """401: nenhuma credencial foi apresentada."""
    return ErroAPI(
        status.HTTP_401_UNAUTHORIZED, "NAO_AUTENTICADO", mensagem, headers=AUTENTICACAO
    )


def token_invalido(mensagem: str = "Token inválido ou expirado") -> ErroAPI:
    """401: a credencial veio, mas não vale mais."""
    return ErroAPI(
        status.HTTP_401_UNAUTHORIZED, "TOKEN_INVALIDO", mensagem, headers=AUTENTICACAO
    )


def usuario_inativo(mensagem: str = "Usuário não encontrado ou desativado") -> ErroAPI:
    """401: o token é válido, mas o dono dele não pode mais entrar."""
    return ErroAPI(
        status.HTTP_401_UNAUTHORIZED, "USUARIO_INATIVO", mensagem, headers=AUTENTICACAO
    )


def credenciais_invalidas(mensagem: str = "E-mail ou senha incorretos") -> ErroAPI:
    """401: e-mail ou senha não conferem. Mesma resposta com ou sem conta existente."""
    return ErroAPI(
        status.HTTP_401_UNAUTHORIZED,
        "CREDENCIAIS_INVALIDAS",
        mensagem,
        headers=AUTENTICACAO,
    )


def token_recuperacao_invalido(mensagem: str = "Token inválido ou expirado") -> ErroAPI:
    """400: token de recuperação inexistente, já usado ou vencido."""
    return ErroAPI(400, "TOKEN_RECUPERACAO_INVALIDO", mensagem)


def proibido(mensagem: str = "Acesso negado") -> ErroAPI:
    """403: o usuário está autenticado, mas não pode ver este recurso."""
    return ErroAPI(status.HTTP_403_FORBIDDEN, "PROIBIDO", mensagem)


def nao_encontrado(recurso: str, mensagem: str | None = None) -> ErroAPI:
    """404: o recurso não existe ou não pertence a quem pediu."""
    return ErroAPI(
        status.HTTP_404_NOT_FOUND,
        "NAO_ENCONTRADO",
        mensagem or f"{recurso} não encontrado",
    )


def sem_logo(mensagem: str = "Este Brand Kit ainda não tem logo") -> ErroAPI:
    """404: o kit existe, mas ainda não tem arquivo de logo salvo."""
    return ErroAPI(404, "LOGO_NAO_ENCONTRADO", mensagem)


def estado_invalido(mensagem: str = "State inválido ou expirado") -> ErroAPI:
    """400: o `state` do OAuth não existe, já foi usado ou passou dos 10 minutos."""
    return ErroAPI(400, "STATE_INVALIDO", mensagem)


def email_nao_verificado(mensagem: str = "E-mail do Google não verificado") -> ErroAPI:
    """401: o provedor devolveu conta sem e-mail confirmado."""
    return ErroAPI(401, "EMAIL_NAO_VERIFICADO", mensagem, headers=AUTENTICACAO)


def conflito(mensagem: str, codigo: str = "CONFLITO") -> ErroAPI:
    """409: a operação colide com o estado atual (ex.: nome ou e-mail repetido)."""
    return ErroAPI(status.HTTP_409_CONFLICT, codigo, mensagem)


def dados_invalidos(mensagem: str, detalhes: object | None = None) -> ErroAPI:
    """422: dados que passaram pelo formato, mas não fazem sentido na regra de negócio."""
    return ErroAPI(422, "DADOS_INVALIDOS", mensagem, detalhes=detalhes)


def ia_indisponivel(mensagem: str = "O serviço de IA está indisponível no momento") -> ErroAPI:
    """503: o provedor não respondeu, recusou a chave ou não está configurado."""
    return ErroAPI(503, "IA_INDISPONIVEL", mensagem)


def ia_tempo_limite(
    mensagem: str = "A IA demorou demais para responder. Tente novamente",
) -> ErroAPI:
    """504: o provedor não respondeu dentro do tempo limite."""
    return ErroAPI(504, "IA_TEMPO_ESGOTADO", mensagem)


def ia_limite_requisicoes(
    mensagem: str = "Muitas solicitações em pouco tempo. Aguarde alguns segundos",
) -> ErroAPI:
    """429: o provedor recusou por excesso de requisições."""
    return ErroAPI(429, "IA_LIMITE_REQUISICOES", mensagem)


def ia_resposta_invalida(
    mensagem: str = "A IA respondeu em formato inesperado. Tente novamente",
) -> ErroAPI:
    """502: o provedor respondeu, mas sem texto aproveitável."""
    return ErroAPI(502, "IA_RESPOSTA_INVALIDA", mensagem)


def ia_provedor_nao_implementado(identificador: str) -> ErroAPI:
    """503: o modelo aparece no seletor, mas a integração ainda não existe."""
    return ErroAPI(
        503,
        "IA_PROVEDOR_NAO_IMPLEMENTADO",
        f"A integração com {identificador} ainda não está disponível",
    )


def ia_modelo_sem_texto(
    mensagem: str = "Esta IA não gera texto. Escolha um modelo da categoria Texto",
) -> ErroAPI:
    """422: o modelo escolhido é de imagem, vídeo, áudio ou edição."""
    return ErroAPI(422, "MODELO_NAO_GERA_TEXTO", mensagem)


async def tratar_http_exception(
    request: Request, exc: StarletteHTTPException
) -> JSONResponse:
    """Handler registrado na aplicação: garante o mesmo corpo em todo erro."""
    if isinstance(exc, ErroAPI):
        return JSONResponse(
            status_code=exc.status_code,
            content=exc.corpo(),
            headers=exc.headers,
        )
    # HTTPException comum (rotas ainda não migradas): mantém o padrão do FastAPI
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers=exc.headers,
    )


def registrar_handlers(app) -> None:
    """Chamado uma única vez, na criação do app."""
    app.add_exception_handler(StarletteHTTPException, tratar_http_exception)