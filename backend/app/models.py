from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone
import uuid

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    icon: Optional[str] = "sparkles"

class Category(CategoryCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProductCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    price: float
    quantity: int = 1
    category_id: str
    image_url: Optional[str] = "/uploads/placeholder.jpg"
    is_active: bool = True

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    category_id: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None

class Product(ProductCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class FeedbackCreate(BaseModel):
    customer_name: str
    product_id: Optional[str] = "general"
    rating: int = 5
    comment: str

class Feedback(FeedbackCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())



class SettingsUpdate(BaseModel):
    whatsapp_number: str
    shop_name: str = "Amrut Imitation Jewelry"
    welcome_msg: str = "Hello! I am interested in purchasing from your imitation catalog."

class Settings(SettingsUpdate):
    id: str = "default_settings"
