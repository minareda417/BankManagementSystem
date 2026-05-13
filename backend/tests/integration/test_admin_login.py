from backend.routes.admin import pwd_context
from backend.tests.conftest import create_admin


def test_admin_login_success(client, db_session):
    hashed_password = pwd_context.hash("secret")
    create_admin(
        db_session,
        username="admin1",
        password=hashed_password,
        email="admin1@example.com",
        phone_number="07777777777",
    )

    resp = client.post("/admin/login", json={"username": "admin1", "password": "secret"})
    assert resp.status_code == 200
    body = resp.json()
    assert "access_token" in body
    assert body["token_type"] == "bearer"
