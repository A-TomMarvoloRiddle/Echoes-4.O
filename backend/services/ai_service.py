import os
import json
from typing import Dict, Any, Optional
import httpx
from dotenv import load_dotenv

load_dotenv()

class AIService:
    def __init__(self):
        self.gemini_api_key = os.getenv("GEMINI_API_KEY")
        self.vertex_ai_location = os.getenv("VERTEX_AI_LOCATION", "us-central1")
        self.google_cloud_project = os.getenv("GOOGLE_CLOUD_PROJECT")
        
        # For demo purposes, we'll use mock responses
        self.use_mock = not bool(self.gemini_api_key)
    
    async def transcribe_audio(self, audio_file) -> str:
        """Transcribe audio file to text using Google Speech-to-Text."""
        if self.use_mock:
            # Mock transcription for demo
            return "I've been feeling really overwhelmed with exams and I don't know how to tell my parents I'm falling behind."
        
        # TODO: Implement real Google Speech-to-Text API call
        # This would involve uploading the audio file to Google Cloud Storage
        # and calling the Speech-to-Text API
        return "Mock transcription"
    
    async def analyze_sentiment(self, text: str) -> Dict[str, Any]:
        """Analyze sentiment and emotions in text."""
        if self.use_mock:
            # Mock sentiment analysis
            return {
                "score": -0.3,  # -1 to 1
                "magnitude": 0.7,  # 0 to 1
                "emotions": {
                    "joy": 0.1,
                    "sadness": 0.6,
                    "anger": 0.2,
                    "fear": 0.4,
                    "surprise": 0.1
                },
                "dominant_mood": "anxious"
            }
        
        # TODO: Implement real sentiment analysis using Vertex AI NLP
        return {}
    
    async def generate_narrative(self, text: str, sentiment: Dict[str, Any]) -> str:
        """Generate a healing narrative from the text and sentiment."""
        if self.use_mock:
            # Mock narrative generation
            narratives = [
                "Your voice carries the weight of many responsibilities, but remember that asking for help is a sign of strength, not weakness.",
                "Like clouds that gather before the rain, your feelings are temporary visitors. The sun will shine through again.",
                "In the garden of your mind, even the smallest seeds of hope can grow into beautiful flowers of resilience.",
                "Your courage in sharing these feelings is the first step toward healing. You are not alone in this journey.",
                "Every storm eventually passes, leaving behind lessons and strength you never knew you had."
            ]
            import random
            return random.choice(narratives)
        
        # TODO: Implement real narrative generation using Gemini API
        return "Generated narrative"
    
    async def generate_art(self, text: str, sentiment: Dict[str, Any]) -> str:
        """Generate calming art based on text and sentiment."""
        if self.use_mock:
            # Mock art generation - return a placeholder URL
            return "https://via.placeholder.com/400x300/A7F3D0/7C6FF6?text=Generated+Art"
        
        # TODO: Implement real art generation using AI image models
        return "https://via.placeholder.com/400x300/A7F3D0/7C6FF6?text=Generated+Art"
    
    async def interpret_doodle(self, canvas_data: str) -> str:
        """Interpret doodle canvas data and describe the drawing."""
        if self.use_mock:
            # Mock doodle interpretation
            interpretations = [
                "I see flowing lines that suggest movement and change, with soft curves that speak of gentleness and hope.",
                "The shapes in your drawing seem to dance together, creating a sense of harmony and balance.",
                "Your artwork shows layers of emotion, with each stroke telling a story of resilience and growth.",
                "The colors and forms suggest a journey from darkness to light, symbolizing transformation and healing.",
                "Your drawing captures a moment of introspection, with each line representing a step forward in understanding yourself."
            ]
            import random
            return random.choice(interpretations)
        
        # TODO: Implement real doodle interpretation using Vision AI
        return "Doodle interpretation"
    
    async def generate_art_from_doodle(self, canvas_data: str, interpretation: str) -> str:
        """Generate enhanced art based on doodle and interpretation."""
        if self.use_mock:
            return "https://via.placeholder.com/400x300/C7E9FF/7C6FF6?text=Enhanced+Art"
        
        # TODO: Implement real art generation from doodle
        return "https://via.placeholder.com/400x300/C7E9FF/7C6FF6?text=Enhanced+Art"
    
    async def detect_crisis(self, text: str) -> Dict[str, Any]:
        """Detect crisis indicators in text."""
        crisis_keywords = [
            'suicide', 'kill myself', 'end it all', 'not worth living',
            'want to die', 'better off dead', 'self harm', 'hurt myself',
            'hopeless', 'no point', 'give up', 'can\'t go on'
        ]
        
        severe_keywords = [
            'suicide', 'kill myself', 'end it all', 'self harm'
        ]
        
        text_lower = text.lower()
        
        # Check for severe crisis indicators
        has_severe = any(keyword in text_lower for keyword in severe_keywords)
        if has_severe:
            return {
                "is_crisis": True,
                "severity": "critical",
                "triggers": [kw for kw in severe_keywords if kw in text_lower]
            }
        
        # Check for general crisis indicators
        has_crisis = any(keyword in text_lower for keyword in crisis_keywords)
        if has_crisis:
            return {
                "is_crisis": True,
                "severity": "high",
                "triggers": [kw for kw in crisis_keywords if kw in text_lower]
            }
        
        return {
            "is_crisis": False,
            "severity": "low",
            "triggers": []
        }
    
    async def generate_roleplay_response(self, persona: str, user_message: str, context: str) -> str:
        """Generate AI response for roleplay scenarios."""
        if self.use_mock:
            # Mock roleplay responses based on persona
            responses = {
                "parent": [
                    "I'm so glad you're sharing this with me. I want you to know that I love you and I'm here to support you.",
                    "It sounds like you're going through a really tough time. Let's talk about how we can work through this together.",
                    "I can hear the pain in your words, and I want you to know that your feelings are valid and important to me."
                ],
                "friend": [
                    "I'm really proud of you for opening up about this. It takes a lot of courage to share what you're going through.",
                    "You're not alone in this. I'm here for you, and we'll get through this together.",
                    "Thank you for trusting me with this. Your friendship means everything to me, and I want to help however I can."
                ],
                "teacher": [
                    "I appreciate you coming to talk with me about this. Your wellbeing is important, and I want to help you succeed.",
                    "It sounds like you're dealing with a lot right now. Let's work together to find some solutions that can help.",
                    "I'm here to support you, both academically and personally. Let's figure out how we can make things better."
                ]
            }
            
            import random
            persona_responses = responses.get(persona, responses["friend"])
            return random.choice(persona_responses)
        
        # TODO: Implement real roleplay response generation using Gemini API
        return "AI response"
    
    async def analyze_conversation_tone(self, messages: list) -> Dict[str, Any]:
        """Analyze the tone and effectiveness of a conversation."""
        if self.use_mock:
            # Mock tone analysis
            return {
                "confidence": 65,
                "empathy": 78,
                "directness": 45,
                "suggestions": [
                    "Try being more direct about your needs",
                    "Consider expressing your feelings more clearly",
                    "You could ask for specific help or support"
                ],
                "strengths": [
                    "You showed vulnerability by sharing your feelings",
                    "You were respectful in your communication"
                ],
                "improvements": [
                    "Try to be more specific about what you need",
                    "Consider asking for help more directly"
                ]
            }
        
        # TODO: Implement real conversation analysis
        return {}
    
    async def generate_growth_story(self, mood_trend: list, confidence_trend: list, total_entries: int, total_sessions: int) -> str:
        """Generate a personalized growth story based on user data."""
        if self.use_mock:
            # Mock growth story generation
            stories = [
                "Over the past month, you've shown remarkable courage in expressing your feelings. Each journal entry and conversation practice has been a step toward greater self-awareness and emotional resilience. Your willingness to explore difficult emotions demonstrates incredible strength.",
                "Your journey this month reveals a beautiful pattern of growth. You've consistently shown up for yourself, whether through journaling or practicing difficult conversations. This dedication to your emotional wellbeing is truly inspiring.",
                "The data shows a person who is actively working on their emotional growth. Your commitment to self-reflection and communication practice speaks volumes about your character and determination to thrive.",
                "This month, you've created a safe space for your emotions to be heard and processed. Your growth story is one of courage, vulnerability, and the beautiful process of becoming more authentically yourself.",
                "Your emotional journey this month tells a story of resilience and hope. Each entry and conversation has contributed to building your emotional toolkit and confidence in navigating life's challenges."
            ]
            import random
            return random.choice(stories)
        
        # TODO: Implement real growth story generation
        return "Generated growth story"
    
    async def generate_insights(self, mood_trend: list, confidence_trend: list, total_entries: int, total_sessions: int) -> list:
        """Generate personalized insights based on user data."""
        if self.use_mock:
            # Mock insights generation
            insights = [
                "You've been consistent with your journaling practice, which shows great commitment to your emotional wellbeing.",
                "Your confidence in conversations has been steadily improving, indicating growing comfort with expressing yourself.",
                "You tend to feel more positive after engaging in self-reflection activities.",
                "Your emotional awareness has deepened through regular practice and reflection.",
                "You're developing stronger communication skills that will serve you well in all areas of life."
            ]
            import random
            return random.sample(insights, min(3, len(insights)))
        
        # TODO: Implement real insights generation
        return ["Generated insight 1", "Generated insight 2", "Generated insight 3"]
