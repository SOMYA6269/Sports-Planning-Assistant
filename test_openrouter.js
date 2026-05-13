const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

const key = process.env.OPENROUTER_API_KEY;
console.log("Using Key:", key.substring(0, 10) + "...");

async function test() {
    try {
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'liquid/lfm-2.5-1.2b-thinking:free',
            messages: [{ role: 'user', content: 'hi' }]
        }, {
            headers: { 
                'Authorization': `Bearer ${key}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'ScoreHub Test'
            }
        });
        console.log("Success:", response.data.choices[0].message.content);
    } catch (err) {
        console.error("Error Status:", err.response?.status);
        console.error("Error Data:", JSON.stringify(err.response?.data, null, 2));
    }
}

test();
