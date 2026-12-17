"""Registro central dos models do projeto.

Importar este pacote registra todas as tabelas em Base.metadata.
É requisito do autogenerate do Alembic: sem isso a migration nasce
vazia e sem nenhum erro aparente.
"""

from app.models import (  # noqa: F401
    arquivos,
    auditoria_eventos,
    brand_kits,
    conversas,
    execucoes_ia,
    ferramentas_ia,
    mensagens,
    oauth_states,
    perfis,
    perfis_permissoes,
    permissoes,
    projetos,
    recuperacoes_senha,
    solicitacoes_ia,
    usuarios,
)