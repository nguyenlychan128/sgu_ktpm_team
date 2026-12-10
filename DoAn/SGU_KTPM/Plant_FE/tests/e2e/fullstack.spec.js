import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Opt-in: chạy khi có backend + DB thật (CI mặc định bỏ qua vì không có DB).
//   E2E_REAL_API=1 npx playwright test tests/e2e/fullstack.spec.js
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const beRoot = path.join(__dirname, '../../../Plant_BE');
require(path.join(beRoot, 'node_modules/dotenv')).config({ path: path.join(beRoot, '.env') });
const mssql = require(path.join(beRoot, 'node_modules/mssql'));

const API = process.env.VITE_API_URL || 'http://localhost:3000/api';
// Tên không được chứa số theo validation của Checkout.
const CUSTOMER = 'Anh Fullstack';

test.describe('E2E full-stack (cần backend + DB)', () => {
  test.skip(!process.env.E2E_REAL_API, 'Đặt E2E_REAL_API=1 khi đã chạy backend + DB');

  test.afterAll(async () => {
    if (!process.env.E2E_REAL_API) return;
    const pool = await mssql.connect({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      server: process.env.DB_SERVER,
      database: process.env.DB_NAME,
      options: { encrypt: true, trustServerCertificate: true }
    });
    await pool.request().query(
      "DELETE od FROM OrderDetail od JOIN Orders o ON od.OrderID = o.OrderID WHERE o.CustomerName = N'Anh Fullstack'; " +
      "DELETE FROM Orders WHERE CustomerName = N'Anh Fullstack'; " +
      'UPDATE Product SET isBuy = 0; UPDATE Inventory SET Quantity = 50;'
    );
    await pool.close();
  });

  test('đặt hàng thật: UI → API → DB → hiện trong lịch sử đơn', async ({ page }) => {
    // Login thật qua API để lấy token (dùng admin token cho tiện).
    const login = await page.request.post(`${API}/user/login`, {
      data: { email: 'admin@gmail.com', password: 'admin123' }
    });
    expect(login.ok()).toBeTruthy();
    const { token, role } = await login.json();
    expect(role).toBe('Admin');
    expect(token).toBeTruthy();

    // Lấy một sản phẩm thật từ DB.
    const listResponse = await page.request.get(
      `${API}/product?page=1&limit=1&keyword=&categoryid=&price=`
    );
    expect(listResponse.ok()).toBeTruthy();
    const list = await listResponse.json();
    expect(list.data.length).toBeGreaterThan(0);
    const product = list.data[0];

    await page.goto('/');
    await page.evaluate(
      ({ token, product }) => {
        localStorage.setItem('customer_token', token);
        localStorage.setItem(
          'cart',
          JSON.stringify([{ id: product.pId, name: product.pName, price: product.pPrice, quantity: 1 }])
        );
      },
      { token, product }
    );

    await page.goto('/checkout');
    await page.locator('.checkout-pay__cod').check();
    await page.getByPlaceholder('Name').fill(CUSTOMER);
    await page.getByPlaceholder('Phone number').fill('0123456789');
    await page.getByPlaceholder('Address').fill('123 Fullstack Street');
    const orderResponsePromise = page.waitForResponse(
      (response) => response.url().includes('/api/orders') && response.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Place order' }).click();
    const orderResponse = await orderResponsePromise;
    expect(orderResponse.status()).toBe(201);

    await expect(page.locator('.modal__message')).toContainText('Order successful!');

    // Kiểm tra đơn hàng thực sự tồn tại trong DB qua API.
    const orders = await page.request.get(`${API}/orders/my-orders?page=1&limit=10&status=All`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(orders.ok()).toBeTruthy();
    const orderBody = await orders.json();
    expect(orderBody.data.some((o) => o.CustomerName === CUSTOMER)).toBe(true);
  });
});
