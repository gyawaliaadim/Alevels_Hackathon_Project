import mimetypes
import uuid
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.steps import step
from app.ml.predict import predict
from app.schemas import (
    ITEM,
    ItemSummaryResponse,
    ItemUploadResponse,
    Message,
    User,
)

router = APIRouter(prefix="/items", tags=["ITEMs"])


def _require_user(db: Session, user_id: str) -> User:
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"User '{user_id}' not found")
    return user


def _parse_prediction(pred_result) -> tuple[str, Optional[float]]:
    if isinstance(pred_result, dict):
        disease = str(
            pred_result.get("disease")
            or pred_result.get("label")
            or pred_result.get("prediction")
            or "Unknown"
        ).strip()
        conf = pred_result.get("confidence")
        confidence = float(conf) if conf is not None else None
        return disease, confidence
    return str(pred_result).strip(), None


def _safe_filename(filename: Optional[str], fallback: str = "leaf.png") -> str:
    name = (filename or fallback).replace('"', "").replace("\r", "").replace("\n", "").strip()
    return name or fallback


@router.post("/", response_model=ItemUploadResponse)
async def upload_item(
    user_id: str = Form(...),
    file: UploadFile = File(...),
):
    db: Session = SessionLocal()
    try:
        _require_user(db, user_id)

        print("\n" + "=" * 70, flush=True)
        step("UPLOAD", f"Received file: {file.filename} for user {user_id}")
        item_id = str(uuid.uuid4())
        contents = await file.read()
        if not contents:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")
        step("UPLOAD", f"Read {len(contents) / 1024:.1f} KB, assigned ID {item_id}")

        pred_result = await predict(contents)
        disease_text, confidence = _parse_prediction(pred_result)

        new_item = ITEM(
            item_id=item_id,
            user_id=user_id,
            filename=_safe_filename(file.filename),
            disease=disease_text,
            original_image=contents,
        )

        step("DB", "Saving image and prediction to the database...")
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
        step("DB", "Saved")
        step("DONE", "Sending result to the web app")

        return ItemUploadResponse(
            item_id=item_id,
            user_id=new_item.user_id,
            filename=new_item.filename,
            disease=new_item.disease,
            confidence=confidence,
            status="success",
            message="Leaf image analyzed and disease saved successfully",
        )
    except HTTPException as e:
        step("ERROR", str(e.detail))
        db.rollback()
        raise
    except Exception as e:
        step("ERROR", str(e))
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@router.get("/", response_model=list[ItemSummaryResponse])
def get_items(user_id: str = Query(...)):
    db: Session = SessionLocal()
    try:
        _require_user(db, user_id)
        items = (
            db.query(ITEM)
            .filter(ITEM.user_id == user_id)
            .order_by(ITEM.created_at.desc())
            .all()
        )
        return [
            ItemSummaryResponse(
                item_id=item.item_id,
                user_id=item.user_id,
                filename=item.filename,
                disease=item.disease,
                created_at=item.created_at.isoformat() if item.created_at else None,
            )
            for item in items
        ]
    finally:
        db.close()


@router.get("/{item_id}", response_model=ItemSummaryResponse)
def get_item(item_id: str, user_id: str = Query(...)):
    db: Session = SessionLocal()
    try:
        _require_user(db, user_id)
        doc = (
            db.query(ITEM)
            .filter(ITEM.item_id == item_id, ITEM.user_id == user_id)
            .first()
        )
    finally:
        db.close()

    if not doc:
        raise HTTPException(status_code=404, detail="ITEM not found")

    return ItemSummaryResponse(
        item_id=doc.item_id,
        user_id=doc.user_id,
        filename=doc.filename,
        disease=doc.disease,
        created_at=doc.created_at.isoformat() if doc.created_at else None,
    )


@router.delete("/{item_id}")
def delete_item(item_id: str, user_id: str = Query(...)):
    db: Session = SessionLocal()
    try:
        _require_user(db, user_id)
        doc = (
            db.query(ITEM)
            .filter(ITEM.item_id == item_id, ITEM.user_id == user_id)
            .first()
        )
        if not doc:
            raise HTTPException(status_code=404, detail="ITEM not found")
        db.query(Message).filter(
            Message.item_id == item_id,
            Message.user_id == user_id,
        ).delete()
        db.delete(doc)
        db.commit()
        step("DB", f"Deleted item {item_id} for user {user_id}")
        return {"status": "deleted", "item_id": item_id, "user_id": user_id}
    finally:
        db.close()


@router.get("/{item_id}/download")
def download_item(
    item_id: str,
    user_id: str = Query(...),
    kind: str = Query("original", pattern="^(original|disease)$"),
):
    db: Session = SessionLocal()
    try:
        _require_user(db, user_id)
        doc = (
            db.query(ITEM)
            .filter(ITEM.item_id == item_id, ITEM.user_id == user_id)
            .first()
        )
    finally:
        db.close()

    if not doc:
        raise HTTPException(status_code=404, detail="ITEM not found")

    if kind == "disease":
        return {"item_id": doc.item_id, "user_id": doc.user_id, "disease": doc.disease}

    if not doc.original_image:
        raise HTTPException(status_code=404, detail="Original image not found")

    media_type = mimetypes.guess_type(doc.filename)[0] or "application/octet-stream"
    return Response(
        content=doc.original_image,
        media_type=media_type,
        headers={"Content-Disposition": f'inline; filename="{_safe_filename(doc.filename)}"'},
    )
