from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime, timedelta
import io

from database import get_db
from models.user import User
from models.growth import GrowthInsight, Milestone
from models.journal import JournalEntry
from models.roleplay import RoleplaySession
from routers.auth import get_current_user
from schemas.growth import GrowthInsightsResponse, MilestoneResponse
from services.ai_service import AIService

router = APIRouter()
ai_service = AIService()

@router.get("/insights", response_model=GrowthInsightsResponse)
async def get_growth_insights(
    period: str = "month",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's growth insights for a specific period."""
    if period not in ["week", "month", "quarter"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Period must be 'week', 'month', or 'quarter'"
        )
    
    # Calculate date range
    now = datetime.utcnow()
    if period == "week":
        start_date = now - timedelta(days=7)
    elif period == "month":
        start_date = now - timedelta(days=30)
    else:  # quarter
        start_date = now - timedelta(days=90)
    
    # Get journal entries for the period
    journal_entries = db.query(JournalEntry)\
        .filter(
            JournalEntry.user_id == current_user.id,
            JournalEntry.created_at >= start_date
        )\
        .order_by(JournalEntry.created_at.asc())\
        .all()
    
    # Get roleplay sessions for the period
    roleplay_sessions = db.query(RoleplaySession)\
        .filter(
            RoleplaySession.user_id == current_user.id,
            RoleplaySession.created_at >= start_date
        )\
        .order_by(RoleplaySession.created_at.asc())\
        .all()
    
    # Generate mood trend data
    mood_trend = []
    for entry in journal_entries:
        mood_trend.append({
            "date": entry.created_at.isoformat(),
            "mood": entry.mood,
            "score": entry.sentiment.get("score", 0) if entry.sentiment else 0,
            "entry_count": 1
        })
    
    # Generate confidence trend data
    confidence_trend = []
    for session in roleplay_sessions:
        if session.confidence_score > 0:
            confidence_trend.append({
                "date": session.created_at.isoformat(),
                "score": session.confidence_score,
                "session_count": 1
            })
    
    # Calculate statistics
    total_entries = len(journal_entries)
    total_sessions = len(roleplay_sessions)
    
    # Calculate average mood score
    mood_scores = [entry.sentiment.get("score", 0) for entry in journal_entries if entry.sentiment]
    average_mood_score = sum(mood_scores) / len(mood_scores) if mood_scores else 0
    
    # Calculate average confidence score
    confidence_scores = [session.confidence_score for session in roleplay_sessions if session.confidence_score > 0]
    average_confidence_score = sum(confidence_scores) / len(confidence_scores) if confidence_scores else 0
    
    # Generate growth story
    growth_story = await ai_service.generate_growth_story(
        mood_trend, confidence_trend, total_entries, total_sessions
    )
    
    # Generate insights
    insights = await ai_service.generate_insights(
        mood_trend, confidence_trend, total_entries, total_sessions
    )
    
    # Get milestones for the period
    milestones = db.query(Milestone)\
        .filter(
            Milestone.user_id == current_user.id,
            Milestone.achieved_at >= start_date
        )\
        .order_by(Milestone.achieved_at.desc())\
        .all()
    
    return GrowthInsightsResponse(
        user_id=str(current_user.id),
        period=period,
        mood_trend=mood_trend,
        confidence_trend=confidence_trend,
        growth_story=growth_story,
        milestones=[MilestoneResponse.from_orm(milestone) for milestone in milestones],
        insights=insights,
        total_entries=total_entries,
        total_sessions=total_sessions,
        average_mood_score=round(average_mood_score, 2),
        average_confidence_score=round(average_confidence_score, 2)
    )

@router.get("/milestones")
async def get_milestones(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's milestones."""
    milestones = db.query(Milestone)\
        .filter(Milestone.user_id == current_user.id)\
        .order_by(Milestone.achieved_at.desc())\
        .all()
    
    return [MilestoneResponse.from_orm(milestone) for milestone in milestones]

@router.post("/milestones/{milestone_id}/celebrate")
async def celebrate_milestone(
    milestone_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a milestone as celebrated."""
    milestone = db.query(Milestone)\
        .filter(Milestone.id == milestone_id, Milestone.user_id == current_user.id)\
        .first()
    
    if not milestone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found"
        )
    
    milestone.is_celebrated = "true"
    db.commit()
    
    return {"message": "Milestone celebrated successfully"}

@router.get("/export")
async def export_growth_story(
    format: str = "pdf",
    period: str = "month",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export growth story in specified format."""
    if format not in ["pdf", "json"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format must be 'pdf' or 'json'"
        )
    
    # Get growth insights
    insights = await get_growth_insights(period, current_user, db)
    
    if format == "json":
        # Return JSON data
        return insights.dict()
    
    # For PDF export, we would generate a PDF document
    # This is a placeholder implementation
    pdf_content = f"""
    Growth Story for {current_user.username}
    Period: {period}
    
    {insights.growth_story}
    
    Total Entries: {insights.total_entries}
    Total Sessions: {insights.total_sessions}
    Average Mood Score: {insights.average_mood_score}
    Average Confidence Score: {insights.average_confidence_score}
    
    Insights:
    {chr(10).join(f"- {insight}" for insight in insights.insights)}
    """
    
    # Create a simple text file as PDF placeholder
    output = io.BytesIO()
    output.write(pdf_content.encode())
    output.seek(0)
    
    return StreamingResponse(
        io.BytesIO(output.getvalue()),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=growth_story_{period}.pdf"}
    )
