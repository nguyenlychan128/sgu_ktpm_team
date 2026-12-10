# Unit Testing Guide - Plant BE

## 📋 Tổng quan

Dự án này đã được thiết lập với unit tests cho 4 chức năng chính:

1. **Authentication (Phân quyền)** - `auth.test.js`
2. **Order Management (Đơn hàng)** - `order.test.js`
3. **Product API (Sản phẩm cho giỏ hàng FE)** - `product.test.js`
4. **Search (Tìm kiếm)** - `search.test.js`

Tổng cộng **12 test cases**: auth 3, order 4, product 3, search 2. Các test order dùng path `/api/orders` giống production (`index.js`).

> **Lưu ý về Giỏ hàng:** Giỏ hàng được quản lý hoàn toàn ở Frontend (localStorage/CartContext).
> Backend chỉ cung cấp API sản phẩm để FE sử dụng cho chức năng giỏ hàng.

## 🚀 Cài đặt

### Bước 1: Cài đặt dependencies

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm install
```

### Bước 1b: Khởi tạo schema (khi DB trống / bị xóa)

```bash
npm run db:init
```

Script `scripts/create-schema.js` tạo 6 bảng (`Users`, `Category`, `Product`, `Inventory`, `Orders`, `OrderDetail`), khóa ngoài, index và seed tối thiểu nếu bảng còn rỗng. Chạy lại nhiều lần không nhân đôi dữ liệu.

### Bước 2: Cấu hình môi trường (nếu cần)

Đảm bảo file `.env` có các biến sau:

```env
JWT_SECRET=your_local_secret

# Trong môi trường test, JWT_SECRET được set bởi __tests__/setup.js
# nên test chạy được ngay cả khi không có file .env.
```

## 🧪 Chạy Tests

### Chạy tất cả tests

```bash
npm test
```

### Chạy tests với watch mode (tự động chạy lại khi có thay đổi)

```bash
npm run test:watch
```

### Chạy tests với coverage report

```bash
npm test -- --coverage
```

### Chạy một test file cụ thể

```bash
npm test -- auth.test.js
npm test -- order.test.js
npm test -- product.test.js
npm test -- search.test.js
```

## 📊 Test Cases

### 1. Authentication Tests (`auth.test.js`)

- ✅ **Login successful**: Test đăng nhập thành công với thông tin đúng
- ✅ **Login failed**: Test đăng nhập thất bại với mật khẩu sai

### 2. Order Tests (`order.test.js`)

- ✅ **Place order successfully**: Test tạo đơn hàng thành công
- ✅ **Get user orders**: Test lấy danh sách đơn hàng của user

### 3. Product/Cart Tests (`product.test.js`)

- ✅ **Get all products**: Test lấy danh sách sản phẩm (FE dùng để hiển thị và thêm vào cart)
- ✅ **Get product by ID**: Test lấy thông tin chi tiết sản phẩm (FE dùng khi add to cart)
- ✅ **Product not found**: Test xử lý khi không tìm thấy sản phẩm

> **Note:** Giỏ hàng (Cart) được quản lý ở Frontend qua CartContext/localStorage, không có API backend.

### 4. Search Tests (`search.test.js`)

- ✅ **Search with keyword**: Test tìm kiếm sản phẩm theo từ khóa
- ✅ **Search with filters**: Test tìm kiếm với bộ lọc (category, price)

## 🤖 GitHub Actions CI/CD

### Tự động chạy tests

Workflow GitHub Actions đã được cấu hình trong `.github/workflows/test.yml` và sẽ:

1. **Tự động chạy** khi:

   - Push code lên branches: `main`, `Dev`, `Tuan`
   - Tạo Pull Request vào `main` hoặc `Dev`
   - Chạy thủ công (workflow_dispatch)

2. **Test với nhiều phiên bản Node.js**:

   - Node.js 20.x
   - Node.js 20.x

3. **Tự động tạo GitHub Issue** khi test fail:
   - Issue được gán labels: `bug`, `automated-test-failure`, `ci/cd`, `needs-investigation`
   - Tự động assign cho người push code
   - Chứa thông tin chi tiết về lỗi và link đến workflow run
   - Nếu đã có issue cho commit đó, sẽ thêm comment thay vì tạo issue mới

### Xem kết quả tests

1. Vào tab **Actions** trên GitHub repository
2. Chọn workflow run mới nhất
3. Xem logs chi tiết của từng test
4. Tải coverage report từ Artifacts (nếu có)

### Khi test fail

GitHub Actions sẽ tự động:

1. Tạo Issue mới với tiêu đề: `🔴 Unit Test Failed - [branch] ([commit])`
2. Gán issue cho người push code
3. Thêm thông tin chi tiết về lỗi
4. Cung cấp hướng dẫn debug

## 📁 Cấu trúc Test Files

```
Plant_BE/
├── __tests__/
│   ├── helpers/
│   │   └── testHelper.js          # Mock data và helper functions
│   ├── auth.test.js               # Tests cho authentication
│   ├── order.test.js              # Tests cho đơn hàng
│   ├── product.test.js            # Tests cho sản phẩm/giỏ hàng
│   └── search.test.js             # Tests cho tìm kiếm
├── jest.config.js                 # Cấu hình Jest
└── package.json                   # Dependencies và scripts
```

## 🔧 Công nghệ sử dụng

- **Jest**: Framework testing
- **Supertest**: Testing HTTP APIs
- **GitHub Actions**: CI/CD automation
- **GitHub Script**: Tạo issues tự động

## 💡 Tips

### Viết thêm tests

1. Tạo file test mới trong thư mục `__tests__/`
2. Follow pattern của các test hiện có
3. Sử dụng helpers từ `testHelper.js`
4. Mock các dependencies cần thiết

### Debug tests

```bash
# Chạy test với verbose mode
npm test -- --verbose

# Chạy một test cụ thể
npm test -- -t "should login successfully"

# Chạy tests và giữ Jest chạy để debug
npm test -- --no-coverage --watchAll
```

### Best Practices

- ✅ Luôn mock database và external dependencies
- ✅ Test cả success và failure cases
- ✅ Verify function calls và parameters
- ✅ Check response status codes và body
- ✅ Clean up mocks trong `beforeEach()`

## 🐛 Troubleshooting

### Lỗi: "Cannot find module"

```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

### Lỗi: "Tests timeout"

Tăng timeout trong `jest.config.js`:

```javascript
testTimeout: 30000; // 30 seconds
```

### Tests không chạy trên GitHub Actions

1. Kiểm tra path trong workflow file
2. Đảm bảo `package-lock.json` được commit
3. Xem logs chi tiết trong Actions tab

## 📞 Hỗ trợ

Nếu gặp vấn đề:

1. Xem logs chi tiết của test failures
2. Check GitHub Issues tab cho các lỗi tương tự
3. Review code changes gần đây
4. Chạy tests locally trước khi push

## 📝 License

ISC
