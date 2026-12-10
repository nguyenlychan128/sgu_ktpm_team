import { test, expect } from '@playwright/test';

test.describe('E2E-ADMIN: Admin quản lý sản phẩm', () => {
  test('admin thêm sản phẩm: gửi FormData + header token + về trang quản lý', async ({ page }) => {
    // Category
    await page.route('**/api/category', (route) =>
      route.fulfill({ json: [{ CategoryID: 1, CategoryName: 'Cây trong nhà' }] })
    );

    // Category list + product list ở trang quản lý
    await page.route('**/api/product/all*', (route) =>
      route.fulfill({ json: { data: [], totalPages: 1 } })
    );

    // Bắt POST /api/product/add
    let addRequests = 0;
    let authHeader = null;
    let hasImage = false;
    let fields = {};
    await page.route('**/api/product/add', async (route) => {
      addRequests += 1;
      authHeader = route.request().headers()['authorization'];
      const body = route.request().postData() || '';
      // FormData body chứa các field dạng multipart
      for (const key of ['pName', 'pPrice', 'pDesc', 'CategoryID', 'image']) {
        if (body.includes(`name="${key}"`)) fields[key] = true;
      }
      hasImage = body.includes('name="image"');
      await route.fulfill({ json: { message: 'Add product successfully' } });
    });

    page.on('dialog', (dialog) => dialog.dismiss());

    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('admin_token', 'fake-admin-token'));

    await page.goto('/productAdmin/addProduct');

    await page.locator('input[name="pName"]').fill('Cây Kim Tiền');
    await page.locator('input[name="pPrice"]').fill('120000');
    await page.locator('[name="pDesc"]').fill('Cây phong thủy');
    await page.locator('select[name="categoryId"]').selectOption('1');

    // File ảnh thật (tối thiểu bytes; không cần ảnh hợp lệ vì route bị chặn)
    await page.locator('input[type="file"]').setInputFiles({
      name: 'kim-tien.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9])
    });

    await page.getByRole('button', { name: 'Add Product' }).click();

    await expect(page).toHaveURL(/\/productAdmin$/);
    expect(addRequests).toBe(1);
    expect(authHeader).toBe('Bearer fake-admin-token');
    expect(fields.pName).toBe(true);
    expect(fields.pPrice).toBe(true);
    expect(fields.CategoryID).toBe(true);
    expect(hasImage).toBe(true);
  });

  test('admin sửa sản phẩm: gửi PUT FormData + token và quay về danh sách', async ({ page }) => {
    await page.route('**/api/product/1', async (route) => {
      if (route.request().method() === 'GET') {
        return route.fulfill({
          json: {
            pId: 1, pName: 'Cây cũ', pPrice: 100000, pDesc: 'Mô tả cũ',
            CategoryID: 1, ImgURL: 'idp1.jpg'
          }
        });
      }
      // PUT
      expect(route.request().method()).toBe('PUT');
      expect(route.request().headers()['authorization']).toBe('Bearer fake-admin-token');
      expect(route.request().postData() || '').toContain('name="pName"');
      await route.fulfill({ json: { message: 'Product updated successfully' } });
    });
    await page.route('**/api/category', (route) =>
      route.fulfill({ json: [{ CategoryID: 1, CategoryName: 'Cây trong nhà' }] })
    );
    await page.route('**/api/product/all*', (route) =>
      route.fulfill({ json: { data: [], totalPages: 1 } })
    );

    page.on('dialog', (dialog) => dialog.dismiss());

    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('admin_token', 'fake-admin-token'));
    await page.goto('/productAdmin/edit/1');

    await expect(page.locator('input[name="pName"]')).toHaveValue('Cây cũ');
    await page.locator('input[name="pName"]').fill('Cây mới');
    await page.locator('input[name="pPrice"]').fill('150000');
    await page.getByRole('button', { name: 'Update Product' }).click();

    await expect(page).toHaveURL(/\/productAdmin$/);
  });

  test('admin xóa sản phẩm: gửi DELETE + token', async ({ page }) => {
    let deleted = false;
    await page.route('**/api/product/all*', (route) =>
      route.fulfill({
        json: {
          data: [{ pId: 1, pName: 'Cây cần xóa', pPrice: 100000, ImgURL: 'idp1.jpg', IsBuy: false }],
          totalPages: 1
        }
      })
    );
    await page.route('**/api/product/1', async (route) => {
      expect(route.request().method()).toBe('DELETE');
      expect(route.request().headers()['authorization']).toBe('Bearer fake-admin-token');
      deleted = true;
      await route.fulfill({ json: { message: 'Soft delete product successfully' } });
    });

    page.on('dialog', (dialog) => dialog.dismiss());

    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('admin_token', 'fake-admin-token'));
    await page.goto('/productAdmin');

    await expect(page.getByText('Cây cần xóa')).toBeVisible();
    await page.getByRole('button', { name: 'Delete' }).first().click();
    await page.getByRole('button', { name: 'Delete' }).last().click();

    await expect.poll(() => deleted).toBe(true);
  });

  test('không có token admin vẫn render trang quản lý nhưng API bị chặn phía server (401 từ API)', async ({ page }) => {
    // Không có admin_token; server sẽ 401. FE chỉ log lỗi; trang vẫn render.
    await page.route('**/api/product/all*', (route) => route.fulfill({ status: 401, json: { msg: 'No token' } }));
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('admin_token'));
    await page.goto('/productAdmin');
    await expect(page.getByText('Add product').first()).toBeVisible();
  });
});
