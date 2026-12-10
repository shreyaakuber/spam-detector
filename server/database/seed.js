// Adds a demo account with sample checks:  npm run seed
// Safe to run again. It only touches the demo account, never real users.
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Check = require("../src/models/Check");

const EMAIL = "demo@example.com";
const PASSWORD = "Test@1234";
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function seed() {
  await connectDB();
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const demo = await User.findOneAndUpdate(
    { email: EMAIL },
    { name: "Demo User", passwordHash, role: "user" },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  await Check.deleteMany({ user: demo._id });
  const rows = [
    ["spam", 0.979, "Congratulations!! You won a free iPhone. Click here now to claim your prize.", ["free", "won", "claim", "click", "prize"], ["Promises money or a prize"], true, 4],
    ["ham", 0.995, "Hey, are we still meeting for lunch tomorrow?", [], [], true, 3],
    ["spam", 0.98, "Dear customer, your account will be blocked today. Update your KYC immediately at http://kyc-help.xyz", ["http://kyc-help.xyz", "update", "immediately", "account"], ["Contains a link", "Asks for KYC, OTP, PIN or password", "Pressures you to act fast"], true, 2],
    ["ham", 0.97, "Your OTP is 482910. Do not share it with anyone.", [], [], null, 1],
    ["spam", 0.9, "Work from home and earn Rs 5000 daily. WhatsApp 9876543210 to register", ["Rs 5000", "earn", "whatsapp"], ["Promises money or a prize", "Asks you to call or message a number"], null, 0],
  ];
  await Check.insertMany(
    rows.map(([label, confidence, message, keywords, flags, feedback, ago]) => ({
      user: demo._id, label, confidence, message, keywords, flags, feedback, createdAt: daysAgo(ago),
    }))
  );
  console.log(`Demo account ready: ${EMAIL} / ${PASSWORD}`);
}

seed()
  .catch((err) => { console.error("Seeding failed:", err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
