from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class RoleplayScenarioResponse(BaseModel):
    id: str
    title: str
    description: str
    persona: str
    context: str
    difficulty: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class RoleplaySessionCreate(BaseModel):
    scenario_id: str

class RoleplaySessionResponse(BaseModel):
    id: str
    user_id: str
    scenario_id: str
    status: str
    confidence_score: int
    feedback: Optional[Dict[str, Any]] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class RoleplayMessageCreate(BaseModel):
    message: str

class RoleplayMessageResponse(BaseModel):
    id: str
    session_id: str
    role: str
    content: str
    tone: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class RoleplayFeedback(BaseModel):
    overall_score: int
    tone_analysis: Dict[str, int]
    suggestions: List[str]
    strengths: List[str]
    improvements: List[str]
