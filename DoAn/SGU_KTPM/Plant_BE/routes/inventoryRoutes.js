const express = require("express");
const router = express.Router();
const inventoryController = require("../controllers/inventoryController");

// GET all
router.get("/", inventoryController.getAllInventory);

// POST check quantity product in inventory
router.post("/stock", inventoryController.getStockByProductId);

// // PUT update product
router.put("/:id", inventoryController.updateInventory);

// POST add product
router.post("/add", inventoryController.addInventory);

// DELETE product
router.delete("/:id", inventoryController.deleteInventory);



module.exports = router;
