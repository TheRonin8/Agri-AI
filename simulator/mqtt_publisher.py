#!/usr/bin/env python3
"""MQTT Sensor Data Simulator for AgriAdvisor"""

import paho.mqtt.client as mqtt
import json
import random
import time
from datetime import datetime

# MQTT Configuration
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "agri/sensors/12345" # Changed topic slightly to avoid conflicts

# Soil types and crop types from dataset
SOIL_TYPES = ["Sandy", "Loamy", "Black", "Red", "Clayey"]
CROP_TYPES = ["rice", "maize", "wheat", "cotton", "chickpea", "kidneybeans", 
              "mungbean", "blackgram", "lentil", "banana", "mango", "grapes"]

def generate_sensor_data():
    """Generate realistic random sensor data"""
    return {
        "N": round(random.uniform(0, 140), 2),
        "P": round(random.uniform(5, 145), 2),
        "K": round(random.uniform(5, 205), 2),
        "temperature": round(random.uniform(10, 45), 2),
        "humidity": round(random.uniform(14, 100), 2),
        "ph": round(random.uniform(3.5, 9.5), 2),
        "rainfall": round(random.uniform(20, 300), 2),
        "moisture": round(random.uniform(15, 75), 2),
        "soil_type": random.choice(SOIL_TYPES),
        "crop_type": random.choice(CROP_TYPES)
    }

def on_connect(client, userdata, flags, rc, properties=None):
    if rc == 0:
        print(f"✓ Connected to MQTT broker at {BROKER}:{PORT}")
        print(f"✓ Publishing to topic: {TOPIC}")
        print("-" * 60)
    else:
        print(f"✗ Connection failed with code {rc}")

def on_publish(client, userdata, mid, rc=None, properties=None):
    pass  # Silent publish confirmation

def main():
    print("\n" + "="*60)
    print(" "*15 + "AgriAdvisor MQTT Simulator")
    print("="*60 + "\n")
    
    # Create MQTT client
    client = mqtt.Client(client_id="agri_simulator")
    client.on_connect = on_connect
    client.on_publish = on_publish
    
    try:
        # Connect to broker
        client.connect(BROKER, PORT, keepalive=60)
        client.loop_start()
        
        time.sleep(2)  # Wait for connection
        
        print("Publishing sensor data every 5 seconds...")
        print("Press Ctrl+C to stop\n")
        
        while True:
            # Generate and publish data
            data = generate_sensor_data()
            payload = json.dumps(data)
            
            result = client.publish(TOPIC, payload, qos=1)
            
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                timestamp = datetime.now().strftime("%H:%M:%S")
                print(f"[{timestamp}] Published: N={data['N']:.1f}, P={data['P']:.1f}, K={data['K']:.1f}, "
                      f"Temp={data['temperature']:.1f}°C, pH={data['ph']:.1f}, "
                      f"Soil={data['soil_type']}")
            else:
                print(f"✗ Publish failed with code {result.rc}")
            
            time.sleep(5)
    
    except KeyboardInterrupt:
        print("\n\nStopping simulator...")
        client.loop_stop()
        client.disconnect()
        print("Disconnected. Goodbye!")
    
    except Exception as e:
        print(f"\n✗ Error: {e}")
        client.loop_stop()
        client.disconnect()

if __name__ == "__main__":
    main()
