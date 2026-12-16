// Fills the database with demo users so the app can be shown immediately.
// Run with: npm run seed   (all demo passwords are "password123")
// Also used automatically by demo mode (see config/db.js).
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const User = require('../models/User');
const SwapRequest = require('../models/SwapRequest');

const users = [
  { name: 'Arjun Mehta', email: 'arjun@demo.com', college: 'NIT Trichy', bio: 'Backend nerd. Want to finally learn music.', skillsOffered: ['python', 'node.js', 'dsa'], skillsWanted: ['guitar', 'photography'] },
  { name: 'Kavya Iyer', email: 'kavya@demo.com', college: 'Anna University', bio: 'Guitarist for 6 years, now curious about code.', skillsOffered: ['guitar', 'carnatic music'], skillsWanted: ['python', 'web design'] },
  { name: 'Rahul Verma', email: 'rahul@demo.com', college: 'VIT Vellore', bio: 'Shoot street photos on weekends.', skillsOffered: ['photography', 'video editing'], skillsWanted: ['dsa', 'public speaking'] },
  { name: 'Sneha Reddy', email: 'sneha@demo.com', college: 'PSG Tech', bio: 'UI/UX designer. Debate team captain.', skillsOffered: ['web design', 'figma', 'public speaking'], skillsWanted: ['react', 'photography'] },
  { name: 'Imran Khan', email: 'imran@demo.com', college: 'SRM University', bio: 'Full-stack dev, chess enthusiast.', skillsOffered: ['react', 'javascript', 'chess'], skillsWanted: ['video editing', 'carnatic music'] },
  { name: 'Divya Nair', email: 'divya@demo.com', college: 'Amrita', bio: 'Multilingual and loves teaching languages.', skillsOffered: ['french', 'german'], skillsWanted: ['chess', 'figma'] },
];

// Clears users + swaps and inserts the demo users (uses the current mongoose connection).
const seedDemo = async () => {
  await SwapRequest.deleteMany({});
  await User.deleteMany({});
  // create() one by one so the pre-save hook hashes each password
  for (const u of users) await User.create({ ...u, password: 'password123' });
  console.log(`Seeded ${users.length} demo users. Login with e.g. arjun@demo.com / password123`);
};

module.exports = { seedDemo };

// Only run as a script when called directly: "node utils/seed.js"
if (require.main === module) {
  (async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await seedDemo();
    await mongoose.disconnect();
  })().catch((e) => { console.error(e); process.exit(1); });
}
