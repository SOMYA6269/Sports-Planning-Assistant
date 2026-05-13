const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

class GenAiService {
  constructor() {
    this.geminiKey = process.env.GEMINI_API_KEY;
    this.openrouterKey = process.env.OPENROUTER_API_KEY;
    this.conversationHistory = new Map();
    
    if (this.geminiKey) {
      this.genAI = new GoogleGenerativeAI(this.geminiKey);
      this.model = this.genAI.getGenerativeModel({
        model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      });
      console.log('[Gen AI Module] Initialized (Direct Gemini)');
    } else if (this.openrouterKey) {
      console.log('[Gen AI Module] Initialized (OpenRouter Fallback)');
    }
  }

  async generate(userId, prompt) {
    if (!this.geminiKey && !this.openrouterKey) {
      return { message: "AI services are not configured. Please add API keys to your .env" };
    }

    // Try Direct Gemini First
    if (this.geminiKey) {
      try {
        const result = await this.model.generateContent(prompt);
        return { 
          message: result.response.text(),
          framework: 'GenAI Module',
          model: 'gemini-2.0-flash'
        };
      } catch (error) {
        console.warn('[Gen AI Module] Gemini exhausted, falling back to OpenRouter...');
      }
    }

    // Fallback to OpenRouter Free
    if (this.openrouterKey) {
      try {
        const axios = require('axios');
        const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
          model: "google/gemini-2.0-flash-lite-preview-02-05:free",
          messages: [{ role: "user", content: prompt }]
        }, {
          headers: {
            "Authorization": `Bearer ${this.openrouterKey}`,
            "Content-Type": "application/json"
          },
          timeout: 10000
        });
        
        return {
          message: response.data.choices[0].message.content,
          framework: 'GenAI (OpenRouter Fallback)',
          model: 'Gemini 2.0 Flash Lite Free'
        };
      } catch (error) {
        console.error('[Gen AI Module Error]:', error.message);
      }
    }

    return { message: "The AI analyst is currently at peak capacity. Please try again in a moment!" };
  }
}

module.exports = new GenAiService();
