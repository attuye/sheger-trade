from fastapi import FastAPI

app = FastAPI(title="TradeEase API - MVP")

@app.get("/")
def root():
    return {"message": "TradeEase API running"}
