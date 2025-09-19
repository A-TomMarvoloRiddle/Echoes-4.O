"""
Comprehensive test suite for Echoes application.
Tests all major functionality including authentication, journaling, roleplay, and growth tracking.
"""

import requests
import json
import time
import uuid
from datetime import datetime

BASE_URL = "http://localhost:8000"

class EchoesTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.access_token = None
        self.refresh_token = None
        self.user_id = None
        self.session_id = None
        
    def test_health_check(self):
        """Test basic health check."""
        print("🔍 Testing health check...")
        try:
            response = requests.get(f"{self.base_url}/health")
            assert response.status_code == 200
            print("✅ Health check passed")
            return True
        except Exception as e:
            print(f"❌ Health check failed: {e}")
            return False
    
    def test_guest_registration(self):
        """Test guest user registration."""
        print("🔍 Testing guest registration...")
        try:
            response = requests.post(f"{self.base_url}/auth/guest")
            assert response.status_code == 200
            
            data = response.json()
            self.access_token = data["access_token"]
            self.refresh_token = data["refresh_token"]
            self.user_id = data["user"]["id"]
            
            assert data["user"]["is_anonymous"] == True
            print("✅ Guest registration successful")
            return True
        except Exception as e:
            print(f"❌ Guest registration failed: {e}")
            return False
    
    def test_user_registration(self):
        """Test regular user registration."""
        print("🔍 Testing user registration...")
        try:
            user_data = {
                "username": f"testuser_{uuid.uuid4().hex[:8]}",
                "email": f"test_{uuid.uuid4().hex[:8]}@example.com",
                "password": "TestPassword123!"
            }
            
            response = requests.post(f"{self.base_url}/auth/register", json=user_data)
            assert response.status_code == 200
            
            data = response.json()
            self.access_token = data["access_token"]
            self.refresh_token = data["refresh_token"]
            self.user_id = data["user"]["id"]
            
            assert data["user"]["is_anonymous"] == False
            print("✅ User registration successful")
            return True
        except Exception as e:
            print(f"❌ User registration failed: {e}")
            return False
    
    def test_authentication(self):
        """Test authentication endpoints."""
        print("🔍 Testing authentication...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Test /auth/me
            response = requests.get(f"{self.base_url}/auth/me", headers=headers)
            assert response.status_code == 200
            
            user_data = response.json()
            assert user_data["id"] == self.user_id
            print("✅ Authentication successful")
            return True
        except Exception as e:
            print(f"❌ Authentication failed: {e}")
            return False
    
    def test_journal_entries(self):
        """Test journal entry functionality."""
        print("🔍 Testing journal entries...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Create a text journal entry
            entry_data = {
                "type": "text",
                "content": "I'm feeling anxious about my upcoming exams. I don't know how to tell my parents.",
                "mood": "anxious"
            }
            
            response = requests.post(f"{self.base_url}/journal/entries", json=entry_data, headers=headers)
            assert response.status_code == 200
            
            entry = response.json()
            assert entry["type"] == "text"
            assert entry["mood"] == "anxious"
            print("✅ Journal entry creation successful")
            
            # Get journal entries
            response = requests.get(f"{self.base_url}/journal/entries", headers=headers)
            assert response.status_code == 200
            
            entries = response.json()
            assert len(entries) >= 1
            print("✅ Journal entries retrieval successful")
            
            return True
        except Exception as e:
            print(f"❌ Journal entries test failed: {e}")
            return False
    
    def test_voice_processing(self):
        """Test voice processing (mock)."""
        print("🔍 Testing voice processing...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Create a mock audio file
            mock_audio = b"mock audio data"
            
            files = {"audio": ("test.webm", mock_audio, "audio/webm")}
            response = requests.post(f"{self.base_url}/journal/process-voice", files=files, headers=headers)
            
            # Should work with mock data
            assert response.status_code == 200
            data = response.json()
            assert "transcription" in data
            print("✅ Voice processing successful")
            
            return True
        except Exception as e:
            print(f"❌ Voice processing test failed: {e}")
            return False
    
    def test_doodle_processing(self):
        """Test doodle processing."""
        print("🔍 Testing doodle processing...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Create mock canvas data
            canvas_data = {
                "canvasData": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
            }
            
            response = requests.post(f"{self.base_url}/journal/process-doodle", json=canvas_data, headers=headers)
            assert response.status_code == 200
            
            data = response.json()
            assert "interpretation" in data
            print("✅ Doodle processing successful")
            
            return True
        except Exception as e:
            print(f"❌ Doodle processing test failed: {e}")
            return False
    
    def test_roleplay_scenarios(self):
        """Test roleplay scenarios."""
        print("🔍 Testing roleplay scenarios...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Get scenarios
            response = requests.get(f"{self.base_url}/roleplay/scenarios", headers=headers)
            assert response.status_code == 200
            
            scenarios = response.json()
            assert len(scenarios) >= 1
            print("✅ Roleplay scenarios retrieval successful")
            
            # Create a session
            scenario_id = scenarios[0]["id"]
            session_data = {"scenario_id": scenario_id}
            
            response = requests.post(f"{self.base_url}/roleplay/sessions", json=session_data, headers=headers)
            assert response.status_code == 200
            
            session = response.json()
            self.session_id = session["id"]
            print("✅ Roleplay session creation successful")
            
            return True
        except Exception as e:
            print(f"❌ Roleplay scenarios test failed: {e}")
            return False
    
    def test_roleplay_conversation(self):
        """Test roleplay conversation."""
        print("🔍 Testing roleplay conversation...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            if not self.session_id:
                print("❌ No session ID available")
                return False
            
            # Send a message
            message_data = {"message": "I've been feeling really anxious about school lately."}
            
            response = requests.post(
                f"{self.base_url}/roleplay/sessions/{self.session_id}/messages",
                json=message_data,
                headers=headers
            )
            assert response.status_code == 200
            
            message = response.json()
            assert message["role"] == "ai"
            print("✅ Roleplay conversation successful")
            
            return True
        except Exception as e:
            print(f"❌ Roleplay conversation test failed: {e}")
            return False
    
    def test_growth_insights(self):
        """Test growth insights."""
        print("🔍 Testing growth insights...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Get growth insights
            response = requests.get(f"{self.base_url}/growth/insights?period=month", headers=headers)
            assert response.status_code == 200
            
            insights = response.json()
            assert "user_id" in insights
            assert "period" in insights
            print("✅ Growth insights retrieval successful")
            
            return True
        except Exception as e:
            print(f"❌ Growth insights test failed: {e}")
            return False
    
    def test_crisis_resources(self):
        """Test crisis resources."""
        print("🔍 Testing crisis resources...")
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            # Get crisis resources
            response = requests.get(f"{self.base_url}/crisis/resources", headers=headers)
            assert response.status_code == 200
            
            resources = response.json()
            assert "hotline" in resources
            assert "text_line" in resources
            print("✅ Crisis resources retrieval successful")
            
            return True
        except Exception as e:
            print(f"❌ Crisis resources test failed: {e}")
            return False
    
    def test_token_refresh(self):
        """Test token refresh."""
        print("🔍 Testing token refresh...")
        try:
            if not self.refresh_token:
                print("❌ No refresh token available")
                return False
            
            # Refresh token
            response = requests.post(
                f"{self.base_url}/auth/refresh",
                data={"refresh_token": self.refresh_token}
            )
            assert response.status_code == 200
            
            data = response.json()
            assert "access_token" in data
            self.access_token = data["access_token"]
            print("✅ Token refresh successful")
            
            return True
        except Exception as e:
            print(f"❌ Token refresh test failed: {e}")
            return False
    
    def run_all_tests(self):
        """Run all tests."""
        print("🧪 Starting comprehensive Echoes API tests...")
        print("=" * 50)
        
        tests = [
            self.test_health_check,
            self.test_guest_registration,
            self.test_authentication,
            self.test_journal_entries,
            self.test_voice_processing,
            self.test_doodle_processing,
            self.test_roleplay_scenarios,
            self.test_roleplay_conversation,
            self.test_growth_insights,
            self.test_crisis_resources,
            self.test_token_refresh,
        ]
        
        passed = 0
        failed = 0
        
        for test in tests:
            try:
                if test():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"❌ Test {test.__name__} failed with exception: {e}")
                failed += 1
            print()
        
        print("=" * 50)
        print(f"🎯 Test Results: {passed} passed, {failed} failed")
        
        if failed == 0:
            print("🎉 All tests passed! Echoes is working correctly.")
        else:
            print("⚠️ Some tests failed. Check the output above for details.")
        
        return failed == 0

def main():
    """Main test function."""
    tester = EchoesTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    exit(main())
