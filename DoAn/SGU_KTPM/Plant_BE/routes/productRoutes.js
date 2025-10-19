const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const upload = require("../utils/upload");

// GET all new product 
router.get("/new-product", productController.getNew);

// GET all ( lay nhung san pham ko bi xoa)
router.get("/all", productController.getAll);

// GET limit
router.get("/", productController.getLimit);

// GET by id
router.get("/:id", productController.getById);

// PUT update product
router.put("/:id", upload.single("image"), productController.updateProduct);

// POST add product
router.post("/add", upload.single("image"), productController.addProduct);

// PUT update isDelete
router.put("/:id/soft", productController.softDeleteProduct);

// DELETE product
router.delete("/:id", productController.deleteProduct);



module.exports = router;
