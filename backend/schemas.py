from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
import uuid


class UserCreate(BaseModel):
    email: str
    password: str


class UserUpdate(BaseModel):
    about_me: Optional[str] = None
    street: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip: Optional[str] = None
    birthdate: Optional[date] = None
    current_step: Optional[int] = None


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    about_me: Optional[str]
    street: Optional[str]
    city: Optional[str]
    state: Optional[str]
    zip: Optional[str]
    birthdate: Optional[date]
    current_step: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ConfigItem(BaseModel):
    component_name: str
    page_number: int


class ConfigResponse(BaseModel):
    component_name: str
    page_number: int

    model_config = {"from_attributes": True}
