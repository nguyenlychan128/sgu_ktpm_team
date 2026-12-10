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

// Đặt hàng nguyên tử: kiểm tồn kho, tạo order, thêm chi tiết và trừ tồn
// trong cùng transaction. Lỗi giữa chừng → rollback, không để đơn rỗng.
exports.placeOrderAtomic = async ({ userId, items, totalAmount, customerName, phoneNumber, address }) => {
  const transaction = new mssql.Transaction();
  await transaction.begin();

  try {
    // Kiểm tồn từng item trước khi ghi; UPDLOCK tránh 2 request cùng trừ một lúc.
    for (const item of items) {
      const stockResult = await transaction.request()
        .input('ProductID', mssql.Int, item.productId)
        .query('SELECT Quantity FROM Inventory WITH (UPDLOCK, ROWLOCK) WHERE ProductID = @ProductID');

      const available = stockResult.recordset[0] && stockResult.recordset[0].Quantity;
      if (typeof available !== 'number' || available < item.quantity) {
        const err = new Error(`Product ${item.productId} does not have enough stock`);
        err.code = 'INSUFFICIENT_STOCK';
        throw err;
      }
    }

    const orderResult = await transaction.request()
      .input('UserID', mssql.Int, userId)
      .input('TotalAmount', mssql.Decimal(18, 2), totalAmount)
      .input('CustomerName', mssql.NVarChar, customerName || null)
      .input('PhoneNumber', mssql.NVarChar, phoneNumber || null)
      .input('Address', mssql.NVarChar, address || null)
      .query(`
        INSERT INTO Orders (UserID, TotalAmount, CustomerName, PhoneNumber, Address)
        OUTPUT INSERTED.OrderID
        VALUES (@UserID, @TotalAmount, @CustomerName, @PhoneNumber, @Address)
      `);

    const orderId = orderResult.recordset[0].OrderID;

    for (const item of items) {
      await transaction.request()
        .input('OrderID', mssql.Int, orderId)
        .input('ProductID', mssql.Int, item.productId)
        .input('Quantity', mssql.Int, item.quantity)
        .input('UnitPrice', mssql.Decimal(18, 2), item.unitPrice)
        .query(`
          INSERT INTO OrderDetail (OrderID, ProductID, Quantity, UnitPrice)
          VALUES (@OrderID, @ProductID, @Quantity, @UnitPrice)
        `);

      await transaction.request()
        .input('ProductID', mssql.Int, item.productId)
        .input('Quantity', mssql.Int, item.quantity)
        .query('UPDATE Inventory SET Quantity = Quantity - @Quantity WHERE ProductID = @ProductID');

      await transaction.request()
        .input('ProductID', mssql.Int, item.productId)
        .query('UPDATE Product SET isBuy = 1 WHERE pId = @ProductID');
    }

    await transaction.commit();
    return orderId;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

// Lấy đơn hàng theo UserID - toàn bộ giá trị đều đi qua parameter.
exports.getOrdersByUser = async (userId, { offset, limit, status }) => {
  const whereClause = status === 'All'
    ? 'WHERE UserID = @UserId'
    : 'WHERE UserID = @UserId AND Status = @Status';

  const makeRequest = (withPaging) => {
    const request = new mssql.Request();
    request.input('UserId', mssql.Int, userId);
    if (status !== 'All') request.input('Status', mssql.NVarChar, status);
    if (withPaging) {
      request.input('Offset', mssql.Int, offset);
      request.input('Limit', mssql.Int, limit);
    }
    return request;
  };

  const result = await makeRequest(true).query(`
    SELECT * FROM Orders ${whereClause}
    ORDER BY OrderID
    OFFSET @Offset ROWS FETCH NEXT @Limit ROWS ONLY
  `);

  const countResult = await makeRequest(false).query(
    `SELECT COUNT(*) AS Total FROM Orders ${whereClause}`
  );

  return { data: result.recordset, total: countResult.recordset[0].Total };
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