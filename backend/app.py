from fastapi import FastAPI
from routes import api_router

app = FastAPI(title='Bank managmenet system')

app.include_router(api_router, prefix="/api/v1")

@app.get('/')
def root():
    return {'message': 'welcome to out bank management system'}

