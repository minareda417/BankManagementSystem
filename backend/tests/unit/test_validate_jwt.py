import pytest
from jose import jwt
from fastapi import HTTPException

from backend.middleware import validateJWT


def test_get_current_user_valid_token():
    token = jwt.encode({"sub": "tester"}, validateJWT.SECRET_KEY, algorithm=validateJWT.ALGORITHM)

    assert validateJWT.get_current_user(token=token) == "tester"


def test_get_current_user_invalid_token_raises():
    with pytest.raises(HTTPException):
        validateJWT.get_current_user(token="invalid-token")
