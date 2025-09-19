# 🌱 Echoes Demo Script

This script guides judges through testing the Echoes application to demonstrate all key features.

## Prerequisites

1. **Backend running**: `cd backend && python -m uvicorn main:app --reload`
2. **Frontend running**: `cd frontend && npm start`
3. **Database initialized**: Run `python demo_data.py` in the backend directory

## Demo Flow (5-7 minutes)

### 1. Onboarding & Authentication (1 minute)
- **Navigate to**: `http://localhost:3000`
- **Show**: Welcome screen with privacy focus
- **Action**: Click "Continue as Guest" (fastest option)
- **Result**: User lands on home dashboard

### 2. Home Dashboard (1 minute)
- **Show**: Personalized greeting and mood check
- **Action**: Select different mood emojis
- **Show**: Recent reflection card (if demo data loaded)
- **Action**: Click "Record voice" or "Practice conversation"

### 3. Expression Mode - Voice Journaling (2 minutes)
- **Navigate to**: Journal tab → Voice
- **Action**: Click "Start Recording" (demo mode - no real recording needed)
- **Show**: Waveform animation and timer
- **Action**: Click "Stop Recording" then "Process Recording"
- **Result**: AI-generated narrative and art appear
- **Show**: Crisis detection (if applicable)

### 4. Expression Mode - Text Journaling (1 minute)
- **Action**: Switch to Text tab
- **Action**: Type: "I've been feeling overwhelmed with school lately"
- **Action**: Click "Share Your Thoughts"
- **Result**: AI processes text and generates healing narrative

### 5. Expression Mode - Doodle (1 minute)
- **Action**: Switch to Doodle tab
- **Action**: Draw something on the canvas (simple shapes)
- **Action**: Click "Process Drawing"
- **Result**: AI interprets doodle and generates enhanced art

### 6. Practice Mode - Roleplay (2 minutes)
- **Navigate to**: Roleplay tab
- **Show**: Available scenarios (parent, teacher, friend)
- **Action**: Click on "Tell your parents about anxiety"
- **Show**: Chat interface with AI persona
- **Action**: Type: "I've been feeling really anxious about school"
- **Result**: AI responds as supportive parent
- **Action**: Continue conversation for 2-3 exchanges
- **Action**: Click "End Session"
- **Show**: Feedback with confidence score and suggestions

### 7. Growth Dashboard (1 minute)
- **Navigate to**: Dashboard tab
- **Show**: Growth story and insights
- **Show**: Mood timeline with data points
- **Show**: Statistics (entries, sessions, scores)
- **Show**: Milestones achieved
- **Action**: Try different time periods (week/month/quarter)
- **Action**: Click "Export PDF" (demo)

### 8. Crisis Support (30 seconds)
- **Action**: Click "Need Help?" button in navbar
- **Show**: Crisis modal with resources
- **Show**: Crisis support page with all resources
- **Action**: Click crisis hotline numbers

### 9. Settings & Privacy (30 seconds)
- **Navigate to**: Settings tab
- **Show**: Profile settings
- **Show**: Privacy controls
- **Show**: Data export options
- **Show**: Account deletion (don't actually delete!)

## Key Features to Highlight

### 🎯 Core Value Propositions
1. **Safe Space**: Privacy-first design with encryption
2. **Multimodal Expression**: Voice, text, and doodle support
3. **AI-Powered Healing**: Narrative generation and art creation
4. **Practice Mode**: Safe conversation practice with feedback
5. **Growth Tracking**: Longitudinal insights and progress stories
6. **Crisis Support**: Immediate help resources

### 🔒 Privacy & Safety
- End-to-end encryption
- Anonymous guest mode
- Crisis detection and intervention
- Data retention controls
- No data sharing with third parties

### 🤖 AI Features
- Speech-to-text transcription
- Sentiment analysis
- Narrative generation
- Doodle interpretation
- Roleplay persona simulation
- Conversation feedback
- Growth story generation

### 📊 Analytics & Insights
- Mood tracking over time
- Confidence score progression
- Milestone achievements
- Personalized growth stories
- Export capabilities

## Demo Data

The demo includes pre-loaded data:
- 3 journal entries (voice, text, doodle)
- 3 roleplay scenarios
- 1 completed roleplay session with conversation history
- 3 milestones
- 1 growth insight with mood/confidence trends

## Troubleshooting

### Backend Issues
- Check if database is running: `docker-compose up db`
- Reset database: `python demo_data.py`
- Check logs: `uvicorn main:app --reload --log-level debug`

### Frontend Issues
- Clear cache: `npm start -- --reset-cache`
- Check API connection in browser dev tools
- Verify environment variables

### Demo Data Issues
- Re-run: `cd backend && python demo_data.py`
- Check database connection
- Verify models are created

## Success Metrics

A successful demo should show:
- ✅ Smooth onboarding experience
- ✅ Working voice/text/doodle journaling
- ✅ Realistic AI responses and feedback
- ✅ Functional roleplay conversations
- ✅ Meaningful growth insights
- ✅ Crisis support accessibility
- ✅ Privacy controls working

## Post-Demo Questions

Be prepared to answer:
1. How does the AI ensure user safety?
2. What data is stored and for how long?
3. How does the app handle crisis situations?
4. What makes this different from other mental health apps?
5. How does the roleplay feature build real-world confidence?
6. What are the privacy guarantees?
7. How does the growth tracking work?
8. What's the business model?

## Technical Architecture

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Python + FastAPI + SQLAlchemy
- **Database**: PostgreSQL (Cloud SQL in production)
- **AI/ML**: Vertex AI + Gemini API + Speech-to-Text
- **Deployment**: Google Cloud Run + Docker
- **Security**: JWT authentication + encryption

---

**Remember**: This is a demo focused on user experience and safety. Emphasize the emotional support aspect and how technology can be used responsibly for mental health.
