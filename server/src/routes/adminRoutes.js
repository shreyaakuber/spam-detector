const router = require("express").Router();
const { requireLogin, requireAdmin } = require("../middleware/auth");
const { overview } = require("../controllers/adminController");

router.get("/overview", requireLogin, requireAdmin, overview);

module.exports = router;
