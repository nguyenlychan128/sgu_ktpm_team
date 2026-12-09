# Quick Start - Unit Testing

## 🚀 Chạy tests ngay

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm install
npm test
```

## 📊 Kết quả mong đợi

Bạn sẽ thấy kết quả tương tự:

```
PASS  __tests__/auth.test.js
  Authentication Tests
    ✓ POST /api/user/login - Login successful (XXms)
    ✓ POST /api/user/login - Login failed with invalid credentials (XXms)

PASS  __tests__/order.test.js
  Order Management Tests
    ✓ POST /api/order - Place order successfully (XXms)
    ✓ GET /api/order/my-orders - Get user orders (XXms)

PASS  __tests__/product.test.js
  Product/Cart Tests
    ✓ GET /api/product - Get all products for cart (XXms)
    ✓ GET /api/product/:id - Get product by ID for cart item (XXms)

PASS  __tests__/search.test.js
  Product Search Tests
    ✓ GET /api/product - Search products with keyword (XXms)
    ✓ GET /api/product - Search products with filters (XXms)

Test Suites: 4 passed, 4 total
Tests:       12 passed, 12 total
```

## 🤖 GitHub Actions

Sau khi push code lên GitHub:

1. Vào tab **Actions** của repository
2. Xem workflow "Unit Tests CI" đang chạy
3. Nếu có lỗi, sẽ tự động tạo Issue
4. Check tab **Issues** để xem chi tiết lỗi

## 📖 Xem thêm

Đọc file `TESTING_README.md` để biết chi tiết đầy đủ.
