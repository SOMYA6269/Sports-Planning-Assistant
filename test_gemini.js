require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function test() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        console.log("No GEMINI_API_KEY found");
        return;
    }
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    try {
        console.log("Testing Gemini 2.0 Flash...");
        const result = await model.generateContent("Say hello");
        console.log("Success:", result.response.text());
    } catch (err) {
        console.error("Gemini Error:", err.message);
        if (err.response) {
            console.error("Status:", err.status);
            console.error("Data:", JSON.stringify(err.response, null, 2));
        }
    }
}

test();
