require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./db');
const User = require('./models/User');
const Check = require('./models/Check');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function seed() {
  await connectDB();

  // Clear old data so the script can be re-run safely
  await Check.deleteMany({});
  await User.deleteMany({});

  // Demo password for all seeded users: Test@1234
  const passwordHash = await bcrypt.hash('Test@1234', 10);

  const [tanisha, shreya] = await User.insertMany([
    { name: 'Demo User', email: 'demo@example.com', passwordHash },
    { name: 'Test User', email: 'test@example.com', passwordHash },
  ]);

  await Check.insertMany([
    {
      user: tanisha._id,
      message: 'Congratulations! You won a free iPhone. Click here to claim now!',
      label: 'spam',
      confidence: 0.98,
      feedback: { correct: true },
      createdAt: daysAgo(3),
    },
    {
      user: tanisha._id,
      message: 'Hey, are we still meeting for lunch tomorrow?',
      label: 'ham',
      confidence: 0.95,
      feedback: { correct: true },
      createdAt: daysAgo(2),
    },
    {
      user: tanisha._id,
      message: 'URGENT: Your bank account is suspended. Verify your details at http://bit.ly/xyz',
      label: 'spam',
      confidence: 0.93,
      feedback: { correct: null },
      createdAt: daysAgo(1),
    },
    {
      user: tanisha._id,
      message: 'Your OTP for login is 482910. Do not share it with anyone.',
      label: 'spam',
      confidence: 0.61,
      feedback: { correct: false }, // model got it wrong, good demo data
      createdAt: daysAgo(0),
    },
    {
      user: shreya._id,
      message: 'Can you send me the project report by tonight?',
      label: 'ham',
      confidence: 0.97,
      feedback: { correct: null },
      createdAt: daysAgo(1),
    },
    {
      user: shreya._id,
      message: 'WIN cash prizes!!! Reply YES to 56789 to enter',
      label: 'spam',
      confidence: 0.99,
      feedback: { correct: true },
      createdAt: daysAgo(0),
    },
  ]);

  console.log('Seeded 2 users and 6 checks');
  console.log('Login with demo@example.com / Test@1234');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seeding failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});