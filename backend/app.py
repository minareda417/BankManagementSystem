from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes import api_router

app = FastAPI(title="Bank managmenet system")

# Add CORS middleware to allow requests from the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "*"
    ],  # Update this with your frontend's URL in production (e.g., ["http://localhost:5173"])
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "welcome to our bank management system"}
