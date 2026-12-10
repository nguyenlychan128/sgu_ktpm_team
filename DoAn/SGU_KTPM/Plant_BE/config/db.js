const mssql = require("mssql");

// SQL Server config từ .env
const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
  options: {
    encrypt: true,
    trustServerCertificate: true,
    enableArithAbort: true
  }
};

function safeMessage(err) {
  let text = String((err && err.message) || err || "");
  for (const key of ["DB_USER", "DB_PASSWORD", "DB_SERVER", "DB_NAME"]) {
    const value = process.env[key];
    if (value) text = text.split(value).join("***");
  }
  return text.slice(0, 300);
}

let pool = null;
let connecting = null;

// Kết nối SQL Server (dùng chung cho mssql.query)
async function connectDB() {
  if (pool && pool.connected) return pool;
  if (connecting) return connecting;

  connecting = (async () => {
    try {
      pool = await mssql.connect(dbConfig);
      pool.on("error", (err) => console.error("DB pool error:", safeMessage(err)));
      console.log("✅ Connected to SQL Server");
      return pool;
    } catch (err) {
      pool = null;
      console.error("❌ Database connection failed:", safeMessage(err));
      throw err;
    } finally {
      connecting = null;
    }
  })();

  return connecting;
}

// Middleware: service DB dùng chung có thể đóng idle connection.
// Kiểm tra và nối lại trước mỗi request thay vì để mssql.query nổ 500.
async function ensureDb(req, res, next) {
  try {
    await connectDB();
    next();
  } catch {
    res.status(503).json({ msg: "Database temporarily unavailable" });
  }
}

connectDB.ensureDb = ensureDb;
module.exports = connectDB;
