const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { requireLogin } = require("../middleware/auth");
const { register, login, getMe, updateMe, deleteMe } = require("../controllers/authController");

// Slows down password guessing. Only failed attempts count.
const attempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  message: { error: "Too many failed attempts. Try again in 15 minutes." },
});

router.post("/register", attempts, register);
router.post("/login", attempts, login);
router.get("/me", requireLogin, getMe);
router.put("/me", requireLogin, updateMe);
router.delete("/me", requireLogin, deleteMe);

module.exports = router;
