from datetime import datetime, timezone
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict
from sqlalchemy import Column, DateTime, ForeignKey, Integer, JSON, LargeBinary, String, Text
from sqlalchemy.orm import Session, declarative_base

Base = declarative_base()

UserRole = Literal["farmer", "doctor"]

DEFAULT_FARMER_ID = "farmer-1"
DEFAULT_DOCTOR_ID = "doctor-1"

SEED_USERS = [
    {
        "user_id": DEFAULT_FARMER_ID,
        "name": "Ramesh Thapa",
        "role": "farmer",
        "specialty": None,
    },
    {
        "user_id": DEFAULT_DOCTOR_ID,
        "name": "Dr. Anjali Sharma",
        "role": "doctor",
        "specialty": "Plant Pathology",
    },
]


# ---------------------------------------------------------------------------
# SQLAlchemy ORM Models
# ---------------------------------------------------------------------------


class User(Base):
    __tablename__ = "users"
    __table_args__ = {"extend_existing": True}

    user_id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False, index=True)  # "farmer" | "doctor"
    specialty = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class ITEM(Base):
    __tablename__ = "items"
    __table_args__ = {"extend_existing": True}

    item_id = Column(String, primary_key=True, index=True)
    user_id = Column(
        String,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    filename = Column(String, nullable=False)
    disease = Column(Text, nullable=True)
    original_image = Column(LargeBinary, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Message(Base):
    __tablename__ = "messages"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        String,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    item_id = Column(
        String,
        ForeignKey("items.item_id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    role = Column(String, nullable=False)  # "user" | "assistant"
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    contexts = Column(JSON, nullable=True)


class ConsultationMessage(Base):
    __tablename__ = "consultation_messages"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    farmer_id = Column(
        String,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    doctor_id = Column(
        String,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    sender_id = Column(
        String,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
    )
    content = Column(Text, nullable=True)
    image_data = Column(LargeBinary, nullable=True)
    image_filename = Column(String, nullable=True)
    image_content_type = Column(String, nullable=True)
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )


def seed_users(db: Session) -> None:
    """Idempotently ensure the default farmer and doctor accounts exist."""
    changed = False
    for entry in SEED_USERS:
        existing = db.query(User).filter(User.user_id == entry["user_id"]).first()
        if not existing:
            db.add(User(**entry))
            changed = True
    if changed:
        db.commit()


# ---------------------------------------------------------------------------
# Pydantic Request / Response Schemas
# ---------------------------------------------------------------------------


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: str
    name: str
    role: UserRole
    specialty: Optional[str] = None
    created_at: Optional[datetime] = None


class ItemSummaryResponse(BaseModel):
    item_id: str
    user_id: str
    filename: str
    disease: Optional[str] = None
    created_at: Optional[str] = None


class ItemUploadResponse(BaseModel):
    item_id: str
    user_id: str
    filename: str
    disease: Optional[str] = None
    confidence: Optional[float] = None
    status: str
    message: str


class ChatRequest(BaseModel):
    user_id: str
    item_id: str
    question: str


class ChatResponse(BaseModel):
    status: str
    answer: Optional[str] = None
    disease: Optional[str] = None


class ChatMessageResponse(BaseModel):
    id: int
    user_id: str
    item_id: str
    role: str
    content: str
    created_at: Optional[str] = None
    contexts: Optional[Any] = None


class ConsultationMessageResponse(BaseModel):
    id: int
    farmer_id: str
    doctor_id: str
    sender_id: str
    sender_name: str
    sender_role: UserRole
    content: Optional[str] = None
    has_image: bool
    image_filename: Optional[str] = None
    image_url: Optional[str] = None
    created_at: Optional[str] = None
