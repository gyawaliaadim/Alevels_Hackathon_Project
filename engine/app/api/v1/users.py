from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.schemas import User, UserResponse, UserRole

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/", response_model=list[UserResponse])
def list_users(role: Optional[UserRole] = Query(None)):
    db: Session = SessionLocal()
    try:
        query = db.query(User)
        if role:
            query = query.filter(User.role == role)
        return query.order_by(User.role.desc(), User.user_id.asc()).all()
    finally:
        db.close()


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: str):
    db: Session = SessionLocal()
    try:
        user = db.query(User).filter(User.user_id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return user
    finally:
        db.close()
