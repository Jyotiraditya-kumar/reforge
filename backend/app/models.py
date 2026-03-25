from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, backref
from sqlalchemy import Integer, String, DateTime, Table, Column, ForeignKey, Text, Boolean, Index
from datetime import datetime, timezone
from typing import List, Optional,Dict, Any
import bcrypt
from flask_login import UserMixin
from sqlalchemy.dialects.postgresql import JSONB

class Base(DeclarativeBase):
    pass

db = SQLAlchemy(model_class=Base)


problem_tags = Table(
    "problem_tags",
    Base.metadata,
    Column("problem_id", ForeignKey("problems.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)


problem_groupings = Table(
    "problem_groupings",
    Base.metadata,
    Column("problem_id", ForeignKey("problems.id", ondelete="CASCADE"), primary_key=True),
    Column("grouping_id", ForeignKey("groupings.id", ondelete="CASCADE"), primary_key=True),
)

class User(Base, UserMixin):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_admin: Mapped[bool] = mapped_column(default=False)
    profile_picture: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    last_seen : Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    
    preferences: Mapped[dict] = mapped_column(
        JSONB,
        default=lambda: {
            "has_leetcode_plus": False,
            "theme": "dark",
            "preferred_source": "leetcode",
        },
        server_default='{}',
        nullable=True,
    )
    
    problem_progress: Mapped[List["UserProblem"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    owned_workspaces: Mapped[List["Workspace"]] = relationship(back_populates="owner", cascade="all, delete-orphan")

    def ping(self):
        self.last_seen = datetime.now(timezone.utc)
        db.session.add(self)
        db.session.commit()

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "name": self.name,
            "is_admin": self.is_admin,
            "profile_picture": self.profile_picture,
            "preferences": self.preferences
        }

    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    def check_password(self, password):
        return bcrypt.checkpw(password.encode("utf-8"), self.password_hash.encode("utf-8"))

class Workspace(Base):
    __tablename__ = "workspaces" 
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    key: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    config: Mapped[dict] = mapped_column(JSONB, default=dict, server_default='{}')
    
    owner: Mapped[Optional["User"]] = relationship(back_populates="owned_workspaces")
    
    groupings: Mapped[List["Grouping"]] = relationship(back_populates="workspace", cascade="all, delete-orphan")
    problems: Mapped[List["Problem"]] = relationship(back_populates="workspace", cascade="all, delete-orphan")
    tags: Mapped[List["Tag"]] = relationship(back_populates="workspace", cascade="all, delete-orphan")

    user_settings: Mapped[List["UserWorkspaceSetting"]] = relationship(
        back_populates="workspace", 
        cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "key": self.key,
            "config": self.config,
            "user_id": self.user_id,
            "is_public": self.user_id is None
        }

class UserWorkspaceSetting(Base):
    __tablename__ = "user_workspace_settings"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    workspace_id: Mapped[int] = mapped_column(ForeignKey("workspaces.id", ondelete="CASCADE"), primary_key=True)
    personal_config: Mapped[Dict[str, Any]] = mapped_column(JSONB, default=dict, server_default='{}')    
    last_accessed_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    workspace: Mapped["Workspace"] = relationship(back_populates="user_settings")

class Grouping(Base):
    __tablename__ = "groupings"
    id: Mapped[int] = mapped_column(primary_key=True)
    workspace_id: Mapped[int] = mapped_column(ForeignKey("workspaces.id", ondelete="CASCADE"))
    parent_id: Mapped[Optional[int]] = mapped_column(ForeignKey("groupings.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[Optional[str]] = mapped_column(String(255),nullable=True)
    
    workspace: Mapped["Workspace"] = relationship(back_populates="groupings")
    
    problems: Mapped[List["Problem"]] = relationship(secondary=problem_groupings, back_populates="groupings")    
    children: Mapped[List["Grouping"]] = relationship(
        "Grouping", 
        backref=backref("parent", remote_side=[id]),
        cascade="all, delete-orphan" 
    )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "workspace_id": self.workspace_id,
            "parent_id": self.parent_id
        }

class Problem(Base):
    __tablename__ = "problems"
    id: Mapped[int] = mapped_column(primary_key=True)
    workspace_id: Mapped[int] = mapped_column(ForeignKey("workspaces.id", ondelete='CASCADE'))
    title: Mapped[str] = mapped_column(String(255))
    link: Mapped[str] = mapped_column(Text)
    metadata_bag: Mapped[dict] = mapped_column(JSONB, default=dict, server_default='{}')

    workspace: Mapped["Workspace"] = relationship(back_populates="problems")
    
    tags: Mapped[List["Tag"]] = relationship(secondary=problem_tags, back_populates="problems")
    
    user_progress: Mapped[List["UserProblem"]] = relationship(back_populates="problem", cascade="all, delete-orphan")
    groupings: Mapped[List["Grouping"]] = relationship(secondary=problem_groupings, back_populates="problems")
    def get_user_status(self, user_id):
        record = next((up for up in self.user_progress if up.user_id == user_id), None)
        return record.status if record else "New"
    
    def get_year_and_set(self):
        return [{
            "id": f"year-{self.metadata_bag['year']}", 
            "name": str(self.metadata_bag["year"]),
            "tag_type": "year"} ,
            {"id": f"set-{self.metadata_bag['set']}", 
            "name": str(self.metadata_bag["set"]),
            "tag_type": "set" 
        }]

    def to_dict(self, user_id=None):
        active_lists = []
        if self.metadata_bag.get('is_neetcode150'): active_lists.append("NeetCode 150")
        elif self.metadata_bag.get('is_blind75'): active_lists.append("Blind 75")
        data = {
            "id": self.id,
            "workspace_id": self.workspace_id,
            "groupings": [{"id": g.id, "name": g.name} for g in self.groupings],
            "title": self.title,
            "link": self.link,
            "metadata_bag": self.metadata_bag,
            "tags": [t.to_dict() for t in self.tags],
            "user_progress": [up.to_dict() for up in self.user_progress],
            "status": self.get_user_status(user_id),
            "curated_badges": active_lists,
        }
        if user_id:
            progress = next((up for up in self.user_progress if up.user_id == user_id), None)
            if progress:
                data.update(progress.to_dict())
        return data

class UserProblem(Base):
    __tablename__ = "user_problems"
    __table_args__ = (Index("idx_user_problems_lookup", "user_id", "problem_id"),)
    
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    problem_id: Mapped[int] = mapped_column(ForeignKey("problems.id", ondelete="CASCADE"))
    status: Mapped[str] = mapped_column(String(50), default="Due")
    user_difficulty: Mapped[str] = mapped_column(String(20), default="MEDIUM")
    total_reviews: Mapped[int] = mapped_column(default=0)
    last_reviewed: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    next_review: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    current_interval: Mapped[int] = mapped_column(default=0)
    note: Mapped[Optional[str]] = mapped_column(Text)

    user: Mapped["User"] = relationship(back_populates="problem_progress")
    problem: Mapped["Problem"] = relationship(back_populates="user_progress")
    
    history: Mapped[List["ReviewSession"]] = relationship(
        back_populates="user_problem", 
        cascade="all, delete-orphan", 
        order_by="ReviewSession.reviewed_at"
    )

    def to_dict(self):
        return {
            "user_problem_id": self.id,
            "status": self.status,
            "user_difficulty": self.user_difficulty,
            "total_reviews": self.total_reviews,
            "last_reviewed": self.last_reviewed.isoformat() if self.last_reviewed else None,
            "next_review": self.next_review.isoformat() if self.next_review else None,
            "last_completed_relative": self.get_relative_time(),
            "note": self.note,
            "history": [s.to_dict() for s in self.history]
        }

    def get_relative_time(self):
        if not self.last_reviewed: return "Never"
        now = datetime.now(timezone.utc).date()
        last = self.last_reviewed.astimezone(timezone.utc).date()
        diff = now - last
        if diff.days == 0: return "Today"
        if diff.days == 1: return "Yesterday"
        return f"{diff.days} days ago"

class ReviewSession(Base):
    __tablename__ = "review_sessions"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_problem_id: Mapped[int] = mapped_column(ForeignKey("user_problems.id", ondelete="CASCADE"))
    reviewed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    rating: Mapped[str] = mapped_column(String(50), nullable=False)
    session_note: Mapped[Optional[str]] = mapped_column(Text)
    
    user_problem: Mapped["UserProblem"] = relationship(back_populates="history")

    def to_dict(self):
        return {
            "id": self.id,
            "reviewed_at": self.reviewed_at.isoformat(),
            "rating": self.rating,
            "session_note": self.session_note
        }

class Tag(Base):
    __tablename__ = "tags"
    id: Mapped[int] = mapped_column(primary_key=True)
    workspace_id: Mapped[int] = mapped_column(ForeignKey("workspaces.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(50))
    tag_type: Mapped[Optional[str]] = mapped_column(String(20)) 

    workspace: Mapped["Workspace"] = relationship(back_populates="tags")
    problems: Mapped[List["Problem"]] = relationship(secondary=problem_tags, back_populates="tags")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "tag_type": self.tag_type
        }