from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models import Category, CategoryCreate
from app.database import db

router = APIRouter(prefix="/api/categories", tags=["Categories"])

@router.get("", response_model=List[Category])
def get_categories():
    return list(db.categories.values())

@router.post("", response_model=Category, status_code=status.HTTP_201_CREATED)
def create_category(category_in: CategoryCreate):
    new_category = Category(**category_in.model_dump())
    db.categories[new_category.id] = new_category.model_dump()
    return new_category

@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: str):
    if category_id not in db.categories:
        raise HTTPException(status_code=404, detail="Category not found")
    del db.categories[category_id]
    return None
