const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { verifyToken } = require("../middleware/authMiddleware"); // middleware check login
const { requireRole } = require("../middleware/roleMiddleware");

// Đặt hàng
router.post("/", verifyToken, orderController.placeOrder);

// Lấy đơn hàng của user
router.get("/my-orders", verifyToken, orderController.getOrdersByUser);


// GET tất cả đơn hàng ở admin
router.get("/all-orders", verifyToken, requireRole('Admin'), orderController.getAllOrder);

// PUT update status order (user chỉ được huỷ đơn của mình, admin được mọi trạng thái)
router.put("/update-status/:id", verifyToken, requireRole('Admin', 'User'), orderController.updateStatus);

// GET order detail (kiểm tra quyền sở hữu trong controller)
router.get("/order-detail/:orderId", verifyToken, requireRole('Admin', 'User'), orderController.getOrderDetail);

module.exports = router;
