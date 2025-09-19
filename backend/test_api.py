"""
API testing script for Echoes application.
This script tests the main API endpoints to ensure they're working correctly.
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_api():
    """Test the main API endpoints."""
    print("🧪 Testing Echoes API...")
    
    # Test health endpoint
    print("\n1. Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("✅ Health check passed")
        else:
            print(f"❌ Health check failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Health check error: {e}")
    
    # Test root endpoint
    print("\n2. Testing root endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Root endpoint working: {data.get('message', 'No message')}")
        else:
            print(f"❌ Root endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Root endpoint error: {e}")
    
    # Test guest login
    print("\n3. Testing guest login...")
    try:
        response = requests.post(f"{BASE_URL}/auth/guest")
        if response.status_code == 200:
            data = response.json()
            token = data.get('access_token')
            print("✅ Guest login successful")
            
            # Test authenticated endpoint
            print("\n4. Testing authenticated endpoint...")
            headers = {"Authorization": f"Bearer {token}"}
            response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
            if response.status_code == 200:
                user_data = response.json()
                print(f"✅ User info retrieved: {user_data.get('username', 'No username')}")
            else:
                print(f"❌ User info failed: {response.status_code}")
            
            # Test journal entries
            print("\n5. Testing journal entries...")
            response = requests.get(f"{BASE_URL}/journal/entries", headers=headers)
            if response.status_code == 200:
                entries = response.json()
                print(f"✅ Journal entries retrieved: {len(entries)} entries")
            else:
                print(f"❌ Journal entries failed: {response.status_code}")
            
            # Test roleplay scenarios
            print("\n6. Testing roleplay scenarios...")
            response = requests.get(f"{BASE_URL}/roleplay/scenarios", headers=headers)
            if response.status_code == 200:
                scenarios = response.json()
                print(f"✅ Roleplay scenarios retrieved: {len(scenarios)} scenarios")
            else:
                print(f"❌ Roleplay scenarios failed: {response.status_code}")
            
            # Test growth insights
            print("\n7. Testing growth insights...")
            response = requests.get(f"{BASE_URL}/growth/insights", headers=headers)
            if response.status_code == 200:
                insights = response.json()
                print(f"✅ Growth insights retrieved: {insights.get('period', 'No period')} period")
            else:
                print(f"❌ Growth insights failed: {response.status_code}")
            
            # Test crisis resources
            print("\n8. Testing crisis resources...")
            response = requests.get(f"{BASE_URL}/crisis/resources", headers=headers)
            if response.status_code == 200:
                resources = response.json()
                print(f"✅ Crisis resources retrieved: {resources.get('hotline', 'No hotline')}")
            else:
                print(f"❌ Crisis resources failed: {response.status_code}")
            
        else:
            print(f"❌ Guest login failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Guest login error: {e}")
    
    print("\n🎉 API testing completed!")

if __name__ == "__main__":
    test_api()
