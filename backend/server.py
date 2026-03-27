from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
import sys
from pathlib import Path
from typing import List
import joblib

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Add ml directory to path
sys.path.insert(0, str(ROOT_DIR.parent / 'ml'))

# Import models and services
from models import (
    CropPredictRequest, FertilizerPredictRequest, PredictionResult,
    ChatRequest, ChatResponse, SensorReading as SensorReadingSchema,
    HealthCheck
)
from database import init_db, async_session, SensorReading, ChatMessage
from mqtt_service import mqtt_service
from chat_engine import ChatEngine
from crop_model import predict_crop
from fertilizer_model import predict_fertilizer
from sqlalchemy import select, desc

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create the main app
app = FastAPI(title="AgriAdvisor API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Global variables for ML models
ml_models = {}
chat_engine = None

async def sensor_poller():
    """Background task to fetch and store sensor data every 60 seconds"""
    import asyncio
    import httpx
    from datetime import datetime, timezone
    
    while True:
        try:
            def fetch_api():
                import urllib.request
                import json
                req = urllib.request.Request('https://themarkiot.com/ta_wemos_up/get_sensor.php', headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=10.0) as response:
                    return json.loads(response.read().decode())
            
            d = await asyncio.to_thread(fetch_api)
            if d and d.get("sensor") == "NPK_Node":
                async with async_session() as session:
                    reading = SensorReading(
                        timestamp=datetime.now(timezone.utc).isoformat(),
                        N=float(d.get('value8', 0)),
                        P=float(d.get('value9', 0)),
                        K=float(d.get('value10', 0)),
                        temperature=float(d.get('value5', 0)),
                        humidity=float(d.get('value6', 0)),
                        ph=7.0,
                        rainfall=100.0,
                        moisture=float(d.get('value2', 0)),
                        soil_type='Loamy',
                        crop_type='Wheat'
                    )
                    session.add(reading)
                    await session.commit()
                    logger.info("Stored new API sensor reading to database history.")
        except Exception as e:
            logger.error(f"Error in sensor poller: {e}")
        
        await asyncio.sleep(60)

@app.on_event("startup")
async def startup_event():
    import asyncio
    asyncio.create_task(sensor_poller())
    """Initialize database, load ML models, and start MQTT service"""
    global ml_models, chat_engine
    
    logger.info("Starting AgriAdvisor backend...")
    
    # Initialize database
    try:
        await init_db()
        logger.info("Database initialized")
    except Exception as e:
        logger.error(f"Database initialization failed: {e}")
    
    # Load ML models
    try:
        models_dir = ROOT_DIR.parent / 'ml' / 'models'
        ml_models['crop_model'] = joblib.load(models_dir / 'crop_model.pkl')
        ml_models['crop_scaler'] = joblib.load(models_dir / 'crop_scaler.pkl')
        ml_models['fertilizer_model'] = joblib.load(models_dir / 'fertilizer_model.pkl')
        ml_models['fertilizer_scaler'] = joblib.load(models_dir / 'fertilizer_scaler.pkl')
        ml_models['fertilizer_encoders'] = joblib.load(models_dir / 'fertilizer_encoders.pkl')
        logger.info("ML models loaded successfully")
    except Exception as e:
        logger.error(f"Failed to load ML models: {e}")
        ml_models = {}
    
    # Initialize chat engine
    try:
        chat_engine = ChatEngine(ml_models)
        logger.info("Chat engine initialized")
    except Exception as e:
        logger.error(f"Failed to initialize chat engine: {e}")
    
    # Start MQTT service
    try:
        mqtt_service.start()
        logger.info("MQTT service started")
    except Exception as e:
        logger.error(f"Failed to start MQTT service: {e}")

@api_router.get("/")
async def root():
    return {"message": "AgriAdvisor API is running"}

@api_router.get("/health", response_model=HealthCheck)
async def health_check():
    """Check system health"""
    return {
        "status": "ok",
        "models_loaded": bool(ml_models),
        "mqtt_connected": mqtt_service.is_connected()
    }

@api_router.post("/predict/crop", response_model=PredictionResult)
async def predict_crop_endpoint(request: CropPredictRequest):
    """Predict crop recommendation"""
    try:
        if not ml_models:
            raise HTTPException(status_code=503, detail="ML models not loaded")
        
        result = predict_crop(
            request.N, request.P, request.K,
            request.temperature, request.humidity,
            request.ph, request.rainfall,
            ml_models['crop_model'],
            ml_models['crop_scaler']
        )
        
        return PredictionResult(
            crop=result['crop'],
            confidence=result['confidence'],
            top_3_predictions=result['top_3']
        )
    except Exception as e:
        logger.error(f"Crop prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/predict/fertilizer", response_model=PredictionResult)
async def predict_fertilizer_endpoint(request: FertilizerPredictRequest):
    """Predict fertilizer recommendation"""
    try:
        if not ml_models:
            raise HTTPException(status_code=503, detail="ML models not loaded")
        
        result = predict_fertilizer(
            request.temperature, request.humidity, request.moisture,
            request.soil_type, request.crop_type,
            request.N, request.K, request.P,
            ml_models['fertilizer_model'],
            ml_models['fertilizer_scaler'],
            ml_models['fertilizer_encoders']
        )
        
        return PredictionResult(
            fertilizer=result['fertilizer'],
            confidence=result['confidence'],
            top_3_predictions=result['top_3']
        )
    except Exception as e:
        logger.error(f"Fertilizer prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """Chat with AI agricultural advisor"""
    try:
        if not chat_engine:
            raise HTTPException(status_code=503, detail="Chat engine not initialized")
        
        # Get latest sensor data if context not provided
        sensor_data = request.context
        if not sensor_data:
            latest = mqtt_service.get_latest_reading()
            if latest:
                sensor_data = latest
        
        # Get chat response
        response = await chat_engine.chat(
            request.message,
            sensor_data,
            request.session_id
        )
        
        # Store message in database
        async with async_session() as session:
            from datetime import datetime, timezone
            
            # Store user message
            user_msg = ChatMessage(
                session_id=request.session_id,
                timestamp=datetime.now(timezone.utc).isoformat(),
                role="user",
                content=request.message
            )
            session.add(user_msg)
            
            # Store assistant message
            assistant_msg = ChatMessage(
                session_id=request.session_id,
                timestamp=datetime.now(timezone.utc).isoformat(),
                role="assistant",
                content=response['reply']
            )
            session.add(assistant_msg)
            await session.commit()
        
        return ChatResponse(
            reply=response['reply'],
            predictions_used=response.get('predictions_used')
        )
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/sensor/latest", response_model=SensorReadingSchema)
async def get_latest_sensor():
    """Get latest sensor reading"""
    latest = mqtt_service.get_latest_reading()
    if not latest:
        raise HTTPException(status_code=404, detail="No sensor data available")
    return latest

@api_router.get("/sensor/external")
async def get_external_sensor():
    import urllib.request
    import json
    try:
        req = urllib.request.Request('https://themarkiot.com/ta_wemos_up/get_sensor.php', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as response:
            return json.loads(response.read().decode())
    except Exception as e:
        logger.error(f"External API error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/sensor/history", response_model=List[SensorReadingSchema])
async def get_sensor_history(limit: int = 100):
    """Get sensor reading history"""
    try:
        async with async_session() as session:
            result = await session.execute(
                select(SensorReading)
                .order_by(desc(SensorReading.id))
                .limit(limit)
            )
            readings = result.scalars().all()
            
            return [
                SensorReadingSchema(
                    timestamp=r.timestamp,
                    N=r.N,
                    P=r.P,
                    K=r.K,
                    temperature=r.temperature,
                    humidity=r.humidity,
                    ph=r.ph,
                    rainfall=r.rainfall,
                    moisture=r.moisture,
                    soil_type=r.soil_type,
                    crop_type=r.crop_type
                )
                for r in readings
            ]
    except Exception as e:
        logger.error(f"Error fetching sensor history: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down AgriAdvisor backend...")
