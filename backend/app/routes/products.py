from fastapi import APIRouter, HTTPException, status, Query
from typing import List, Optional
import urllib.parse
from app.models import Product, ProductCreate, ProductUpdate
from app.database import db

router = APIRouter(prefix="/api/products", tags=["Products"])

@router.get("", response_model=List[Product])
def get_products(
    category_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    in_stock_only: bool = Query(False)
):
    products = list(db.products.values())
    
    if category_id:
        products = [p for p in products if p.get("category_id") == category_id]
        
    if search:
        search_lower = search.lower()
        products = [
            p for p in products
            if search_lower in p.get("title", "").lower() or search_lower in p.get("description", "").lower()
        ]
        
    if in_stock_only:
        products = [p for p in products if p.get("quantity", 0) > 0 and p.get("is_active", True)]
        
    return products


@router.get("/{product_id}", response_model=Product)
def get_product(product_id: str):
    if product_id not in db.products:
        raise HTTPException(status_code=404, detail="Product not found")
    return db.products[product_id]


@router.post("", response_model=Product, status_code=status.HTTP_201_CREATED)
def create_product(product_in: ProductCreate):
    new_product = Product(**product_in.model_dump())
    db.products[new_product.id] = new_product.model_dump()
    return new_product


@router.put("/{product_id}", response_model=Product)
def update_product(product_id: str, product_update: ProductUpdate):
    if product_id not in db.products:
        raise HTTPException(status_code=404, detail="Product not found")
        
    existing = db.products[product_id]
    update_data = product_update.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        if value is not None:
            existing[key] = value
            
    db.products[product_id] = existing
    return existing


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: str):
    if product_id not in db.products:
        raise HTTPException(status_code=404, detail="Product not found")
    del db.products[product_id]
    return None


@router.get("/{product_id}/whatsapp-link")
def get_whatsapp_link(product_id: str):
    if product_id not in db.products:
        raise HTTPException(status_code=404, detail="Product not found")
        
    product = db.products[product_id]
    settings = db.settings
    phone_number = settings.get("whatsapp_number", "919876543210").replace("+", "").replace(" ", "").replace("-", "")
    
    message = (
        f"Hello! I am interested in buying/asking price for this item:\n\n"
        f"✨ *{product['title']}*\n"
        f"💰 *Price:* ₹{product['price']}\n"
        f"📦 *Stock:* {'In Stock' if product['quantity'] > 0 else 'Out of Stock'}\n"
        f"📝 *Details:* {product.get('description', '')}\n\n"
        f"🖼 *Photo Link:* {product.get('image_url', '')}\n\n"
        f"Could you please confirm availability and courier details?"
    )
    
    encoded_message = urllib.parse.quote(message)
    whatsapp_url = f"https://wa.me/{phone_number}?text={encoded_message}"
    
    return {
        "product_id": product_id,
        "whatsapp_number": phone_number,
        "message": message,
        "whatsapp_url": whatsapp_url
    }
