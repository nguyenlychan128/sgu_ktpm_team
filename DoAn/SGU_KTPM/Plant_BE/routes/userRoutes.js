const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

// POST /api/user/register
router.post("/register", userController.register);

// POST /api/user/login
router.post("/login", userController.login);

// GET /api/user - chỉ admin
router.get("/", verifyToken, requireRole('Admin'), userController.getAllUser);

module.exports = router;
