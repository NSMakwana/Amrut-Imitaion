from pydantic import BaseModel, Field
from typing import Optional, List, Any, Dict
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
    is_new_arrival: bool = False

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    category_id: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None
    is_new_arrival: Optional[bool] = None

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
    logo_url: Optional[str] = None
    hero_banner_text: Optional[str] = "Explore Kundan, CZ & Temple Imitation Collections"

class Settings(SettingsUpdate):
    id: str = "default_settings"


# Auth & User Models
class UserRegister(BaseModel):
    name: str
    email_or_phone: str
    password: str
    role: str = "customer"

class UserLogin(BaseModel):
    email_or_phone: str
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email_or_phone: str
    role: str = "customer"
    created_at: str

class UserAdminView(UserResponse):
    wishlist_count: int = 0


# Wishlist Models
class WishlistCreate(BaseModel):
    user_id: str
    product_id: str

class WishlistItemResponse(BaseModel):
    id: str
    user_id: str
    product_id: str
    product: Optional[Dict[str, Any]] = None
    created_at: str
