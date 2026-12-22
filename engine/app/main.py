from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.chat import router as chat_router
from app.api.v1.consultations import router as consultations_router
from app.api.v1.items import router as items_router
from app.api.v1.users import router as users_router
from app.core.database import SessionLocal, engine
from app.ml.predict import get_model
from app.schemas import Base, seed_users


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_users(db)
    finally:
        db.close()
    try:
        get_model()
        print("PlantVillage Keras model loaded.")
    except Exception as e:
        print(f"[startup] Model warmup skipped/failed: {e}")
    yield


app = FastAPI(title="PlantVillage Crop Disease API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users_router, prefix="/v1")
app.include_router(chat_router, prefix="/v1")
app.include_router(items_router, prefix="/v1")
app.include_router(consultations_router, prefix="/v1")


@app.get("/")
def root():
    return {"status": "ok", "domain": "plantvillage"}
