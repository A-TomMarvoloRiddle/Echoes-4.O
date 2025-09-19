from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any
import os

from database import get_db
from models.user import User
from routers.auth import get_current_user

router = APIRouter()

@router.get("/resources")
async def get_crisis_resources():
    """Get crisis support resources."""
    return {
        "hotline": os.getenv("CRISIS_HOTLINE", "988"),
        "text_line": os.getenv("CRISIS_TEXT", "741741"),
        "website": os.getenv("CRISIS_WEBSITE", "https://suicidepreventionlifeline.org"),
        "local_resources": [
            "National Suicide Prevention Lifeline: 988",
            "Crisis Text Line: Text HOME to 741741",
            "Emergency Services: 911",
            "National Alliance on Mental Illness (NAMI): 1-800-950-NAMI",
            "Substance Abuse and Mental Health Services Administration: 1-800-662-HELP"
        ]
    }
