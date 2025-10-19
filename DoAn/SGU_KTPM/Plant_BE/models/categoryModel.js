const mssql = require("mssql");

exports.getAllCategories = async () => {
  const result = await mssql.query("SELECT CategoryID, CategoryName FROM Category");
  return result.recordset || result;
};