from contextlib import asynccontextmanager
# main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from datetime import datetime, timedelta

# Load .env FIRST (before importing pool if pool uses env vars)
load_dotenv()

from app.db.environment_db import init_db
from app.db.pg_pool import pool

from app.api.v1.environment import router as environment_router
from app.api.v1.growth import router as growth_router
from app.api.v1.pests import router as pests_router
from app.api.v1.disease import router as disease_router
from app.api.v1.type import router as type_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1) open pool when app starts
    pool.open()
    try:
        # 2) init DB (create tables etc.) after pool is available
        init_db()
        yield
    finally:
        # 3) close pool when app stops
        pool.close()


app = FastAPI(
    title="Mushroom Project Backend",
    version="0.2.0",
    lifespan=lifespan,
)

# During development allow all origins (mobile app, emulator, physical phone, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for dev; later you can restrict
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------- Existing demo endpoints (keep for Home screen test) ---------

class DummyInput(BaseModel):
    value: float


@app.get("/ping")
def ping():
    """Simple health check endpoint."""
    return {"message": "Backend is working!"}


@app.post("/predict")
def predict(input_data: DummyInput):
    result = input_data.value * 2
    return {
        "input": input_data.value,
        "prediction": result,
        "note": "This is a dummy result. Replace with real model later.",
    }


class PredictGrowthRequest(BaseModel):
    batchId: str
    mushroomType: str
    startedOn: str
    dayCount: int

@app.post("/api/predict-growth")
def predict_growth_fullstack(data: PredictGrowthRequest):
    dayCount = data.dayCount
    
    if dayCount <= 5:
        currentStage = "Spawn Run"
        confidence = 0.75
        timeline = {"spawnRun": min(max(dayCount/5.0, 0.0), 1.0), "pinning": 0.0, "fruiting": 0.0, "harvest": 0.0}
    elif dayCount <= 10:
        currentStage = "Pinning"
        confidence = 0.80
        timeline = {"spawnRun": 1.0, "pinning": min((dayCount-5)/5.0, 1.0), "fruiting": 0.0, "harvest": 0.0}
    elif dayCount <= 15:
        currentStage = "Fruiting"
        confidence = 0.85
        timeline = {"spawnRun": 1.0, "pinning": 1.0, "fruiting": min((dayCount-10)/5.0, 1.0), "harvest": 0.0}
    else:
        currentStage = "Harvest"
        confidence = 0.90
        timeline = {"spawnRun": 1.0, "pinning": 1.0, "fruiting": 1.0, "harvest": min((dayCount-15)/5.0, 1.0)}

    now = datetime.now()
    harvest_start = now + timedelta(days=4)
    harvest_end = now + timedelta(days=7)
    predictedHarvestWindow = f"{harvest_start.strftime('%Y-%m-%d')} to {harvest_end.strftime('%Y-%m-%d')}"
    
    m_type = data.mushroomType.lower()
    if "oyster" in m_type:
        expectedYieldKg = 27.5
    elif "milky" in m_type:
        expectedYieldKg = 22.5
    elif "button" in m_type:
        expectedYieldKg = 17.5
    elif "shiitake" in m_type:
        expectedYieldKg = 12.5
    elif "enoki" in m_type:
        expectedYieldKg = 10.0
    else:
        expectedYieldKg = 15.0
        
    return {
        "currentStage": currentStage,
        "predictedHarvestWindow": predictedHarvestWindow,
        "expectedYieldKg": expectedYieldKg,
        "confidence": confidence,
        "stageTimeline": timeline
    }


# --------- API v1 modular routers ---------

app.include_router(
    environment_router,
    prefix="/api/v1/environment",
    tags=["environment"],
)

app.include_router(
    growth_router,
    prefix="/api/v1/growth",
    tags=["growth"],
)

app.include_router(
    pests_router,
    prefix="/api/v1/pests",
    tags=["pests"],
)

app.include_router(
    disease_router,
    prefix="/api/v1/disease",
    tags=["disease"],
)

app.include_router(
    type_router,
    prefix="/api/v1/type",
    tags=["type"],
)
