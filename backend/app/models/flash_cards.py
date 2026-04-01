from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import ForeignKey, Text, String, DateTime
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

from app.models import Base

class FlashcardList(Base):
    __tablename__ = "flashcard_lists"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100)) 
    description: Mapped[Optional[str]] = mapped_column(String(255))
    workspace_id: Mapped[int] = mapped_column(ForeignKey("workspaces.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    cards: Mapped[List["Flashcard"]] = relationship(
        back_populates="parent_list", 
        cascade="all, delete-orphan",
        order_by="Flashcard.id" 
    )

class Flashcard(Base):
    __tablename__ = "flashcards"

    id: Mapped[int] = mapped_column(primary_key=True)
    list_id: Mapped[int] = mapped_column(ForeignKey("flashcard_lists.id"))
    
    problem_id: Mapped[Optional[int]] = mapped_column(ForeignKey("problems.id"), nullable=True)

    front: Mapped[str] = mapped_column(Text)
    back: Mapped[str] = mapped_column(Text)
    tags: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String), nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    parent_list: Mapped["FlashcardList"] = relationship(back_populates="cards")