
from datetime import datetime, date

from sqlalchemy import String, DateTime, ForeignKey, Integer, Date
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Card(Base):

    __tablename__ = "cards"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        String(1000),
        nullable=True
    )

    priority: Mapped[str] = mapped_column(
        String(20),
        default="Medium"
    )

    due_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    position: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    list_id: Mapped[int] = mapped_column(
        ForeignKey("board_lists.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    board_list = relationship(
        "BoardList",
        back_populates="cards"
    )