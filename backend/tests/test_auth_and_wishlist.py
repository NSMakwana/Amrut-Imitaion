import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_customer_registration_and_login():
    """Test registering a new customer and authenticating."""
    # Register customer
    reg_payload = {
        "name": "Nency Sharma",
        "email_or_phone": "nency@example.com",
        "password": "customerpass123"
    }
    reg_res = client.post("/api/auth/register", json=reg_payload)
    assert reg_res.status_code == 201
    user = reg_res.json()
    assert user["name"] == "Nency Sharma"
    assert user["email_or_phone"] == "nency@example.com"
    assert user["role"] == "customer"
    assert "password" not in user
    user_id = user["id"]

    # Login customer
    login_payload = {
        "email_or_phone": "nency@example.com",
        "password": "customerpass123"
    }
    login_res = client.post("/api/auth/login", json=login_payload)
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert login_data["user"]["id"] == user_id
    assert "token" in login_data

    # Invalid login test
    bad_login = client.post("/api/auth/login", json={"email_or_phone": "nency@example.com", "password": "wrongpassword"})
    assert bad_login.status_code == 401


def test_role_based_admin_registration_and_login():
    """Test that admin accounts use the same registration/login flow but are marked with the admin role."""
    reg_res = client.post("/api/auth/register", json={
        "name": "Shop Admin",
        "email_or_phone": "shopadmin@example.com",
        "password": "adminpass123",
        "role": "admin"
    })
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert reg_data["role"] == "admin"

    login_res = client.post("/api/auth/login", json={
        "email_or_phone": "shopadmin@example.com",
        "password": "adminpass123"
    })
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert login_data["user"]["role"] == "admin"


def test_wishlist_crud():
    """Test adding, listing, and deleting items from customer wishlist."""
    # Register customer
    reg_res = client.post("/api/auth/register", json={
        "name": "Priya Patel",
        "email_or_phone": "priya@example.com",
        "password": "priyapassword"
    })
    user_id = reg_res.json()["id"]

    # Add product to wishlist (using seed product prod-1)
    wish_payload = {
        "user_id": user_id,
        "product_id": "prod-1"
    }
    add_res = client.post("/api/wishlist", json=wish_payload)
    assert add_res.status_code == 201

    # List wishlist
    get_res = client.get(f"/api/wishlist?user_id={user_id}")
    assert get_res.status_code == 200
    wishlist = get_res.json()
    assert len(wishlist) == 1
    assert wishlist[0]["product"]["id"] == "prod-1"

    # Delete from wishlist
    del_res = client.delete(f"/api/wishlist/prod-1?user_id={user_id}")
    assert del_res.status_code == 204

    # Verify empty wishlist
    get_res_after = client.get(f"/api/wishlist?user_id={user_id}")
    assert len(get_res_after.json()) == 0


def test_admin_user_analytics():
    """Test admin endpoint retrieving registered customer details."""
    # Fetch registered users list
    res = client.get("/api/admin/users")
    assert res.status_code == 200
    users = res.json()
    assert isinstance(users, list)
    assert any(u["name"] in ["Nency Sharma", "Priya Patel"] for u in users)
