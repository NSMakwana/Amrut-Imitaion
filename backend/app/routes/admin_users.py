from fastapi import APIRouter
from typing import List
from app.models import UserAdminView
from app.database import db

router = APIRouter(prefix="/api/admin", tags=["Admin Analytics"])

@router.get("/users", response_model=List[UserAdminView])
def get_registered_users():
    result = []
    for u in db.users.values():
        user_id = u["id"]
        wishlist_count = sum(1 for item in db.wishlist.values() if item.get("user_id") == user_id)
        result.append(UserAdminView(
            id=user_id,
            name=u["name"],
            email_or_phone=u["email_or_phone"],
            role=u.get("role", "customer"),
            created_at=u["created_at"],
            wishlist_count=wishlist_count
        ))
    return result
