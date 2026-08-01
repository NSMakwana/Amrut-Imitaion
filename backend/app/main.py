from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
import os

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

from app.routes import products, categories, feedbacks, settings, uploads, auth, wishlist, admin_users

app = FastAPI(
    title="Amrut Imitation API",
    description="Backend API for Amrut Imitation Jewelry showcase, inventory management, and WhatsApp ordering system.",
    version="1.0.0"
)

# CORS Middleware setup for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploads directory static files
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Include API Routers
app.include_router(products.router)
app.include_router(categories.router)
app.include_router(feedbacks.router)
app.include_router(settings.router)
app.include_router(uploads.router)
app.include_router(auth.router)
app.include_router(wishlist.router)
app.include_router(admin_users.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "Amrut Imitation API"}
