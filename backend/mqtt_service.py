import paho.mqtt.client as mqtt
import json
import threading
from datetime import datetime, timezone
import os
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from database import async_session, SensorReading
import asyncio

logger = logging.getLogger(__name__)

class MQTTService:
    def __init__(self):
        self.broker = os.getenv('MQTT_BROKER', 'broker.hivemq.com')
        self.port = int(os.getenv('MQTT_PORT', '1883'))
        self.topic = os.getenv('MQTT_TOPIC', 'agri/sensors/12345')
        self.client = mqtt.Client(client_id="agri_advisor_backend", protocol=mqtt.MQTTv311)
        self.latest_reading = {}
        self.connected = False
        
        # Setup callbacks
        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message
        self.client.on_disconnect = self.on_disconnect
        
    def on_connect(self, client, userdata, flags, rc, properties=None):
        if rc == 0:
            logger.info(f"Connected to MQTT broker at {self.broker}:{self.port}")
            self.connected = True
            client.subscribe(self.topic)
            logger.info(f"Subscribed to topic: {self.topic}")
        else:
            logger.error(f"Failed to connect to MQTT broker, return code {rc}")
            self.connected = False
    
    def on_disconnect(self, client, userdata, rc, properties=None):
        self.connected = False
        logger.warning(f"Disconnected from MQTT broker with return code {rc}")
        
    def on_message(self, client, userdata, msg):
        try:
            payload = json.loads(msg.payload.decode())
            payload['timestamp'] = datetime.now(timezone.utc).isoformat()
            self.latest_reading = payload
            
            logger.info(f"Received sensor data: N={payload.get('N')}, P={payload.get('P')}, K={payload.get('K')}, Temp={payload.get('temperature')}°C")
            
            # Store in database synchronously
            try:
                # Need to run taking care of existing event loops if any
                loop = asyncio.get_event_loop()
                if loop.is_running():
                    asyncio.run_coroutine_threadsafe(self.store_reading(payload), loop)
                else:
                    asyncio.run(self.store_reading(payload))
            except RuntimeError:
                asyncio.run(self.store_reading(payload))
        except Exception as e:
            logger.error(f"Error processing MQTT message: {e}")
    
    async def store_reading(self, data):
        try:
            async with async_session() as session:
                reading = SensorReading(
                    timestamp=data.get('timestamp'),
                    N=data.get('N'),
                    P=data.get('P'),
                    K=data.get('K'),
                    temperature=data.get('temperature'),
                    humidity=data.get('humidity'),
                    ph=data.get('ph'),
                    rainfall=data.get('rainfall'),
                    moisture=data.get('moisture'),
                    soil_type=data.get('soil_type'),
                    crop_type=data.get('crop_type')
                )
                session.add(reading)
                await session.commit()
        except Exception as e:
            logger.error(f"Error storing sensor reading: {e}")
    
    def start(self):
        """Start MQTT client in background thread"""
        def run():
            try:
                self.client.connect(self.broker, self.port, keepalive=60)
                self.client.loop_forever()
            except Exception as e:
                logger.error(f"MQTT connection error: {e}")
                self.connected = False
        
        thread = threading.Thread(target=run, daemon=True)
        thread.start()
        logger.info("MQTT service started in background thread")
    
    def get_latest_reading(self):
        return self.latest_reading if self.latest_reading else None
    
    def is_connected(self):
        return self.connected

# Global MQTT service instance
mqtt_service = MQTTService()