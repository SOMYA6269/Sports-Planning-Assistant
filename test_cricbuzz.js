require('dotenv').config({ path: 'f:/final/backend/.env' });
const axios = require('axios');

async function testCricbuzz() {
  const apiKey = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_HOST || 'cricbuzz-cricket.p.rapidapi.com';
  console.log("Using RapidAPI Key:", apiKey.substring(0, 5) + "...");
  try {
    const response = await axios.get(`https://${host}/matches/v1/recent`, {
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': host
      }
    });
    console.log("Cricbuzz Response:", JSON.stringify(response.data).substring(0, 1000));
  } catch (err) {
    console.error("Cricbuzz Error:", err.message);
    if (err.response) console.log("Response data:", err.response.data);
  }
}

testCricbuzz();
