import os
import sys
from pathlib import Path
from typing import Dict, Any, Optional
import logging
import json
import re

# Add ml directory to path
sys.path.insert(0, str(Path(__file__).parent.parent / 'ml'))

try:
    import google.generativeai as genai
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False
    logging.warning("google.generativeai not available, using fallback responses")

from crop_model import predict_crop
from fertilizer_model import predict_fertilizer

logger = logging.getLogger(__name__)

class ChatEngine:
    def __init__(self, ml_models: Dict[str, Any]):
        self.crop_model = ml_models.get('crop_model')
        self.crop_scaler = ml_models.get('crop_scaler')
        self.fertilizer_model = ml_models.get('fertilizer_model')
        self.fertilizer_scaler = ml_models.get('fertilizer_scaler')
        self.fertilizer_encoders = ml_models.get('fertilizer_encoders')
        
        # Check for Gemini API key
        self.api_key = os.getenv('GEMINI_API_KEY', 'AIzaSyB-9gF5lJEt_sC2qPbPD4kZNEFAju2wWVo')
        self.use_llm = GENAI_AVAILABLE and self.api_key is not None
        
        if self.use_llm:
            logger.info("Chat engine initialized with Gemini support")
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-2.5-flash-lite')
        else:
            logger.info("Chat engine initialized with rule-based fallback")
            self.model = None
        
        # Load knowledge base
        self.knowledge = self._load_knowledge()
    
    def _load_knowledge(self) -> str:
        """Load agricultural knowledge from markdown file"""
        try:
            knowledge_path = Path(__file__).parent.parent / 'knowledge' / 'agri_knowledge.md'
            with open(knowledge_path, 'r') as f:
                return f.read()
        except Exception as e:
            logger.error(f"Error loading knowledge base: {e}")
            return ""
    
    def _detect_intent(self, message: str) -> str:
        """Detect user intent from message"""
        message_lower = message.lower()
        
        if any(word in message_lower for word in ['crop', 'grow', 'plant', 'cultivate', 'which crop']):
            return 'crop_recommendation'
        elif any(word in message_lower for word in ['fertilizer', 'fertiliser', 'nutrient', 'npk']):
            return 'fertilizer_recommendation'
        else:
            return 'general'
    
    def _search_knowledge(self, query: str) -> str:
        """Simple keyword-based search in knowledge base"""
        query_lower = query.lower()
        lines = self.knowledge.split('\n')
        
        relevant_sections = []
        current_section = []
        
        for line in lines:
            if line.startswith('### Q:'):
                if current_section:
                    # Check if any keyword from query appears in this section
                    section_text = ' '.join(current_section).lower()
                    query_words = query_lower.split()
                    if any(word in section_text for word in query_words if len(word) > 3):
                        relevant_sections.extend(current_section)
                current_section = [line]
            elif line.startswith('### A:') or line.strip():
                current_section.append(line)
        
        return '\n'.join(relevant_sections[:500])  # Limit to first 500 chars
    
    def _generate_crop_response(self, sensor_data: Dict, prediction: Dict) -> str:
        """Generate template response for crop recommendation"""
        crop = prediction['crop']
        confidence = prediction['confidence'] * 100
        top_3 = prediction['top_3']
        
        response = f"Based on your current soil readings:\n"
        response += f"- Nitrogen: {sensor_data.get('N', 'N/A')}\n"
        response += f"- Phosphorus: {sensor_data.get('P', 'N/A')}\n"
        response += f"- Potassium: {sensor_data.get('K', 'N/A')}\n"
        response += f"- pH: {sensor_data.get('ph', 'N/A')}\n"
        response += f"- Temperature: {sensor_data.get('temperature', 'N/A')}°C\n"
        response += f"- Humidity: {sensor_data.get('humidity', 'N/A')}%\n"
        response += f"- Rainfall: {sensor_data.get('rainfall', 'N/A')}mm\n\n"
        response += f"I recommend **{crop.upper()}** with {confidence:.1f}% confidence.\n\n"
        
        if len(top_3) > 1:
            response += "Other suitable options:\n"
            for i, pred in enumerate(top_3[1:], 1):
                response += f"{i}. {pred['crop'].capitalize()} ({pred['confidence']*100:.1f}%)\n"
        
        return response
    
    def _generate_fertilizer_response(self, sensor_data: Dict, prediction: Dict) -> str:
        """Generate template response for fertilizer recommendation"""
        fertilizer = prediction['fertilizer']
        confidence = prediction['confidence'] * 100
        top_3 = prediction['top_3']
        
        response = f"For your {sensor_data.get('soil_type', 'soil')} growing {sensor_data.get('crop_type', 'crop')}:\n\n"
        response += f"Current nutrient levels:\n"
        response += f"- Nitrogen (N): {sensor_data.get('N', 'N/A')}\n"
        response += f"- Phosphorus (P): {sensor_data.get('P', 'N/A')}\n"
        response += f"- Potassium (K): {sensor_data.get('K', 'N/A')}\n\n"
        response += f"I recommend **{fertilizer}** with {confidence:.1f}% confidence.\n\n"
        
        if len(top_3) > 1:
            response += "Alternative options:\n"
            for i, pred in enumerate(top_3[1:], 1):
                response += f"{i}. {pred['fertilizer']} ({pred['confidence']*100:.1f}%)\n"
        
        return response
    
    async def chat(self, message: str, sensor_data: Optional[Dict] = None, session_id: str = "default") -> Dict:
        """Process chat message and return response"""
        try:
            intent = self._detect_intent(message)
            predictions_used = {}
            
            # Handle crop recommendation
            if intent == 'crop_recommendation' and sensor_data:
                try:
                    prediction = predict_crop(
                        sensor_data.get('N', 0),
                        sensor_data.get('P', 0),
                        sensor_data.get('K', 0),
                        sensor_data.get('temperature', 25),
                        sensor_data.get('humidity', 70),
                        sensor_data.get('ph', 7),
                        sensor_data.get('rainfall', 200),
                        self.crop_model,
                        self.crop_scaler
                    )
                    predictions_used['crop'] = prediction
                    
                    if not self.use_llm:
                        return {
                            "reply": self._generate_crop_response(sensor_data, prediction),
                            "predictions_used": predictions_used
                        }
                except Exception as e:
                    logger.error(f"Crop prediction error: {e}")
            
            # Handle fertilizer recommendation
            elif intent == 'fertilizer_recommendation' and sensor_data:
                try:
                    prediction = predict_fertilizer(
                        sensor_data.get('temperature', 25),
                        sensor_data.get('humidity', 70),
                        sensor_data.get('moisture', 40),
                        sensor_data.get('soil_type', 'Loamy'),
                        sensor_data.get('crop_type', 'Wheat'),
                        sensor_data.get('N', 0),
                        sensor_data.get('K', 0),
                        sensor_data.get('P', 0),
                        self.fertilizer_model,
                        self.fertilizer_scaler,
                        self.fertilizer_encoders
                    )
                    predictions_used['fertilizer'] = prediction
                    
                    if not self.use_llm:
                        return {
                            "reply": self._generate_fertilizer_response(sensor_data, prediction),
                            "predictions_used": predictions_used
                        }
                except Exception as e:
                    logger.error(f"Fertilizer prediction error: {e}")
            
            # Use LLM if available
            if self.use_llm:
                try:
                    # Build context
                    context = "You are an expert agricultural advisor.\n\n"
                    
                    if sensor_data:
                        context += "Current sensor readings:\n"
                        context += json.dumps(sensor_data, indent=2) + "\n\n"
                    
                    if predictions_used:
                        context += "ML Predictions:\n"
                        context += json.dumps(predictions_used, indent=2) + "\n\n"
                    
                    # Search knowledge base
                    relevant_knowledge = self._search_knowledge(message)
                    if relevant_knowledge:
                        context += "Relevant knowledge:\n" + relevant_knowledge + "\n\n"
                    
                    prompt = f"System: {context} Provide helpful, accurate agricultural advice based on the data and knowledge provided.\n\nUser: {message}"
                    
                    response = await self.model.generate_content_async(prompt)
                    
                    return {
                        "reply": response.text,
                        "predictions_used": predictions_used
                    }
                except Exception as e:
                    logger.error(f"LLM error: {e}")
                    return {
                        "reply": f"LLM Error: {e}\n\nPlease check your Gemini API key and quota.",
                        "predictions_used": {}
                    }
            
            # Rule-based fallback for general questions
            relevant_knowledge = self._search_knowledge(message)
            if relevant_knowledge:
                return {
                    "reply": relevant_knowledge,
                    "predictions_used": predictions_used
                }
            else:
                return {
                    "reply": "I'm here to help with agricultural advice! You can ask me about:\n- Which crop to grow based on your soil conditions\n- Which fertilizer to use\n- Soil types and their characteristics\n- NPK nutrients and their roles\n- Crop-specific requirements\n\nWhat would you like to know?",
                    "predictions_used": predictions_used
                }
        
        except Exception as e:
            logger.error(f"Chat error: {e}")
            return {
                "reply": "I apologize, but I encountered an error processing your question. Please try again.",
                "predictions_used": {}
            }