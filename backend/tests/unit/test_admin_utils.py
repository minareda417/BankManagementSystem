from jose import jwt

from backend.routes.admin import create_access_token, verify_password, pwd_context


def test_verify_password_success_and_failure():
    plain = "secret"
    hashed = pwd_context.hash(plain)

    assert verify_password(plain, hashed) is True
    assert verify_password("wrong", hashed) is False


def test_create_access_token_contains_subject():
    token = create_access_token({"sub": "alice"})
    payload = jwt.decode(token, "COyEL19uPDcfSaU7IWOrUTFtDV91zQcF", algorithms=["HS256"])

    assert payload["sub"] == "alice"
    assert "exp" in payload
