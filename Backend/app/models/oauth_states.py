from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class OAuthState(Base):
    """State do login Google: uso único, com validade curta.

    O valor guardado é o SHA-256 do state, nunca o state em texto puro: ele é
    credencial temporária e um dump de banco não deve permitir sequestrar um
    login em andamento.
    """

    __tablename__ = "oauth_states"

    id_state: Mapped[int] = mapped_column(Integer, primary_key=True)
    state_hash: Mapped[str] = mapped_column(
        String(64), nullable=False, unique=True, index=True
    )
    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    expira_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, index=True
    )
    usado_em: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))