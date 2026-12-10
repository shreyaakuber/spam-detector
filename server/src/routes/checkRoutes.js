const router = require("express").Router();
const { requireLogin } = require("../middleware/auth");
const c = require("../controllers/checkController");

router.post("/check", requireLogin, c.checkMessage);
router.get("/history", requireLogin, c.getHistory);
router.put("/history/:checkId", requireLogin, c.saveFeedback);
router.delete("/history/:checkId", requireLogin, c.deleteCheck);
router.post("/feedback", requireLogin, c.saveFeedback);
router.get("/stats", requireLogin, c.getStats);

module.exports = router;
