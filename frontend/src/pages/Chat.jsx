import { useState, useRef, useEffect } from 'react';
import { ChatBubble } from '../components/ChatBubble';
import { useChat } from '../hooks/useChat';
import { useSensorData } from '../hooks/useSensorData';
import { Send, Loader2, CheckCircle, AlertCircle, ChevronDown, ChevronUp, Cpu } from 'lucide-react';

export const Chat = () => {
  const [input, setInput] = useState('');
  const [isSensorPanelOpen, setIsSensorPanelOpen] = useState(false);
  const { messages, loading, sendMessage } = useChat();
  const { sensorData } = useSensorData();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    await sendMessage(input, sensorData);
    setInput('');
  };

  const suggestedQuestions = [
    'Which crop should I grow in my soil?',
    'What fertilizer should I use?',
    'Is my soil pH optimal for rice?',
    'What nutrients is my soil lacking?',
    'Explain the effect of nitrogen on crops',
  ];

  const handleSuggestionClick = (question) => {
    setInput(question);
  };

  return (
    <div className="flex flex-col h-screen" data-testid="chat-page">
      {/* Header */}
      <div className="border-b border-[#E5E3DB] bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-2xl sm:text-3xl tracking-tight font-medium text-[#1A1D1A] mb-1"
              style={{ fontFamily: 'Cabinet Grotesk' }}
            >
              Agricultural Advisor
            </h1>
            <p className="text-sm text-[#5C625A]">
              Ask me anything about crops, soil, and farming
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {sensorData ? (
              <>
                <CheckCircle className="w-4 h-4 text-[#2D5A27]" />
                <span className="text-sm text-[#2D5A27] font-medium" data-testid="sensor-status-connected">
                  Live Sensor Data Connected
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-[#C08A44]" />
                <span className="text-sm text-[#C08A44]" data-testid="sensor-status-disconnected">
                  No Sensor Data
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-[#F9F8F6]">
        {messages.length === 0 ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-[#2D5A27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-[#2D5A27]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
              </div>
              <h2
                className="text-xl font-medium text-[#1A1D1A] mb-2"
                style={{ fontFamily: 'Cabinet Grotesk' }}
              >
                Welcome to AgriAdvisor Chat
              </h2>
              <p className="text-base text-[#5C625A] mb-8">
                Get instant agricultural advice powered by AI and real-time sensor data
              </p>

              {/* Suggested Questions - Horizontal Scroll */}
              <div className="mt-8">
                <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-6">
                  Suggested Questions
                </p>
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                  {suggestedQuestions.map((question, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestionClick(question)}
                      className="flex-shrink-0 w-64 text-left bg-white border border-[#E5E3DB] rounded-xl p-5 hover:bg-[#F0EFEA] hover:border-[#8A9A86] transition-all hover:shadow-sm"
                      data-testid={`suggested-question-${idx}`}
                    >
                      <span className="text-sm leading-relaxed text-[#5C625A]">{question}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {messages.map((msg, idx) => (
              <ChatBubble
                key={idx}
                role={msg.role}
                content={msg.content}
                testId={`chat-message-${idx}`}
              />
            ))}
            {loading && (
              <div className="flex justify-start mb-6 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="bg-white border border-[#E5E3DB] rounded-2xl rounded-tl-sm px-6 py-4 flex items-center space-x-3 shadow-sm">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-[#2D5A27] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-[#2D5A27] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-[#2D5A27] rounded-full animate-bounce"></div>
                  </div>
                  <span className="text-xs font-medium text-[#8A9188] italic">Advisor is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Sensor Context Panel - Collapsible */}
      {sensorData && (
        <div className="bg-white border-t border-[#E5E3DB]">
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => setIsSensorPanelOpen(!isSensorPanelOpen)}
              className="w-full flex items-center justify-between py-2 px-6 text-[10px] uppercase tracking-widest font-bold text-[#8A9188] hover:bg-[#F9F8F6] transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Cpu className="w-3 h-3" />
                <span>Live Sensor Context ({isSensorPanelOpen ? 'Visible' : 'Hidden'})</span>
              </div>
              {isSensorPanelOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            </button>
            {isSensorPanelOpen && (
              <div className="px-6 pb-4 grid grid-cols-4 md:grid-cols-7 gap-2 animate-in slide-in-from-bottom-2 duration-300">
                {Object.entries(sensorData).filter(([k]) => ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'moisture'].includes(k)).map(([key, val]) => (
                  <div key={key} className="bg-[#F9F8F6] rounded-md p-2 border border-[#E5E3DB]">
                    <div className="text-[8px] uppercase text-[#8A9188] font-bold truncate">{key}</div>
                    <div className="text-xs font-medium text-[#1A1D1A]">{Number(val).toFixed(1)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-[#E5E3DB] bg-white p-6">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex space-x-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crops, fertilizers, soil conditions..."
              disabled={loading}
              className="flex-1 bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#8A9A86]/30 focus:border-[#2D5A27] outline-none transition-all"
              data-testid="chat-input"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-[#2D5A27] text-white hover:bg-[#22441D] transition-colors rounded-lg px-6 py-2.5 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="chat-send-button"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};