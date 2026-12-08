const router = require("express").Router();
const auth = require("../middleware/auth");
const { checkMessage, getHistory, submitFeedback } = require("../controllers/checkController");

router.post("/check", auth, checkMessage);
router.get("/history", auth, getHistory);
router.post("/feedback", auth, submitFeedback);

module.exports = router;