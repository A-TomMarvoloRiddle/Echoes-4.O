"""
OAuth 2.0 utilities for Echoes application.
Provides secure authentication and authorization mechanisms.
"""

import secrets
import hashlib
import base64
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from urllib.parse import urlencode, parse_qs
import httpx
from fastapi import HTTPException, status
import jwt
from passlib.context import CryptContext
import os
from dotenv import load_dotenv

load_dotenv()

# OAuth 2.0 Configuration
OAUTH_CLIENTS = {
    "echoes_web": {
        "client_id": "echoes_web_client",
        "client_secret": os.getenv("OAUTH_CLIENT_SECRET", "echoes_web_secret"),
        "redirect_uris": ["http://localhost:3000/auth/callback"],
        "grant_types": ["authorization_code", "refresh_token"],
        "scopes": ["read", "write", "profile"]
    }
}

# JWT Configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))
JWT_REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("JWT_REFRESH_EXPIRE_DAYS", "30"))

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class OAuth2Provider:
    """OAuth 2.0 provider implementation."""
    
    def __init__(self):
        self.clients = OAUTH_CLIENTS
        self.authorization_codes = {}  # In production, use Redis or database
    
    def generate_authorization_code(self, client_id: str, user_id: str, redirect_uri: str, scopes: list) -> str:
        """Generate a secure authorization code."""
        code = secrets.token_urlsafe(32)
        self.authorization_codes[code] = {
            "client_id": client_id,
            "user_id": user_id,
            "redirect_uri": redirect_uri,
            "scopes": scopes,
            "expires_at": datetime.utcnow() + timedelta(minutes=10)
        }
        return code
    
    def validate_authorization_code(self, code: str, client_id: str, redirect_uri: str) -> Optional[Dict[str, Any]]:
        """Validate authorization code and return user info."""
        if code not in self.authorization_codes:
            return None
        
        auth_data = self.authorization_codes[code]
        
        # Check expiration
        if datetime.utcnow() > auth_data["expires_at"]:
            del self.authorization_codes[code]
            return None
        
        # Validate client and redirect URI
        if (auth_data["client_id"] != client_id or 
            auth_data["redirect_uri"] != redirect_uri):
            return None
        
        # Remove used code
        del self.authorization_codes[code]
        
        return {
            "user_id": auth_data["user_id"],
            "scopes": auth_data["scopes"]
        }
    
    def validate_client(self, client_id: str, client_secret: str) -> bool:
        """Validate OAuth client credentials."""
        if client_id not in self.clients:
            return False
        
        client = self.clients[client_id]
        return client["client_secret"] == client_secret
    
    def get_client_redirect_uris(self, client_id: str) -> list:
        """Get valid redirect URIs for a client."""
        if client_id not in self.clients:
            return []
        return self.clients[client_id]["redirect_uris"]

class TokenManager:
    """JWT token management."""
    
    @staticmethod
    def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
        """Create JWT access token."""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode.update({"exp": expire, "type": "access"})
        encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    def create_refresh_token(data: Dict[str, Any]) -> str:
        """Create JWT refresh token."""
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(days=JWT_REFRESH_TOKEN_EXPIRE_DAYS)
        to_encode.update({"exp": expire, "type": "refresh"})
        encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    def verify_token(token: str, token_type: str = "access") -> Dict[str, Any]:
        """Verify and decode JWT token."""
        try:
            payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
            
            # Check token type
            if payload.get("type") != token_type:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail=f"Invalid token type. Expected {token_type}",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            
            return payload
        except jwt.ExpiredSignatureError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token has expired",
                headers={"WWW-Authenticate": "Bearer"},
            )
        except jwt.JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
                headers={"WWW-Authenticate": "Bearer"},
            )
    
    @staticmethod
    def refresh_access_token(refresh_token: str) -> str:
        """Create new access token from refresh token."""
        payload = TokenManager.verify_token(refresh_token, "refresh")
        
        # Create new access token
        new_token_data = {
            "sub": payload.get("sub"),
            "username": payload.get("username"),
            "scopes": payload.get("scopes", [])
        }
        
        return TokenManager.create_access_token(new_token_data)

class PasswordManager:
    """Password management utilities."""
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash password using bcrypt."""
        return pwd_context.hash(password)
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify password against hash."""
        return pwd_context.verify(plain_password, hashed_password)
    
    @staticmethod
    def generate_secure_password(length: int = 12) -> str:
        """Generate a secure random password."""
        return secrets.token_urlsafe(length)
    
    @staticmethod
    def validate_password_strength(password: str) -> Dict[str, Any]:
        """Validate password strength."""
        issues = []
        score = 0
        
        if len(password) < 8:
            issues.append("Password must be at least 8 characters long")
        else:
            score += 1
        
        if not any(c.isupper() for c in password):
            issues.append("Password must contain at least one uppercase letter")
        else:
            score += 1
        
        if not any(c.islower() for c in password):
            issues.append("Password must contain at least one lowercase letter")
        else:
            score += 1
        
        if not any(c.isdigit() for c in password):
            issues.append("Password must contain at least one number")
        else:
            score += 1
        
        if not any(c in "!@#$%^&*()_+-=[]{}|;:,.<>?" for c in password):
            issues.append("Password must contain at least one special character")
        else:
            score += 1
        
        return {
            "is_valid": len(issues) == 0,
            "score": score,
            "max_score": 5,
            "issues": issues
        }

class SecurityManager:
    """Security utilities and rate limiting."""
    
    def __init__(self):
        self.failed_attempts = {}  # In production, use Redis
        self.max_attempts = 5
        self.lockout_duration = timedelta(minutes=15)
    
    def record_failed_login(self, identifier: str) -> None:
        """Record a failed login attempt."""
        if identifier not in self.failed_attempts:
            self.failed_attempts[identifier] = []
        
        self.failed_attempts[identifier].append(datetime.utcnow())
        
        # Clean old attempts
        cutoff = datetime.utcnow() - self.lockout_duration
        self.failed_attempts[identifier] = [
            attempt for attempt in self.failed_attempts[identifier]
            if attempt > cutoff
        ]
    
    def is_locked_out(self, identifier: str) -> bool:
        """Check if identifier is locked out."""
        if identifier not in self.failed_attempts:
            return False
        
        cutoff = datetime.utcnow() - self.lockout_duration
        recent_attempts = [
            attempt for attempt in self.failed_attempts[identifier]
            if attempt > cutoff
        ]
        
        return len(recent_attempts) >= self.max_attempts
    
    def clear_failed_attempts(self, identifier: str) -> None:
        """Clear failed attempts for successful login."""
        if identifier in self.failed_attempts:
            del self.failed_attempts[identifier]
    
    def generate_csrf_token(self) -> str:
        """Generate CSRF token."""
        return secrets.token_urlsafe(32)
    
    def validate_csrf_token(self, token: str, session_token: str) -> bool:
        """Validate CSRF token."""
        return token == session_token

# Global instances
oauth_provider = OAuth2Provider()
token_manager = TokenManager()
password_manager = PasswordManager()
security_manager = SecurityManager()
