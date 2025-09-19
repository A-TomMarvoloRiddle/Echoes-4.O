from fastapi import APIRouter, Depends, HTTPException, status, Request, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
import uuid

from database import get_db
from models.user import User
from schemas.auth import UserCreate, UserLogin, UserResponse, TokenResponse, OAuthTokenRequest
from utils.oauth import (
    oauth_provider, token_manager, password_manager, security_manager
)

router = APIRouter()
security = HTTPBearer()

# Dependency to get current user
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    try:
        payload = token_manager.verify_token(credentials.credentials)
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last active timestamp
    user.last_active_at = datetime.utcnow()
    db.commit()
    
    return user

@router.post("/register", response_model=TokenResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check if username already exists
    existing_user = db.query(User).filter(User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check if email already exists
    if user_data.email:
        existing_email = db.query(User).filter(User.email == user_data.email).first()
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
    
    # Validate password strength
    password_validation = password_manager.validate_password_strength(user_data.password)
    if not password_validation["is_valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Password does not meet requirements: {', '.join(password_validation['issues'])}"
        )
    
    # Create new user
    hashed_password = password_manager.hash_password(user_data.password)
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hashed_password,
        is_anonymous=False
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create access token
    access_token = token_manager.create_access_token(data={"sub": str(user.id), "username": user.username})
    refresh_token = token_manager.create_refresh_token(data={"sub": str(user.id), "username": user.username})
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        user=UserResponse.from_orm(user)
    )

@router.post("/login", response_model=TokenResponse)
async def login(login_data: UserLogin, request: Request, db: Session = Depends(get_db)):
    # Check for rate limiting
    client_ip = request.client.host
    if security_manager.is_locked_out(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please try again later."
        )
    
    # Find user by email or username
    user = db.query(User).filter(
        (User.email == login_data.email_or_username) | 
        (User.username == login_data.email_or_username)
    ).first()
    
    if not user or not password_manager.verify_password(login_data.password, user.password_hash):
        security_manager.record_failed_login(client_ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email/username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    
    # Clear failed attempts on successful login
    security_manager.clear_failed_attempts(client_ip)
    
    # Create tokens
    access_token = token_manager.create_access_token(data={"sub": str(user.id), "username": user.username})
    refresh_token = token_manager.create_refresh_token(data={"sub": str(user.id), "username": user.username})
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        user=UserResponse.from_orm(user)
    )

@router.post("/guest", response_model=TokenResponse)
async def login_as_guest(db: Session = Depends(get_db)):
    # Create anonymous user
    guest_username = f"guest_{uuid.uuid4().hex[:8]}"
    user = User(
        username=guest_username,
        email=None,
        password_hash=None,
        is_anonymous=True
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create tokens
    access_token = token_manager.create_access_token(data={"sub": str(user.id), "username": user.username})
    refresh_token = token_manager.create_refresh_token(data={"sub": str(user.id), "username": user.username})
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        user=UserResponse.from_orm(user)
    )

@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user)):
    # In a stateless JWT system, logout is handled client-side
    # by removing the token. We could implement token blacklisting here
    # for enhanced security if needed.
    return {"message": "Successfully logged out"}

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return UserResponse.from_orm(current_user)

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    refresh_token: str = Form(...),
    current_user: User = Depends(get_current_user)
):
    """Refresh access token using refresh token."""
    try:
        new_access_token = token_manager.refresh_access_token(refresh_token)
        
        return TokenResponse(
            access_token=new_access_token,
            refresh_token=refresh_token,  # Keep the same refresh token
            token_type="bearer",
            user=UserResponse.from_orm(current_user)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )

@router.post("/oauth/authorize")
async def oauth_authorize(
    client_id: str = Form(...),
    redirect_uri: str = Form(...),
    response_type: str = Form(...),
    scope: str = Form(...),
    state: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user)
):
    """OAuth 2.0 authorization endpoint."""
    if response_type != "code":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only authorization code flow is supported"
        )
    
    # Validate client
    if client_id not in oauth_provider.clients:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid client_id"
        )
    
    # Validate redirect URI
    valid_uris = oauth_provider.get_client_redirect_uris(client_id)
    if redirect_uri not in valid_uris:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid redirect_uri"
        )
    
    # Generate authorization code
    scopes = scope.split() if scope else []
    auth_code = oauth_provider.generate_authorization_code(
        client_id, str(current_user.id), redirect_uri, scopes
    )
    
    # Build redirect URL
    params = {"code": auth_code}
    if state:
        params["state"] = state
    
    redirect_url = f"{redirect_uri}?{urlencode(params)}"
    return {"redirect_uri": redirect_url}

@router.post("/oauth/token", response_model=TokenResponse)
async def oauth_token(
    grant_type: str = Form(...),
    code: Optional[str] = Form(None),
    redirect_uri: Optional[str] = Form(None),
    client_id: Optional[str] = Form(None),
    client_secret: Optional[str] = Form(None),
    refresh_token: Optional[str] = Form(None)
):
    """OAuth 2.0 token endpoint."""
    if grant_type == "authorization_code":
        if not all([code, redirect_uri, client_id, client_secret]):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing required parameters for authorization code grant"
            )
        
        # Validate client
        if not oauth_provider.validate_client(client_id, client_secret):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid client credentials"
            )
        
        # Validate authorization code
        auth_data = oauth_provider.validate_authorization_code(code, client_id, redirect_uri)
        if not auth_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired authorization code"
            )
        
        # Get user from database
        db = next(get_db())
        user = db.query(User).filter(User.id == auth_data["user_id"]).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User not found"
            )
        
        # Create tokens
        access_token = token_manager.create_access_token(
            data={"sub": str(user.id), "username": user.username, "scopes": auth_data["scopes"]}
        )
        refresh_token = token_manager.create_refresh_token(
            data={"sub": str(user.id), "username": user.username, "scopes": auth_data["scopes"]}
        )
        
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            user=UserResponse.from_orm(user)
        )
    
    elif grant_type == "refresh_token":
        if not refresh_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing refresh_token"
            )
        
        try:
            new_access_token = token_manager.refresh_access_token(refresh_token)
            payload = token_manager.verify_token(refresh_token, "refresh")
            
            # Get user from database
            db = next(get_db())
            user = db.query(User).filter(User.id == payload["sub"]).first()
            if not user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="User not found"
                )
            
            return TokenResponse(
                access_token=new_access_token,
                refresh_token=refresh_token,
                token_type="bearer",
                user=UserResponse.from_orm(user)
            )
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid refresh token"
            )
    
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported grant type"
        )

@router.patch("/profile", response_model=UserResponse)
async def update_profile(
    updates: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Update user fields
    for field, value in updates.items():
        if hasattr(current_user, field) and field not in ["id", "created_at", "updated_at"]:
            setattr(current_user, field, value)
    
    current_user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(current_user)
    
    return UserResponse.from_orm(current_user)
