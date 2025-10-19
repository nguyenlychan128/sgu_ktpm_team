const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { verifyToken } = require("../middleware/authMiddleware"); // middleware check login

// Đặt hàng
router.post("/", verifyToken, orderController.placeOrder);

// Lấy đơn hàng của user
router.get("/my-orders", verifyToken, orderController.getOrdersByUser);


// GET tất cả đơn hàng ở admin
router.get("/all-orders", orderController.getAllOrder);  

// PUT update status order
router.put("/update-status/:id", orderController.updateStatus);

// GET order detail
router.get("/order-detail/:orderId", orderController.getOrderDetail);

module.exports = router;
