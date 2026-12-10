# 📋 UNIT TESTING PROJECT SUMMARY

## ✅ Hoàn thành

Dự án đã được thiết lập đầy đủ với unit tests cho **Backend APIs** và **Frontend Cart** cùng GitHub Actions CI/CD.

---

## 📦 Files đã tạo

### 1. Backend Test Files (Plant_BE) - 12 test cases

#### `Plant_BE/__tests__/auth.test.js` - Authentication Tests

- ✅ Test login thành công với credentials đúng
- ✅ Test login thất bại với password sai
- ✅ Test email không tồn tại (không gọi comparePassword)

#### `Plant_BE/__tests__/order.test.js` - Order Management Tests

- ✅ Test tạo đơn hàng thành công
- ✅ Test lấy danh sách đơn hàng của user
- ✅ Test từ chối request không có token (401)
- ✅ Test từ chối token không hợp lệ (403)

#### `Plant_BE/__tests__/product.test.js` - Product API Tests

- ✅ Test lấy danh sách sản phẩm (FE dùng để hiển thị)
- ✅ Test lấy sản phẩm theo ID (FE dùng khi add to cart)
- ✅ Test xử lý product not found

#### `Plant_BE/__tests__/search.test.js` - Search Tests

- ✅ Test tìm kiếm sản phẩm với keyword
- ✅ Test tìm kiếm với filters (category, price)

### 2. Frontend Test Files (Plant_FE) - 10 test cases

#### `Plant_FE/src/__tests__/CartContext.test.jsx` - Cart Tests

- ✅ Test addToCart - Thêm sản phẩm mới vào giỏ
- ✅ Test addToCart - Tăng quantity khi thêm sản phẩm đã có
- ✅ Test addToCart - Gộp item khi id khác kiểu (string vs number)
- ✅ Test removeFromCart - Xóa sản phẩm khỏi giỏ hàng
- ✅ Test increaseQty - Tăng số lượng sản phẩm
- ✅ Test decreaseQty - Giảm số lượng sản phẩm
- ✅ Test decreaseQty - Auto remove khi quantity = 0
- ✅ Test clearCart - Xóa toàn bộ giỏ hàng
- ✅ Test localStorage - Persist cart khi thêm items
- ✅ Test localStorage - Load cart từ localStorage khi khởi tạo

--- 2. Configuration Files

#### `Plant_BE/package.json` - Updated

```json
{
  "scripts": {
    "test": "jest --coverage --detectOpenHandles --forceExit",
    "test:watch": "jest --watch"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^6.3.3",
    "@types/jest": "^29.5.11"
  }
}
```

#### `Plant_BE/jest.config.js`

- Cấu hình test environment
- Coverage settings
- Test match patterns

#### `Plant_BE/.gitignore` - Updated

- Thêm coverage/, \*.lcov, .nyc_output

### 3. Helper Files

#### `Plant_BE/__tests__/helpers/testHelper.js`

- Mock database connections
- Generate test JWT tokens
- Mock user/product/order data

### 4. GitHub Actions Workflow

#### `.github/workflows/test.yml`

**Tính năng chính:**

- ✅ Auto run tests on push/PR
- ✅ Test với Node.js 20.x
- ✅ Generate coverage reports
- ✅ **Auto create GitHub Issues khi test fail**
- ✅ Upload coverage artifacts
- ✅ Smart issue management (không duplicate)

**Triggers:**

- Push to: `main`, `Dev`, `Tuan`
- Pull requests to: `main`, `Dev`
- Manual dispatch

### 5. Documentation Files

#### `Plant_BE/TESTING_README.md`

- Hướng dẫn đầy đủ về testing
- Cách chạy tests
- Chi tiết các test cases
- Troubleshooting guide

#### `Plant_BE/QUICKSTART.md`

- Quick start guide
- Commands chạy nhanh

#### `GITHUB_ACTIONS_SETUP.md`

- Hướng dẫn setup GitHub Actions
- Cấu hình permissions
- Troubleshooting

---

## 🎯 4 Chức năng đã test

### Backend (Plant_BE)

| Chức năng              | File Test       | Test Cases | API Endpoints                             |
| ---------------------- | --------------- | ---------- | ----------------------------------------- |
| **Phân quyền (Auth)**  | auth.test.js    | 3 cases    | POST /api/user/login                      |
| **Đơn hàng (Order)**   | order.test.js   | 4 cases    | POST /api/orders, GET /api/orders/my-orders |
| **Sản phẩm (Product)** | product.test.js | 3 cases    | GET /api/product, GET /api/product/:id    |
| **Tìm kiếm (Search)**  | search.test.js  | 2 cases    | GET /api/product (with filters)           |

**Backend Total: 12 test cases**

### Frontend (Plant_FE)

| Chức năng           | File Test            | Test Cases | Functions                                                                    |
| ------------------- | -------------------- | ---------- | ---------------------------------------------------------------------------- |
| **Giỏ hàng (Cart)** | CartContext.test.jsx | 10 cases   | addToCart, removeFromCart, increaseQty, decreaseQty, clearCart, localStorage |

**Frontend Total: 10 test cases**

---

**📊 (Sprint 1) Tổng cộng: 22 test cases (12 Backend + 10 Frontend). Cập nhật phase cuối: 150 unit/component (69 BE + 81 FE) + 6 E2E = 156 (thêm 1 E2E full-stack opt-in), xem README.**

> **📝 Về Giỏ hàng:** Giỏ hàng được quản lý hoàn toàn ở **Frontend** thông qua CartContext và localStorage.
>
> - **Frontend tests** (CartContext.test.jsx): Test cart logic, add/remove/update items, localStorage
> - **Backend tests** (product.test.js): Test Product APIs mà FE sử dụng để lấy thông tin sản phẩm

---

## 🤖 GitHub Actions Features

### Khi test PASS ✅

- Workflow hiển thị màu xanh
- Coverage report được upload
- Có thể tải artifacts

### Khi test FAIL ❌

**Tự động:**

1. Tạo GitHub Issue với:
   - 🏷️ Labels: `bug`, `automated-test-failure`, `ci/cd`, `needs-investigation`
   - 👤 Assign cho người push code
   - 📋 Chi tiết lỗi và link đến workflow
   - 💡 Hướng dẫn debug
2. Nếu đã có issue cho commit đó:

   - Thêm comment thay vì tạo issue mới
   - Update thời gian và thông tin mới nhất

3. Workflow fail để prevent merge

---

## 🚀 Cách sử dụng

### Chạy tests locally

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm install
npm test
```

### Deploy lên GitHub

```bash
git add .
git commit -m "Add unit tests and GitHub Actions CI/CD"
git push origin Tuan
```

### Xem kết quả

1. Vào tab **Actions** trên GitHub
2. Chọn workflow run mới nhất
3. Xem logs chi tiết
4. Check tab **Issues** nếu test fail

---

## 📊 Coverage Report

Số liệu đo được ở Sprint 1: Backend 43.27% statements / 47.82% branches / 26.08% functions; Frontend 2.85% statements (CartContext riêng 96.51%). **Cập nhật Sprint 3:** Backend 76.02 / 84.44 / 75.00 / 76.04; Frontend 32.68 / 76.85 / 44.04 / 32.68; `coverageThreshold` đã ratchet từ baseline.

Sau khi chạy tests, coverage report sẽ được tạo trong thư mục `coverage/`:

```
coverage/
├── lcov-report/
│   └── index.html    # Mở file này để xem coverage details
├── coverage-final.json
└── lcov.info
```

Xem coverage trên GitHub:

- Vào Actions > Workflow run > Artifacts
- Download "coverage-report-node-XX"

---

## 🔧 Tech Stack

- **Jest** v29.7.0 - Testing framework
- **Supertest** v6.3.3 - HTTP assertions
- **GitHub Actions** - CI/CD
- **GitHub Script** - Auto create issues
- **Node.js** 20.x - Runtime

---

## 📝 Next Steps

### Tùy chọn để mở rộng:

1. **Thêm integration tests**

   - Test với real database
   - Test API endpoints end-to-end

2. **Thêm coverage threshold**

   ```javascript
   // jest.config.js
   coverageThreshold: {
     global: {
       branches: 80,
       functions: 80,
       lines: 80,
       statements: 80
     }
   }
   ```

3. **Setup Code Quality checks**

   - ESLint
   - Prettier
   - Husky (pre-commit hooks)

4. **Add badge vào README**
   ```markdown
   ![Tests](https://github.com/nguyenlychan128/sgu_ktpm_team/workflows/Unit%20Tests%20CI/badge.svg)
   ```

---

## ✨ Highlights

### ⚡ Fast Setup

- Chỉ cần `npm install` và `npm test`
- Không cần config phức tạp

### 🎯 Comprehensive Coverage

- 4 chức năng chính
- Mỗi chức năng 2+ test cases
- Bao gồm success và failure scenarios

### 🤖 Smart Automation

- Auto run on push/PR
- Auto create issues
- Prevent duplicate issues
- Smart error reporting

### 📚 Well Documented

- 3 documentation files
- Clear instructions
- Troubleshooting guides
- Quick start guide

---

## 🎉 Kết luận

Dự án đã sẵn sàng để:

- ✅ Chạy unit tests tự động
- ✅ Track test failures qua GitHub Issues
- ✅ Maintain code quality
- ✅ Scale up với thêm tests

**Chúc bạn coding vui vẻ! 🚀**
