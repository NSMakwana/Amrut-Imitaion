from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models import Feedback, FeedbackCreate
from app.database import db

router = APIRouter(prefix="/api/feedbacks", tags=["Feedbacks"])

@router.get("", response_model=List[Feedback])
def get_feedbacks():
    return list(db.feedbacks.values())

@router.post("", response_model=Feedback, status_code=status.HTTP_201_CREATED)
def create_feedback(feedback_in: FeedbackCreate):
    new_fb = Feedback(**feedback_in.model_dump())
    db.feedbacks[new_fb.id] = new_fb.model_dump()
    return new_fb

@router.delete("/{feedback_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_feedback(feedback_id: str):
    if feedback_id not in db.feedbacks:
        raise HTTPException(status_code=404, detail="Feedback not found")
    del db.feedbacks[feedback_id]
    return None
