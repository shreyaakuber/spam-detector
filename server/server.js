require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./src/config/db");

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set. Copy .env.example to .env");

const app = express();
app.set("trust proxy", 1); // Vercel sits in front of us; needed to see the real visitor IP

// --- Security and parsing ---
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""));

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    message: { error: "Too many requests, try again later" },
  })
);

// --- Routes that do not need the database ---
app.get("/", (req, res) => res.json({ app: "Spam Detector API", health: "/api/health" }));

app.get("/api/health", async (req, res) => {
  const status = { ok: true, database: "up", ai: "up" };
  await Promise.all([
    connectDB().catch(() => (status.database = "down")),
    fetch(process.env.AI_SERVICE_URL || "http://localhost:5001", { signal: AbortSignal.timeout(20000) })
      .then((r) => { if (!r.ok) throw new Error(); })
      .catch(() => (status.ai = "down")),
  ]);
  status.ok = status.database === "up" && status.ai === "up";
  res.status(status.ok ? 200 : 503).json(status);
});

// --- Everything below needs the database ---
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database:", err.message);
    res.status(503).json({ error: "Database is not reachable" });
  }
});

app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/admin", require("./src/routes/adminRoutes"));
app.use("/api", require("./src/routes/checkRoutes"));

// --- Errors ---
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

// Vercel imports the app; on a laptop we start it ourselves.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  connectDB()
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB connection failed:", err.message));
}

module.exports = app;
