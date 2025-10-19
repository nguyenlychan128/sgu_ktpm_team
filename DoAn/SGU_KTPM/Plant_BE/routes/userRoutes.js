const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// POST /api/user/register
router.post("/register", userController.register);

// POST /api/user/login
router.post("/login", userController.login);

// GET /api/user
router.get("/", userController.getAllUser);

module.exports = router;
