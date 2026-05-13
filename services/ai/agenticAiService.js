const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { TOOL_DEFINITIONS, executeTool } = require('./tools');
const { SYSTEM_PROMPT } = require('./prompts');

class AgenticAiService {
  constructor() {
    this.geminiKey = process.env.GEMINI_API_KEY;
    
    if (this.geminiKey) {
      this.genAI = new GoogleGenerativeAI(this.geminiKey);
      this.model = this.genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ functionDeclarations: TOOL_DEFINITIONS }]
      });
      console.log('[Agentic AI] Mode: Direct Gemini (Agentic)');
    } else {
      console.warn('[Agentic AI] No GEMINI_API_KEY found in .env');
    }

    const PORT = process.env.PORT || 5001;
    this.internalBaseUrl = `http://127.0.0.1:${PORT}/api`;
    this.conversationHistory = new Map();
  }

  async chat(userId, message, retryCount = 0) {
    if (!this.geminiKey) {
      return { message: "Agentic AI services are temporarily unavailable." };
    }

    let history = this.conversationHistory.get(userId) || [];
    const chat = this.model.startChat({ history });

    try {
      console.log(`[Agentic AI] Processing request for user ${userId}: ${message}`);
      let result = await chat.sendMessage(message);
      let response = result.response;
      let calls = response.functionCalls();
      const toolsExecuted = [];

      // Handle tool calls loop
      while (calls && calls.length > 0) {
        console.log(`[Agentic AI] Executing ${calls.length} tools...`);
        const toolResults = await Promise.all(
          calls.map(async (call) => {
            toolsExecuted.push(call.name);
            console.log(`[Agentic AI] Tool Call: ${call.name}`, call.args);
            const data = await executeTool(call.name, call.args, this.internalBaseUrl);
            return { functionResponse: { name: call.name, response: { content: data } } };
          })
        );
        
        result = await chat.sendMessage(toolResults);
        response = result.response;
        calls = response.functionCalls();
      }

      const finalText = response.text();
      // Store history
      const updatedHistory = await chat.getHistory();
      this.conversationHistory.set(userId, updatedHistory.slice(-20)); 

      return { 
        message: finalText, 
        toolNames: [...new Set(toolsExecuted)],
        framework: 'Direct Gemini',
        model: 'gemini-2.5-flash'
      };
    } catch (error) {
      console.error('[Agentic AI Error]:', error.message);
      
      // Retry on transient fetch/network errors
      if ((error.message.includes('fetch failed') || error.message.includes('ETIMEDOUT') || error.message.includes('ENOTFOUND')) && retryCount < 2) {
        const delay = Math.pow(2, retryCount) * 2000;
        console.warn(`[Agentic AI] Network error. Retrying in ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
        return this.chat(userId, message, retryCount + 1);
      }

      if (error.message.includes('429') || error.message.includes('quota')) {
        return { message: "The AI analyst is currently at peak capacity. Please try again in 30 seconds!" };
      }
      return { message: "I encountered an error while analyzing the data. This might be a temporary network issue. Please try again in a moment." };
    }
  }
}

module.exports = new AgenticAiService();
