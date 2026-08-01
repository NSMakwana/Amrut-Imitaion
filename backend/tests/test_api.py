import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    """Test API health check endpoint."""
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_category_crud():
    """Test creating and listing categories."""
    # Create category
    cat_payload = {
        "name": "Bridal Sets",
        "description": "Premium imitation bridal necklace sets",
        "icon": "sparkles"
    }
    create_res = client.post("/api/categories", json=cat_payload)
    assert create_res.status_code == 201
    created_cat = create_res.json()
    assert created_cat["name"] == "Bridal Sets"
    assert "id" in created_cat

    # List categories
    list_res = client.get("/api/categories")
    assert list_res.status_code == 200
    categories = list_res.json()
    assert any(c["name"] == "Bridal Sets" for c in categories)


def test_product_crud_and_whatsapp_link():
    """Test creating a product and fetching its formatted WhatsApp link."""
    # First create a category
    cat_res = client.post("/api/categories", json={"name": "Necklaces", "description": "Gold plated necklaces"})
    cat_id = cat_res.json()["id"]

    # Create product
    product_payload = {
        "title": "Royal Kundan Choker Set",
        "description": "Handcrafted Kundan necklace with matching earrings",
        "price": 1850.0,
        "quantity": 10,
        "category_id": cat_id,
        "image_url": "/uploads/kundan_set.jpg",
        "is_active": True
    }
    create_res = client.post("/api/products", json=product_payload)
    assert create_res.status_code == 201
    created_prod = create_res.json()
    assert created_prod["title"] == "Royal Kundan Choker Set"
    assert created_prod["price"] == 1850.0
    product_id = created_prod["id"]

    # Fetch product by ID
    get_res = client.get(f"/api/products/{product_id}")
    assert get_res.status_code == 200
    assert get_res.json()["quantity"] == 10

    # Get WhatsApp Buy link
    wa_res = client.get(f"/api/products/{product_id}/whatsapp-link")
    assert wa_res.status_code == 200
    wa_data = wa_res.json()
    assert "whatsapp_url" in wa_data
    assert "wa.me" in wa_data["whatsapp_url"]
    assert "Royal Kundan Choker Set" in wa_data["message"]
    assert "1850" in wa_data["message"]


def test_update_product_stock():
    """Test updating product stock quantity and status."""
    # Create product
    create_res = client.post("/api/products", json={
        "title": "Antique Gold Bangle Set",
        "description": "Set of 4 brass bangles",
        "price": 650.0,
        "quantity": 5,
        "category_id": "bangles",
        "image_url": "/uploads/bangles.jpg",
        "is_active": True
    })
    prod_id = create_res.json()["id"]

    # Update stock to 0
    update_res = client.put(f"/api/products/{prod_id}", json={
        "title": "Antique Gold Bangle Set",
        "description": "Set of 4 brass bangles",
        "price": 650.0,
        "quantity": 0,
        "category_id": "bangles",
        "image_url": "/uploads/bangles.jpg",
        "is_active": False
    })
    assert update_res.status_code == 200
    assert update_res.json()["quantity"] == 0
    assert update_res.json()["is_active"] is False


def test_feedback_submission_and_listing():
    """Test submitting customer feedback and retrieving reviews."""
    feedback_payload = {
        "customer_name": "Priya Sharma",
        "product_id": "sample_prod_123",
        "rating": 5,
        "comment": "The finish looks just like real gold! Loved the packaging."
    }
    submit_res = client.post("/api/feedbacks", json=feedback_payload)
    assert submit_res.status_code == 201
    created_fb = submit_res.json()
    assert created_fb["customer_name"] == "Priya Sharma"
    assert created_fb["rating"] == 5

    # List feedbacks
    list_res = client.get("/api/feedbacks")
    assert list_res.status_code == 200
    feedbacks = list_res.json()
    assert any(f["customer_name"] == "Priya Sharma" for f in feedbacks)


def test_feedback_deletion():
    """Test admin can permanently delete a customer feedback."""
    # Create a feedback to delete
    res = client.post("/api/feedbacks", json={
        "customer_name": "DeleteMe User",
        "product_id": "prod-x",
        "rating": 3,
        "comment": "This review should be deleted by admin."
    })
    assert res.status_code == 201
    fb_id = res.json()["id"]

    # Delete it
    del_res = client.delete(f"/api/feedbacks/{fb_id}")
    assert del_res.status_code == 204

    # Verify it's gone
    list_res = client.get("/api/feedbacks")
    ids = [f["id"] for f in list_res.json()]
    assert fb_id not in ids


def test_new_arrival_product_flag():
    """Test creating and toggling is_new_arrival flag on a product."""
    cat_res = client.post("/api/categories", json={"name": "New Arrivals Test", "description": "Test"})
    cat_id = cat_res.json()["id"]

    # Create product with is_new_arrival = True
    prod_res = client.post("/api/products", json={
        "title": "Brand New Jhumka",
        "description": "Just arrived today!",
        "price": 550.0,
        "quantity": 4,
        "category_id": cat_id,
        "is_active": True,
        "is_new_arrival": True
    })
    assert prod_res.status_code == 201
    prod = prod_res.json()
    assert prod["is_new_arrival"] is True

    # Update to remove the new arrival flag
    upd_res = client.put(f"/api/products/{prod['id']}", json={"is_new_arrival": False})
    assert upd_res.status_code == 200
    assert upd_res.json()["is_new_arrival"] is False


def test_settings_get_and_update():
    """Test reading and updating seller settings including logo_url and hero_banner_text."""
    # Read initial settings
    get_res = client.get("/api/settings")
    assert get_res.status_code == 200
    assert "whatsapp_number" in get_res.json()

    # Update all settings including new fields
    update_res = client.put("/api/settings", json={
        "whatsapp_number": "919876543210",
        "shop_name": "Amrut Imitation Jewelry",
        "welcome_msg": "Welcome to Amrut Imitation!",
        "logo_url": "/uploads/amrut_logo.png",
        "hero_banner_text": "🌟 Bridal & Festive New Arrivals Are Here!"
    })
    assert update_res.status_code == 200
    data = update_res.json()
    assert data["whatsapp_number"] == "919876543210"
    assert data["logo_url"] == "/uploads/amrut_logo.png"
    assert data["hero_banner_text"] == "🌟 Bridal & Festive New Arrivals Are Here!"

