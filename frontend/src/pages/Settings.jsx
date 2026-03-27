import { useState } from 'react';
import { Server, Activity, Database } from 'lucide-react';

export const Settings = () => {
  const [mqttBroker, setMqttBroker] = useState('broker.hivemq.com');
  const [mqttPort, setMqttPort] = useState('1883');
  const [mqttTopic, setMqttTopic] = useState('agri/sensors/12345');
  const [refreshInterval, setRefreshInterval] = useState(5);

  const handleSave = () => {
    localStorage.setItem('mqtt_broker', mqttBroker);
    localStorage.setItem('mqtt_port', mqttPort);
    localStorage.setItem('mqtt_topic', mqttTopic);
    localStorage.setItem('refresh_interval', refreshInterval.toString());
    alert('Settings saved! Please refresh the page for changes to take effect.');
  };

  return (
    <div className="p-6 sm:p-8 lg:p-12" data-testid="settings-page">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="text-4xl sm:text-5xl tracking-tighter font-medium text-[#1A1D1A] mb-2"
          style={{ fontFamily: 'Cabinet Grotesk' }}
        >
          Settings
        </h1>
        <p className="text-base leading-relaxed text-[#5C625A]">
          Configure your AgriAdvisor application
        </p>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* MQTT Configuration */}
        <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-[#2D5A27]/10 rounded-lg flex items-center justify-center">
              <Server className="w-5 h-5 text-[#2D5A27]" strokeWidth={1.5} />
            </div>
            <div>
              <h2
                className="text-xl font-medium text-[#1A1D1A]"
                style={{ fontFamily: 'Cabinet Grotesk' }}
              >
                MQTT Configuration
              </h2>
              <p className="text-sm text-[#8A9188]">Configure your MQTT broker connection</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D1A] mb-2">
                Broker URL
              </label>
              <input
                type="text"
                value={mqttBroker}
                onChange={(e) => setMqttBroker(e.target.value)}
                placeholder="test.mosquitto.org"
                className="w-full bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#8A9A86]/30 focus:border-[#2D5A27] outline-none transition-all"
                data-testid="mqtt-broker-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1A1D1A] mb-2">
                  Port
                </label>
                <input
                  type="text"
                  value={mqttPort}
                  onChange={(e) => setMqttPort(e.target.value)}
                  placeholder="1883"
                  className="w-full bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#8A9A86]/30 focus:border-[#2D5A27] outline-none transition-all"
                  data-testid="mqtt-port-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1D1A] mb-2">
                  Topic
                </label>
                <input
                  type="text"
                  value={mqttTopic}
                  onChange={(e) => setMqttTopic(e.target.value)}
                  placeholder="agri/sensors"
                  className="w-full bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#8A9A86]/30 focus:border-[#2D5A27] outline-none transition-all"
                  data-testid="mqtt-topic-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Application Settings */}
        <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-[#7E9AA6]/10 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-[#7E9AA6]" strokeWidth={1.5} />
            </div>
            <div>
              <h2
                className="text-xl font-medium text-[#1A1D1A]"
                style={{ fontFamily: 'Cabinet Grotesk' }}
              >
                Application Settings
              </h2>
              <p className="text-sm text-[#8A9188]">Customize your app experience</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D1A] mb-2">
                Sensor Refresh Interval (seconds)
              </label>
              <input
                type="number"
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(parseInt(e.target.value) || 5)}
                min="1"
                max="60"
                className="w-full bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#8A9A86]/30 focus:border-[#2D5A27] outline-none transition-all"
                data-testid="refresh-interval-input"
              />
              <p className="text-xs text-[#8A9188] mt-1">
                How often to fetch new sensor data (1-60 seconds)
              </p>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-[#C08A44]/10 rounded-lg flex items-center justify-center">
              <Database className="w-5 h-5 text-[#C08A44]" strokeWidth={1.5} />
            </div>
            <div>
              <h2
                className="text-xl font-medium text-[#1A1D1A]"
                style={{ fontFamily: 'Cabinet Grotesk' }}
              >
                System Information
              </h2>
              <p className="text-sm text-[#8A9188]">Application details</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-[#E5E3DB]">
              <span className="text-sm text-[#5C625A]">Application Version</span>
              <span className="text-sm font-medium text-[#1A1D1A]">1.0.0</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#E5E3DB]">
              <span className="text-sm text-[#5C625A]">Backend API</span>
              <span className="text-sm font-medium text-[#1A1D1A]">{process.env.REACT_APP_BACKEND_URL}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-[#5C625A]">ML Models</span>
              <span className="text-sm font-medium text-[#2D5A27]">Loaded</span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-[#2D5A27] text-white hover:bg-[#22441D] transition-colors rounded-lg px-6 py-3 font-medium"
          data-testid="save-settings-button"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
};