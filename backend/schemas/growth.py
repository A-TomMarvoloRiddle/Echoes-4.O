from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class MoodDataPoint(BaseModel):
    date: str
    mood: str
    score: float
    entry_count: int

class ConfidenceDataPoint(BaseModel):
    date: str
    score: int
    session_count: int

class MilestoneResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: str
    type: str
    achieved_at: datetime
    is_celebrated: str
    
    class Config:
        from_attributes = True

class GrowthInsightsResponse(BaseModel):
    user_id: str
    period: str
    mood_trend: List[MoodDataPoint]
    confidence_trend: List[ConfidenceDataPoint]
    growth_story: str
    milestones: List[MilestoneResponse]
    insights: List[str]
    total_entries: int
    total_sessions: int
    average_mood_score: float
    average_confidence_score: float
