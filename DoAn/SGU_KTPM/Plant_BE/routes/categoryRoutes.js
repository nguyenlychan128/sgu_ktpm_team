const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");

//  GET category /api/category
router.get("/", categoryController.getCategories)

module.exports = router;
