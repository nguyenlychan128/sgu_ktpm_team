// Kiểm thử hiệu năng KHÔNG phụ thuộc thư viện ngoài.
// Chạy khi backend đang chạy + DB thật đã kết nối:
//   BASE_URL=http://localhost:3000 npm run test:perf
// Ngưỡng mặc định từ Test Design (DoAn_related/Nguyen/Test_Design_Web_Application.xlsx):
//   Tìm kiếm sản phẩm - Hiệu suất - Response thời gian phản hồi < 3s.
const { performance } = require('node:perf_hooks');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const DURATION_MS = Number(process.env.PERF_DURATION_MS || 15000);
const CONCURRENCY = Number(process.env.PERF_CONCURRENCY || 10);
const P95_MAX_MS = Number(process.env.PERF_P95_MAX_MS || 3000);
const MAX_ERROR_RATE = Number(process.env.PERF_MAX_ERROR_RATE || 0.05);

const urls = [
  `${BASE_URL}/api/product?page=1&limit=8&keyword=${encodeURIComponent('sen')}&categoryid=&price=`,
  `${BASE_URL}/api/product?page=1&limit=8&keyword=&categoryid=&price=`,
  `${BASE_URL}/api/product?page=1&limit=8&keyword=&categoryid=1&price=lt100`,
  `${BASE_URL}/api/product/1`
];

async function main() {
  const latencies = [];
  let errors = 0;
  let count = 0;
  const stop = Date.now() + DURATION_MS;

  async function worker() {
    let i = 0;
    while (Date.now() < stop) {
      const url = urls[(count + i++) % urls.length];
      const t = performance.now();
      try {
        const res = await fetch(url);
        await res.text();
        if (res.status >= 500) errors += 1;
      } catch {
        errors += 1;
      }
      latencies.push(performance.now() - t);
      count += 1;
    }
  }

  console.log(`PERF start: ${CONCURRENCY} concurrent, ${DURATION_MS}ms, p95 max ${P95_MAX_MS}ms, target ${BASE_URL}`);
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  latencies.sort((a, b) => a - b);
  const pick = (p) => latencies[Math.min(latencies.length - 1, Math.floor(p * latencies.length))] || 0;
  const p95 = pick(0.95);
  const errorRate = count ? errors / count : 1;

  const summary = {
    requests: count,
    errors,
    errorRatePct: +(errorRate * 100).toFixed(1),
    p50ms: +pick(0.5).toFixed(1),
    p95ms: +p95.toFixed(1),
    p99ms: +pick(0.99).toFixed(1),
    maxMs: +(latencies[latencies.length - 1] || 0).toFixed(1),
    p95MaxMs: P95_MAX_MS
  };
  console.table(summary);

  let failed = false;
  if (p95 > P95_MAX_MS) { console.error(`FAIL p95 ${p95.toFixed(1)}ms > ${P95_MAX_MS}ms`); failed = true; }
  if (errorRate > MAX_ERROR_RATE) { console.error(`FAIL error rate ${(errorRate * 100).toFixed(1)}% > ${(MAX_ERROR_RATE * 100).toFixed(0)}%`); failed = true; }
  if (failed) process.exit(1);
  console.log('PASS - hiệu năng đạt ngưỡng.');
}

main().catch((err) => { console.error(err); process.exit(1); });
