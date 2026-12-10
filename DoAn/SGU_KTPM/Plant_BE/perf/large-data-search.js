// TDW-07: tìm kiếm liên tục trên tập dữ liệu lớn → không treo, không lỗi.
// Script seed tạm N sản phẩm, bật backend, chạy load-search (cache TTL=0 để
// bắt DB thật trả kết quả), rồi XOÁ sạch dữ liệu seed trong finally.
const path = require('path');
const { spawn } = require('child_process');

const beRoot = path.join(__dirname, '..');
require(path.join(beRoot, 'node_modules/dotenv')).config({ path: path.join(beRoot, '.env') });
const mssql = require(path.join(beRoot, 'node_modules/mssql'));

const SEED_COUNT = Number(process.env.PERF_SEED_COUNT || 2000);
const DURATION_MS = Number(process.env.PERF_DURATION_MS || 10000);
const CONCURRENCY = Number(process.env.PERF_CONCURRENCY || 10);

const secrets = ['DB_USER', 'DB_PASSWORD', 'DB_SERVER', 'DB_NAME', 'JWT_SECRET']
  .map((key) => process.env[key])
  .filter(Boolean);

function safe(text) {
  let out = String(text || '');
  for (const value of secrets) out = out.split(value).join('***');
  return out.slice(0, 300);
}

async function connect() {
  return mssql.connect({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: { encrypt: true, trustServerCertificate: true }
  });
}

async function seed(pool) {
  const inserted = await pool.request()
    .input('Count', mssql.Int, SEED_COUNT)
    .query(`
      INSERT INTO Product (pName, pPrice, pDesc, CategoryID, ImgURL, isHasStock)
      SELECT N'PERF-LOAD-' + RIGHT(N'000000' + CAST(ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS NVARCHAR(20)), 7),
             100000, N'perf large data', 1, N'idp1.jpg', 1
      FROM (SELECT TOP (@Count) 1 AS x FROM sys.all_columns) t
    `);

  await pool.request().query(`
    INSERT INTO Inventory (ProductID, Quantity)
    SELECT pId, 50 FROM Product WHERE pName LIKE N'PERF-LOAD-%'
      AND pId NOT IN (SELECT ProductID FROM Inventory)
  `);

  const count = await pool.request().query("SELECT COUNT(*) AS C FROM Product WHERE pName LIKE N'PERF-LOAD-%'");
  console.log('SEEDED:', count.recordset[0].C, 'sản phẩm (yêu cầu', inserted.rowsAffected[0] + ')');
  return count.recordset[0].C;
}

async function cleanup(pool) {
  await pool.request().query(`
    DELETE FROM Inventory WHERE ProductID IN (SELECT pId FROM Product WHERE pName LIKE N'PERF-LOAD-%');
    DELETE FROM Product WHERE pName LIKE N'PERF-LOAD-%';
  `);
  console.log('CLEANUP: đã xoá dữ liệu seed.');
}

function runPerf() {
  return new Promise((resolve) => {
    const child = spawn('node', ['perf/load-search.js'], {
      cwd: beRoot,
      stdio: 'inherit',
      env: {
        ...process.env,
        BASE_URL: 'http://localhost:3000',
        PERF_DURATION_MS: String(DURATION_MS),
        PERF_CONCURRENCY: String(CONCURRENCY),
        // Bắt từng request đọc DB thật, không dùng cache TTL.
        PRODUCT_CACHE_TTL_MS: '0'
      }
    });
    child.on('close', (code) => resolve(code || 0));
  });
}

(async () => {
  let pool;
  let server;
  let seeded = 0;

  try {
    pool = await connect();
    seeded = await seed(pool);

    server = spawn('node', ['index.js'], { cwd: beRoot, stdio: 'ignore' });
    await new Promise((r) => setTimeout(r, 3000));

    const code = await runPerf();
    if (code !== 0) process.exitCode = code;
  } catch (err) {
    console.error('LARGE-DATA PERF FAILED:', safe(err.message));
    process.exitCode = 1;
  } finally {
    if (server) server.kill();
    if (pool) {
      try { await cleanup(pool); } catch (err) { console.error('CLEANUP FAILED:', safe(err.message)); }
      await pool.close();
    }
  }
})();
