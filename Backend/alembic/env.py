"""Ambiente de migrations do Makiia.

Dois pontos críticos deste arquivo:
1. A URL passa pela _normalizar_url do session.py. No SQLAlchemy 2.1,
   "postgresql://" resolve para o driver psycopg (v3), que não está
   instalado. Sem isso, a primeira migration falha com ModuleNotFoundError.
2. Importar app.models registra todas as tabelas em Base.metadata. Sem isso,
   o autogenerate produz uma migration vazia, sem erro nenhum.
"""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

from app.config import settings
from app.database.base import Base
from app.database.session import _normalizar_url

import app.models  # noqa: F401  (registra os models em Base.metadata)

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

config.set_main_option("sqlalchemy.url", _normalizar_url(settings.database_url))

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Modo offline: gera SQL sem conectar no banco."""
    context.configure(
        url=config.get_main_option("sqlalchemy.url"),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Modo online: conecta e aplica direto."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()