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

Dự án có **156 test cases** chạy thường và PASS: **69 Backend + 81 Frontend + 6 E2E**. Thêm **1 E2E full-stack opt-in** (`E2E_REAL_API=1`) dùng DB thật — CI mặc định skip vì không có DB. Số liệu coverage dưới đây là số thực tế từ `npm test`, không phải tỷ lệ pass được ghi tay. Ngưỡng tối thiểu được enforce trong `jest.config.js` / `vitest.config.js`. Trạng thái truy vết xem `DoAn_related/Nguyen/RTM.md`.

### 📊 Test Coverage (đo thực tế)

| Component    | Test Cases | Statements | Branches | Functions | Status |
| ------------ | ---------- | ---------- | -------- | --------- | ------ |
| **Backend**  | 69         | 77.81%     | 88.33%   | 77.41%    | ✅ pass |
| **Frontend** | 81         | 40.37%     | 79.28%   | 48.42%    | ✅ pass |
| **E2E**      | 6          | —          | —        | —         | ✅ pass (Playwright, API mock) |
| **E2E full-stack** | 1   | —          | —        | —         | ✅ opt-in, DB thật |
| **Total**    | 156        | —          | —        | —         | ✅ pass |

**Coverage thresholds (đã ratchet):** BE 76 / 86 / 76 / 76 · FE 38 / 78 / 46 / 38 (stmts/branches/functions/lines). `Shop`/`Header` đã có component test nên coverage global FE tăng; trang Admin vẫn chưa component test.

### Lớp kiểm thử

| Lớp | Công cụ | Số test | File |
|-----|---------|---------|------|
| Unit + API (BE) | Jest + Supertest | 69 | `Plant_BE/__tests__/*.test.js` |
| Unit + Component (FE) | Vitest + Testing Library | 81 | `Plant_FE/src/__tests__/*` |
| E2E | Playwright (Chromium, API chặn route) | 6 | `Plant_FE/tests/e2e/{admin-crud,customer-checkout}.spec.js` |
| E2E full-stack | Playwright + DB thật (opt-in) | 1 | `tests/e2e/fullstack.spec.js` |
| Hiệu năng | Node perf runner (p95/p99, error rate) | `npm run test:perf` — **PASS**: error 0%, p95 3.5ms | — |
| Hiệu năng dữ liệu lớn | Seed 2000 sản phẩm + search liên tục, cache TTL=0 | `npm run test:perf:large` — **PASS**: 4645 request, error 0%, p95 2.9ms, tự cleanup | — |
| Mutation testing | Stryker 8 (Vitest runner) | `CartContext`: **97.37%**, `npm run test:mutation` | `Plant_FE/stryker.conf.json` |

### 🔙 Backend Tests

**Test Suites (7, 69 cases):**

- ✅ `auth.test.js` - Authentication
- ✅ `order.test.js` - Order Management
- ✅ `product.test.js` - Product API
- ✅ `search.test.js` - Product Search + logic lọc
- ✅ `authz.test.js` - Phân quyền + chủ sở hữu + boundary/state + negative
- ✅ `orderUtils.test.js` - Validate items + tính lại tổng
- ✅ `productCache.test.js` - Cache danh sách sản phẩm (hit/clear/khác filter)
- `npm run db:init` - Tạo schema/idempotent nếu DB bị xóa (`scripts/create-schema.js`)

**Chạy tests:**

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm test                       # unit + API + coverage
npm run test:perf              # kiểm thử hiệu năng (cần server + DB thật)
```

Watch mode: `npm run test:watch`.

### 🎨 Frontend Tests

**Test Suites (8, 81 cases):**

- `CartContext.test.jsx` - Giỏ hàng context + boundary + localStorage
- `Cart.test.jsx` - Trang giỏ hàng component
- `Shop.test.jsx` - Tìm kiếm/lọc + thông báo "Product not found!"
- `Header.test.jsx` - Menu theo trạng thái đăng nhập/quyền
- `Checkout.test.jsx` - Đặt hàng, validation, **chống double-submit**
- `Checkout.validation.test.jsx` - Boundary/negative chi tiết checkout
- `Order.test.jsx` - Lịch sử đơn hàng component
- `Register.test.jsx` - Form đăng ký + regression validation
- *(E2E tách riêng `tests/e2e`: 6 test chạy thường + 1 full-stack opt-in)*

**Chạy tests:**

```bash
cd DoAn/SGU_KTPM/Plant_FE
npm test              # unit + component + coverage
npm run test:e2e      # E2E Playwright (6 chạy, 1 full-stack skip)
E2E_REAL_API=1 npm run test:e2e  # bật E2E full-stack (cần backend + DB)
npm run test:mutation # Stryker mutation testing (CartContext)

# UI mode
npm run test:ui
```

### 📚 Tài liệu Testing chi tiết:

- [Backend Testing Guide](DoAn/SGU_KTPM/Plant_BE/TESTING_README.md)
- [Frontend Testing Guide](DoAn/SGU_KTPM/Plant_FE/TESTING_README.md)
- [Test Design (Web)](DoAn_related/Nguyen/Test_Design_Web_Application.xlsx)
- [Unit Test Summary](UNIT_TEST_SUMMARY.md)

---

## 🔄 CI/CD Pipeline

Dự án sử dụng **GitHub Actions** để tự động hóa testing; cấu hình deploy có trong `DoAn/SGU_KTPM/render.yaml` (Render: BE Node + FE static, env DB/JWT/VITE_API_URL nhập trong dashboard). GitHub Actions hiện **chỉ chạy test**, không tự deploy.

### 🤖 Workflow Features

✅ **Automated Testing**

- Chạy tự động mỗi khi push code
- Test song song: Backend + Frontend trên Node 20.x
- **Job chuyển đỏ và chặn merge khi test fail** (exit code không bị nuốt)
- Generate coverage reports

✅ **Quality Assurance**

- Phát hiện bugs sớm
- Ngăn chặn code lỗi được merge
- Đảm bảo tests luôn pass

✅ **Auto Issue Creation**

- Tự động tạo GitHub Issue khi tests fail
- Link trực tiếp đến workflow logs
- Tên người push nằm trong nội dung issue (không auto-assign, tránh lỗi permissions)

### 🔧 Workflow Configuration

File: `.github/workflows/test.yml`

**Triggers:**

- Push to branches: `main`, `Dev`, `Tuan`
- Pull requests to: `main`, `Dev`
- Manual trigger (workflow_dispatch)

**Jobs:**

```yaml
test-backend:
  - Install dependencies (with cache)
  - Run Jest tests (fail = job đỏ)
  - Upload coverage reports
  - Create issue if failed

test-frontend:
  - Install dependencies (with cache)
  - Run Vitest + component test (fail = job đỏ)
  - Upload coverage reports
  - Create issue if failed

test-e2e:
  - Install dependencies + Playwright Chromium
  - Run E2E khách mua hàng + admin (API chặn route, không cần DB)
  - Upload Playwright report
  - Job đỏ nếu test fail
```

### 📊 Viewing Test Results

1. Vào tab **Actions** trên GitHub
2. Click vào workflow run mới nhất
3. Xem logs chi tiết từng test case
4. Download coverage reports (Artifacts)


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
├── DoAn_related/Nguyen/Test_Design_Web_Application.xlsx  # Test design (nguồn)
├── UNIT_TEST_SUMMARY.md               # Tóm tắt unit tests
├── FINAL_COMPLETION.md                # Báo cáo hoàn thành
├── GITHUB_ACTIONS_SETUP.md            # Hướng dẫn CI/CD
├── TESTING_QUICK_REFERENCE.md         # Quick reference
└── PRE_PUSH_CHECKLIST.md             # Checklist trước khi push
```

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

### 🧪 Testing & Quality

- ✅ 22 Unit/API test cases (Jest + Supertest + Vitest)
- ✅ Mocking database và localStorage
- ✅ Coverage reports + `coverageThreshold` (baseline, tăng dần)
- ✅ CI/CD với GitHub Actions — **test fail → job đỏ → chặn merge**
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
- [Test_Design_Web_Application.xlsx](DoAn_related/Nguyen/Test_Design_Web_Application.xlsx) - Test design gốc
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
