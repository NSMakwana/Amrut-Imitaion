import os
from typing import Any, Dict, List, Optional
from pymongo import MongoClient
from pymongo.errors import PyMongoError


def _clean_doc(document: Dict[str, Any]) -> Dict[str, Any]:
    return {key: value for key, value in document.items() if key != "_id"}


class _CollectionProxy(dict):
    """Dictionary-like proxy that persists writes to the configured MongoDB collection."""

    def __init__(self, owner: "Storage", collection_name: str, seed_data: Optional[List[Dict[str, Any]]] = None):
        super().__init__()
        self._owner = owner
        self._collection_name = collection_name
        self._seed_data = seed_data or []

    def _persist(self):
        if not self._owner.is_connected:
            return

        collection = self._owner.client[self._owner.db_name][self._collection_name]
        collection.delete_many({})
        if self:
            collection.insert_many([_clean_doc(doc) for doc in self.values()])

    def __setitem__(self, key: str, value: Dict[str, Any]):
        super().__setitem__(key, _clean_doc(value))
        self._persist()

    def __delitem__(self, key: str):
        super().__delitem__(key)
        self._persist()

    def clear(self):
        super().clear()

    def pop(self, key: str, default: Any = None):
        result = super().pop(key, default)
        self._persist()
        return result

    def update(self, *args, **kwargs):
        super().update(*args, **kwargs)
        self._persist()


class _SettingsProxy(dict):
    """Dictionary-like proxy for the settings document."""

    def __init__(self, owner: "Storage"):
        super().__init__()
        self._owner = owner

    def _persist(self):
        if not self._owner.is_connected:
            return

        collection = self._owner.client[self._owner.db_name]["settings"]
        collection.replace_one({"id": "default_settings"}, _clean_doc(dict(self)), upsert=True)

    def __setitem__(self, key: str, value: Any):
        super().__setitem__(key, value)
        self._persist()

    def update(self, *args, **kwargs):
        super().update(*args, **kwargs)
        self._persist()

    def clear(self):
        super().clear()


class Storage:
    """MongoDB Atlas-compatible data store with a safe in-memory fallback."""

    def __init__(self):
        self.mongo_uri = (
            os.getenv("MONGO_URI") or os.getenv("MONGODB_URL") or os.getenv("MONGODB_URI") or ""
        ).strip()
        self.db_name = os.getenv("MONGO_DB_NAME", "amrut_imitation").strip()
        self.client = None
        self.is_connected = False

        self.categories = _CollectionProxy(self, "categories")
        self.products = _CollectionProxy(self, "products")
        self.feedbacks = _CollectionProxy(self, "feedbacks")
        self.users = _CollectionProxy(self, "users")
        self.wishlist = _CollectionProxy(self, "wishlist")
        self._settings = _SettingsProxy(self)

        self._connect_to_mongo()
        self._seed_default_data()

    def _connect_to_mongo(self):
        if not self.mongo_uri:
            self.is_connected = False
            return

        try:
            self.client = MongoClient(self.mongo_uri, serverSelectionTimeoutMS=3000)
            self.client.admin.command("ping")
            self.is_connected = True
        except PyMongoError:
            self.client = None
            self.is_connected = False

    def _load_collection_from_mongo(self, proxy: _CollectionProxy):
        if not self.is_connected:
            return

        collection = self.client[self.db_name][proxy._collection_name]
        docs = list(collection.find({}))
        super(_CollectionProxy, proxy).clear()
        for doc in docs:
            doc_id = doc.get("id")
            if doc_id:
                super(_CollectionProxy, proxy).__setitem__(doc_id, _clean_doc(doc))

    def _seed_default_data(self):
        default_cats = [
            {"id": "cat-necklaces", "name": "Necklace Sets", "description": "Royal Kundan & CZ Necklaces", "icon": "gem"},
            {"id": "cat-earrings", "name": "Earrings & Jhumkas", "description": "Designer Jhumkas & Chandbalis", "icon": "sparkles"},
            {"id": "cat-bangles", "name": "Bangles & Kadas", "description": "Gold Finish & Stone Studded Bangles", "icon": "circle"},
            {"id": "cat-bridal", "name": "Bridal Collections", "description": "Complete Heavy Bridal Sets", "icon": "crown"},
        ]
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

        if self.is_connected:
            self._load_collection_from_mongo(self.categories)
            self._load_collection_from_mongo(self.products)
            self._load_collection_from_mongo(self.feedbacks)
            self._load_collection_from_mongo(self.users)
            self._load_collection_from_mongo(self.wishlist)

            settings_collection = self.client[self.db_name]["settings"]
            settings_doc = settings_collection.find_one({"id": "default_settings"})
            
            if settings_doc:
                super(_SettingsProxy, self._settings).clear()
                self._settings.update(_clean_doc(settings_doc))
            else:
                self._settings.update({
                    "id": "default_settings",
                    "whatsapp_number": "919876543210",
                    "shop_name": "Amrut Imitation Jewelry",
                    "welcome_msg": "Hello! I am interested in purchasing from your imitation catalog.",
                    "seed_completed": True
                })
                self.categories.update({cat["id"]: cat for cat in default_cats})
                self.products.update({prod["id"]: prod for prod in default_prods})
                self.feedbacks.update({fb["id"]: fb for fb in default_fb})

            if not self._settings.get("seed_completed"):
                if not self.categories:
                    self.categories.update({cat["id"]: cat for cat in default_cats})
                if not self.products:
                    self.products.update({prod["id"]: prod for prod in default_prods})
                if not self.feedbacks:
                    self.feedbacks.update({fb["id"]: fb for fb in default_fb})
                self._settings["seed_completed"] = True
            return

        for cat in default_cats:
            self.categories[cat["id"]] = cat
        for prod in default_prods:
            self.products[prod["id"]] = prod
        for fb in default_fb:
            self.feedbacks[fb["id"]] = fb

        self._settings.update({
            "id": "default_settings",
            "whatsapp_number": "919876543210",
            "shop_name": "Amrut Imitation Jewelry",
            "welcome_msg": "Hello! I am interested in purchasing from your imitation catalog.",
            "seed_completed": True
        })

    @property
    def settings(self):
        return self._settings

    @settings.setter
    def settings(self, value: Dict[str, Any]):
        self._settings.clear()
        self._settings.update(value)


db = Storage()
