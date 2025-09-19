from pydantic import BaseModel, validator
from typing import Optional, Dict, Any
from datetime import datetime

class JournalEntryBase(BaseModel):
    type: str  # 'voice', 'text', 'doodle'
    content: str
    mood: Optional[str] = None

class JournalEntryCreate(JournalEntryBase):
    @validator('type')
    def validate_type(cls, v):
        if v not in ['voice', 'text', 'doodle']:
            raise ValueError('Type must be voice, text, or doodle')
        return v

class JournalEntryUpdate(BaseModel):
    content: Optional[str] = None
    mood: Optional[str] = None
    generated_narrative: Optional[str] = None

class JournalEntryResponse(JournalEntryBase):
    id: str
    user_id: str
    transcription: Optional[str] = None
    sentiment: Optional[Dict[str, Any]] = None
    generated_narrative: Optional[str] = None
    generated_art: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    is_encrypted: str
    crisis_detected: str
    crisis_severity: Optional[str] = None
    
    class Config:
        from_attributes = True
