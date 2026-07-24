from fastapi import APIRouter
from app.models import Settings, SettingsUpdate
from app.database import db

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("", response_model=Settings)
def get_settings():
    return Settings(**db.settings)

@router.put("", response_model=Settings)
def update_settings(settings_in: SettingsUpdate):
    data = settings_in.model_dump()
    data["id"] = "default_settings"
    db.settings = data
    return Settings(**db.settings)
