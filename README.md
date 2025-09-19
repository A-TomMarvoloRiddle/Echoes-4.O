# 🌱 Echoes - AI-Powered Emotional Growth Companion

Echoes is an AI platform that empowers youth to face mental health stigma through:
- **Expression Mode**: Voice journaling, doodles, and text transformed into healing narratives
- **Practice Mode**: AI roleplay partners for difficult conversations
- **Growth Insights**: Emotional tracking and personalized growth stories

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Google Cloud Platform account
- Vertex AI API access

### Environment Setup
1. Clone the repository
2. Copy `.env.example` to `.env` and fill in your API keys
3. Install dependencies:
   ```bash
   # Frontend
   cd frontend && npm install
   
   # Backend
   cd backend && pip install -r requirements.txt
   ```

### Running Locally
```bash
# Start backend (from backend directory)
uvicorn main:app --reload --port 8000

# Start frontend (from frontend directory)
npm run dev
```

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Python + FastAPI + Google Cloud
- **AI/ML**: Vertex AI + Gemini API + Speech-to-Text
- **Database**: Cloud SQL (PostgreSQL)
- **Deployment**: Google Cloud Run

## 🎯 Demo Script

1. **Onboarding**: Create account or use guest mode
2. **Expression Mode**: Record voice note → see generated poem/art
3. **Practice Mode**: Roleplay conversation with AI parent
4. **Dashboard**: View mood timeline and growth insights
5. **Doodle Mode**: Draw feelings → get AI interpretation

## 🔒 Privacy & Safety

- End-to-end encryption for sensitive data
- Anonymous guest mode available
- Crisis detection with local helpline resources
- No raw content shared with third parties

## 📊 Cost Estimation

For hackathon demo (estimated usage):
- Vertex AI: ~$5-10
- Speech-to-Text: ~$2-5
- Cloud SQL: ~$3-7
- **Total**: ~$10-22 for demo period

## 🛠️ Development

See individual README files in `frontend/` and `backend/` directories for detailed setup instructions.

## 📝 License

MIT License - See LICENSE file for details
