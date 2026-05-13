const axios = require('axios');

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = process.env.FREE_CRICKET_API_HOST || 'cricket-api-free-data.p.rapidapi.com';
const BASE_URL = `https://${RAPIDAPI_HOST}`;

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST,
        'Content-Type': 'application/json'
    },
    timeout: 15000
});

/**
 * Fetch cricket players for a specific team
 * @param {string} teamId - The unique ID of the team
 */
async function getCricketPlayers(teamId) {
    if (!teamId) throw new Error('teamId is required');
    try {
        console.log(`🏏 [Free Cricket API] Fetching players for team ${teamId}...`);
        const response = await api.get('/cricket-players', {
            params: { teamid: teamId }
        });
        return response.data;
    } catch (error) {
        console.error(`🏏 [Free Cricket API] Error fetching players:`, error.message);
        return { success: False, error: error.message, players: [] };
    }
}

/**
 * Fetch player info by player ID
 * @param {string} playerId 
 */
async function getPlayerInfo(playerId) {
    if (!playerId) throw new Error('playerId is required');
    try {
        const response = await api.get('/player-info', {
            params: { playerid: playerId }
        });
        return response.data;
    } catch (error) {
        console.error(`🏏 [Free Cricket API] Error fetching player info:`, error.message);
        return null;
    }
}

module.exports = {
    getCricketPlayers,
    getPlayerInfo
};
