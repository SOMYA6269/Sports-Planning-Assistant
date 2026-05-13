const agenticAi = require('../../agenticai');
const genAi = require('../../genai');

exports.chat = async (req, res, next) => {
    try {
        const { message } = req.body;
        const userId = req.user?.id || 'anonymous';
        
        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        const result = await genAi.generate(userId, message);
        res.json(result);
    } catch (error) {
        next(error);
    }
};

exports.analyze = async (req, res, next) => {
    try {
        const { prompt, context } = req.body;
        const userId = req.user?.id || 'anonymous';
        
        const message = `Please analyze the following: ${prompt}. ${context ? 'Context: ' + JSON.stringify(context) : ''}`;
        const result = await genAi.generate(userId, message);
        res.json(result);
    } catch (error) {
        next(error);
    }
};

exports.predict = async (req, res, next) => {
    try {
        const { teamA, teamB, sport } = req.body;
        const userId = req.user?.id || 'anonymous';
        
        const message = `Predict the outcome of ${teamA} vs ${teamB} in ${sport}. Provide win probabilities and key factors.`;
        const result = await agenticAi.chat(userId, message);
        res.json(result);
    } catch (error) {
        next(error);
    }
};

exports.scout = async (req, res, next) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ message: 'Query is required for scouting' });
        }
        const result = await agenticAi.analyzeDeep(query);
        res.json(result);
    } catch (error) {
        next(error);
    }
};

exports.clearHistory = async (req, res, next) => {
    try {
        const userId = req.user?.id || 'anonymous';
        agenticAi.conversationHistory.delete(userId);
        res.json({ message: 'Conversation history cleared' });
    } catch (error) {
        next(error);
    }
};

exports.plan = async (req, res, next) => {
    try {
        const { goal } = req.body;
        const result = await agenticAi.createPlan(goal);
        res.json({ plan: result });
    } catch (error) {
        next(error);
    }
};

exports.generateProfessional = async (req, res, next) => {
    try {
        let { type, data, usePython } = req.body;
        
        // Perfection: Inject real-time data if query is generic
        if (typeof data === 'string' && (data.toLowerCase().includes('ipl') || data.toLowerCase().includes('match'))) {
            const rapidCricketService = require('../services/rapidCricketService');
            const liveMatches = rapidCricketService.getCachedMatches();
            const topMatch = liveMatches.find(m => m.status === 'live') || liveMatches[0];
            if (topMatch) {
                data = {
                    query: data,
                    matchContext: topMatch,
                    realTimeStats: {
                        score: `${topMatch.homeTeam} ${topMatch.homeScore} vs ${topMatch.awayTeam} ${topMatch.awayScore}`,
                        venue: topMatch.venue,
                        summary: topMatch.summary
                    }
                };
            }
        }
        
        const result = await agenticAi.analyzeDeep(data.query || JSON.stringify(data));
        res.json(result);
    } catch (error) {
        next(error);
    }
};

exports.status = async (req, res, next) => {
    try {
        res.json({
            status: 'online',
            agentic: {
              enabled: true,
              mode: 'Direct Gemini'
            },
            genAi: {
              enabled: true
            },
            ragEnabled: true
        });
    } catch (error) {
        next(error);
    }
};
