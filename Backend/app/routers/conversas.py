import json
import logging
import queue
import threading
from collections.abc import Iterator
from typing import List

from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import settings
from app.database.session import SessionLocal
from app.dependencias import get_usuario_logado
from app.erros import (
    ErroAPI,
    dados_invalidos,
    ia_indisponivel,
    ia_modelo_sem_texto,
    nao_encontrado,
)
from app.models.brand_kits import BrandKit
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
from app.services.ia_provider import gerar_texto, gerar_texto_em_partes
from app.services.prompt_ia import montar_prompt_sistema

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/conversas", tags=["Conversas"])

# Resposta aos poucos: uma linha JSON por evento (ver `_linhas_da_resposta`).
TIPO_STREAMING = "application/x-ndjson"

# Quantas mensagens anteriores vão junto no prompt. Sem esse corte, uma conversa
# longa estoura o contexto do modelo e o custo por chamada sobe sem ganho.
LIMITE_HISTORICO = 20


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
    # Ferramenta sem identificador_externo aparece no seletor com o id numérico
    # (GET /ia/modelos usa `identificador_externo or str(id_ferramenta)`).
    if not ferramenta and identificador.isdigit():
        ferramenta = (
            db.query(FerramentaIA)
            .filter(
                FerramentaIA.id_ferramenta == int(identificador),
                FerramentaIA.ativa.is_(True),
            )
            .first()
        )
    if not ferramenta:
        raise dados_invalidos("A IA selecionada não está disponível.")
    return ferramenta


def _contexto_de_marca(
    db: Session, conversa: Conversa, usuario: Usuario
) -> tuple[BrandKit | None, Projeto | None]:
    """Brand Kit e projeto da conversa, tolerando ausência.

    Diferente de `buscar_brand_kit_do_dono`, aqui ausência não é erro: a geração
    não deve falhar porque o kit ou o projeto foram apagados depois. Por isso a
    consulta é própria, e não o helper estrito de `brand_kits`.
    """
    brand_kit = None
    if conversa.id_brand_kit is not None:
        brand_kit = (
            db.query(BrandKit)
            .filter(
                BrandKit.id_brand_kit == conversa.id_brand_kit,
                BrandKit.id_usuario == usuario.id_usuario,
            )
            .first()
        )

    projeto = None
    if conversa.id_projeto is not None:
        projeto = (
            db.query(Projeto)
            .filter(
                Projeto.id_projeto == conversa.id_projeto,
                Projeto.id_usuario == usuario.id_usuario,
            )
            .first()
        )

    return brand_kit, projeto


def _historico_para_prompt(
    db: Session, conversa: Conversa, conteudo_atual: str
) -> list[dict]:
    """Últimas mensagens da conversa, em ordem cronológica.

    O front já gravou a mensagem atual do usuário em POST /mensagens. Se ela for
    a última do histórico, não é duplicada; se não for, entra no fim.
    """
    ultimas = (
        db.query(Mensagem)
        .filter(Mensagem.id_conversa == conversa.id_conversa)
        .order_by(Mensagem.id_mensagem.desc())
        .limit(LIMITE_HISTORICO)
        .all()
    )
    ultimas.reverse()

    historico = [{"papel": m.papel, "conteudo": m.conteudo} for m in ultimas]

    ja_gravada = bool(historico) and (
        historico[-1]["papel"] == "usuario"
        and historico[-1]["conteudo"].strip() == conteudo_atual.strip()
    )
    if not ja_gravada:
        historico.append({"papel": "usuario", "conteudo": conteudo_atual})

    return historico[-LIMITE_HISTORICO:]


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


def _gravar_resposta(db: Session, id_conversa: int, texto: str) -> MensagemRead:
    """Grava a resposta do assistente e sobe a conversa na lista de recentes."""
    conversa = db.get(Conversa, id_conversa)
    if conversa is None:  # excluída enquanto a IA respondia
        raise nao_encontrado("Conversa")
    mensagem = Mensagem(id_conversa=id_conversa, papel="assistente", conteudo=texto)
    db.add(mensagem)
    conversa.data_atualizacao = func.now()
    db.commit()
    db.refresh(mensagem)
    return MensagemRead.model_validate(mensagem)


def _gerar_e_gravar(
    id_conversa: int, identificador: str, sistema: str | None, historico: list[dict]
) -> Iterator[tuple[str, object]]:
    """Devolve ("texto", str)... e termina com ("fim", MensagemRead) ou ("erro", ErroAPI).

    A geração roda em uma thread própria, com a sua sessão do banco: se o usuário
    trocar de conversa ou fechar a página no meio, a resposta ainda é gravada.
    """
    eventos: queue.Queue = queue.Queue()

    def trabalhar() -> None:
        try:
            partes = []
            for parte in gerar_texto_em_partes(identificador, sistema, historico):
                partes.append(parte)
                eventos.put(("texto", parte))
            with SessionLocal() as db:
                gravada = _gravar_resposta(db, id_conversa, "".join(partes).strip())
            eventos.put(("fim", gravada))
        except ErroAPI as erro:
            eventos.put(("erro", erro))
        except Exception:
            logger.exception("Falha inesperada ao gerar a resposta da IA")
            eventos.put(("erro", ia_indisponivel()))

    threading.Thread(target=trabalhar, daemon=True).start()
    while True:
        evento = eventos.get()
        yield evento
        if evento[0] != "texto":
            return


def _linhas_da_resposta(
    primeiro: tuple[str, object], demais: Iterator[tuple[str, object]]
) -> Iterator[str]:
    """Converte os eventos em linhas JSON:

    {"tipo": "texto", "texto": "..."}        um pedaço da resposta
    {"tipo": "fim", "mensagem": {...}}       mensagem gravada (MensagemRead)
    {"tipo": "erro", "status": 503, ...}     falha no meio; nada foi gravado
    """

    def linha(tipo: str, valor) -> str:
        if tipo == "texto":
            corpo = {"tipo": tipo, "texto": valor}
        elif tipo == "fim":
            corpo = {"tipo": tipo, "mensagem": valor.model_dump(mode="json")}
        else:
            corpo = {"tipo": tipo, "status": valor.status_code, **valor.corpo()}
        return json.dumps(corpo, ensure_ascii=False) + "\n"

    yield linha(*primeiro)
    for evento in demais:
        yield linha(*evento)


@router.post(
    "/{id_conversa}/gerar",
    response_model=GeracaoResposta,
    summary="Gera a resposta da IA para a conversa",
    description=(
        "Chama o provedor de IA com o contexto da conversa, grava a resposta do "
        "assistente e a devolve.\n\n"
        "**Resposta aos poucos:** com o cabeçalho `Accept: application/x-ndjson`, o "
        "texto chega conforme é escrito, uma linha JSON por evento: "
        "`{\"tipo\": \"texto\", \"texto\": ...}` e, no fim, "
        "`{\"tipo\": \"fim\", \"mensagem\": ...}`. Se falhar depois de começar, a "
        "última linha é `{\"tipo\": \"erro\", \"status\", \"detail\", \"codigo\"}`.\n\n"
        "**Premissa:** o front já salvou a mensagem do usuário em "
        "`POST /conversas/{id_conversa}/mensagens`. Esta rota não duplica "
        "essa mensagem, usa o `conteudo` recebido apenas como prompt.\n\n"
        "**Contexto de marca:** se a conversa tem `id_brand_kit` ou `id_projeto`, "
        "as cores, fontes e descrição do kit e o nome do projeto entram no prompt "
        "de sistema.\n\n"
        "Erros previstos: **404** conversa inexistente ou de outro usuário, "
        "**422** conteúdo inválido, modelo não disponível ou modelo que não gera "
        "texto, **429** excesso de solicitações, **502/503/504** erro ou "
        "indisponibilidade do provedor. Nenhuma mensagem do assistente é gravada "
        "quando a chamada falha."
    ),
    responses={
        404: {"description": "Conversa não encontrada"},
        422: {"description": "Conteúdo inválido, modelo não disponível ou sem geração de texto"},
        429: {"description": "Muitas solicitações em pouco tempo"},
        502: {"description": "O provedor de IA retornou erro"},
        503: {"description": "O provedor de IA está indisponível"},
        504: {"description": "O provedor de IA não respondeu no tempo limite"},
    },
)
def gerar_resposta(
    id_conversa: int,
    dados: GeracaoRequest,
    request: Request,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_usuario_logado),
):
    # Garante que a conversa existe e é do usuário logado (404 caso contrário)
    conversa = _obter_conversa_do_dono(db, id_conversa, usuario)

    # Modelo escolhido no seletor ou o padrão do ambiente
    identificador = dados.modelo or settings.IA_MODELO_PADRAO
    ferramenta = _obter_modelo_ativo(db, identificador)

    # Imagem, vídeo, áudio e edição aparecem no seletor, mas não geram texto.
    # Recusar aqui evita erro confuso dentro do provedor.
    if ferramenta.tipo_servico != "Texto":
        raise ia_modelo_sem_texto()

    # Brand Kit e projeto entram como bloco de sistema; ausência não é erro
    brand_kit, projeto = _contexto_de_marca(db, conversa, usuario)
    prompt_sistema = montar_prompt_sistema(conversa, brand_kit, projeto)
    historico = _historico_para_prompt(db, conversa, dados.conteudo)

    identificador = ferramenta.identificador_externo or str(ferramenta.id_ferramenta)

    # Toda falha do provedor vira ErroAPI com código estável (RN07) lá dentro.
    # Se levantar, nada é gravado: a conversa fica só com a pergunta do usuário.
    if TIPO_STREAMING not in request.headers.get("accept", ""):
        texto = gerar_texto(identificador, prompt_sistema, historico)
        return GeracaoResposta(mensagem=_gravar_resposta(db, id_conversa, texto))

    db.close()  # devolve a conexão ao pool enquanto a IA escreve
    eventos = _gerar_e_gravar(id_conversa, identificador, prompt_sistema, historico)
    # Espera o primeiro evento: se já for erro, responde com o status HTTP certo.
    primeiro = next(eventos)
    if primeiro[0] == "erro":
        raise primeiro[1]
    return StreamingResponse(
        _linhas_da_resposta(primeiro, eventos),
        media_type=TIPO_STREAMING,
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )
