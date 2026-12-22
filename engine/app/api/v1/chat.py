import inspect
import json
import os
import time
import urllib.error
import urllib.request
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.steps import step
from app.schemas import (
    ITEM,
    ChatMessageResponse,
    ChatRequest,
    ChatResponse,
    Message,
    User,
)

router = APIRouter(prefix="/chat", tags=["Chat"])


def _require_user_item(db: Session, user_id: str, item_id: str) -> ITEM:
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"User '{user_id}' not found")
    item = (
        db.query(ITEM)
        .filter(ITEM.item_id == item_id, ITEM.user_id == user_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="ITEM not found for this user")
    return item


def _call_chat_service(
    chat_fn,
    user_id: str,
    item_id: str,
    question: str,
    disease: Optional[str],
):
    params = inspect.signature(chat_fn).parameters
    if "disease" in params:
        return chat_fn(item_id=item_id, question=question, disease=disease)
    if len(params) == 1:
        return chat_fn(ChatRequest(user_id=user_id, item_id=item_id, question=question))
    return chat_fn(item_id, question)


OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/chat")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "tinyllama")


def _ask_ollama(disease: Optional[str], question: str) -> Optional[str]:
    system_prompt = (
        "You are a concise agricultural and plant-pathology assistant helping with "
        "PlantVillage crop leaf disease questions. Give practical, clear advice. "
        "First explain what the disease is, then provide relevant recommendations."
    )
    user_prompt = (
        f"Detected crop/disease: {disease}\nQuestion: {question}"
        if disease
        else f"Question: {question}"
    )

    payload = {
        "model": OLLAMA_MODEL,
        "stream": False,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    req = urllib.request.Request(
        OLLAMA_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    step("LLM", "Prompt sent to the local model:")
    for line in user_prompt.splitlines():
        step("LLM", f"   {line}")
    step("LLM", f"Waiting for {OLLAMA_MODEL} (running locally via Ollama)...")
    start = time.perf_counter()

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            content = (data.get("message") or {}).get("content")
            answer = content.strip() if isinstance(content, str) and content.strip() else None
            step(
                "LLM",
                f"Replied in {time.perf_counter() - start:.1f}s "
                f"({len(answer or '')} characters)",
            )
            return answer
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError) as e:
        step("ERROR", f"Ollama request failed ({OLLAMA_URL}, model={OLLAMA_MODEL}): {e}")
        return None


def generate_ai_reply(item: ITEM, question: str) -> tuple[str, Optional[str]]:
    disease = item.disease
    step("DB", f"Looked up the leaf's diagnosis: {disease or 'none found'}")

    ollama_reply = _ask_ollama(disease, question)
    if ollama_reply:
        return ollama_reply, disease

    step("CHAT", "Using the built-in fallback reply")
    if disease:
        return (
            f"Detected condition: {disease}. "
            f"For '{question}', check leaf moisture, remove heavily infected foliage if needed, "
            f"and consult local agronomic guidance for treatment options.",
            disease,
        )
    return (
        f"Received your crop question about item {item.item_id}: {question}",
        None,
    )


@router.post("/", response_model=ChatResponse)
def chat_docs(request: ChatRequest):
    db: Session = SessionLocal()
    try:
        item = _require_user_item(db, request.user_id, request.item_id)

        print("\n" + "=" * 70, flush=True)
        step("CHAT", f"Question received from {request.user_id}: {request.question}")
        user_msg = Message(
            user_id=request.user_id,
            item_id=request.item_id,
            role="user",
            content=request.question,
        )
        db.add(user_msg)
        db.commit()

        answer, disease = generate_ai_reply(item, request.question)

        ai_msg = Message(
            user_id=request.user_id,
            item_id=request.item_id,
            role="assistant",
            content=answer,
        )
        db.add(ai_msg)
        db.commit()
        step("DB", "Saved question and answer to chat history")
        step("DONE", "Sending answer to the web app")

        return ChatResponse(status="success", answer=answer, disease=disease)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        step("ERROR", str(e))
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@router.get("/")
def get_chat():
    return {"status": "ok"}


@router.get("/{item_id}", response_model=list[ChatMessageResponse])
def get_chat_history(item_id: str, user_id: str = Query(...)):
    db: Session = SessionLocal()
    try:
        _require_user_item(db, user_id, item_id)
        messages = (
            db.query(Message)
            .filter(Message.item_id == item_id, Message.user_id == user_id)
            .order_by(Message.created_at.asc(), Message.id.asc())
            .all()
        )
        return [
            ChatMessageResponse(
                id=msg.id,
                user_id=msg.user_id,
                item_id=msg.item_id,
                role=msg.role,
                content=msg.content,
                created_at=msg.created_at.isoformat() if msg.created_at else None,
                contexts=msg.contexts,
            )
            for msg in messages
        ]
    finally:
        db.close()
