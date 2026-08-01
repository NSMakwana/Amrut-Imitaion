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

    role = payload.role.lower() if payload.role else "customer"
    if role not in {"customer", "admin"}:
        raise HTTPException(status_code=400, detail="Invalid role. Allowed roles are 'customer' and 'admin'.")

    user_id = str(uuid.uuid4())
    user_data = {
        "id": user_id,
        "name": payload.name,
        "email_or_phone": payload.email_or_phone,
        "password": payload.password, # In production use passlib/bcrypt
        "role": role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    db.users[user_id] = user_data

    return UserResponse(
        id=user_id,
        name=payload.name,
        email_or_phone=payload.email_or_phone,
        role=role,
        created_at=user_data["created_at"]
    )


@router.post("/login")
def login_user(payload: UserLogin):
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
