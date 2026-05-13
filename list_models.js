require('dotenv').config();
const axios = require('axios');

async function test() {
    const key = process.env.OPENROUTER_API_KEY;
    try {
        console.log("Fetching free models from OpenRouter...");
        const response = await axios.get('https://openrouter.ai/api/v1/models', {
            headers: { 'Authorization': `Bearer ${key}` }
        });
        const freeModels = response.data.data.filter(m => m.id.includes(':free')).map(m => m.id);
        console.log("All Free Models:", freeModels);
    } catch (err) {
        console.error("Error:", err.message);
    }
}

test();
