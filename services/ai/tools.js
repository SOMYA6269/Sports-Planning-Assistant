const axios = require('axios');
const cheerio = require('cheerio');

const TOOL_DEFINITIONS = [
  {
    name: 'get_live_matches',
    description: 'Fetch all currently live cricket matches. Returns real-time scores, team names, and match status.',
    parameters: {
      type: 'object',
      properties: {
        sport: {
          type: 'string',
          description: 'Optional sport filter: "cricket".',
          enum: ['cricket']
        }
      }
    }
  },
  {
    name: 'get_upcoming_matches',
    description: 'Fetch upcoming scheduled cricket matches that haven\'t started yet.',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'get_match_details',
    description: 'Get detailed information about a specific match including scores, events, and timeline.',
    parameters: {
      type: 'object',
      properties: {
        matchId: {
          type: 'string',
          description: 'The unique match ID to look up.'
        }
      },
      required: ['matchId']
    }
  },
  {
    name: 'search_players',
    description: 'Search for cricket players by name.',
    parameters: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Player name to search for.'
        }
      },
      required: ['name']
    }
  },
  {
    name: 'web_search',
    description: 'Perform a real-time web search to find authentic cricket scores, news, and player details from across the internet. Use this when the internal API data is unavailable or outdated.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query (e.g. "IPL live score today", "Rohit Sharma recent stats").'
        }
      },
      required: ['query']
    }
  }
];

async function executeTool(toolName, args, internalBaseUrl) {
  try {
    console.log(`[AI Tool] Executing: ${toolName}`, args);
    let response;
    switch (toolName) {
      case 'get_live_matches':
        const liveResp = await axios.get(`${internalBaseUrl}/matches/live`, { timeout: 5000 });
        if (liveResp.data && liveResp.data.length === 0) {
          const upcoming = await axios.get(`${internalBaseUrl}/matches/upcoming`, { timeout: 5000 });
          return {
            status: 'no_live_matches',
            message: 'No matches are currently live. Here are upcoming matches:',
            matches: upcoming.data.slice(0, 5)
          };
        }
        return liveResp.data;
      case 'get_upcoming_matches':
        response = await axios.get(`${internalBaseUrl}/matches/upcoming`, { timeout: 5000 });
        return response.data;
      case 'get_match_details':
        response = await axios.get(`${internalBaseUrl}/matches/${args.matchId}`, { timeout: 5000 });
        return response.data;
      case 'search_players':
        response = await axios.get(`${internalBaseUrl}/players/search`, { params: { name: args.name }, timeout: 5000 });
        return response.data;
      case 'web_search':
        try {
          console.log(`[AI Search] Querying: ${args.query}`);
          const searchUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent(args.query)}`;
          const searchResp = await axios.get(searchUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' },
            timeout: 8000
          });
          const $ = cheerio.load(searchResp.data);
          let results = [];
          $('.result__body').slice(0, 5).each((i, el) => {
            results.push({
              title: $(el).find('.result__title').text().trim(),
              snippet: $(el).find('.result__snippet').text().trim(),
              link: $(el).find('.result__a').attr('href')
            });
          });

          // Fallback to a broader search if no results
          if (results.length === 0 && !args.isFallback) {
            console.log('[AI Search] No results. Retrying with broader query...');
            return executeTool('web_search', { query: `IPL cricket scores latest 2026`, isFallback: true }, internalBaseUrl);
          }

          return {
            status: 'success',
            query: args.query,
            source: 'DuckDuckGo Real-Time Search',
            results: results
          };
        } catch (searchErr) {
          console.error('[AI Search Error]:', searchErr.message);
          return { error: 'Search failed', details: searchErr.message };
        }
      default:
        return { error: 'Tool not implemented' };
    }
  } catch (err) {
    console.error(`[AI Tool Error] ${toolName}:`, err.message);
    return { error: 'Tool execution failed', details: err.message };
  }
}

module.exports = {
  TOOL_DEFINITIONS,
  executeTool
};
