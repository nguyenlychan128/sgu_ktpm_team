// Tạo schema + seed tối thiểu bằng DB trong .env (không in secret).
// Chạy: npm run db:init
// Idempotent: bảng/index đã có thì bỏ qua; chỉ seed khi bảng còn rỗng.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mssql = require('mssql');
const bcrypt = require('bcrypt');

const createTables = `
IF OBJECT_ID(N'OrderDetail', N'U') IS NULL
CREATE TABLE [OrderDetail] (
  [OrderDetailID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  [OrderID] INT NOT NULL,
  [ProductID] INT NOT NULL,
  [Quantity] INT NOT NULL,
  [UnitPrice] DECIMAL(18,2) NOT NULL,
  [SubTotal] AS CAST([Quantity] * [UnitPrice] AS DECIMAL(18,2)) PERSISTED
);

IF OBJECT_ID(N'Orders', N'U') IS NULL
CREATE TABLE [Orders] (
  [OrderID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  [UserID] INT NOT NULL,
  [TotalAmount] DECIMAL(18,2) NOT NULL DEFAULT (0),
  [CustomerName] NVARCHAR(200) NULL,
  [PhoneNumber] NVARCHAR(20) NULL,
  [Address] NVARCHAR(500) NULL,
  [Status] NVARCHAR(50) NOT NULL DEFAULT (N'Pending'),
  [OrderDate] DATETIME NOT NULL DEFAULT (GETDATE())
);

IF OBJECT_ID(N'Category', N'U') IS NULL
CREATE TABLE [Category] (
  [CategoryID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  [CategoryName] NVARCHAR(100) NOT NULL
);

IF OBJECT_ID(N'Users', N'U') IS NULL
CREATE TABLE [Users] (
  [UserID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  [Name] NVARCHAR(200) NOT NULL,
  [Email] NVARCHAR(255) NOT NULL UNIQUE,
  [PasswordHash] NVARCHAR(255) NOT NULL,
  [Role] NVARCHAR(50) NOT NULL DEFAULT (N'User')
);

IF OBJECT_ID(N'Product', N'U') IS NULL
CREATE TABLE [Product] (
  [pId] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  [pName] NVARCHAR(200) NOT NULL,
  [pPrice] DECIMAL(18,2) NOT NULL DEFAULT (0),
  [pDesc] NVARCHAR(MAX) NULL,
  [CategoryID] INT NULL,
  [ImgURL] NVARCHAR(255) NULL,
  [isDelete] BIT NOT NULL DEFAULT (0),
  [isHasStock] BIT NOT NULL DEFAULT (0),
  [isBuy] BIT NOT NULL DEFAULT (0)
);

IF OBJECT_ID(N'Inventory', N'U') IS NULL
CREATE TABLE [Inventory] (
  [InventoryID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  [ProductID] INT NOT NULL,
  [Quantity] INT NOT NULL DEFAULT (0) CHECK ([Quantity] >= 0)
);
`;

const addForeignKeys = `
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_OrderDetail_Orders')
  ALTER TABLE [OrderDetail] ADD CONSTRAINT [FK_OrderDetail_Orders] FOREIGN KEY ([OrderID]) REFERENCES [Orders]([OrderID]);
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_OrderDetail_Product')
  ALTER TABLE [OrderDetail] ADD CONSTRAINT [FK_OrderDetail_Product] FOREIGN KEY ([ProductID]) REFERENCES [Product]([pId]);
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Orders_Users')
  ALTER TABLE [Orders] ADD CONSTRAINT [FK_Orders_Users] FOREIGN KEY ([UserID]) REFERENCES [Users]([UserID]);
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Product_Category')
  ALTER TABLE [Product] ADD CONSTRAINT [FK_Product_Category] FOREIGN KEY ([CategoryID]) REFERENCES [Category]([CategoryID]);
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Inventory_Product')
  ALTER TABLE [Inventory] ADD CONSTRAINT [FK_Inventory_Product] FOREIGN KEY ([ProductID]) REFERENCES [Product]([pId]);
`;

const addIndexes = `
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Product_Filter' AND object_id = OBJECT_ID('Product'))
  CREATE INDEX [IX_Product_Filter] ON [Product] ([isDelete], [isHasStock], [CategoryID], [pPrice]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Inventory_ProductID' AND object_id = OBJECT_ID('Inventory'))
  CREATE INDEX [IX_Inventory_ProductID] ON [Inventory] ([ProductID]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Orders_User_Status' AND object_id = OBJECT_ID('Orders'))
  CREATE INDEX [IX_Orders_User_Status] ON [Orders] ([UserID], [Status], [OrderID]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OrderDetail_OrderID' AND object_id = OBJECT_ID('OrderDetail'))
  CREATE INDEX [IX_OrderDetail_OrderID] ON [OrderDetail] ([OrderID]);
`;

const seed = async (pool) => {
  const users = await pool.request().query('SELECT COUNT(*) AS C FROM Users');
  if (users.recordset[0].C === 0) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    await pool.request()
      .input('Name', mssql.NVarChar, 'Admin')
      .input('Email', mssql.NVarChar, process.env.ADMIN_EMAIL || 'admin@gmail.com')
      .input('PasswordHash', mssql.NVarChar, hash)
      .input('Role', mssql.NVarChar, 'Admin')
      .query('INSERT INTO [Users] ([Name],[Email],[PasswordHash],[Role]) VALUES (@Name,@Email,@PasswordHash,@Role)');
  }

  const cats = await pool.request().query('SELECT COUNT(*) AS C FROM Category');
  if (cats.recordset[0].C === 0) {
    await pool.request().query("INSERT INTO [Category] ([CategoryName]) VALUES (N'Indoor'),(N'Outdoor')");
  }

  const products = await pool.request().query('SELECT COUNT(*) AS C FROM Product');
  if (products.recordset[0].C === 0) {
    const rows = [
      ['Cây Sen Đá', 150000, 1, 'idp1.jpg', 'Cây cảnh dễ chăm'],
      ['Sen Đá Mini', 80000, 1, 'idp2.jpg', 'Sen đá mini xinh'],
      ['Cây Kim Tiền', 120000, 1, 'idp3.jpg', 'Cây phong thủy'],
      ['Cây Lưỡi Hổ', 200000, 1, 'idp4.jpg', 'Lọc không khí tốt'],
      ['Cây Xương Rồng', 90000, 2, 'odp1.jpg', 'Ít nước, dễ trồng'],
      ['Cây Bonsai', 350000, 2, 'odp2.jpg', 'Cây cảnh nghệ thuật']
    ];
    for (const [name, price, cat, img, desc] of rows) {
      const result = await pool.request()
        .input('pName', mssql.NVarChar, name)
        .input('pPrice', mssql.Decimal(18, 2), price)
        .input('pDesc', mssql.NVarChar, desc)
        .input('CategoryID', mssql.Int, cat)
        .input('ImgURL', mssql.NVarChar, img)
        .query('INSERT INTO [Product] ([pName],[pPrice],[pDesc],[CategoryID],[ImgURL]) OUTPUT INSERTED.pId VALUES (@pName,@pPrice,@pDesc,@CategoryID,@ImgURL)');
      const id = result.recordset[0].pId;
      await pool.request()
        .input('ProductID', mssql.Int, id)
        .query('INSERT INTO [Inventory] ([ProductID],[Quantity]) VALUES (@ProductID, 50)');
      await pool.request()
        .input('pId', mssql.Int, id)
        .query('UPDATE [Product] SET [isHasStock] = 1 WHERE pId = @pId');
    }
  }
};

(async () => {
  const pool = await mssql.connect({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: { encrypt: true, trustServerCertificate: true }
  });

  // Batch 1 tạo bảng; batch 2 mới tham chiếu tới bảng vừa tạo.
  await pool.request().query(createTables);
  await pool.request().query(addForeignKeys + addIndexes);
  await seed(pool);

  const tables = await pool.request().query('SELECT name FROM sys.tables ORDER BY name');
  console.log('TABLES:', tables.recordset.map((x) => x.name).join(', '));
  console.log('DB init xong (idempotent).');
  await pool.close();
})().catch((err) => {
  console.error('DB INIT FAILED:', err.message);
  process.exit(1);
});
