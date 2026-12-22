# /app/scripts/init_db.py
import sys

from app.core.database import SessionLocal, engine
from app.schemas import Base, seed_users

if "--reset" in sys.argv:
    Base.metadata.drop_all(bind=engine)

Base.metadata.create_all(bind=engine)

db = SessionLocal()
try:
    seed_users(db)
finally:
    db.close()

print("DB initialized and default users seeded")
