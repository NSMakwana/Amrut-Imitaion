from fastapi import APIRouter, HTTPException, status
import uuid
from datetime import datetime, timezone
from app.models import UserRegister, UserLogin, UserResponse
from app.database import db

router = APIRouter(prefix="/api/auth", tags=["Auth"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegister):
    # Check if user already exists
    for u in db.users.values():
        if u.get("email_or_phone") == payload.email_or_phone:
            raise HTTPException(status_code=400, detail="Account with this email/phone already registered.")

    user_id = str(uuid.uuid4())
    user_data = {
        "id": user_id,
        "name": payload.name,
        "email_or_phone": payload.email_or_phone,
        "password": payload.password, # In production use passlib/bcrypt
        "role": "customer",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    db.users[user_id] = user_data

    return UserResponse(
        id=user_id,
        name=payload.name,
        email_or_phone=payload.email_or_phone,
        role="customer",
        created_at=user_data["created_at"]
    )


@router.post("/login")
def login_user(payload: UserLogin):
    # Check for secret Admin login credentials
    if payload.email_or_phone.strip() == "admin" and payload.password == "admin123":
        return {
            "token": "admin_session_token_123",
            "user": {
                "id": "admin_01",
                "name": "Shop Admin / Seller",
                "email_or_phone": "admin",
                "role": "admin",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        }

    # Search customer accounts
    for u in db.users.values():
        if u.get("email_or_phone") == payload.email_or_phone and u.get("password") == payload.password:
            return {
                "token": f"user_token_{u['id']}",
                "user": {
                    "id": u["id"],
                    "name": u["name"],
                    "email_or_phone": u["email_or_phone"],
                    "role": u.get("role", "customer"),
                    "created_at": u["created_at"]
                }
            }

    raise HTTPException(status_code=401, detail="Invalid email/phone or password.")
