require('dotenv').config({ path: 'f:/final/backend/.env' });
const axios = require('axios');

async function dumpMatch() {
  const apiKey = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_HOST || 'cricbuzz-cricket.p.rapidapi.com';
  try {
    const response = await axios.get(`https://${host}/matches/v1/recent`, {
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': host
      }
    });
    const match = response.data.typeMatches[0].seriesMatches[0].seriesAdWrapper.matches[1]; // Get a completed one
    console.log(JSON.stringify(match, null, 2));
  } catch (err) {
    console.error("Error:", err.message);
  }
}

dumpMatch();
