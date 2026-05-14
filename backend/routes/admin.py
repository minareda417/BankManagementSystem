from fastapi import APIRouter

adminRouter = APIRouter(prefix='/admin', tags=['Admin'])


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
            return HTTPException(status_code=500, detail="Wrong credentials")

        access_token = create_access_token(data={"sub": admin.username})
        return {"access_token": access_token}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# JWT Configuration
SECRET_KEY = "COyEL19uPDcfSaU7IWOrUTFtDV91zQcF"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 120

# This tells FastAPI that the token comes from an "Authorization: Bearer <token>" header
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


def create_access_token(data: dict):
    to_encode = data.copy()
    expiration_date = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode.update({"exp": expiration_date})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
