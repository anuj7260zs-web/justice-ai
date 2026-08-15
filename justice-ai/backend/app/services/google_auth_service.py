import secrets
import urllib.parse
import httpx
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import create_access_token
from app.core.exceptions import UnauthorizedException, ValidationException
from app.models.user import User
from app.repositories.user_repo import UserRepository
from app.schemas.auth import TokenResponse, UserResponse
from app.core.logging import logger

# In-memory store for OAuth state tokens (use Redis in production)
_oauth_state_store: set[str] = set()

class GoogleAuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)

    def get_authorization_url(self) -> str:
        if not settings.GOOGLE_CLIENT_ID:
            raise ValidationException(
                detail="Google OAuth is not configured. Set GOOGLE_CLIENT_ID environment variable."
            )

        # Generate a cryptographically secure state token for CSRF protection
        state = secrets.token_urlsafe(32)
        _oauth_state_store.add(state)

        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "select_account",
            "state": state,
        }
        return f"https://accounts.google.com/o/oauth2/v2/auth?{urllib.parse.urlencode(params)}"

    @staticmethod
    def validate_state(state: str) -> bool:
        """Validate and consume the OAuth state token (one-time use)."""
        if state in _oauth_state_store:
            _oauth_state_store.discard(state)
            return True
        return False

    async def handle_callback(self, code: str, state: str | None = None) -> TokenResponse:
        if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
            raise ValidationException(
                detail="Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET."
            )

        # Validate state token for CSRF protection
        if not state or not self.validate_state(state):
            raise UnauthorizedException(
                detail="OAuth state validation failed. This may be a CSRF attack or the session expired. Please try again."
            )

        # Exchange authorization code for tokens
        async with httpx.AsyncClient(timeout=15.0) as client:
            token_res = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "code": code,
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
            )

            if token_res.status_code != 200:
                logger.error(f"Google token exchange failed (HTTP {token_res.status_code})")
                raise UnauthorizedException(
                    detail="Failed to authenticate with Google. The authorization code may have expired."
                )

            token_data = token_res.json()
            google_access_token = token_data.get("access_token")

            if not google_access_token:
                raise UnauthorizedException(detail="Google did not return an access token.")

            # Retrieve verified user profile from Google
            user_info_res = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {google_access_token}"},
            )

            if user_info_res.status_code != 200:
                raise UnauthorizedException(detail="Failed to retrieve user profile from Google.")

            google_user = user_info_res.json()

        # Extract and validate Google profile fields
        google_id = google_user.get("sub")
        email = (google_user.get("email") or "").lower().strip()
        email_verified = google_user.get("email_verified", False)
        name = google_user.get("name") or google_user.get("given_name") or email.split("@")[0]
        picture = google_user.get("picture")

        if not google_id:
            raise UnauthorizedException(detail="Google did not return a valid user identifier.")

        if not email:
            raise UnauthorizedException(detail="Google account did not provide an email address.")

        if not email_verified:
            raise UnauthorizedException(
                detail="Your Google email address is not verified. Please verify it with Google first."
            )

        # Account resolution: google_id → email fallback → create new
        user = self.user_repo.get_by_google_id(google_id)

        if not user:
            user = self.user_repo.get_by_email(email)
            if user:
                # Link Google ID to existing email-based account
                user.google_id = google_id
                user.is_email_verified = True
                if picture and not user.avatar_url:
                    user.avatar_url = picture
                self.user_repo.update(user)
                logger.info(f"Linked Google account to existing user: {email}")
            else:
                # Create new user — default to lowest-privilege role
                user = User(
                    name=name,
                    email=email,
                    password_hash=None,
                    role="Court Clerk",
                    google_id=google_id,
                    is_email_verified=True,
                    avatar_url=picture,
                    is_active=True,
                )
                user = self.user_repo.create(user)
                logger.info(f"Created new user via Google Sign-In: {email}")

        if not user.is_active:
            raise UnauthorizedException(
                detail="Your account has been deactivated. Contact the court administrator."
            )

        self.user_repo.update_last_login(user.id)
        token = create_access_token(subject=user.id, role=user.role)

        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user),
        )
