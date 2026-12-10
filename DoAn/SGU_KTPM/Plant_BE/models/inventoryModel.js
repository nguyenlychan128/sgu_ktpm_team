const mssql = require("mssql");
const { clearProductCache } = require("./productModel");

// Lấy số lượng tồn kho theo ProductId
exports.getStockByProductId = async (productId) => {
  const result = await mssql.query`
    SELECT Quantity FROM Inventory WHERE ProductID = ${productId}
  `;
  return result.recordset[0];
};

// Trừ tồn kho
exports.reduceStock = async (productId, qty) => {
  await mssql.query`
    UPDATE Inventory
    SET Quantity = Quantity - ${qty}
    WHERE ProductID = ${productId}
  `;
};

exports.getAllInventory = async () => {
  const result = await mssql.query`SELECT * FROM Inventory`;
  return result.recordset;
}

exports.addInventory = async (inventory) => {
  const { ProductID, Quantity } = inventory;
  
  await mssql.query`
    INSERT INTO Inventory (ProductID, Quantity) 
    VALUES (${ProductID}, ${Quantity})
  `;

  await mssql.query`UPDATE Product SET isHasStock = 1 WHERE pId = ${ProductID}`;
  clearProductCache();
}

exports.deleteInventory = async (id) => {
  const result = await mssql.query`
    SELECT ProductID FROM Inventory WHERE InventoryID = ${id}
  `;
  const ProductID = result.recordset[0]?.ProductID; 
  await mssql.query`DELETE FROM Inventory WHERE InventoryID=${id}`;
  await mssql.query`UPDATE Product SET isHasStock = 0 WHERE pId = ${ProductID}`;
  clearProductCache();
}

exports.updateInventory = async (id, quantity) => {
  await mssql.query`UPDATE Inventory
    SET Quantity = ${quantity}
    WHERE InventoryID = ${id}`;
}
