from backend.models import Admin
from backend.schemas import Login
from fastapi import APIRouter, Depends, HTTPException, status  # type: ignore
from sqlalchemy.orm import Session  # type: ignore
from ..db import get_db
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["md5_crypt"], deprecated="auto")


def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


adminRouter = APIRouter(tags=["Admin"])


@adminRouter.post("/login", status_code=status.HTTP_200_OK)
def login(payload: Login, db: Session = Depends(get_db)):
    try:
        admin = db.query(Admin).filter(Admin.username == payload.username).first()
        if not admin:
            return HTTPException(status_code=404, detail="User not found")

        verified = verify_password(payload.password, admin.password)

        if not verified:
            return HTTPException(status_code=500, detail="Wrong credebtials")

# TO-DO : return JWT token
        return {"message": "Logged in succesfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
