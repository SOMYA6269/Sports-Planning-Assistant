require('dotenv').config();
const cricbuzzService = require('./services/cricbuzzService');

async function check() {
    console.log('\n--- API Upcoming ---');
    const upcoming = await cricbuzzService.getUpcomingMatches();
    if (upcoming.data && upcoming.data.typeMatches) {
        upcoming.data.typeMatches.forEach(type => {
            type.seriesMatches.forEach(series => {
                if (series.seriesAdWrapper) {
                    series.seriesAdWrapper.matches.forEach(m => {
                        console.log(`  [${m.matchInfo.state}] ${m.matchInfo.team1.teamName} vs ${m.matchInfo.team2.teamName} (${m.matchInfo.startDate})`);
                    });
                }
            });
        });
    }

    process.exit(0);
}

check();
