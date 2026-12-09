const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const upload = require("../utils/upload");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

// GET all new product 
router.get("/new-product", productController.getNew);

// GET all ( lay nhung san pham ko bi xoa)
router.get("/all", productController.getAll);

// GET limit
router.get("/", productController.getLimit);

// GET by id
router.get("/:id", productController.getById);

// Các route ghi dữ liệu chỉ dành cho Admin
const adminOnly = [verifyToken, requireRole('Admin')];

// PUT update product
router.put("/:id", ...adminOnly, upload.single("image"), productController.updateProduct);

// POST add product
router.post("/add", ...adminOnly, upload.single("image"), productController.addProduct);

// PUT update isDelete
router.put("/:id/soft", ...adminOnly, productController.softDeleteProduct);

// DELETE product
router.delete("/:id", ...adminOnly, productController.deleteProduct);



module.exports = router;
