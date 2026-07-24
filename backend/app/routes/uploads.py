from fastapi import APIRouter, UploadFile, File, HTTPException
import os
import uuid
import base64
from pydantic import BaseModel

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class Base64Upload(BaseModel):
    image_data: str  # data:image/png;base64,...

@router.post("")
async def upload_file(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1] if file.filename else ".jpg"
    filename = f"prod_{uuid.uuid4().hex[:10]}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    
    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)
        
    return {"url": f"/uploads/{filename}"}

@router.post("/camera")
async def upload_camera_photo(payload: Base64Upload):
    try:
        data_str = payload.image_data
        if "," in data_str:
            header, base64_str = data_str.split(",", 1)
        else:
            base64_str = data_str
            
        img_bytes = base64.b64decode(base64_str)
        filename = f"cam_{uuid.uuid4().hex[:10]}.png"
        filepath = os.path.join(UPLOAD_DIR, filename)
        
        with open(filepath, "wb") as f:
            f.write(img_bytes)
            
        return {"url": f"/uploads/{filename}"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")
