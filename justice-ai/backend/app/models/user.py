import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=True)  # Nullable for Google-authenticated users
    role = Column(String, nullable=False, default="Court Clerk")  # Judge, Court Clerk, Court Administrator, System Administrator
    court_id = Column(String, ForeignKey("courts.id"), nullable=True)
    
    # OAuth & Account Verification
    google_id = Column(String, unique=True, index=True, nullable=True)
    is_email_verified = Column(Boolean, default=False)
    avatar_url = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    last_login_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    court = relationship("Court", back_populates="users")

