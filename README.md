# 🌿 SGU KTPM Team - Plant E-commerce Project

[![CI/CD Tests](https://github.com/nguyenlychan128/sgu_ktpm_team/actions/workflows/test.yml/badge.svg)](https://github.com/nguyenlychan128/sgu_ktpm_team/actions/workflows/test.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-20.x-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/react-18.x-blue.svg)](https://reactjs.org/)

> **Hệ thống thương mại điện tử bán cây cảnh trực tuyến**  
> Dự án môn Kiểm Thử Phần Mềm - Đại học Sài Gòn

---

## 📋 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Kiến trúc hệ thống](#️-kiến-trúc-hệ-thống)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Hướng dẫn cài đặt](#-hướng-dẫn-cài-đặt)
- [Chạy ứng dụng](#-chạy-ứng-dụng)
- [Testing](#-testing)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [API Documentation](#-api-documentation)
- [Tính năng chính](#-tính-năng-chính)
- [Team Members](#-team-members)
- [License](#-license)

---

## 🎯 Giới thiệu

**Plant E-commerce** là hệ thống website bán cây cảnh trực tuyến được phát triển với mục đích:

- ✅ Cung cấp nền tảng mua bán cây cảnh trực tuyến
- ✅ Quản lý đơn hàng, sản phẩm, người dùng
- ✅ Áp dụng các kỹ thuật **Unit Testing** và **CI/CD**
- ✅ Triển khai với **Docker** để dễ dàng deploy

### 🎓 Thông tin dự án

- **Môn học:** Kiểm Thử Phần Mềm (KTPM)
- **Trường:** Đại học Sài Gòn (SGU)
- **Năm học:** 2024-2025

---

## 🛠 Công nghệ sử dụng

### Backend

- **Runtime:** Node.js 20.x
- **Framework:** Express.js
- **Database:** Microsoft SQL Server (MSSQL)
- **Authentication:** JWT (JSON Web Tokens)
- **Testing:** Jest, Supertest
- **ORM/Models:** Custom models

### Frontend

- **Framework:** React 18.x
- **Build Tool:** Vite
- **UI Library:** Custom CSS, React components
- **State Management:** React Context API (CartContext)
- **Storage:** localStorage
- **Testing:** Vitest, Testing Library

### DevOps & Tools

- **Containerization:** Docker, Docker Compose
- **CI/CD:** GitHub Actions
- **Version Control:** Git, GitHub
- **Package Manager:** npm
- **Web Server:** Nginx (Frontend production)

---

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT BROWSER                       │
│                   (http://localhost:8081)                │
└─────────────┬───────────────────────────────────────────┘
              │
              │ HTTP Requests
              ▼
┌─────────────────────────────────────────────────────────┐
│                    NGINX (Port 8081)                     │
│                  Static File Server                      │
└─────────────┬───────────────────────────────────────────┘
              │
              │ Serve React App
              ▼
┌─────────────────────────────────────────────────────────┐
│                  REACT FRONTEND (Vite)                   │
│  - Components (Pages, UI)                               │
│  - Context (CartContext - localStorage)                 │
│  - Routing (React Router)                               │
└─────────────┬───────────────────────────────────────────┘
              │
              │ API Calls
              ▼
┌─────────────────────────────────────────────────────────┐
│              EXPRESS BACKEND (Port 3000)                 │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Routes → Controllers → Models → Database       │   │
│  │  - Auth (JWT)                                   │   │
│  │  - Products                                     │   │
│  │  - Orders                                       │   │
│  │  - Search                                       │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────┬───────────────────────────────────────────┘
              │
              │ Database Queries
              ▼
┌─────────────────────────────────────────────────────────┐
│              MSSQL DATABASE (Port 1433)                  │
│  - Users, Products, Orders, Inventory                   │
└─────────────────────────────────────────────────────────┘
```

### 🛒 Shopping Cart Architecture

- **Frontend-only:** Giỏ hàng được quản lý hoàn toàn ở Frontend
- **Storage:** localStorage (persist across sessions)
- **State Management:** React Context API (CartContext)
- **Backend Role:** Cung cấp Product APIs cho FE

📄 Chi tiết: [CART_ARCHITECTURE.md](DoAn/SGU_KTPM/CART_ARCHITECTURE.md)

---

## 💻 Yêu cầu hệ thống

Trước khi bắt đầu, đảm bảo bạn đã cài đặt:

- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **npm** >= 9.x (đi kèm với Node.js)
- **Docker Desktop** ([Download](https://www.docker.com/products/docker-desktop))
- **Docker Compose** (đi kèm với Docker Desktop)
- **Git** ([Download](https://git-scm.com/))

### Kiểm tra version:

```bash
node --version    # v20.x.x
npm --version     # 10.x.x
docker --version  # Docker version 24.x.x
git --version     # git version 2.x.x
```

---

## 📥 Hướng dẫn cài đặt

### 1️⃣ Clone repository

```bash
git clone https://github.com/nguyenlychan128/sgu_ktpm_team.git
cd sgu_ktpm_team
```

### 2️⃣ Cài đặt dependencies

#### Backend:

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm install
```

#### Frontend:

```bash
cd ../Plant_FE
npm install
```

### 3️⃣ Cấu hình Environment Variables (Optional)

Nếu cần tùy chỉnh, tạo file `.env` trong thư mục `Plant_BE`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=1433
DB_NAME=plant_db
JWT_SECRET=your_secret_key
```

---

## 🚀 Chạy ứng dụng

### 🐳 Option 1: Sử dụng Docker (Recommended)

**Chạy toàn bộ hệ thống (Backend + Frontend + Database):**

```bash
# Di chuyển về thư mục chứa docker-compose.yml
cd DoAn/SGU_KTPM

# Build và chạy containers
docker-compose up --build
```

**Truy cập ứng dụng:**

- 🌐 **Frontend:** http://localhost:8081
- 🔧 **Backend API:** http://localhost:3000
- 👨‍💼 **Admin Panel:** http://localhost:8081/admin

**Tài khoản Admin mặc định:**

- Email: `admin@gmail.com`
- Password: `admin123`

**Dừng containers:**

```bash
docker-compose down
```

**Xóa volumes (reset database):**

```bash
docker-compose down -v
```

---

### 🔧 Option 2: Chạy Development (Không dùng Docker)

#### Chạy Backend:

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm run dev   # hoặc: npm start
```

Backend chạy tại: http://localhost:3000

#### Chạy Frontend:

```bash
cd DoAn/SGU_KTPM/Plant_FE
npm run dev
```

Frontend chạy tại: http://localhost:5173 (Vite dev server)

---

## 🧪 Testing

Dự án đã được thiết lập **đầy đủ Unit Tests** với **18 test cases** (9 Backend + 9 Frontend).

### 📊 Test Coverage

| Component    | Test Cases | Coverage | Status         |
| ------------ | ---------- | -------- | -------------- |
| **Backend**  | 9          | 67%      | ⚠️ 3 failed    |
| **Frontend** | 9          | 89%      | ⚠️ 1 failed    |
| **Total**    | 18         | 78%      | 🔄 In progress |

### 🔙 Backend Tests

**Test Suites:**

- ✅ `auth.test.js` - Authentication (2 tests)
- ⚠️ `order.test.js` - Order Management (2 tests)
- ⚠️ `product.test.js` - Product API (3 tests)
- ✅ `search.test.js` - Product Search (2 tests)

**Chạy tests:**

```bash
cd DoAn/SGU_KTPM/Plant_BE

# Chạy tất cả tests
npm test

# Chạy với coverage report
npm test -- --coverage

# Watch mode (auto re-run)
npm run test:watch
```

### 🎨 Frontend Tests

**Test Suite:**

- `CartContext.test.jsx` - Shopping Cart (9 tests)
  - ✅ Add to cart (2 tests)
  - ✅ Remove from cart (1 test)
  - ✅ Increase/Decrease quantity (3 tests)
  - ⚠️ Clear cart (1 test)
  - ✅ localStorage persistence (2 tests)

**Chạy tests:**

```bash
cd DoAn/SGU_KTPM/Plant_FE

# Chạy tất cả tests
npm test

# UI mode (interactive)
npm run test:ui
```

### 📚 Tài liệu Testing chi tiết:

- [Backend Testing Guide](DoAn/SGU_KTPM/Plant_BE/TESTING_README.md)
- [Frontend Testing Guide](DoAn/SGU_KTPM/Plant_FE/TESTING_README.md)
- [Test Cases Document](TEST_CASES.md)
- [Unit Test Summary](UNIT_TEST_SUMMARY.md)

---

## 🔄 CI/CD Pipeline

Dự án sử dụng **GitHub Actions** để tự động hóa testing và deployment.

### 🤖 Workflow Features

✅ **Automated Testing**

- Chạy tự động mỗi khi push code
- Test song song: Backend (Node 20.x) + Frontend
- Generate coverage reports

✅ **Quality Assurance**

- Phát hiện bugs sớm
- Ngăn chặn code lỗi được merge
- Đảm bảo tests luôn pass

✅ **Auto Issue Creation**

- Tự động tạo GitHub Issue khi tests fail
- Assign cho người push code
- Link trực tiếp đến workflow logs

### 🔧 Workflow Configuration

File: `.github/workflows/test.yml`

**Triggers:**

- Push to branches: `main`, `develop`, `Tuan`
- Pull requests to: `main`, `develop`
- Manual trigger (workflow_dispatch)

**Jobs:**

```yaml
test-backend:
  - Install dependencies (with cache)
  - Run Jest tests
  - Upload coverage reports
  - Create issue if failed

test-frontend:
  - Install dependencies (with cache)
  - Run Vitest tests
  - Upload coverage reports
  - Create issue if failed
```

### 📊 Viewing Test Results

1. Vào tab **Actions** trên GitHub
2. Click vào workflow run mới nhất
3. Xem logs chi tiết từng test case
4. Download coverage reports (Artifacts)

**Example output:**

```
PASS  __tests__/auth.test.js
  ✓ should login successfully (120ms)
  ✓ should fail with wrong password (80ms)

Test Suites: 2 passed, 2 failed, 4 total
Tests:       6 passed, 3 failed, 9 total
```

📄 Chi tiết: [GITHUB_ACTIONS_SETUP.md](GITHUB_ACTIONS_SETUP.md)

---

## 📁 Cấu trúc thư mục

```
sgu_ktpm_team/
├── .github/
│   └── workflows/
│       └── test.yml                    # GitHub Actions CI/CD
│
├── Classroom/                          # Bài tập lớp học
│   ├── Buu/
│   ├── Nguyen/
│   └── Tuan/
│
├── DoAn/                              # Thư mục chính của dự án
│   ├── README.md                      # Hướng dẫn chạy dự án
│   └── SGU_KTPM/
│       ├── docker-compose.yml         # Docker orchestration
│       ├── render.yaml               # Deploy config
│       │
│       ├── Plant_BE/                 # Backend (Express.js)
│       │   ├── __tests__/            # Unit tests (Jest)
│       │   │   ├── helpers/
│       │   │   │   └── testHelper.js
│       │   │   ├── auth.test.js
│       │   │   ├── order.test.js
│       │   │   ├── product.test.js
│       │   │   └── search.test.js
│       │   ├── config/               # Database config
│       │   ├── controllers/          # Business logic
│       │   ├── middleware/           # Auth, validation
│       │   ├── models/               # Data models
│       │   ├── routes/               # API routes
│       │   ├── public/               # Static files
│       │   ├── utils/                # Utilities
│       │   ├── index.js              # Server entry
│       │   ├── package.json
│       │   ├── jest.config.js        # Jest configuration
│       │   ├── Dockerfile
│       │   ├── TESTING_README.md     # Testing guide
│       │   └── QUICKSTART.md
│       │
│       └── Plant_FE/                 # Frontend (React + Vite)
│           ├── src/
│           │   ├── __tests__/        # Unit tests (Vitest)
│           │   │   ├── setup.js
│           │   │   └── CartContext.test.jsx
│           │   ├── components/       # React components
│           │   ├── contexts/         # CartContext
│           │   ├── pages/            # Page components
│           │   ├── assets/           # Images, styles
│           │   └── App.jsx           # App entry
│           ├── public/               # Public assets
│           ├── index.html
│           ├── package.json
│           ├── vite.config.js        # Vite config
│           ├── vitest.config.js      # Vitest config
│           ├── nginx.conf            # Nginx config
│           ├── Dockerfile
│           ├── TESTING_README.md
│           └── README.md
│
├── DoAn_related/                      # Tài liệu liên quan
│   ├── Buu/
│   ├── Nguyen/
│   └── Tuan/
│
├── README.md                          # ⭐ File này
├── TEST_CASES.md                      # Chi tiết test cases
├── UNIT_TEST_SUMMARY.md               # Tóm tắt unit tests
├── FINAL_COMPLETION.md                # Báo cáo hoàn thành
├── GITHUB_ACTIONS_SETUP.md            # Hướng dẫn CI/CD
├── TESTING_QUICK_REFERENCE.md         # Quick reference
└── PRE_PUSH_CHECKLIST.md             # Checklist trước khi push
```

---

## 📖 API Documentation

### 🔐 Authentication

| Method | Endpoint             | Description        | Auth Required |
| ------ | -------------------- | ------------------ | ------------- |
| POST   | `/api/auth/login`    | Đăng nhập          | ❌            |
| POST   | `/api/auth/register` | Đăng ký            | ❌            |
| GET    | `/api/auth/profile`  | Lấy thông tin user | ✅            |

### 🛍️ Products

| Method | Endpoint            | Description            | Auth Required |
| ------ | ------------------- | ---------------------- | ------------- |
| GET    | `/api/products`     | Lấy danh sách sản phẩm | ❌            |
| GET    | `/api/products/:id` | Lấy chi tiết sản phẩm  | ❌            |
| POST   | `/api/products`     | Tạo sản phẩm mới       | ✅ (Admin)    |
| PUT    | `/api/products/:id` | Cập nhật sản phẩm      | ✅ (Admin)    |
| DELETE | `/api/products/:id` | Xóa sản phẩm           | ✅ (Admin)    |

### 📦 Orders

| Method | Endpoint          | Description           | Auth Required |
| ------ | ----------------- | --------------------- | ------------- |
| GET    | `/api/orders`     | Lấy đơn hàng của user | ✅            |
| GET    | `/api/orders/:id` | Chi tiết đơn hàng     | ✅            |
| POST   | `/api/orders`     | Tạo đơn hàng mới      | ✅            |
| PUT    | `/api/orders/:id` | Cập nhật trạng thái   | ✅ (Admin)    |

### 🔍 Search

| Method | Endpoint                               | Description       | Auth Required |
| ------ | -------------------------------------- | ----------------- | ------------- |
| GET    | `/api/search?q=keyword`                | Tìm kiếm sản phẩm | ❌            |
| GET    | `/api/search?category=indoor`          | Lọc theo category | ❌            |
| GET    | `/api/search?minPrice=50&maxPrice=200` | Lọc theo giá      | ❌            |

**Example Request:**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"admin123456"}'
```

**Example Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@gmail.com",
    "role": "admin"
  }
}
```

---

## ✨ Tính năng chính

### 👥 Người dùng (User)

- ✅ Đăng ký, đăng nhập (JWT Authentication)
- ✅ Xem danh sách sản phẩm
- ✅ Tìm kiếm, lọc sản phẩm (theo tên, category, giá)
- ✅ Thêm sản phẩm vào giỏ hàng (localStorage)
- ✅ Quản lý giỏ hàng (thêm, xóa, tăng/giảm số lượng)
- ✅ Đặt hàng
- ✅ Xem lịch sử đơn hàng

### 👨‍💼 Admin

- ✅ Quản lý sản phẩm (CRUD)
- ✅ Quản lý đơn hàng (xem, cập nhật trạng thái)
- ✅ Quản lý người dùng
- ✅ Dashboard thống kê

### 🧪 Testing & Quality

- ✅ 18 Unit test cases (Jest + Vitest)
- ✅ Mocking database và localStorage
- ✅ Coverage reports (78% average)
- ✅ CI/CD với GitHub Actions
- ✅ Automated issue creation on test failure

---

## 👨‍💻 Team Members

| Tên                 | MSSV       | Vai trò   | GitHub                                                 | Email                     |
| ------------------- | ---------- | --------- | ------------------------------------------------------ | ------------------------- |
| **Lê Thanh Bửu**    | 3122411019 | Developer | [@Buu](#)                                              | lethanhbuu@example.com    |
| **Lý Chấn Nguyên**  | 3122411135 | Developer | [@nguyenlychan128](https://github.com/nguyenlychan128) | nguyenlychan@example.com  |
| **Hoàng Minh Tuấn** | 3122411232 | Developer | [@HoangMinhTu4n](#)                                    | hoangminhtuan@example.com |

---

## 🐛 Troubleshooting

### Problem: Docker containers không start

**Solution:**

```bash
# Kiểm tra Docker đã chạy chưa
docker ps

# Xóa containers và volumes cũ
docker-compose down -v

# Rebuild lại từ đầu
docker-compose up --build
```

### Problem: Port đã được sử dụng

**Solution:**

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>
```

### Problem: Tests fail khi chạy local

**Solution:**

```bash
# Clear cache và reinstall
rm -rf node_modules package-lock.json
npm install

# Chạy lại tests
npm test
```

### Problem: Cannot connect to database

**Solution:**

- Kiểm tra MSSQL container đang chạy: `docker ps`
- Verify connection string trong config
- Check firewall settings

---

## 📚 Tài liệu tham khảo

### Official Documentation

- [Node.js](https://nodejs.org/docs/)
- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Docker](https://docs.docker.com/)

### Testing

- [Jest Documentation](https://jestjs.io/)
- [Vitest Guide](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)

### Project Docs

- [UNIT_TEST_SUMMARY.md](UNIT_TEST_SUMMARY.md) - Tổng hợp unit tests
- [TEST_CASES.md](TEST_CASES.md) - Chi tiết test cases
- [GITHUB_ACTIONS_SETUP.md](GITHUB_ACTIONS_SETUP.md) - CI/CD setup
- [CART_ARCHITECTURE.md](DoAn/SGU_KTPM/CART_ARCHITECTURE.md) - Cart architecture
- [FINAL_COMPLETION.md](FINAL_COMPLETION.md) - Completion report

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions, issues and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

**Before pushing:**

- ✅ Run tests locally: `npm test`
- ✅ Check code quality
- ✅ Update documentation if needed
- 📋 See [PRE_PUSH_CHECKLIST.md](PRE_PUSH_CHECKLIST.md)

---

## 📞 Contact & Support

Nếu bạn gặp vấn đề hoặc có câu hỏi:

- 🐛 **Bug Reports:** [Create an issue](https://github.com/nguyenlychan128/sgu_ktpm_team/issues)
- 💡 **Feature Requests:** [Discussions](https://github.com/nguyenlychan128/sgu_ktpm_team/discussions)
- 📧 **Email:** nguyenlychan128@gmail.com

---

## 🌟 Acknowledgments

- Đại học Sài Gòn (SGU) - Khoa Công nghệ Thông tin
- Giảng viên môn Kiểm Thử Phần Mềm
- All contributors and team members

---

<div align="center">

**Made with ❤️ by SGU KTPM Team**

⭐ **Don't forget to star this repo if you find it helpful!** ⭐

[⬆ Back to top](#-sgu-ktpm-team---plant-e-commerce-project)

</div>
