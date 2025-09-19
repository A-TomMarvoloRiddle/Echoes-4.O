"""
Demo data script for Echoes application.
This script creates sample data for judges to test the application.
"""

import asyncio
import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models.user import User
from models.journal import JournalEntry
from models.roleplay import RoleplaySession, RoleplayMessage, RoleplayScenario
from models.growth import GrowthInsight, Milestone

def create_demo_data():
    """Create demo data for testing."""
    db = SessionLocal()
    
    try:
        # Create demo user
        demo_user = User(
            username="demo_user",
            email="demo@echoes.app",
            password_hash="$2b$12$demo_hash",  # This would be a real hash in production
            is_anonymous=False,
            is_active=True
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)
        
        # Create guest user
        guest_user = User(
            username="guest_12345",
            email=None,
            password_hash=None,
            is_anonymous=True,
            is_active=True
        )
        db.add(guest_user)
        db.commit()
        db.refresh(guest_user)
        
        # Create journal entries
        journal_entries = [
            {
                "type": "voice",
                "content": "I've been feeling really overwhelmed with exams and I don't know how to tell my parents I'm falling behind.",
                "transcription": "I've been feeling really overwhelmed with exams and I don't know how to tell my parents I'm falling behind.",
                "mood": "anxious",
                "sentiment": {
                    "score": -0.3,
                    "magnitude": 0.7,
                    "emotions": {
                        "joy": 0.1,
                        "sadness": 0.6,
                        "anger": 0.2,
                        "fear": 0.4,
                        "surprise": 0.1
                    }
                },
                "generated_narrative": "Your voice carries the weight of many responsibilities, but remember that asking for help is a sign of strength, not weakness.",
                "generated_art": "https://via.placeholder.com/400x300/A7F3D0/7C6FF6?text=Generated+Art",
                "created_at": datetime.utcnow() - timedelta(days=1)
            },
            {
                "type": "text",
                "content": "I tried opening up to my friend, but they laughed and I felt worse. I don't know if I should try again or just keep it to myself.",
                "mood": "sad",
                "sentiment": {
                    "score": -0.5,
                    "magnitude": 0.8,
                    "emotions": {
                        "joy": 0.0,
                        "sadness": 0.8,
                        "anger": 0.3,
                        "fear": 0.2,
                        "surprise": 0.1
                    }
                },
                "generated_narrative": "Like clouds that gather before the rain, your feelings are temporary visitors. The sun will shine through again.",
                "generated_art": "https://via.placeholder.com/400x300/C7E9FF/7C6FF6?text=Generated+Art",
                "created_at": datetime.utcnow() - timedelta(days=2)
            },
            {
                "type": "doodle",
                "content": "Canvas data representing a drawing of rain clouds with a small sun peeking through",
                "mood": "hopeful",
                "sentiment": {
                    "score": 0.2,
                    "magnitude": 0.6,
                    "emotions": {
                        "joy": 0.4,
                        "sadness": 0.3,
                        "anger": 0.1,
                        "fear": 0.2,
                        "surprise": 0.3
                    }
                },
                "generated_narrative": "Your artwork shows layers of emotion, with each stroke telling a story of resilience and growth.",
                "generated_art": "https://via.placeholder.com/400x300/FFD7D2/7C6FF6?text=Doodle+Art",
                "created_at": datetime.utcnow() - timedelta(days=3)
            }
        ]
        
        for entry_data in journal_entries:
            entry = JournalEntry(
                user_id=demo_user.id,
                **entry_data
            )
            db.add(entry)
        
        # Create roleplay scenarios
        scenarios = [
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
        
        for scenario in scenarios:
            db.add(scenario)
        
        db.commit()
        
        # Create roleplay session
        session = RoleplaySession(
            user_id=demo_user.id,
            scenario_id=scenarios[0].id,
            status="completed",
            confidence_score=75,
            feedback={
                "confidence": 75,
                "empathy": 80,
                "directness": 60,
                "suggestions": [
                    "Try being more direct about your needs",
                    "Consider expressing your feelings more clearly"
                ],
                "strengths": [
                    "You showed vulnerability by sharing your feelings",
                    "You were respectful in your communication"
                ],
                "improvements": [
                    "Try to be more specific about what you need",
                    "Consider asking for help more directly"
                ]
            },
            completed_at=datetime.utcnow() - timedelta(hours=2)
        )
        db.add(session)
        db.commit()
        
        # Create roleplay messages
        messages = [
            RoleplayMessage(
                session_id=session.id,
                role="ai",
                content="Hi there! I'm here to listen. What's on your mind today?",
                created_at=datetime.utcnow() - timedelta(hours=2, minutes=10)
            ),
            RoleplayMessage(
                session_id=session.id,
                role="user",
                content="I've been feeling really anxious about school lately. I don't know how to tell my parents.",
                created_at=datetime.utcnow() - timedelta(hours=2, minutes=8)
            ),
            RoleplayMessage(
                session_id=session.id,
                role="ai",
                content="I'm so glad you're sharing this with me. It takes courage to talk about anxiety. What specifically is making you feel anxious about school?",
                created_at=datetime.utcnow() - timedelta(hours=2, minutes=7)
            ),
            RoleplayMessage(
                session_id=session.id,
                role="user",
                content="I'm falling behind in my classes and I'm worried about my grades. I don't want to disappoint you.",
                created_at=datetime.utcnow() - timedelta(hours=2, minutes=5)
            ),
            RoleplayMessage(
                session_id=session.id,
                role="ai",
                content="Your wellbeing is more important than grades. I'm proud of you for recognizing when you need help. Let's work together to find solutions that support both your mental health and your academic success.",
                created_at=datetime.utcnow() - timedelta(hours=2, minutes=3)
            )
        ]
        
        for message in messages:
            db.add(message)
        
        # Create milestones
        milestones = [
            Milestone(
                user_id=demo_user.id,
                title="First Journal Entry",
                description="Completed your first journal entry",
                type="mood",
                achieved_at=datetime.utcnow() - timedelta(days=3)
            ),
            Milestone(
                user_id=demo_user.id,
                title="Conversation Practice",
                description="Completed your first roleplay session",
                type="confidence",
                achieved_at=datetime.utcnow() - timedelta(hours=2)
            ),
            Milestone(
                user_id=demo_user.id,
                title="Consistent Practice",
                description="Used the app for 3 consecutive days",
                type="consistency",
                achieved_at=datetime.utcnow() - timedelta(days=1)
            )
        ]
        
        for milestone in milestones:
            db.add(milestone)
        
        # Create growth insight
        growth_insight = GrowthInsight(
            user_id=demo_user.id,
            period="month",
            mood_trend=[
                {
                    "date": (datetime.utcnow() - timedelta(days=3)).isoformat(),
                    "mood": "hopeful",
                    "score": 0.2,
                    "entry_count": 1
                },
                {
                    "date": (datetime.utcnow() - timedelta(days=2)).isoformat(),
                    "mood": "sad",
                    "score": -0.5,
                    "entry_count": 1
                },
                {
                    "date": (datetime.utcnow() - timedelta(days=1)).isoformat(),
                    "mood": "anxious",
                    "score": -0.3,
                    "entry_count": 1
                }
            ],
            confidence_trend=[
                {
                    "date": (datetime.utcnow() - timedelta(hours=2)).isoformat(),
                    "score": 75,
                    "session_count": 1
                }
            ],
            growth_story="Over the past month, you've shown remarkable courage in expressing your feelings. Each journal entry and conversation practice has been a step toward greater self-awareness and emotional resilience.",
            insights=[
                "You've been consistent with your journaling practice, which shows great commitment to your emotional wellbeing.",
                "Your confidence in conversations has been steadily improving, indicating growing comfort with expressing yourself.",
                "You're developing stronger communication skills that will serve you well in all areas of life."
            ],
            total_entries=3,
            total_sessions=1,
            average_mood_score=-0.2,
            average_confidence_score=75.0,
            period_start=datetime.utcnow() - timedelta(days=30),
            period_end=datetime.utcnow()
        )
        db.add(growth_insight)
        
        db.commit()
        
        print("✅ Demo data created successfully!")
        print(f"Demo user ID: {demo_user.id}")
        print(f"Guest user ID: {guest_user.id}")
        print(f"Created {len(journal_entries)} journal entries")
        print(f"Created {len(scenarios)} roleplay scenarios")
        print(f"Created 1 roleplay session with {len(messages)} messages")
        print(f"Created {len(milestones)} milestones")
        print(f"Created 1 growth insight")
        
    except Exception as e:
        print(f"❌ Error creating demo data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_demo_data()
