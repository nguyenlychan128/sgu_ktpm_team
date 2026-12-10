const orderModel = require("../models/orderModel");
const { validateAndNormalizeItems, calculateOrderTotal } = require("../utils/order");

exports.placeOrder = async (req, res) => {
  try {
    const { items, customerName, phoneNumber, address } = req.body;

    // Validate + tính lại tổng từ items; bỏ qua totalAmount do client gửi.
    const checked = validateAndNormalizeItems(items);
    if (!checked.ok) return res.status(400).json({ msg: checked.msg });

    const orderId = await orderModel.placeOrderAtomic({
      userId: req.user.id, // lấy từ verifyToken
      items: checked.items,
      totalAmount: calculateOrderTotal(checked.items),
      customerName,
      phoneNumber,
      address
    });

    res.status(201).json({ msg: "Order placed successfully!", orderId });
  } catch (err) {
    if (err && err.code === 'INSUFFICIENT_STOCK') {
      return res.status(400).json({ msg: err.message });
    }
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};


exports.getAllOrder = async (req, res) => {
  try {
      const orders = await orderModel.getAllOrder();
      res.json(orders);
    } catch (err) {
      res.status(500).send(err.message);
    }
};

exports.getOrdersByUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 2;
    const status = req.query.status || "All"
    const offset = (page - 1) * limit;

    const { data, total } = await orderModel.getOrdersByUser(userId, {
      offset,
      limit,
      status,
    });

    res.json({
      data,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
  // try {
  //   const userId = req.user.id;
  //   const orders = await orderModel.getOrdersByUser(userId);
  //   res.json(orders);
  // } catch (err) {
  //   res.status(500).json({ msg: "Server error", error: err.message });
  // }
};


exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params; // lấy OrderID từ URL
    const { status } = req.body; // lấy trạng thái từ body

    // Danh sách trạng thái hợp lệ
    const allowedStatuses = ["Pending", "Confirm", "Delivering", "Delivered", "Cancel"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ msg: "Invalid status value" });
    }

    // Phân quyền: admin đổi mọi trạng thái; user thường chỉ được huỷ đơn hàng
    // của chính mình. Không chỉ dựa vào việc route mở cho 'User'.
    const isAdmin = req.user && req.user.role === 'Admin';
    if (!isAdmin) {
      if (status !== 'Cancel') {
        return res.status(403).json({ msg: "Forbidden: you can only cancel your own orders" });
      }
      const owner = await orderModel.getOrderOwner(id);
      if (!owner || Number(owner.UserID) !== Number(req.user.id)) {
        return res.status(403).json({ msg: "Forbidden: not your order" });
      }
    }

    await orderModel.updateStatus(id, status);
    res.json({ msg: "Order status updated successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
}

exports.getOrderDetail = async (req, res) => {
  try {
    const { orderId } = req.params; // lấy OrderID từ URL

    // Phân quyền: user thường chỉ được xem chi tiết đơn hàng của chính mình.
    const isAdmin = req.user && req.user.role === 'Admin';
    if (!isAdmin) {
      const owner = await orderModel.getOrderOwner(orderId);
      if (!owner || Number(owner.UserID) !== Number(req.user.id)) {
        return res.status(403).json({ msg: "Forbidden: not your order" });
      }
    }

    const orderDetail = await orderModel.getOrderDetail(orderId);
    res.json(orderDetail);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
}