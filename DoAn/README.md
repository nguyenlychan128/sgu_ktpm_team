# 🌿 SGU_KTPM Project

## 🚀 Hướng dẫn chạy dự án sau khi đã clone về

### 1️⃣ Cài đặt dependencies cho Backend và Frontend

- Mở terminal và di chuyển vào thư mục **Backend**:
  ```bash
  cd Plant_BE
  npm install
  
- Mở terminal và di chuyển vào thư mục **Frontend**:
  ```bash
  cd Plant_FE
  npm install
### 2️⃣ Quay về thư mục gốc, là thư mục SGU_KTPM chứa FE và BE
- Đầu tiên dùng lệnh quay về thư mục gốc
  ```bash
  cd ..
- Chạy lệnh để build container
  ```bash
  docker-compose up --build
### 3️⃣ Sau khi đã hoàn thành bước 2 , mở cổng kiểm tra web chạy hay chưa
- Frontend (FE): mở trình duyệt và truy cập
👉 http://localhost:8081

- Backend (BE): chạy tại
👉 http://localhost:3000

- Muốn sang trang quản trị viên(admin) thì dùng  http://localhost:8081/admin
- Tài khoản admin: TK: admin@gmail.com MK: admin123 (đồng nhất với README gốc; cần đối chiếu với DB seed thực tế)

### ⚙️ Ghi chú
- Trước khi build Docker, đảm bảo bạn đã cài Docker và Docker Compose.
