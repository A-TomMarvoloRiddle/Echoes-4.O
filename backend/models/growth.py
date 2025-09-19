from sqlalchemy import Column, String, Text, DateTime, ForeignKey, JSON, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import uuid

class GrowthInsight(Base):
    __tablename__ = "growth_insights"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Insight data
    period = Column(String(20), nullable=False)  # 'week', 'month', 'quarter'
    mood_trend = Column(JSON, nullable=True)  # Array of mood data points
    confidence_trend = Column(JSON, nullable=True)  # Array of confidence data points
    growth_story = Column(Text, nullable=True)  # AI-generated growth narrative
    insights = Column(JSON, nullable=True)  # Array of insight strings
    
    # Statistics
    total_entries = Column(Integer, default=0, nullable=False)
    total_sessions = Column(Integer, default=0, nullable=False)
    average_mood_score = Column(String(10), nullable=True)
    average_confidence_score = Column(String(10), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    period_start = Column(DateTime(timezone=True), nullable=False)
    period_end = Column(DateTime(timezone=True), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="growth_insights")

    def __repr__(self):
        return f"<GrowthInsight(id={self.id}, user_id={self.user_id}, period={self.period})>"

class Milestone(Base):
    __tablename__ = "milestones"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Milestone data
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    type = Column(String(20), nullable=False)  # 'mood', 'confidence', 'consistency', 'growth'
    achieved_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Metadata
    is_celebrated = Column(String(10), default="false", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="milestones")

    def __repr__(self):
        return f"<Milestone(id={self.id}, user_id={self.user_id}, title={self.title})>"
