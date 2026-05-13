const mongoose = require('mongoose');
const Match = require('./models/Match');

async function cleanup() {
  await mongoose.connect('mongodb://127.0.0.1:27017/scorehub');
  const res = await Match.deleteMany({ sport: { $ne: 'cricket' } });
  console.log('Successfully deleted non-cricket matches:', res.deletedCount);
  await mongoose.disconnect();
}

cleanup().catch(err => {
  console.error(err);
  process.exit(1);
});
