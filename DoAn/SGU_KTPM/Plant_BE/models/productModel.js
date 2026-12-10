const mssql = require("mssql");
const { buildProductFilter } = require("../utils/productQuery");

exports.getNew = async () => {
  let consult = await mssql.query(`SELECT * FROM Product WHERE isDelete = 0 AND NOT EXISTS (
        SELECT 1 FROM Inventory i WHERE i.ProductID = pId
      )`)
  return consult.recordset;
}

exports.getAll = async ({offset, limit}) => {
  let whereClause = "WHERE isDelete = 0";
  const query = `
    SELECT *
    FROM Product
    ${whereClause}
    ORDER BY pId
    OFFSET ${offset} ROWS
    FETCH NEXT ${limit} ROWS ONLY;
  `;
  const result = await mssql.query(query);

  // Đếm tổng số dòng
  const countQuery = `
    SELECT COUNT(*) AS Total
    FROM Product
    ${whereClause};
  `;
  const countResult = await mssql.query(countQuery);

  const total = countResult.recordset[0].Total;
  return { data: result.recordset, total };
};

// Cache ngắn hạn cho danh sách sản phẩm: dữ liệu ít đổi nhưng DB hosting
// có độ trễ cao. TTL mặc định 10s; mọi thao tác ghi đều gọi clearProductCache.
const listCache = new Map();
const CACHE_TTL_MS = Number(process.env.PRODUCT_CACHE_TTL_MS || 10000);

exports.clearProductCache = () => listCache.clear();

exports.getLimit = async (filters) => {
  const cacheKey = JSON.stringify(filters || {});
  const cached = listCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;

  const { where, params, offset, limit } = buildProductFilter(filters);

  const makeRequest = (withPaging) => {
    const request = new mssql.Request();
    Object.entries(params).forEach(([name, value]) => request.input(name, value));
    if (withPaging) {
      request.input('pOffset', offset);
      request.input('pLimit', limit);
    }
    return request;
  };

  // Mọi giá trị từ query string đều đi qua request.input(), không nối chuỗi.
  const query = `
    SELECT *
    FROM Product
    WHERE ${where}
    ORDER BY pId
    OFFSET @pOffset ROWS
    FETCH NEXT @pLimit ROWS ONLY;
  `;
  const result = await makeRequest(true).query(query);

  const countQuery = `SELECT COUNT(*) AS Total FROM Product WHERE ${where};`;
  const countResult = await makeRequest(false).query(countQuery);

  const total = countResult.recordset[0].Total;
  const value = { data: result.recordset, total };
  listCache.set(cacheKey, { at: Date.now(), value });
  return value;
};

exports.getById = async (id) => {
  let result = await mssql.query`SELECT * FROM Product WHERE pId = ${id} AND isDelete = 0`;
  return result.recordset[0];
};

exports.updateProduct = async (id, product) => {
  exports.clearProductCache();
  const { pName, pPrice, ImgURL, pDesc, CategoryID } = product;

  await mssql.query`
    UPDATE Product 
    SET pName = ${pName}, 
        pPrice = ${pPrice}, 
        ImgURL = ${ImgURL}, 
        pDesc = ${pDesc}, 
        CategoryID = ${CategoryID}
    WHERE pId = ${id}
  `;
};

exports.addProduct = async (product) => {
  exports.clearProductCache();
  const { pName, pPrice, ImgURL, pDesc, CategoryID } = product;

  try {
    await mssql.query`
      INSERT INTO Product (pName, pPrice, ImgURL, pDesc, CategoryID)
      VALUES (${pName}, ${pPrice}, ${ImgURL}, ${pDesc}, ${CategoryID})
    `;
  } catch (err) {
    console.error("Add product failed:", err);
    throw err;
  }
};

exports.deleteProduct = async (id) => {
  exports.clearProductCache();
  await mssql.query`
    DELETE FROM Product WHERE pId=${id} AND isBuy=0
  `;
};

exports.softDeleteProduct = async (id) => {
  exports.clearProductCache();
  await mssql.query`
    UPDATE Product 
    SET isDelete = 1
    WHERE pId = ${id} AND isBuy = 1
  `;

  await mssql.query`DELETE FROM Inventory WHERE ProductID=${id}`;
};
