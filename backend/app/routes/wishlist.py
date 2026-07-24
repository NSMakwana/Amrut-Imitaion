from fastapi import APIRouter, HTTPException, status, Query
from typing import List
import uuid
from datetime import datetime, timezone
from app.models import WishlistCreate, WishlistItemResponse
from app.database import db

router = APIRouter(prefix="/api/wishlist", tags=["Wishlist"])

@router.get("", response_model=List[WishlistItemResponse])
def get_wishlist(user_id: str = Query(...)):
    user_items = [item for item in db.wishlist.values() if item.get("user_id") == user_id]
    
    response = []
    for item in user_items:
        prod_id = item.get("product_id")
        prod = db.products.get(prod_id)
        response.append({
            "id": item["id"],
            "user_id": item["user_id"],
            "product_id": prod_id,
            "product": prod,
            "created_at": item["created_at"]
        })
        
    return response


@router.post("", status_code=status.HTTP_201_CREATED)
def add_to_wishlist(payload: WishlistCreate):
    # Check if product exists
    if payload.product_id not in db.products:
        raise HTTPException(status_code=404, detail="Product not found.")

    # Check if item already in wishlist
    for item in db.wishlist.values():
        if item.get("user_id") == payload.user_id and item.get("product_id") == payload.product_id:
            return item

    item_id = str(uuid.uuid4())
    item_data = {
        "id": item_id,
        "user_id": payload.user_id,
        "product_id": payload.product_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    db.wishlist[item_id] = item_data
    return item_data


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_wishlist(product_id: str, user_id: str = Query(...)):
    item_to_delete = None
    for key, item in db.wishlist.items():
        if item.get("user_id") == user_id and item.get("product_id") == product_id:
            item_to_delete = key
            break

    if item_to_delete:
        del db.wishlist[item_to_delete]
        
    return None
