import { test, expect } from '@playwright/test';

test.describe('E2E-01: Khách hàng mua hàng', () => {
  test.beforeEach(async ({ page }) => {
    // Chặn API product để không cần backend/DB thật
    await page.route('**/api/product/**', async (route) => {
      if (route.request().url().includes('/api/product?')) return route.fallback();
      await route.fulfill({
        json: {
          ProductID: 1, pName: 'Cây Sen Đá', pPrice: 150000, pDesc: 'Cây dễ trồng',
          CategoryID: 1, ImgURL: 'x.jpg', isDelete: 0, StockQuantity: 50
        }
      });
    });
    await page.route('**/api/product?*', (route) =>
      route.fulfill({ json: { data: [], totalPages: 1, total: 0 } })
    );
    await page.route('**/api/product', (route) => route.fulfill({ json: { data: [], totalPages: 1 } }));
    await page.route('**/api/inventory/stock', (route) => route.fulfill({ json: { status: 'success' } }));
  });

  test('khách đã đăng nhập đặt hàng COD thành công, một request, giỏ hàng được dọn', async ({ page }) => {
    // Mock POST /api/orders + capture payload/header
    let orderRequests = 0;
    let receivedPayload = null;
    let authHeader = null;
    await page.route('**/api/orders', async (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      orderRequests += 1;
      authHeader = route.request().headers()['authorization'];
      receivedPayload = JSON.parse(route.request().postData() || '{}');
      await route.fulfill({ json: { msg: 'Order placed successfully!', orderId: 123 } });
    });
    await page.route('**/api/orders/my-orders*', (route) => route.fulfill({ json: { data: [], totalPages: 1 } }));

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('customer_token', 'fake-token');
      localStorage.setItem(
        'cart',
        JSON.stringify([{ id: 1, name: 'Cây Sen Đá', price: 150000, quantity: 2 }])
      );
    });

    await page.goto('/checkout');

    // Chọn COD, điền thông tin
    await page.locator('.checkout-pay__cod').check();
    await page.getByPlaceholder('Name').fill('Anh Bon');
    await page.getByPlaceholder('Phone number').fill('0123456789');
    await page.getByPlaceholder('Address').fill('123 Test Street');

    await page.getByRole('button', { name: 'Place order' }).click();

    // Thông báo thành công
    await expect(page.locator('.modal__message')).toContainText('Order successful!');

    expect(orderRequests).toBe(1); // không double submit
    expect(authHeader).toBe('Bearer fake-token');
    expect(receivedPayload).toMatchObject({
      customerName: 'Anh Bon',
      phoneNumber: '0123456789',
      address: '123 Test Street',
      totalAmount: 300000
    });
    expect(receivedPayload.items).toHaveLength(1);

    // Giỏ hàng được dọn
    const cart = await page.evaluate(() => localStorage.getItem('cart'));
    expect(cart === null || cart === '[]').toBe(true);
  });

  test('chưa đăng nhập checkout bị chặn (quay về home)', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('customer_token'));
    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/$/);
  });
});
