from datetime import datetime
from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.user import User

class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: str) -> Optional[User]:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_by_email(self, email: str) -> Optional[User]:
        if not email:
            return None
        return self.db.query(User).filter(User.email.ilike(email.strip())).first()

    def get_by_google_id(self, google_id: str) -> Optional[User]:
        if not google_id:
            return None
        return self.db.query(User).filter(User.google_id == google_id).first()

    def create(self, user: User) -> User:
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update(self, user: User) -> User:
        self.db.commit()
        self.db.refresh(user)
        return user

    def update_last_login(self, user_id: str) -> None:
        user = self.get_by_id(user_id)
        if user:
            user.last_login_at = datetime.utcnow()
            self.db.commit()

    def get_all_judges(self) -> List[User]:
        return self.db.query(User).filter(User.role == "Judge").all()

