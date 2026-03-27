from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    client_name: str
    timestamp: datetime

class StatusCheckCreate(BaseModel):
    client_name: str

class CropPredictRequest(BaseModel):
    N: float = Field(..., ge=0, le=150)
    P: float = Field(..., ge=0, le=150)
    K: float = Field(..., ge=0, le=210)
    temperature: float = Field(..., ge=-10, le=50)
    humidity: float = Field(..., ge=0, le=100)
    ph: float = Field(..., ge=0, le=14)
    rainfall: float = Field(..., ge=0, le=500)

class PredictionResult(BaseModel):
    crop: Optional[str] = None
    fertilizer: Optional[str] = None
    confidence: float
    top_3_predictions: List[Dict[str, Any]]

class FertilizerPredictRequest(BaseModel):
    temperature: float = Field(..., ge=-10, le=50)
    humidity: float = Field(..., ge=0, le=100)
    moisture: float = Field(..., ge=0, le=100)
    soil_type: str
    crop_type: str
    N: float = Field(..., ge=0, le=150)
    K: float = Field(..., ge=0, le=150)
    P: float = Field(..., ge=0, le=150)

class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None
    session_id: Optional[str] = "default"

class ChatResponse(BaseModel):
    reply: str
    sources: Optional[List[str]] = None
    predictions_used: Optional[Dict[str, Any]] = None

class SensorReading(BaseModel):
    timestamp: str
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float
    moisture: Optional[float] = None
    soil_type: Optional[str] = None
    crop_type: Optional[str] = None

class HealthCheck(BaseModel):
    status: str
    models_loaded: bool
    mqtt_connected: bool