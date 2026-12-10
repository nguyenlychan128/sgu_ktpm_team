const mssql = require("mssql");

// Lấy tất cả user
exports.getAllUser = async () => {
  const result = await mssql.query`SELECT * FROM Users`;
  return result.recordset;
}

// Tìm user theo email
exports.findByEmail = async (email) => {
  const result = await mssql.query`SELECT * FROM Users WHERE Email = ${email}`;
  return result.recordset[0];
};

// Tìm user theo id (sẽ cần khi verify JWT)
exports.findById = async (id) => {
  const result = await mssql.query`SELECT * FROM Users WHERE UserID = ${id}`;
  return result.recordset[0];
};

// Tạo user mới
exports.createUser = async (user) => {
  await mssql.query`
    INSERT INTO Users (Name, Email, PasswordHash)
    VALUES (${user.name}, ${user.email}, ${user.passwordHash})
  `;
};
