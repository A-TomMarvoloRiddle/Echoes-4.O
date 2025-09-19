from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import uuid

from database import get_db
from models.user import User
from models.journal import JournalEntry
from routers.auth import get_current_user
from schemas.journal import JournalEntryCreate, JournalEntryResponse, JournalEntryUpdate
from services.ai_service import AIService

router = APIRouter()
ai_service = AIService()

@router.post("/entries", response_model=JournalEntryResponse)
async def create_journal_entry(
    entry_data: JournalEntryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new journal entry."""
    # Create journal entry
    journal_entry = JournalEntry(
        user_id=current_user.id,
        type=entry_data.type,
        content=entry_data.content,
        mood=entry_data.mood or "calm"
    )
    
    db.add(journal_entry)
    db.commit()
    db.refresh(journal_entry)
    
    # Process with AI if content is provided
    if entry_data.content:
        try:
            # Analyze sentiment and generate narrative
            sentiment_analysis = await ai_service.analyze_sentiment(entry_data.content)
            narrative = await ai_service.generate_narrative(entry_data.content, sentiment_analysis)
            
            # Update entry with AI results
            journal_entry.sentiment = sentiment_analysis
            journal_entry.generated_narrative = narrative
            journal_entry.mood = sentiment_analysis.get("dominant_mood", "calm")
            
            # Check for crisis indicators
            crisis_detection = await ai_service.detect_crisis(entry_data.content)
            if crisis_detection.get("is_crisis", False):
                journal_entry.crisis_detected = "true"
                journal_entry.crisis_severity = crisis_detection.get("severity", "low")
            
            db.commit()
            db.refresh(journal_entry)
            
        except Exception as e:
            print(f"AI processing failed: {e}")
            # Continue without AI processing
    
    return JournalEntryResponse.from_orm(journal_entry)

@router.get("/entries", response_model=List[JournalEntryResponse])
async def get_journal_entries(
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's journal entries with pagination."""
    offset = (page - 1) * limit
    
    entries = db.query(JournalEntry)\
        .filter(JournalEntry.user_id == current_user.id)\
        .order_by(JournalEntry.created_at.desc())\
        .offset(offset)\
        .limit(limit)\
        .all()
    
    return [JournalEntryResponse.from_orm(entry) for entry in entries]

@router.get("/entries/{entry_id}", response_model=JournalEntryResponse)
async def get_journal_entry(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific journal entry."""
    entry = db.query(JournalEntry)\
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id)\
        .first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    return JournalEntryResponse.from_orm(entry)

@router.patch("/entries/{entry_id}", response_model=JournalEntryResponse)
async def update_journal_entry(
    entry_id: str,
    updates: JournalEntryUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a journal entry."""
    entry = db.query(JournalEntry)\
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id)\
        .first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    # Update fields
    for field, value in updates.dict(exclude_unset=True).items():
        setattr(entry, field, value)
    
    entry.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(entry)
    
    return JournalEntryResponse.from_orm(entry)

@router.delete("/entries/{entry_id}")
async def delete_journal_entry(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a journal entry."""
    entry = db.query(JournalEntry)\
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id)\
        .first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found"
        )
    
    db.delete(entry)
    db.commit()
    
    return {"message": "Journal entry deleted successfully"}

@router.post("/process-voice")
async def process_voice_recording(
    audio: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Process voice recording and return transcription and analysis."""
    try:
        # Transcribe audio
        transcription = await ai_service.transcribe_audio(audio)
        
        # Analyze sentiment
        sentiment_analysis = await ai_service.analyze_sentiment(transcription)
        
        # Generate narrative
        narrative = await ai_service.generate_narrative(transcription, sentiment_analysis)
        
        # Generate art (placeholder for now)
        art_url = await ai_service.generate_art(transcription, sentiment_analysis)
        
        return {
            "transcription": transcription,
            "sentiment": sentiment_analysis,
            "generated_narrative": narrative,
            "generated_art": art_url
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Voice processing failed: {str(e)}"
        )

@router.post("/process-doodle")
async def process_doodle(
    canvas_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Process doodle and return interpretation and analysis."""
    try:
        # Interpret doodle
        interpretation = await ai_service.interpret_doodle(canvas_data["canvasData"])
        
        # Analyze sentiment from interpretation
        sentiment_analysis = await ai_service.analyze_sentiment(interpretation)
        
        # Generate art based on doodle
        art_url = await ai_service.generate_art_from_doodle(canvas_data["canvasData"], interpretation)
        
        return {
            "interpretation": interpretation,
            "sentiment": sentiment_analysis,
            "generated_art": art_url
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Doodle processing failed: {str(e)}"
        )
