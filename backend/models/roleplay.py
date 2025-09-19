from sqlalchemy import Column, String, Text, DateTime, ForeignKey, JSON, Integer, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import uuid

class RoleplayScenario(Base):
    __tablename__ = "roleplay_scenarios"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    persona = Column(String(20), nullable=False)  # 'parent', 'friend', 'teacher', etc.
    context = Column(Text, nullable=False)
    difficulty = Column(String(10), nullable=False)  # 'easy', 'medium', 'hard'
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    def __repr__(self):
        return f"<RoleplayScenario(id={self.id}, title={self.title}, persona={self.persona})>"

class RoleplaySession(Base):
    __tablename__ = "roleplay_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    scenario_id = Column(UUID(as_uuid=True), ForeignKey("roleplay_scenarios.id"), nullable=False)
    
    # Session state
    status = Column(String(20), default="active", nullable=False)  # 'active', 'completed', 'abandoned'
    confidence_score = Column(Integer, default=0, nullable=False)  # 0-100
    
    # AI feedback
    feedback = Column(JSON, nullable=True)  # Structured feedback data
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="roleplay_sessions")
    scenario = relationship("RoleplayScenario")
    messages = relationship("RoleplayMessage", back_populates="session", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<RoleplaySession(id={self.id}, user_id={self.user_id}, status={self.status})>"

class RoleplayMessage(Base):
    __tablename__ = "roleplay_messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    session_id = Column(UUID(as_uuid=True), ForeignKey("roleplay_sessions.id"), nullable=False, index=True)
    
    # Message content
    role = Column(String(10), nullable=False)  # 'user' or 'ai'
    content = Column(Text, nullable=False)
    tone = Column(String(50), nullable=True)  # AI-detected tone
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relationships
    session = relationship("RoleplaySession", back_populates="messages")

    def __repr__(self):
        return f"<RoleplayMessage(id={self.id}, session_id={self.session_id}, role={self.role})>"
