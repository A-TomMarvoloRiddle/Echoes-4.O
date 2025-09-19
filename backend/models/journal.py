from sqlalchemy import Column, String, Text, DateTime, ForeignKey, JSON, Float
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import uuid

class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Entry content
    type = Column(String(20), nullable=False)  # 'voice', 'text', 'doodle'
    content = Column(Text, nullable=False)  # Raw content or transcription
    transcription = Column(Text, nullable=True)  # For voice entries
    
    # AI processing results
    mood = Column(String(20), nullable=False)  # 'happy', 'sad', 'anxious', etc.
    sentiment = Column(JSON, nullable=True)  # Sentiment analysis results
    generated_narrative = Column(Text, nullable=True)  # AI-generated healing narrative
    generated_art = Column(Text, nullable=True)  # AI-generated art/image URL
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Privacy and safety
    is_encrypted = Column(String(10), default="true", nullable=False)
    crisis_detected = Column(String(10), default="false", nullable=False)
    crisis_severity = Column(String(20), nullable=True)  # 'low', 'medium', 'high', 'critical'
    
    # Relationships
    user = relationship("User", back_populates="journal_entries")

    def __repr__(self):
        return f"<JournalEntry(id={self.id}, user_id={self.user_id}, type={self.type}, mood={self.mood})>"
