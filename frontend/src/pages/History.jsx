import { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Calendar } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const History = () => {
  const [sensorHistory, setSensorHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/sensor/history?limit=100`);
      setSensorHistory(response.data);
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (sensorHistory.length === 0) return;

    const headers = ['Timestamp', 'N', 'P', 'K', 'Temperature', 'Humidity', 'pH', 'Rainfall', 'Moisture', 'Soil Type', 'Crop Type'];
    const csvContent = [
      headers.join(','),
      ...sensorHistory.map((row) =>
        [
          row.timestamp,
          row.N,
          row.P,
          row.K,
          row.temperature,
          row.humidity,
          row.ph,
          row.rainfall,
          row.moisture || '',
          row.soil_type || '',
          row.crop_type || '',
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sensor_history_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const formatDate = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return timestamp;
    }
  };

  return (
    <div className="p-6 sm:p-8 lg:p-12 animate-in fade-in slide-in-from-bottom-4 duration-700" data-testid="history-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-4xl sm:text-5xl tracking-tighter font-medium text-[#1A1D1A] mb-2"
              style={{ fontFamily: 'Cabinet Grotesk' }}
            >
              History & Logs
            </h1>
            <p className="text-base leading-relaxed text-[#5C625A]">
              View and export your sensor reading history
            </p>
          </div>
          <button
            onClick={exportToCSV}
            disabled={sensorHistory.length === 0}
            className="flex items-center space-x-2 bg-[#2D5A27] text-white hover:bg-[#22441D] transition-colors rounded-lg px-6 py-2.5 font-medium disabled:opacity-50"
            data-testid="export-csv-button"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Banner Image */}
      <div className="mb-8 rounded-xl overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1570033605458-4c432647d8bd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwzfHxhZ3JpY3VsdHVyZSUyMGZhcm0lMjBhZXJpYWx8ZW58MHx8fHwxNzc0NDY4ODM3fDA&ixlib=rb-4.1.0&q=85"
          alt="Farm aerial view"
          className="h-48 w-full object-cover"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E3DB] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <p className="text-[#8A9188]">Loading history...</p>
          </div>
        ) : sensorHistory.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-12 h-12 text-[#8A9188] mx-auto mb-4" />
            <p className="text-[#8A9188]">No sensor readings available yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="history-table">
              <thead className="bg-[#F9F8F6] border-b border-[#E5E3DB]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    N
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    P
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    K
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    Temp (°C)
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    Humidity
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    pH
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    Rainfall
                  </th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86]">
                    Soil Type
                  </th>
                </tr>
              </thead>
              <tbody>
                {sensorHistory.map((row, idx) => (
                  <tr key={idx} className="border-b border-[#E5E3DB] hover:bg-[#F9F8F6] transition-colors">
                    <td className="px-6 py-4 text-sm text-[#5C625A]">{formatDate(row.timestamp)}</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.N?.toFixed(1)}</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.P?.toFixed(1)}</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.K?.toFixed(1)}</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.temperature?.toFixed(1)}</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.humidity?.toFixed(1)}%</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.ph?.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-[#1A1D1A] font-medium">{row.rainfall?.toFixed(1)}</td>
                    <td className="px-6 py-4 text-sm text-[#5C625A]">{row.soil_type || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};