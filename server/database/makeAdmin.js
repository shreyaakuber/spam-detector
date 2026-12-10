// Gives a registered user the admin role:  npm run make-admin -- someone@example.com
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const User = require("../src/models/User");

async function main() {
  const email = (process.argv[2] || "").toLowerCase();
  if (!email) throw new Error("Type an email after the command");
  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { role: "admin" });
  if (!user) throw new Error(`No account with email ${email}. Register on the website first.`);
  console.log(`${email} is now an admin`);
}

main()
  .catch((err) => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
