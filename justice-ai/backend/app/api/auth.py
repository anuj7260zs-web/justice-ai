import urllib.parse
from fastapi import APIRouter, Depends, Request, Query
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from typing import Optional
from app.core.database import get_db
from app.schemas.auth import (
    LoginRequest, RegisterRequest, TokenResponse, UserResponse,
    ForgotPasswordRequest, ResetPasswordRequest, VerifyEmailRequest,
    AuthConfigResponse
)
from app.services.auth_service import AuthService
from app.services.google_auth_service import GoogleAuthService
from app.repositories.audit_repo import AuditRepository
from app.core.dependencies import get_current_user
from app.core.config import settings
from app.core.logging import logger
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ──────────── Public Config (no secrets exposed) ────────────

@router.get("/config", response_model=AuthConfigResponse)
def get_auth_config():
    """Return public auth configuration. GOOGLE_CLIENT_SECRET is NEVER exposed here."""
    return AuthConfigResponse(
        google_client_id=settings.GOOGLE_CLIENT_ID,
        demo_mode=settings.DEMO_MODE,
        email_verification_required=settings.EMAIL_VERIFICATION_REQUIRED
    )


# ──────────── Email / Password Authentication ────────────

@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, req: Request, db: Session = Depends(get_db)):
    service = AuthService(db)
    result = service.login(request)

    audit_repo = AuditRepository(db)
    audit_repo.log(
        action="LOGIN",
        user_id=result.user.id,
        ip_address=req.client.host if req.client else None
    )
    return result


@router.post("/register", response_model=TokenResponse)
def register(request: RegisterRequest, req: Request, db: Session = Depends(get_db)):
    service = AuthService(db)
    result = service.register(request)

    audit_repo = AuditRepository(db)
    audit_repo.log(
        action="USER_CREATED",
        user_id=result.user.id,
        entity_type="User",
        entity_id=result.user.id,
        ip_address=req.client.host if req.client else None
    )
    return result


# ──────────── Email Verification & Password Reset ────────────

@router.post("/verify-email")
def verify_email(request: VerifyEmailRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    return service.verify_email(request)


@router.post("/forgot-password")
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    return service.forgot_password(request)


@router.post("/reset-password")
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    return service.reset_password(request)


# ──────────── Google OAuth 2.0 ────────────

@router.get("/google/login")
def google_login(db: Session = Depends(get_db)):
    """Redirect user to Google OAuth consent screen with CSRF state token."""
    service = GoogleAuthService(db)
    url = service.get_authorization_url()
    return RedirectResponse(url=url)


@router.get("/google/callback")
async def google_callback(
    code: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    error: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Handle Google OAuth callback. Validates state, exchanges code, redirects to frontend."""

    # Handle user cancellation or Google-side error
    if error:
        logger.warning(f"Google OAuth error received: {error}")
        error_msg = "Google authentication was cancelled." if error == "access_denied" else f"Google authentication failed: {error}"
        redirect_url = f"{settings.FRONTEND_URL}/auth/callback?error={urllib.parse.quote(error_msg)}"
        return RedirectResponse(url=redirect_url)

    if not code:
        redirect_url = f"{settings.FRONTEND_URL}/auth/callback?error={urllib.parse.quote('No authorization code received from Google.')}"
        return RedirectResponse(url=redirect_url)

    try:
        service = GoogleAuthService(db)
        result = await service.handle_callback(code, state)

        # Audit log
        audit_repo = AuditRepository(db)
        audit_repo.log(
            action="GOOGLE_LOGIN",
            user_id=result.user.id,
            entity_type="User",
            entity_id=result.user.id,
        )

        # Redirect to frontend with JWT token
        redirect_url = f"{settings.FRONTEND_URL}/auth/callback?token={result.access_token}"
        return RedirectResponse(url=redirect_url)

    except Exception as e:
        logger.error(f"Google OAuth callback error: {e}")
        error_msg = str(e.detail) if hasattr(e, 'detail') else "Google authentication failed. Please try again."
        redirect_url = f"{settings.FRONTEND_URL}/auth/callback?error={urllib.parse.quote(error_msg)}"
        return RedirectResponse(url=redirect_url)


# ──────────── Session / Current User ────────────

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.post("/logout")
def logout(req: Request, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Logout endpoint — clears session on frontend; creates audit trail on backend."""
    audit_repo = AuditRepository(db)
    audit_repo.log(
        action="LOGOUT",
        user_id=current_user.id,
        ip_address=req.client.host if req.client else None,
    )
    return {"message": "Logged out successfully."}
