const { GoogleGenerativeAI } = require("@google/generative-ai");
const { SYSTEM_PROMPT } = require('./prompts');

class GenAiService {
  constructor() {
    this.geminiKey = process.env.GEMINI_API_KEY;
    
    if (this.geminiKey) {
      this.genAI = new GoogleGenerativeAI(this.geminiKey);
      this.model = this.genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: SYSTEM_PROMPT
      });
      console.log('[Gen AI] Mode: Direct Gemini');
    } else {
      console.warn('[Gen AI] No GEMINI_API_KEY found in .env');
    }
    this.conversationHistory = new Map();
  }

  async generateContent(userId, prompt) {
    if (!this.geminiKey) {
      return { message: "AI Chat is temporarily unavailable. Please check configuration!" };
    }

    try {
      const result = await this.model.generateContent(prompt);
      return { message: result.response.text() };
    } catch (error) {
      console.error('[Gen AI Direct Error]:', error.message);
      if (error.message.includes('429') || error.message.includes('quota')) {
        return { message: "AI Chat is at capacity. Please try again in 30 seconds!" };
      }
      return { message: "An error occurred while generating content. Please try again later." };
    }
  }
}

module.exports = new GenAiService();
