from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import String, Float, Text, DateTime
from datetime import datetime
import os

# SQLite async database URL
DATABASE_URL = "sqlite+aiosqlite:///./agri.db"

# Create async engine
engine = create_async_engine(DATABASE_URL, echo=False)

# Create async session factory
async_session = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

class Base(DeclarativeBase):
    pass

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    timestamp: Mapped[str] = mapped_column(String(50))
    N: Mapped[float] = mapped_column(Float)
    P: Mapped[float] = mapped_column(Float)
    K: Mapped[float] = mapped_column(Float)
    temperature: Mapped[float] = mapped_column(Float)
    humidity: Mapped[float] = mapped_column(Float)
    ph: Mapped[float] = mapped_column(Float)
    rainfall: Mapped[float] = mapped_column(Float)
    moisture: Mapped[float] = mapped_column(Float, nullable=True)
    soil_type: Mapped[str] = mapped_column(String(50), nullable=True)
    crop_type: Mapped[str] = mapped_column(String(50), nullable=True)

class Prediction(Base):
    __tablename__ = "predictions"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    timestamp: Mapped[str] = mapped_column(String(50))
    prediction_type: Mapped[str] = mapped_column(String(20))  # 'crop' or 'fertilizer'
    input_data: Mapped[str] = mapped_column(Text)  # JSON string
    result: Mapped[str] = mapped_column(String(100))
    confidence: Mapped[float] = mapped_column(Float)

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(String(100))
    timestamp: Mapped[str] = mapped_column(String(50))
    role: Mapped[str] = mapped_column(String(20))  # 'user' or 'assistant'
    content: Mapped[str] = mapped_column(Text)

# Initialize database
async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)