import { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const BASE_URL = BACKEND_URL.startsWith('http') ? BACKEND_URL : `https://${BACKEND_URL}`;
const API = `${BASE_URL}/api`;

export const useSensorData = (refreshInterval = 5000) => {
  const [sensorData, setSensorData] = useState(null);
  const [sensorHistory, setSensorHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLatestSensor = async () => {
    try {
      let apiData = {};
      try {
        const apiResponse = await axios.get(`${API}/sensor/external`);
        const d = apiResponse.data;
        if (d && d.sensor === "NPK_Node") {
          apiData = {
            light: parseFloat(d.value1) || 0,
            moisture: parseFloat(d.value2) || 0,
            soil_salt: parseFloat(d.value3) || 0,
            batt_per: parseFloat(d.value4) || 0,
            temperature: parseFloat(d.value5) || 0,
            humidity: parseFloat(d.value6) || 0,
            soil_temp: parseFloat(d.value7) || 0,
            N: parseFloat(d.value8) || 0,
            P: parseFloat(d.value9) || 0,
            K: parseFloat(d.value10) || 0,
            ph: 7.0,
            rainfall: 100,
          };
        }
      } catch (err) {
        console.warn('New API fetch error:', err);
      }

      if (Object.keys(apiData).length > 0) {
        setSensorData(apiData);
        setError(null);
      } else {
        setError('No sensor data available');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSensorHistory = async (limit = 50) => {
    try {
      const response = await axios.get(`${API}/sensor/history?limit=${limit}`);
      const formattedData = response.data.reverse().map((reading, idx) => ({
        time: idx.toString(),
        N: reading.N,
        P: reading.P,
        K: reading.K,
        temperature: reading.temperature,
        humidity: reading.humidity,
        ph: reading.ph,
        rainfall: reading.rainfall,
      }));
      setSensorHistory(formattedData);
    } catch (err) {
      console.error('Error fetching sensor history:', err);
    }
  };

  useEffect(() => {
    fetchLatestSensor();
    fetchSensorHistory();

    const interval = setInterval(() => {
      fetchLatestSensor();
      fetchSensorHistory();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval]);

  return { sensorData, sensorHistory, loading, error, refetch: fetchLatestSensor };
};