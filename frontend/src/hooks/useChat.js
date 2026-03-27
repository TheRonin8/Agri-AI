import { useState } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const BASE_URL = BACKEND_URL.startsWith('http') ? BACKEND_URL : `https://${BACKEND_URL}`;
const API = `${BASE_URL}/api`;

export const useChat = (sessionId = 'default') => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (message, context = null) => {
    try {
      setLoading(true);
      
      // Add user message
      const userMessage = { role: 'user', content: message };
      setMessages((prev) => [...prev, userMessage]);

      // Send to API
      const response = await axios.post(`${API}/chat`, {
        message,
        context,
        session_id: sessionId,
      });

      // Add assistant message
      const assistantMessage = {
        role: 'assistant',
        content: response.data.reply,
        predictions: response.data.predictions_used,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      return response.data;
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return { messages, loading, sendMessage, clearMessages };
};