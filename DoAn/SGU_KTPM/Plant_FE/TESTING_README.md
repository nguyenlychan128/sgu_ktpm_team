# Frontend Testing Guide - Plant FE

## 📋 Tổng quan

Frontend tests tập trung vào **Cart Context** - chức năng quản lý giỏ hàng ở client-side.

### 🛒 Cart Context Tests (`CartContext.test.jsx`)

**10 test cases** bao phủ chức năng giỏ hàng:

1. **addToCart - Thêm sản phẩm mới**

   - Test thêm sản phẩm vào giỏ hàng trống
   - Verify localStorage được cập nhật

2. **addToCart - Tăng quantity sản phẩm có sẵn**

   - Test thêm sản phẩm đã có trong giỏ
   - Verify quantity được cộng dồn

3. **removeFromCart - Xóa sản phẩm**

   - Test xóa một sản phẩm cụ thể
   - Verify localStorage được cập nhật

4. **increaseQty - Tăng số lượng**

   - Test tăng quantity của sản phẩm
   - Verify state được cập nhật đúng

5. **decreaseQty - Giảm số lượng**

   - Test giảm quantity của sản phẩm
   - Verify state được cập nhật đúng

6. **decreaseQty - Auto remove at 0**

   - Test sản phẩm tự động bị xóa khi quantity = 0
   - Verify cart cleanup

7. **clearCart - Xóa toàn bộ giỏ hàng**

   - Test xóa tất cả items
   - Verify localStorage được clear

8. **localStorage persistence - Save**

   - Test lưu cart vào localStorage khi thêm items
   - Verify dữ liệu được serialize đúng

9. **localStorage persistence - Load**
   - Test load cart từ localStorage khi khởi tạo
   - Verify state được restore đúng

10. **addToCart - Regression id string vs number**
    - Test gộp item khi localStorage lưu id dạng string và API trả id dạng number
    - Verify không tạo dòng trùng sản phẩm

---

## 🚀 Cài đặt

### Bước 1: Cài đặt dependencies

```bash
cd DoAn/SGU_KTPM/Plant_FE
npm install
```

Dependencies cho testing:

- `vitest` - Test runner (Vite-native)
- `@testing-library/react` - React component testing
- `@testing-library/jest-dom` - Custom matchers
- `jsdom` - DOM environment

---

## 🧪 Chạy Tests

### Chạy tất cả tests

```bash
npm test
```

### Watch mode (auto re-run khi có thay đổi)

```bash
npm run test:watch
```

### UI mode (interactive test runner)

```bash
npm run test:ui
```

### Coverage report

```bash
npm test -- --coverage
```

---

## 📊 Công nghệ sử dụng

- **Vitest** - Fast test runner for Vite projects
- **React Testing Library** - Testing React components
- **jsdom** - Simulated browser environment
- **@testing-library/jest-dom** - Custom Jest matchers

### Tại sao dùng Vitest thay vì Jest?

1. ⚡ **Faster** - Native ESM support, no transform needed
2. 🔄 **Vite Integration** - Reuse Vite config
3. 📦 **Smaller** - Less dependencies
4. 🎯 **Modern** - Built for modern JS/TS projects

---

## 📁 Cấu trúc Test Files

```
Plant_FE/
├── src/
│   ├── contexts/
│   │   └── CartContext.jsx           # Source code
│   └── __tests__/
│       ├── setup.js                  # Test setup
│       └── CartContext.test.jsx      # Cart tests
├── vitest.config.js                  # Vitest configuration
└── package.json                      # Test scripts
```

---

## 🔧 Test Setup

### vitest.config.js

```javascript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/__tests__/setup.js",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
    },
  },
});
```

### setup.js

- Import testing library matchers
- Configure cleanup after each test
- Mock window.matchMedia

---

## 💡 Test Patterns

### 1. Testing Context Provider

```javascript
const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
const { result } = renderHook(() => useCart(), { wrapper });
```

### 2. Testing State Changes

```javascript
act(() => {
  result.current.addToCart(mockProduct, 2);
});

expect(result.current.cart).toHaveLength(1);
```

### 3. Testing localStorage

```javascript
const savedCart = JSON.parse(localStorage.getItem("cart"));
expect(savedCart).toHaveLength(1);
```

---

## 🤖 GitHub Actions Integration

Tests chạy tự động trên GitHub Actions:

### Workflow: `.github/workflows/test.yml`

```yaml
test-frontend:
  name: Frontend Tests (Cart Context)
  runs-on: ubuntu-latest

  steps:
    - Checkout code
    - Setup Node.js
    - Install dependencies
    - Run npm test
    - Upload coverage
    - Create issue if failed
```

### Khi test fail:

- ✅ Auto create GitHub Issue
- ✅ Labels: `bug`, `automated-test-failure`, `frontend`, `cart`
- ✅ Assign to person who pushed
- ✅ Link to workflow logs

---

## 📝 Best Practices

### ✅ Do's

- Test user behavior, not implementation
- Use `renderHook` for Context testing
- Mock localStorage properly
- Clean up after each test
- Test edge cases (empty cart, quantity = 0)

### ❌ Don'ts

- Don't test implementation details
- Don't skip cleanup
- Don't forget to test localStorage
- Don't hardcode test data

---

## 🐛 Troubleshooting

### Issue: "localStorage is not defined"

**Solution:** Mock localStorage in setup.js

```javascript
const localStorageMock = {
  getItem: (key) => store[key] || null,
  setItem: (key, value) => {
    store[key] = value;
  },
  removeItem: (key) => {
    delete store[key];
  },
  clear: () => {
    store = {};
  },
};
global.localStorage = localStorageMock;
```

### Issue: "window.matchMedia is not a function"

**Solution:** Already mocked in setup.js

### Issue: Tests pass locally but fail on CI

**Solution:**

1. Check Node version consistency
2. Verify all dependencies in package.json
3. Check for environment-specific code

---

## 📈 Coverage Goals

Mục tiêu dài hạn: Statements > 80%, Branches > 75%, Functions > 80%, Lines > 80%.

**Baseline Sprint 1 (đang enforce trong `vitest.config.js`):** Statements ≥ 2%, Branches ≥ 40%, Functions ≥ 17%, Lines ≥ 2%. Con số toàn dự án thấp vì mới chỉ có unit test cho `CartContext` (96.51% statements tại file này). Nâng ngưỡng khi thêm component test và E2E.

View coverage report:

```bash
npm test -- --coverage
open coverage/index.html
```

---

## 🎯 Next Steps

### Mở rộng Frontend Tests:

1. **Component Tests**

   ```javascript
   // Cart.test.jsx
   - Test Cart UI rendering
   - Test cart item display
   - Test total price calculation
   ```

2. **Integration Tests**

   ```javascript
   // ProductList.test.jsx
   - Test add to cart from product list
   - Test navigation to cart page
   ```

3. **E2E Tests** (với Playwright/Cypress)
   - Full user journey
   - Checkout flow
   - Cross-browser testing

---

## 📚 Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

**🎉 Happy Testing!**
