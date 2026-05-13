require('dotenv').config({ path: 'f:/final/backend/.env' });
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log("Using API Key:", apiKey.substring(0, 5) + "...");
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const result = await model.generateContent("Say hello and confirm you are working.");
    console.log("AI Response:", result.response.text());
  } catch (err) {
    console.error("AI Error:", err.message);
  }
}

testAI();
