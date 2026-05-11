from fastapi import FastAPI

app = FastAPI(title='Bank managmenet system')

@app.get('/')
def root():
    return {'message': 'welcome to out bank management system'}