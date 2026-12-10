# 🧪 Unit Testing & CI/CD

## Quick Overview

Dự án đã được thiết lập với **unit tests hoàn chỉnh** và **GitHub Actions CI/CD** tự động.

### ✅ Các lớp kiểm thử đã test (156 test cases: 69 BE + 81 FE + 6 E2E + 1 opt-in)

| #   | Chức năng     | File              | Tests                 |
| --- | ------------- | ----------------- | --------------------- |
| 1   | 🔐 Phân quyền | `auth.test.js`    | Login success/fail    |
| 2   | 📦 Đơn hàng   | `order.test.js`   | Create & list orders  |
| 3   | 🛍️ Sản phẩm   | `product.test.js` | Get products for cart |
| 4   | 🔍 Tìm kiếm   | `search.test.js`  | Search & filter       |

### 🤖 GitHub Actions Features

- ✅ Auto run tests on push/PR
- ✅ Test trên Node.js 20.x
- ✅ **Auto create GitHub Issue** when tests fail
- ✅ Coverage reports
- ✅ Prevent merge if tests fail

### 🚀 Quick Start

```bash
# Run tests locally
cd DoAn/SGU_KTPM/Plant_BE
npm install
npm test

# Push to GitHub to trigger CI/CD
git push origin Tuan
```

### 📚 Documentation

- **[TESTING_README.md](DoAn/SGU_KTPM/Plant_BE/TESTING_README.md)** - Hướng dẫn chi tiết
- **[UNIT_TEST_SUMMARY.md](UNIT_TEST_SUMMARY.md)** - Tổng kết dự án
- **[CART_ARCHITECTURE.md](DoAn/SGU_KTPM/CART_ARCHITECTURE.md)** - Kiến trúc giỏ hàng
- **[QUICKSTART.md](DoAn/SGU_KTPM/Plant_BE/QUICKSTART.md)** - Quick guide

### 📝 Note về Giỏ hàng

Giỏ hàng được quản lý ở **Frontend** (CartContext + localStorage).  
Backend cung cấp **Product APIs** để Frontend sử dụng cho cart functionality.  
Chi tiết: [CART_ARCHITECTURE.md](DoAn/SGU_KTPM/CART_ARCHITECTURE.md)

---

**🎉 156 test cases PASS (69 BE + 81 FE + 6 E2E), +1 E2E full-stack opt-in. Perf đạt p95 3.5ms / 0 error; mutation 97.37%.**
