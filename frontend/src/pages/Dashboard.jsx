import { useState, useEffect } from 'react';
import { SensorCard } from '../components/SensorCard';
import { PredictionCard } from '../components/PredictionCard';
import { SensorChart } from '../components/SensorChart';
import { useSensorData } from '../hooks/useSensorData';
import axios from 'axios';
import {
  Droplets,
  Thermometer,
  Wind,
  FlaskConical,
  Cloud,
  Zap,
  Leaf,
  Activity,
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const BASE_URL = BACKEND_URL ? (BACKEND_URL.startsWith('http') ? BACKEND_URL : `https://${BACKEND_URL}`) : 'http://localhost:8000';
const API = `${BASE_URL}/api`;

export const Dashboard = () => {
  const { sensorData, sensorHistory, loading } = useSensorData(5000);
  const [cropPrediction, setCropPrediction] = useState(null);
  const [fertilizerPrediction, setFertilizerPrediction] = useState(null);
  const [selectedParams, setSelectedParams] = useState(['N', 'P', 'K', 'temperature']);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    if (sensorData) {
      predictCrop();
      predictFertilizer();
      setLastUpdated(new Date().toLocaleTimeString());
    }
  }, [sensorData]);

  const predictCrop = async () => {
    if (!sensorData) return;
    try {
      const response = await axios.post(`${API}/predict/crop`, {
        N: sensorData.N,
        P: sensorData.P,
        K: sensorData.K,
        temperature: sensorData.temperature,
        humidity: sensorData.humidity,
        ph: sensorData.ph,
        rainfall: sensorData.rainfall,
      });
      setCropPrediction(response.data);
    } catch (err) {
      console.error('Crop prediction error:', err);
    }
  };

  const predictFertilizer = async () => {
    if (!sensorData) return;
    try {
      const response = await axios.post(`${API}/predict/fertilizer`, {
        temperature: sensorData.temperature,
        humidity: sensorData.humidity,
        moisture: sensorData.moisture || 40,
        soil_type: sensorData.soil_type || 'Loamy',
        crop_type: sensorData.crop_type || 'Wheat',
        N: sensorData.N,
        K: sensorData.K,
        P: sensorData.P,
      });
      setFertilizerPrediction(response.data);
    } catch (err) {
      console.error('Fertilizer prediction error:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 text-[#2D5A27] animate-pulse mx-auto mb-4" />
          <p className="text-[#8A9188]">Loading sensor data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 lg:p-12 space-y-8 animate-in" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1
              className="text-4xl sm:text-5xl tracking-tighter font-medium text-[#1A1D1A]"
              style={{ fontFamily: 'Cabinet Grotesk' }}
            >
              Dashboard
            </h1>
            <span className="bg-[#8A9A86]/20 text-[#2D5A27] px-2.5 py-0.5 rounded-full text-xs font-medium border border-[#8A9A86]/30">
              System Healthy
            </span>
          </div>
          <p className="text-base leading-relaxed text-[#5C625A]">
            Real-time monitoring of your agricultural sensors
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
            Last Updated
          </p>
          <p className="text-sm font-medium text-[#1A1D1A]">{lastUpdated}</p>
        </div>
      </div>

      {/* Live Sensor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <SensorCard
          label="Nitrogen"
          value={sensorData?.N}
          unit="mg/kg"
          trend="up"
          color="#8A9A86"
          icon={Leaf}
          testId="sensor-nitrogen"
        />
        <SensorCard
          label="Phosphorus"
          value={sensorData?.P}
          unit="mg/kg"
          trend="neutral"
          color="#D35400"
          icon={FlaskConical}
          testId="sensor-phosphorus"
        />
        <SensorCard
          label="Potassium"
          value={sensorData?.K}
          unit="mg/kg"
          trend="up"
          color="#C08A44"
          icon={Zap}
          testId="sensor-potassium"
        />
        <SensorCard
          label="Temperature"
          value={sensorData?.temperature}
          unit="°C"
          trend="neutral"
          color="#7E9AA6"
          icon={Thermometer}
          testId="sensor-temperature"
        />
        <SensorCard
          label="Humidity"
          value={sensorData?.humidity}
          unit="%"
          trend="down"
          color="#2D5A27"
          icon={Droplets}
          testId="sensor-humidity"
        />
        <SensorCard
          label="pH Level"
          value={sensorData?.ph}
          unit="pH"
          trend="neutral"
          color="#8A9188"
          icon={FlaskConical}
          testId="sensor-ph"
        />
        <SensorCard
          label="Rainfall"
          value={sensorData?.rainfall}
          unit="mm"
          trend="up"
          color="#7E9AA6"
          icon={Cloud}
          testId="sensor-rainfall"
        />
        <SensorCard
          label="Moisture"
          value={sensorData?.moisture}
          unit="%"
          trend="neutral"
          color="#2D5A27"
          icon={Wind}
          testId="sensor-moisture"
        />
        <SensorCard
          label="Light Level"
          value={sensorData?.light}
          unit="lx"
          trend="neutral"
          color="#E67E22"
          icon={Activity}
          testId="sensor-light"
        />
        <SensorCard
          label="Soil Salt"
          value={sensorData?.soil_salt}
          unit="ppm"
          trend="neutral"
          color="#95A5A6"
          icon={FlaskConical}
          testId="sensor-soil-salt"
        />
        <SensorCard
          label="Battery"
          value={sensorData?.batt_per}
          unit="%"
          trend="neutral"
          color="#27AE60"
          icon={Zap}
          testId="sensor-battery"
        />
        <SensorCard
          label="Soil Temp"
          value={sensorData?.soil_temp}
          unit="°C"
          trend="neutral"
          color="#D35400"
          icon={Thermometer}
          testId="sensor-soil-temp"
        />
      </div>

      {/* Quick Predictions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PredictionCard
          type="Crop"
          result={cropPrediction?.crop}
          confidence={cropPrediction?.confidence}
          alternatives={cropPrediction?.top_3_predictions}
          testId="crop-prediction-card"
        />
        <PredictionCard
          type="Fertilizer"
          result={fertilizerPrediction?.fertilizer}
          confidence={fertilizerPrediction?.confidence}
          alternatives={fertilizerPrediction?.top_3_predictions}
          testId="fertilizer-prediction-card"
        />
      </div>

      {/* Sensor History Chart */}
      {sensorHistory.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="text-2xl sm:text-3xl tracking-tight font-medium text-[#1A1D1A]"
              style={{ fontFamily: 'Cabinet Grotesk' }}
            >
              Sensor Trends
            </h2>
            <div className="flex space-x-2">
              {['N', 'P', 'K', 'temperature', 'humidity'].map((param) => (
                <button
                  key={param}
                  onClick={() =>
                    setSelectedParams((prev) =>
                      prev.includes(param)
                        ? prev.filter((p) => p !== param)
                        : [...prev, param]
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedParams.includes(param)
                      ? 'bg-[#2D5A27] text-white'
                      : 'bg-[#F0EFEA] text-[#5C625A] hover:bg-[#E5E3DB]'
                  }`}
                  data-testid={`toggle-param-${param}`}
                >
                  {param}
                </button>
              ))}
            </div>
          </div>
          <SensorChart data={sensorHistory} selectedParams={selectedParams} />
        </div>
      )}
    </div>
  );
};
