from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import uuid

from database import get_db
from models.user import User
from models.roleplay import RoleplaySession, RoleplayMessage, RoleplayScenario
from routers.auth import get_current_user
from schemas.roleplay import (
    RoleplaySessionCreate, RoleplaySessionResponse, 
    RoleplayMessageCreate, RoleplayMessageResponse,
    RoleplayScenarioResponse, RoleplayFeedback
)
from services.ai_service import AIService

router = APIRouter()
ai_service = AIService()

@router.get("/scenarios", response_model=List[RoleplayScenarioResponse])
async def get_roleplay_scenarios(db: Session = Depends(get_db)):
    """Get available roleplay scenarios."""
    scenarios = db.query(RoleplayScenario)\
        .filter(RoleplayScenario.is_active == True)\
        .all()
    
    # If no scenarios exist, create some default ones
    if not scenarios:
        default_scenarios = [
            RoleplayScenario(
                title="Tell your parents about anxiety",
                description="Practice telling your parents that you're feeling anxious about school",
                persona="parent",
                context="You've been feeling overwhelmed with schoolwork and want to ask for help",
                difficulty="medium"
            ),
            RoleplayScenario(
                title="Ask teacher for extension",
                description="Request an extension on an assignment due to mental health",
                persona="teacher",
                context="You need more time to complete an assignment because you've been struggling with anxiety",
                difficulty="easy"
            ),
            RoleplayScenario(
                title="Support a struggling friend",
                description="Help a friend who's feeling hopeless and depressed",
                persona="friend",
                context="Your friend has been showing signs of depression and you want to help them",
                difficulty="hard"
            )
        ]
        
        for scenario in default_scenarios:
            db.add(scenario)
        db.commit()
        
        scenarios = db.query(RoleplayScenario)\
            .filter(RoleplayScenario.is_active == True)\
            .all()
    
    return [RoleplayScenarioResponse.from_orm(scenario) for scenario in scenarios]

@router.post("/sessions", response_model=RoleplaySessionResponse)
async def create_roleplay_session(
    session_data: RoleplaySessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new roleplay session."""
    # Verify scenario exists
    scenario = db.query(RoleplayScenario)\
        .filter(RoleplayScenario.id == session_data.scenario_id)\
        .first()
    
    if not scenario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roleplay scenario not found"
        )
    
    # Create session
    session = RoleplaySession(
        user_id=current_user.id,
        scenario_id=session_data.scenario_id,
        status="active"
    )
    
    db.add(session)
    db.commit()
    db.refresh(session)
    
    # Add initial AI message
    initial_message = await ai_service.generate_roleplay_response(
        scenario.persona,
        "",
        scenario.context
    )
    
    ai_message = RoleplayMessage(
        session_id=session.id,
        role="ai",
        content=initial_message
    )
    
    db.add(ai_message)
    db.commit()
    
    return RoleplaySessionResponse.from_orm(session)

@router.get("/sessions", response_model=List[RoleplaySessionResponse])
async def get_roleplay_sessions(
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's roleplay sessions."""
    offset = (page - 1) * limit
    
    sessions = db.query(RoleplaySession)\
        .filter(RoleplaySession.user_id == current_user.id)\
        .order_by(RoleplaySession.created_at.desc())\
        .offset(offset)\
        .limit(limit)\
        .all()
    
    return [RoleplaySessionResponse.from_orm(session) for session in sessions]

@router.get("/sessions/{session_id}", response_model=RoleplaySessionResponse)
async def get_roleplay_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific roleplay session."""
    session = db.query(RoleplaySession)\
        .filter(RoleplaySession.id == session_id, RoleplaySession.user_id == current_user.id)\
        .first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roleplay session not found"
        )
    
    return RoleplaySessionResponse.from_orm(session)

@router.post("/sessions/{session_id}/messages", response_model=RoleplayMessageResponse)
async def send_roleplay_message(
    session_id: str,
    message_data: RoleplayMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message in a roleplay session."""
    # Get session
    session = db.query(RoleplaySession)\
        .filter(RoleplaySession.id == session_id, RoleplaySession.user_id == current_user.id)\
        .first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roleplay session not found"
        )
    
    if session.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Session is not active"
        )
    
    # Add user message
    user_message = RoleplayMessage(
        session_id=session.id,
        role="user",
        content=message_data.message
    )
    
    db.add(user_message)
    db.commit()
    db.refresh(user_message)
    
    # Generate AI response
    scenario = db.query(RoleplayScenario)\
        .filter(RoleplayScenario.id == session.scenario_id)\
        .first()
    
    # Get conversation history for context
    messages = db.query(RoleplayMessage)\
        .filter(RoleplayMessage.session_id == session.id)\
        .order_by(RoleplayMessage.created_at.asc())\
        .all()
    
    conversation_context = "\n".join([f"{msg.role}: {msg.content}" for msg in messages])
    
    ai_response = await ai_service.generate_roleplay_response(
        scenario.persona,
        message_data.message,
        conversation_context
    )
    
    # Add AI message
    ai_message = RoleplayMessage(
        session_id=session.id,
        role="ai",
        content=ai_response
    )
    
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)
    
    # Check if conversation should end (simple heuristic)
    if len(messages) >= 10:  # End after 10 exchanges
        session.status = "completed"
        session.completed_at = datetime.utcnow()
        
        # Generate feedback
        feedback = await ai_service.analyze_conversation_tone([msg.content for msg in messages])
        session.feedback = feedback
        session.confidence_score = feedback.get("confidence", 0)
        
        db.commit()
    
    return RoleplayMessageResponse.from_orm(ai_message)

@router.post("/sessions/{session_id}/complete")
async def complete_roleplay_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Manually complete a roleplay session and generate feedback."""
    session = db.query(RoleplaySession)\
        .filter(RoleplaySession.id == session_id, RoleplaySession.user_id == current_user.id)\
        .first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roleplay session not found"
        )
    
    if session.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Session is already completed"
        )
    
    # Get all messages for feedback analysis
    messages = db.query(RoleplayMessage)\
        .filter(RoleplayMessage.session_id == session.id)\
        .order_by(RoleplayMessage.created_at.asc())\
        .all()
    
    # Generate feedback
    feedback = await ai_service.analyze_conversation_tone([msg.content for msg in messages])
    
    # Update session
    session.status = "completed"
    session.completed_at = datetime.utcnow()
    session.feedback = feedback
    session.confidence_score = feedback.get("confidence", 0)
    
    db.commit()
    
    return {"message": "Session completed successfully", "feedback": feedback}
