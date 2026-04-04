from datetime import datetime
from typing import Optional
from sqlalchemy import String, Text, Integer, DateTime, JSON, Enum,ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.dialects.postgresql import JSONB
import enum

from app.models import Base

class AI_Prompt(Base):
    __tablename__ = "ai_prompts"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50), unique=True) # e.g., "default_flashcards"
    persona: Mapped[str] = mapped_column(Text) # e.g., "Act as a highly qualified teacher..."
    template: Mapped[str] = mapped_column(Text) # e.g., "Create cards for {subject}..."
    is_active: Mapped[bool] = mapped_column(default=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "persona": self.persona,
            "template": self.template,
            "is_active": self.is_active
        }

class TaskStatus(enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    ARCHIVED = "archived"

class FlashcardTask(Base):
    __tablename__ = "flashcard_tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    list_metadata: Mapped[dict] = mapped_column(JSONB, nullable=False)
    prompt_id: Mapped[int] = mapped_column(ForeignKey("ai_prompts.id"))
    workspace_id: Mapped[int] = mapped_column(Integer, nullable=False) 
    persona: Mapped[Optional[str]] = mapped_column(Text, nullable=True) 
    prompt: Mapped[str] = mapped_column(Text) #
    status: Mapped[TaskStatus] = mapped_column(
        Enum(TaskStatus), 
        default=TaskStatus.PENDING
    )
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    max_retries: Mapped[int] = mapped_column(Integer, default=5)
    result_json: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)
    error_log: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, 
        default=datetime.utcnow, 
        onupdate=datetime.utcnow
    )

    def __repr__(self) -> str:
        return f"<FlashcardTask(id={self.id}, subject='{self.subject}', status='{self.status.value}')>"
    
    def to_dict(self):
        return {
            "id": self.id,
            "workspace_id": self.workspace_id,
            "list_metadata": self.list_metadata,
            "prompt_id": self.prompt_id,
            "status": self.status.value, # Convert Enum to string
            "attempts": self.attempts,
            "max_retries": self.max_retries,
            "result_json": self.result_json,
            "error_log": self.error_log,
            "created_at": self.created_at.isoformat(), # Convert to string
            "updated_at": self.updated_at.isoformat()
        }
    
    
