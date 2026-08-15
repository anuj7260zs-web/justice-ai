from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.auth import (
    LoginRequest, RegisterRequest, TokenResponse, UserResponse,
    ForgotPasswordRequest, ResetPasswordRequest, VerifyEmailRequest
)
from app.core.security import (
    verify_password, get_password_hash, create_access_token,
    create_action_token, decode_token
)
from app.core.exceptions import UnauthorizedException, ConflictException, ValidationException
from app.core.config import settings
from app.repositories.user_repo import UserRepository
from app.services.email_service import EmailService
from app.core.logging import logger

class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)

    def login(self, request: LoginRequest) -> TokenResponse:
        email = request.email.lower().strip()
        user = self.user_repo.get_by_email(email)

        if not user or not user.password_hash or not verify_password(request.password, user.password_hash):
            raise UnauthorizedException(detail="Invalid email or password")

        if not user.is_active:
            raise UnauthorizedException(detail="Your account has been deactivated. Please contact court administrator.")

        if settings.EMAIL_VERIFICATION_REQUIRED and not user.is_email_verified:
            raise UnauthorizedException(detail="Please verify your email address before logging in.")

        self.user_repo.update_last_login(user.id)
        token = create_access_token(subject=user.id, role=user.role)

        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user)
        )

    def register(self, request: RegisterRequest) -> TokenResponse:
        email = request.email.lower().strip()
        existing = self.user_repo.get_by_email(email)
        if existing:
            raise ConflictException(detail="An account with this email address already exists.")

        if settings.DEMO_MODE:
            role = request.role if request.role in ["Judge", "Court Clerk", "Court Administrator", "System Administrator"] else "Court Clerk"
        else:
            role = "Court Clerk"

        new_user = User(
            name=request.name.strip(),
            email=email,
            password_hash=get_password_hash(request.password),
            role=role,
            court_id=request.court_id,
            is_email_verified=False,
            is_active=True
        )
        saved_user = self.user_repo.create(new_user)

        # Send email verification link
        verify_token = create_action_token(subject=saved_user.id, token_type="email_verification", expires_minutes=1440)
        verify_url = f"{settings.FRONTEND_URL}/verify-email?token={verify_token}"
        EmailService.send_verification_email(saved_user.email, verify_url)

        token = create_access_token(subject=saved_user.id, role=saved_user.role)
        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(saved_user)
        )

    def verify_email(self, request: VerifyEmailRequest) -> dict:
        payload = decode_token(request.token)
        if not payload or payload.get("type") != "email_verification":
            raise ValidationException(detail="Invalid or expired verification token.")

        user_id = payload.get("sub")
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise ValidationException(detail="User not found.")

        user.is_email_verified = True
        self.user_repo.update(user)
        logger.info(f"Email verified for user: {user.email}")
        return {"message": "Email address verified successfully. You can now log in."}

    def forgot_password(self, request: ForgotPasswordRequest) -> dict:
        email = request.email.lower().strip()
        user = self.user_repo.get_by_email(email)
        
        # Always return success to prevent email enumeration attacks
        if user:
            reset_token = create_action_token(subject=user.id, token_type="password_reset", expires_minutes=15)
            reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}"
            EmailService.send_password_reset_email(user.email, reset_url)

        return {"message": "If an account with that email exists, a password reset link has been sent."}

    def reset_password(self, request: ResetPasswordRequest) -> dict:
        payload = decode_token(request.token)
        if not payload or payload.get("type") != "password_reset":
            raise ValidationException(detail="Invalid or expired password reset token.")

        user_id = payload.get("sub")
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise ValidationException(detail="User not found.")

        user.password_hash = get_password_hash(request.new_password)
        self.user_repo.update(user)
        logger.info(f"Password reset completed for user: {user.email}")
        return {"message": "Password reset successfully. You can now log in with your new password."}
