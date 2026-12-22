from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.steps import step
from app.schemas import ConsultationMessage, ConsultationMessageResponse, User

router = APIRouter(prefix="/consultations", tags=["Consultations"])

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def _safe_filename(filename: Optional[str], fallback: str = "attachment") -> str:
    name = (filename or fallback).replace('"', "").replace("\r", "").replace("\n", "").strip()
    return name or fallback


def _get_participants(
    db: Session,
    farmer_id: str,
    doctor_id: str,
) -> tuple[User, User]:
    farmer = db.query(User).filter(User.user_id == farmer_id).first()
    if not farmer or farmer.role != "farmer":
        raise HTTPException(status_code=404, detail=f"Farmer '{farmer_id}' not found")

    doctor = db.query(User).filter(User.user_id == doctor_id).first()
    if not doctor or doctor.role != "doctor":
        raise HTTPException(status_code=404, detail=f"Doctor '{doctor_id}' not found")

    return farmer, doctor


def _serialize_message(
    msg: ConsultationMessage,
    users_by_id: dict[str, User],
) -> ConsultationMessageResponse:
    sender = users_by_id[msg.sender_id]
    has_image = msg.image_data is not None
    return ConsultationMessageResponse(
        id=msg.id,
        farmer_id=msg.farmer_id,
        doctor_id=msg.doctor_id,
        sender_id=msg.sender_id,
        sender_name=sender.name,
        sender_role=sender.role,
        content=msg.content,
        has_image=has_image,
        image_filename=msg.image_filename if has_image else None,
        image_url=f"/v1/consultations/{msg.id}/image" if has_image else None,
        created_at=msg.created_at.isoformat() if msg.created_at else None,
    )


@router.get("/", response_model=list[ConsultationMessageResponse])
def list_consultation_messages(
    farmer_id: str = Query(...),
    doctor_id: str = Query(...),
):
    db: Session = SessionLocal()
    try:
        farmer, doctor = _get_participants(db, farmer_id, doctor_id)
        users_by_id = {farmer.user_id: farmer, doctor.user_id: doctor}
        messages = (
            db.query(ConsultationMessage)
            .filter(
                ConsultationMessage.farmer_id == farmer_id,
                ConsultationMessage.doctor_id == doctor_id,
            )
            .order_by(ConsultationMessage.created_at.asc(), ConsultationMessage.id.asc())
            .all()
        )
        return [_serialize_message(msg, users_by_id) for msg in messages]
    finally:
        db.close()


@router.post("/", response_model=ConsultationMessageResponse)
async def create_consultation_message(
    farmer_id: str = Form(...),
    doctor_id: str = Form(...),
    sender_id: str = Form(...),
    content: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
):
    db: Session = SessionLocal()
    try:
        farmer, doctor = _get_participants(db, farmer_id, doctor_id)
        if sender_id not in (farmer.user_id, doctor.user_id):
            raise HTTPException(
                status_code=400,
                detail="sender_id must be either the farmer_id or doctor_id",
            )

        clean_content = content.strip() if content and content.strip() else None

        image_bytes: Optional[bytes] = None
        image_filename: Optional[str] = None
        image_content_type: Optional[str] = None

        if image is not None and image.filename:
            if image.content_type not in ALLOWED_IMAGE_TYPES:
                raise HTTPException(
                    status_code=400,
                    detail="Only JPEG, PNG, or WebP images are supported.",
                )
            image_bytes = await image.read()
            if not image_bytes:
                raise HTTPException(status_code=400, detail="Uploaded image is empty.")
            if len(image_bytes) > MAX_IMAGE_BYTES:
                raise HTTPException(
                    status_code=400,
                    detail="Image must be 5 MB or smaller.",
                )
            image_filename = _safe_filename(image.filename, fallback="photo.jpg")
            image_content_type = image.content_type

        if clean_content is None and image_bytes is None:
            raise HTTPException(
                status_code=400,
                detail="Provide a text message or an image attachment.",
            )

        msg = ConsultationMessage(
            farmer_id=farmer_id,
            doctor_id=doctor_id,
            sender_id=sender_id,
            content=clean_content,
            image_data=image_bytes,
            image_filename=image_filename,
            image_content_type=image_content_type,
        )
        db.add(msg)
        db.commit()
        db.refresh(msg)

        step(
            "CONSULT",
            f"Saved message #{msg.id} from {sender_id}"
            + (f" with image ({image_filename})" if image_bytes else ""),
        )

        users_by_id = {farmer.user_id: farmer, doctor.user_id: doctor}
        return _serialize_message(msg, users_by_id)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        step("ERROR", str(e))
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@router.get("/{message_id}/image")
def get_consultation_image(message_id: int):
    db: Session = SessionLocal()
    try:
        msg = (
            db.query(ConsultationMessage)
            .filter(ConsultationMessage.id == message_id)
            .first()
        )
    finally:
        db.close()

    if not msg or not msg.image_data:
        raise HTTPException(status_code=404, detail="Consultation image not found")

    filename = _safe_filename(msg.image_filename, fallback="attachment")
    return Response(
        content=msg.image_data,
        media_type=msg.image_content_type or "application/octet-stream",
        headers={"Content-Disposition": f'inline; filename="{filename}"'},
    )
