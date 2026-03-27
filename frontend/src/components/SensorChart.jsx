import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const SensorChart = ({ data, selectedParams }) => {
  const colors = {
    N: '#8A9A86',
    P: '#D35400',
    K: '#C08A44',
    temperature: '#7E9AA6',
    humidity: '#2D5A27',
    ph: '#8A9188',
  };

  return (
    <div className="bg-white border border-[#E5E3DB] rounded-xl p-6" data-testid="sensor-chart">
      <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-4">
        Sensor History
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DB" />
          <XAxis
            dataKey="time"
            stroke="#8A9188"
            style={{ fontSize: '12px' }}
          />
          <YAxis stroke="#8A9188" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E3DB',
              borderRadius: '8px',
              padding: '8px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          {selectedParams.includes('N') && (
            <Line type="monotone" dataKey="N" stroke={colors.N} strokeWidth={2} dot={false} />
          )}
          {selectedParams.includes('P') && (
            <Line type="monotone" dataKey="P" stroke={colors.P} strokeWidth={2} dot={false} />
          )}
          {selectedParams.includes('K') && (
            <Line type="monotone" dataKey="K" stroke={colors.K} strokeWidth={2} dot={false} />
          )}
          {selectedParams.includes('temperature') && (
            <Line type="monotone" dataKey="temperature" stroke={colors.temperature} strokeWidth={2} dot={false} />
          )}
          {selectedParams.includes('humidity') && (
            <Line type="monotone" dataKey="humidity" stroke={colors.humidity} strokeWidth={2} dot={false} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};