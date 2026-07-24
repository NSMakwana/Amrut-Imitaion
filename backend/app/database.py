import os
from typing import Dict, List, Any, Optional

class Storage:
    """In-memory data store with MongoDB API compatibility interface."""
    def __init__(self):
        self.categories: Dict[str, Dict[str, Any]] = {}
        self.products: Dict[str, Dict[str, Any]] = {}
        self.feedbacks: Dict[str, Dict[str, Any]] = {}
        self.users: Dict[str, Dict[str, Any]] = {}
        self.wishlist: Dict[str, Dict[str, Any]] = {}
        self.settings: Dict[str, Any] = {
            "id": "default_settings",
            "whatsapp_number": "919876543210",
            "shop_name": "Amrut Imitation Jewelry",
            "welcome_msg": "Hello! I am interested in purchasing from your imitation catalog."
        }
        self._seed_default_data()


    def _seed_default_data(self):
        # Default Categories
        default_cats = [
            {"id": "cat-necklaces", "name": "Necklace Sets", "description": "Royal Kundan & CZ Necklaces", "icon": "gem"},
            {"id": "cat-earrings", "name": "Earrings & Jhumkas", "description": "Designer Jhumkas & Chandbalis", "icon": "sparkles"},
            {"id": "cat-bangles", "name": "Bangles & Kadas", "description": "Gold Finish & Stone Studded Bangles", "icon": "circle"},
            {"id": "cat-bridal", "name": "Bridal Collections", "description": "Complete Heavy Bridal Sets", "icon": "crown"},
        ]
        for cat in default_cats:
            self.categories[cat["id"]] = cat

        # Default Products
        default_prods = [
            {
                "id": "prod-1",
                "title": "Royal Kundan Choker Set",
                "description": "Handcrafted premium Kundan choker set with matching earrings and maang tikka.",
                "price": 1850.0,
                "quantity": 5,
                "category_id": "cat-necklaces",
                "image_url": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
                "is_active": True,
                "created_at": "2026-07-24T12:00:00"
            },
            {
                "id": "prod-2",
                "title": "Antique Matte Gold Jhumka",
                "description": "Traditional temple design matte gold finish Jhumka with pearl drops.",
                "price": 450.0,
                "quantity": 12,
                "category_id": "cat-earrings",
                "image_url": "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=600",
                "is_active": True,
                "created_at": "2026-07-24T12:05:00"
            },
            {
                "id": "prod-3",
                "title": "CZ Diamond Style Bangle Set",
                "description": "Set of 4 American Diamond (CZ) studded bangles with rhodium polish.",
                "price": 890.0,
                "quantity": 8,
                "category_id": "cat-bangles",
                "image_url": "https://images.unsplash.com/photo-1611591475143-be23256ea5e8?auto=format&fit=crop&q=80&w=600",
                "is_active": True,
                "created_at": "2026-07-24T12:10:00"
            }
        ]
        for prod in default_prods:
            self.products[prod["id"]] = prod

        # Default Feedback
        default_fb = [
            {
                "id": "fb-1",
                "customer_name": "Ananya Patel",
                "product_id": "prod-1",
                "rating": 5,
                "comment": "The Kundan set looks completely original! Everyone praised it at the wedding.",
                "created_at": "2026-07-24T12:15:00"
            }
        ]
        for fb in default_fb:
            self.feedbacks[fb["id"]] = fb

db = Storage()
