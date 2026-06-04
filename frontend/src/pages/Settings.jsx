import { useState } from 'react';
import { Server, Activity, Database, Check } from 'lucide-react';

export const Settings = () => {
  const [activeTab, setActiveTab] = useState('connection');
  const [mqttBroker, setMqttBroker] = useState('broker.hivemq.com');
  const [mqttPort, setMqttPort] = useState('1883');
  const [mqttTopic, setMqttTopic] = useState('agri/sensors/12345');
  const [refreshInterval, setRefreshInterval] = useState(5);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('mqtt_broker', mqttBroker);
    localStorage.setItem('mqtt_port', mqttPort);
    localStorage.setItem('mqtt_topic', mqttTopic);
    localStorage.setItem('refresh_interval', refreshInterval.toString());
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'connection', label: 'Connection', icon: Server },
    { id: 'application', label: 'Application', icon: Activity },
    { id: 'system', label: 'System', icon: Database },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F9F8F6]" data-testid="settings-page">
      {/* Settings Header with Background Backdrop */}
      <div className="relative h-48 bg-[#2D5A27] flex items-end px-8 pb-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-[-10%] right-[-5%] w-64 h-64 rounded-full bg-white blur-3xl"></div>
          <div className="absolute bottom-[-20%] left-[10%] w-96 h-96 rounded-full bg-white blur-3xl"></div>
        </div>
        <div className="relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1
            className="text-4xl font-medium text-white tracking-tight"
            style={{ fontFamily: 'Cabinet Grotesk' }}
          >
            Settings
          </h1>
          <p className="text-white/70 mt-1 max-w-md">
            Manage your hardware connections and application preferences
          </p>
        </div>
      </div>

      <div className="px-8 -mt-6 z-10 flex-1 flex flex-col">
        <div className="max-w-5xl w-full mx-auto bg-white border border-[#E5E3DB] rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row h-[600px]">
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 bg-[#F9F8F6] border-r border-[#E5E3DB] p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#2D5A27] shadow-sm ring-1 ring-[#2D5A27]/10 font-medium'
                    : 'text-[#5C625A] hover:bg-[#E5E3DB]/50'
                }`}
                aria-selected={activeTab === tab.id}
                role="tab"
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-[#2D5A27]' : 'text-[#8A9188]'}`} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 p-8 overflow-y-auto">
            {activeTab === 'connection' && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div>
                  <h3 className="text-xl font-medium text-[#1A1D1A] mb-1" style={{ fontFamily: 'Cabinet Grotesk' }}>Connection Settings</h3>
                  <p className="text-sm text-[#8A9188] mb-6">Hardware communication parameters</p>
                </div>

                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-[#8A9188] uppercase tracking-wider mb-2">MQTT Broker URL</label>
                    <input
                      type="text"
                      value={mqttBroker}
                      onChange={(e) => setMqttBroker(e.target.value)}
                      className="w-full bg-[#F9F8F6] border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#2D5A27]/10 focus:border-[#2D5A27] outline-none transition-all text-[#1A1D1A]"
                      data-testid="mqtt-broker-input"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-[#8A9188] uppercase tracking-wider mb-2">Port</label>
                      <input
                        type="text"
                        value={mqttPort}
                        onChange={(e) => setMqttPort(e.target.value)}
                        className="w-full bg-[#F9F8F6] border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#2D5A27]/10 focus:border-[#2D5A27] outline-none transition-all text-[#1A1D1A]"
                        data-testid="mqtt-port-input"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-[#8A9188] uppercase tracking-wider mb-2">Device Topic</label>
                      <input
                        type="text"
                        value={mqttTopic}
                        onChange={(e) => setMqttTopic(e.target.value)}
                        className="w-full bg-[#F9F8F6] border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#2D5A27]/10 focus:border-[#2D5A27] outline-none transition-all text-[#1A1D1A]"
                        data-testid="mqtt-topic-input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'application' && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div>
                  <h3 className="text-xl font-medium text-[#1A1D1A] mb-1" style={{ fontFamily: 'Cabinet Grotesk' }}>Application Settings</h3>
                  <p className="text-sm text-[#8A9188] mb-6">User interface and data polling preferences</p>
                </div>

                <div className="max-w-md">
                  <label className="block text-xs font-semibold text-[#8A9188] uppercase tracking-wider mb-2">Data Refresh Interval (seconds)</label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="1"
                      max="60"
                      value={refreshInterval}
                      onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                      className="flex-1 accent-[#2D5A27]"
                      data-testid="refresh-interval-input"
                    />
                    <span className="w-12 text-center font-medium text-[#1A1D1A] bg-[#F9F8F6] border border-[#E5E3DB] rounded-md py-1">
                      {refreshInterval}s
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#8A9188]">Shorter intervals increase CPU and network usage</p>
                </div>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div>
                  <h3 className="text-xl font-medium text-[#1A1D1A] mb-1" style={{ fontFamily: 'Cabinet Grotesk' }}>System Status</h3>
                  <p className="text-sm text-[#8A9188] mb-6">Application and environment information</p>
                </div>

                <div className="bg-[#F9F8F6] rounded-xl border border-[#E5E3DB] divide-y divide-[#E5E3DB]">
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-sm text-[#5C625A]">Version</span>
                    <span className="text-sm font-medium text-[#1A1D1A]">1.1.0-alpha</span>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-sm text-[#5C625A]">Environment</span>
                    <span className="px-2 py-0.5 bg-[#7E9AA6]/10 text-[#7E9AA6] text-[10px] font-bold uppercase rounded tracking-widest">Development</span>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-sm text-[#5C625A]">ML Service</span>
                    <span className="flex items-center text-[#2D5A27] text-sm font-medium">
                      <span className="w-2 h-2 bg-[#2D5A27] rounded-full mr-2 animate-pulse"></span>
                      Operational
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Fixed Bottom Action Bar */}
          <div className="p-6 border-t border-[#E5E3DB] bg-[#F9F8F6]/50 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saved}
              className={`flex items-center space-x-2 px-8 py-2.5 rounded-lg font-medium transition-all duration-300 ${
                saved
                  ? 'bg-[#2D5A27] text-white cursor-default'
                  : 'bg-[#1A1D1A] text-white hover:bg-black'
              }`}
              data-testid="save-settings-button"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Changes Saved</span>
                </>
              ) : (
                <span>Save Configuration</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};