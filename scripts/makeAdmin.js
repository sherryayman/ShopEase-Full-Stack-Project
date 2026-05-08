// Usage: node scripts/makeAdmin.js your-email@example.com
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const userSchema = new mongoose.Schema({
  email: String,
  role: String,
  isVerified: Boolean,
}, { strict: false });

const User = mongoose.model('User', userSchema);

async function makeAdmin() {
  const email = process.argv[2];
  if (!email) {
    console.error('❌ Provide email: node scripts/makeAdmin.js you@example.com');
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI not set in .env.local');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role: 'admin', isVerified: true },
    { new: true }
  );
  console.log(user ? `✅ ${user.email} is now admin (and verified)` : `❌ User not found: ${email}`);
  if (user) {
    console.log('💡 Log out and log back in to refresh your session');
  }
  await mongoose.disconnect();
}

makeAdmin();
