const mongoose = require('mongoose');
const Team = require('./models/Team');

async function cleanupTeams() {
  await mongoose.connect('mongodb://127.0.0.1:27017/scorehub');
  const res = await Team.deleteMany({ sport: { $ne: 'cricket' } });
  console.log('Successfully deleted non-cricket teams:', res.deletedCount);
  await mongoose.disconnect();
}

cleanupTeams().catch(err => {
  console.error(err);
  process.exit(1);
});
