from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from sqlalchemy import func
from app.database.session import SessionLocal
from app.dependencias import get_usuario_logado
from app.erros import nao_encontrado
from app.models.conversas import Conversa
from app.models.ferramentas_ia import FerramentaIA
from app.models.mensagens import Mensagem
from app.models.projetos import Projeto
from app.models.usuarios import Usuario
from app.routers.brand_kits import buscar_do_dono as buscar_brand_kit_do_dono
from app.schemas.conversas import (
    ConversaCreate,
    ConversaDetalhe,
    ConversaRead,
    ConversaUpdate,
    MensagemCreate,
    MensagemRead,
)
from app.schemas.ia import GeracaoRequest, GeracaoResposta

router = APIRouter(prefix="/conversas", tags=["Conversas"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _obter_conversa_do_dono(db: Session, id_conversa: int, usuario: Usuario) -> Conversa:
    """Devolve a conversa só se ela existir E pertencer ao usuário logado.
    Conversa de outro usuário responde 404, igual a inexistente.
    """
    conversa = (
        db.query(Conversa)
        .filter(
            Conversa.id_conversa == id_conversa,
            Conversa.id_usuario == usuario.id_usuario,
        )
        .first()
    )
    if not conversa:
        raise nao_encontrado("Conversa")
    return conversa


def _confere_projeto_do_dono(db: Session, id_projeto: int | None, usuario: Usuario) -> None:
    """Se a conversa for ligada a um projeto, o projeto precisa ser do mesmo usuário."""
    if id_projeto is None:
        return
    projeto = (
        db.query(Projeto)
        .filter(
            Projeto.id_projeto == id_projeto,
            Projeto.id_usuario == usuario.id_usuario,
        )
        .first()
    )
    if not projeto:
        raise nao_encontrado("Projeto")


def _obter_modelo_ativo(db: Session, identificador: str) -> FerramentaIA:
    """Busca a ferramenta de IA pelo identificador externo, só se estiver ativa."""
    ferramenta = (
        db.query(FerramentaIA)
        .filter(
            FerramentaIA.identificador_externo == identificador,
            FerramentaIA.ativa.is_(True),
        )
        .first()
    )
    if not ferramenta:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A IA selecionada não está disponível.",
        )
    return ferramenta


@router.post(
    "",
    response_model=ConversaRead,
    status_code=status.HTTP_201_CREATED,
    summary="Cria uma conversa para o usuário autenticado",
    description=(
        "A conversa nasce vinculada ao usuário do token. "
        "Se `id_projeto` ou `id_brand_kit` forem informados, o projeto e o Brand Kit "
        "precisam pertencer ao mesmo usuário, caso contrário responde **404**. "
        "Sucesso responde **201** com a conversa criada."
    ),
)
def criar_conversa(
    dados: ConversaCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    _confere_projeto_do_dono(db, dados.id_projeto, usuario)
    if dados.id_brand_kit is not None:
        buscar_brand_kit_do_dono(db, dados.id_brand_kit, usuario)
    conversa = Conversa(
        id_usuario=usuario.id_usuario,
        id_projeto=dados.id_projeto,
        id_brand_kit=dados.id_brand_kit,
        titulo=dados.titulo,
    )
    db.add(conversa)
    db.commit()
    db.refresh(conversa)
    return conversa


@router.get(
    "",
    response_model=List[ConversaRead],
    summary="Lista as conversas do usuário autenticado",
    description=(
        "Devolve as conversas do dono do token, da mais recente para a mais antiga. "
        "Aceita o filtro opcional `id_projeto` para trazer apenas as conversas de um projeto."
    ),
)
def listar_conversas(
    id_projeto: int | None = None,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    """Lista as conversas do usuário. Use ?id_projeto=X para filtrar por projeto."""
    query = db.query(Conversa).filter(Conversa.id_usuario == usuario.id_usuario)
    if id_projeto is not None:
        query = query.filter(Conversa.id_projeto == id_projeto)
    return query.order_by(Conversa.data_atualizacao.desc()).all()


@router.get(
    "/{id_conversa}",
    response_model=ConversaDetalhe,
    summary="Obtém uma conversa com todas as mensagens",
    description=(
        "Devolve os dados da conversa junto com a lista completa de mensagens, "
        "em ordem cronológica. "
        "Conversa inexistente ou de outro usuário responde **404**."
    ),
)
def obter_conversa(
    id_conversa: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    conversa = _obter_conversa_do_dono(db, id_conversa, usuario)
    mensagens = (
        db.query(Mensagem)
        .filter(Mensagem.id_conversa == conversa.id_conversa)
        .order_by(Mensagem.id_mensagem)
        .all()
    )
    return ConversaDetalhe(
        id_conversa=conversa.id_conversa,
        id_usuario=conversa.id_usuario,
        id_projeto=conversa.id_projeto,
        id_brand_kit=conversa.id_brand_kit,
        titulo=conversa.titulo,
        data_criacao=conversa.data_criacao,
        data_atualizacao=conversa.data_atualizacao,
        mensagens=[MensagemRead.model_validate(m) for m in mensagens],
    )


@router.put(
    "/{id_conversa}",
    response_model=ConversaRead,
    summary="Renomeia a conversa, move de projeto e/ou troca o Brand Kit",
    description=(
        "Altera o `titulo`, o `id_projeto` e/ou o `id_brand_kit` da conversa. "
        "Os campos omitidos ficam como estão; `id_brand_kit` nulo desassocia a marca. "
        "O projeto e o Brand Kit precisam pertencer ao usuário do token, "
        "caso contrário responde **404**. "
        "Conversa inexistente ou de outro usuário responde **404**."
    ),
)
def atualizar_conversa(
    id_conversa: int,
    dados: ConversaUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    conversa = _obter_conversa_do_dono(db, id_conversa, usuario)

    if dados.titulo is not None:
        conversa.titulo = dados.titulo

    if dados.id_projeto is not None:
        _confere_projeto_do_dono(db, dados.id_projeto, usuario)
        conversa.id_projeto = dados.id_projeto

    # Aqui null tem significado: tira a marca da conversa
    if "id_brand_kit" in dados.model_fields_set:
        if dados.id_brand_kit is not None:
            buscar_brand_kit_do_dono(db, dados.id_brand_kit, usuario)
        conversa.id_brand_kit = dados.id_brand_kit

    db.commit()
    db.refresh(conversa)
    return conversa


@router.delete(
    "/{id_conversa}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove uma conversa e suas mensagens",
    description=(
        "Exclui a conversa e todas as mensagens dela em cascata. "
        "Sucesso responde **204** sem corpo. "
        "Conversa inexistente ou de outro usuário responde **404**."
    ),
)
def remover_conversa(
    id_conversa: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    conversa = _obter_conversa_do_dono(db, id_conversa, usuario)
    db.delete(conversa)  # as mensagens são removidas junto (CASCADE)
    db.commit()
    return None


@router.post(
    "/{id_conversa}/mensagens",
    response_model=MensagemRead,
    status_code=status.HTTP_201_CREATED,
    summary="Adiciona uma mensagem à conversa",
    description=(
        "Acrescenta uma mensagem com `papel` e `conteudo` no fim da conversa e "
        "atualiza a data da conversa, para ela subir na lista de recentes. "
        "Sucesso responde **201** com a mensagem criada. "
        "Conversa inexistente ou de outro usuário responde **404**."
    ),
)
def adicionar_mensagem(
    id_conversa: int,
    dados: MensagemCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    conversa = _obter_conversa_do_dono(db, id_conversa, usuario)
    mensagem = Mensagem(
        id_conversa=conversa.id_conversa,
        papel=dados.papel,
        conteudo=dados.conteudo,
    )
    db.add(mensagem)
    # Atualiza a data da conversa, para ela subir na lista de recentes
    conversa.data_atualizacao = func.now()
    db.commit()
    db.refresh(mensagem)
    return mensagem


@router.post(
    "/{id_conversa}/gerar",
    response_model=GeracaoResposta,
    summary="Gera a resposta da IA para a conversa",
    description=(
        "Grava a resposta do assistente na conversa e a devolve.\n\n"
        "**Premissa:** o front já salvou a mensagem do usuário em "
        "`POST /conversas/{id_conversa}/mensagens`. Esta rota não duplica "
        "essa mensagem — usa o `conteudo` recebido apenas como prompt.\n\n"
        "Erros previstos: **404** conversa inexistente ou de outro usuário, "
        "**422** conteúdo inválido ou modelo não disponível, **429** excesso de "
        "solicitações, **502/503/504** erro ou indisponibilidade do provedor."
    ),
    responses={
        404: {"description": "Conversa não encontrada"},
        422: {"description": "Conteúdo inválido ou modelo não disponível"},
        429: {"description": "Muitas solicitações em pouco tempo"},
        502: {"description": "O provedor de IA retornou erro"},
        503: {"description": "O provedor de IA está indisponível"},
        504: {"description": "O provedor de IA não respondeu no tempo limite"},
    },
)
def gerar_resposta(
    id_conversa: int,
    dados: GeracaoRequest,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    # Garante que a conversa existe e é do usuário logado (404 caso contrário)
    conversa = _obter_conversa_do_dono(db, id_conversa, usuario)

    # Se um modelo foi escolhido no seletor, ele precisa existir e estar ativo
    if dados.modelo is not None:
        _obter_modelo_ativo(db, dados.modelo)

    # A chamada ao provedor de IA entra aqui quando o serviço existir.
    # Hoje services/ tem apenas armazenamento, google_auth, seguranca e token.
    # Enquanto isso, a rota publica o contrato e responde 503 com mensagem amigável
    # (RN07). Quando implementar: usar `dados.conteudo` como prompt, gravar a resposta
    # como Mensagem com papel="assistente", atualizar conversa.data_atualizacao
    # (igual à rota /mensagens) e devolver GeracaoResposta(mensagem=mensagem).
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="A geração por IA ainda não está habilitada neste ambiente.",
    )