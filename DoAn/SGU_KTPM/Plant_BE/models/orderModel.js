const mssql = require("mssql");

// Tạo order mới
exports.createOrder = async (orderData) => {
  const { userId, totalAmount, customerName, phoneNumber, address } = orderData;

  const result = await mssql.query`
    INSERT INTO Orders (UserID, TotalAmount, CustomerName, PhoneNumber, Address)
    OUTPUT INSERTED.OrderID
    VALUES (${userId}, ${totalAmount}, ${customerName}, ${phoneNumber}, ${address})
  `;

  return result.recordset[0].OrderID; // Trả về OrderID vừa tạo
};

// Thêm chi tiết order
exports.addOrderDetail = async (orderId, detail) => {
  const { productId, quantity, unitPrice} = detail;
    // console.log(orderId, productId, quantity, unitPrice);
  await mssql.query`
    INSERT INTO OrderDetail (OrderID, ProductID, Quantity, UnitPrice)
    VALUES (${orderId}, ${productId}, ${quantity}, ${unitPrice})
  `;

  await mssql.query`UPDATE Product SET IsBuy = 1 WHERE pId = ${productId}`;
};

// Lấy đơn hàng theo UserID
exports.getOrdersByUser = async (userId, {offset, limit, status}) => {
  let whereClause = `WHERE Status = '${status}' AND UserID = ${userId}`;
  console.log(status);
  if (status === "All"){
    whereClause = `WHERE UserID = ${userId}`;
  }
  const query = `
    SELECT *
    FROM Orders
    ${whereClause}
    ORDER BY OrderID
    OFFSET ${offset} ROWS
    FETCH NEXT ${limit} ROWS ONLY;
  `;
  const result = await mssql.query(query);

  // Đếm tổng số dòng
  const countQuery = `
    SELECT COUNT(*) AS Total
    FROM Orders
    ${whereClause};
  `;
  const countResult = await mssql.query(countQuery);

  const total = countResult.recordset[0].Total;
  return { data: result.recordset, total };
  // console.log(userId);
  // const result = await mssql.query`
  //   SELECT * FROM Orders WHERE UserID = ${userId}
  // `;
  // return result.recordset;
};

// Lấy tất cả đơn hàng
exports.getAllOrder = async () => {
  const result = await mssql.query`SELECT * FROM Orders`;
  return result.recordset;
}

// Cập nhật trạng thái đơn hàng
exports.updateStatus = async (id, status) => {
  await mssql.query`UPDATE Orders SET Status = ${status} WHERE OrderID = ${id}`;
  return { success: true };
}

// Lấy chủ sở hữu đơn hàng (kiểm tra phân quyền)
exports.getOrderOwner = async (orderId) => {
  const result = await mssql.query`SELECT UserID FROM Orders WHERE OrderID = ${orderId}`;
  return result.recordset[0];
};

// lấy chi tiết order
exports.getOrderDetail = async (orderId) => {
  // console.log(orderId);
  const result = await mssql.query`SELECT * FROM OrderDetail JOIN Product ON ProductID = pId WHERE OrderID = ${orderId}`;
  // console.log(result);
  return result.recordset;
}