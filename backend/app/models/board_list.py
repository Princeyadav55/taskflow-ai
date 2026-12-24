
from datetime import datetime

from sqlalchemy import String, DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class BoardList(Base):

    __tablename__ = "board_lists"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    position: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    board_id: Mapped[int] = mapped_column(
        ForeignKey("boards.id", ondelete="CASCADE"),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    board = relationship(
        "Board",
        back_populates="lists"
    )
    cards = relationship(
    "Card",
    back_populates="board_list",
    cascade="all, delete-orphan",
    order_by="Card.position"
)