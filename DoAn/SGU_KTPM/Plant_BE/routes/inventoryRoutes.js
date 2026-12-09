const express = require("express");
const router = express.Router();
const inventoryController = require("../controllers/inventoryController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const adminOnly = [verifyToken, requireRole('Admin')];

// GET all - admin
router.get("/", ...adminOnly, inventoryController.getAllInventory);

// POST check quantity product in inventory - public (FE dùng trước khi checkout)
router.post("/stock", inventoryController.getStockByProductId);

// PUT update product - admin
router.put("/:id", ...adminOnly, inventoryController.updateInventory);

// POST add product - admin
router.post("/add", ...adminOnly, inventoryController.addInventory);

// DELETE product - admin
router.delete("/:id", ...adminOnly, inventoryController.deleteInventory);



module.exports = router;
