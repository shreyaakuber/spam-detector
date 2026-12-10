const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Authentication: who are you? Reads the token and loads the user.
exports.requireLogin = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Not logged in" });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: "Your session has ended. Log in again." });
  }

  const user = await User.findById(decoded.id);
  if (!user) return res.status(401).json({ error: "Account not found" });
  req.user = user;
  next();
};

// Authorization: are you allowed? Use after requireLogin.
exports.requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Only an admin can see this" });
  next();
};
