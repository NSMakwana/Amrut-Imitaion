import uuid
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# Use unique suffixes per test run to avoid duplicate registration conflicts
_run_id = uuid.uuid4().hex[:6]


def test_customer_registration_and_login():
    """Test registering a new customer and authenticating."""
    email = f"nency_{_run_id}@example.com"
    reg_res = client.post("/api/auth/register", json={
        "name": "Nency Sharma",
        "email_or_phone": email,
        "password": "customerpass123"
    })
    assert reg_res.status_code == 201
    user = reg_res.json()
    assert user["name"] == "Nency Sharma"
    assert user["email_or_phone"] == email
    assert user["role"] == "customer"
    assert "password" not in user
    user_id = user["id"]

    # Login customer
    login_res = client.post("/api/auth/login", json={
        "email_or_phone": email,
        "password": "customerpass123"
    })
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert login_data["user"]["id"] == user_id
    assert "token" in login_data

    # Invalid login test
    bad_login = client.post("/api/auth/login", json={
        "email_or_phone": email,
        "password": "wrongpassword"
    })
    assert bad_login.status_code == 401


def test_role_based_admin_registration_and_login():
    """Test that admin accounts use the same registration/login flow but are marked with the admin role."""
    email = f"shopadmin_{_run_id}@example.com"
    reg_res = client.post("/api/auth/register", json={
        "name": "Shop Admin",
        "email_or_phone": email,
        "password": "adminpass123",
        "role": "admin"
    })
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert reg_data["role"] == "admin"

    login_res = client.post("/api/auth/login", json={
        "email_or_phone": email,
        "password": "adminpass123"
    })
    assert login_res.status_code == 200
    assert login_res.json()["user"]["role"] == "admin"


def test_wishlist_crud():
    """Test adding, listing, and deleting items from customer wishlist."""
    email = f"priya_{_run_id}@example.com"
    reg_res = client.post("/api/auth/register", json={
        "name": "Priya Patel",
        "email_or_phone": email,
        "password": "priyapassword"
    })
    assert reg_res.status_code == 201
    user_id = reg_res.json()["id"]

    # Add product to wishlist (using seed product prod-1)
    add_res = client.post("/api/wishlist", json={
        "user_id": user_id,
        "product_id": "prod-1"
    })
    assert add_res.status_code == 201

    # List wishlist
    get_res = client.get(f"/api/wishlist?user_id={user_id}")
    assert get_res.status_code == 200
    wishlist = get_res.json()
    assert len(wishlist) == 1

    # Delete from wishlist
    del_res = client.delete(f"/api/wishlist/prod-1?user_id={user_id}")
    assert del_res.status_code == 204

    # Verify empty
    get_res_after = client.get(f"/api/wishlist?user_id={user_id}")
    assert len(get_res_after.json()) == 0


def test_admin_user_analytics():
    """Test admin endpoint retrieving registered customer details."""
    res = client.get("/api/admin/users")
    assert res.status_code == 200
    users = res.json()
    assert isinstance(users, list)
