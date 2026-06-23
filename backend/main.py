from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import bcrypt
import os

from database import engine, SessionLocal, get_db
import models, schemas

models.Base.metadata.create_all(bind=engine)


def seed_config():
    db = SessionLocal()
    try:
        if db.query(models.Config).count() == 0:
            defaults = [
                models.Config(component_name="about_me", page_number=2),
                models.Config(component_name="address", page_number=2),
                models.Config(component_name="birthdate", page_number=3),
            ]
            db.add_all(defaults)
            db.commit()
    finally:
        db.close()


seed_config()

app = FastAPI()

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


@app.post("/users", response_model=schemas.UserResponse)
def create_user(body: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == body.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = models.User(
        email=body.email.strip().lower(),
        password=hash_password(body.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.get("/users", response_model=list[schemas.UserResponse])
def list_users(db: Session = Depends(get_db)):
    return db.query(models.User).order_by(models.User.created_at.desc()).all()


@app.get("/users/{user_id}", response_model=schemas.UserResponse)
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return user


@app.put("/users/{user_id}", response_model=schemas.UserResponse)
def update_user(user_id: str, body: schemas.UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@app.get("/config", response_model=list[schemas.ConfigResponse])
def get_config(db: Session = Depends(get_db)):
    return db.query(models.Config).order_by(models.Config.page_number).all()


@app.put("/config", response_model=list[schemas.ConfigResponse])
def update_config(body: list[schemas.ConfigItem], db: Session = Depends(get_db)):
    valid_names = {"about_me", "address", "birthdate"}
    provided_names = {c.component_name for c in body}

    if provided_names != valid_names:
        raise HTTPException(status_code=400, detail="All three components must be assigned to a page.")

    page2 = [c for c in body if c.page_number == 2]
    page3 = [c for c in body if c.page_number == 3]

    if not page2:
        raise HTTPException(status_code=400, detail="Page 2 must have at least one component.")
    if not page3:
        raise HTTPException(status_code=400, detail="Page 3 must have at least one component.")

    db.query(models.Config).delete()
    for item in body:
        db.add(models.Config(component_name=item.component_name, page_number=item.page_number))
    db.commit()
    return db.query(models.Config).order_by(models.Config.page_number).all()
