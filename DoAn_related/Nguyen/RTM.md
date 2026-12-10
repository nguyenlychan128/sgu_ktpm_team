# Requirement Traceability Matrix (RTM) — Kiểm thử

Nguồn thiết kế: `DoAn_related/Nguyen/Test_Design_Web_Application.xlsx`, `Test_Design_API.xls`, `Test_Plan.docx`.
Mục đích: **mỗi tiêu chí trong test design phải map được sang ít nhất một test**; thấy được cái nào chưa có và chọn loại test phù hợp.

## Quy ước

- ID thiết kế `TDW-n` / `TDA-n` ← test case trong file design gốc.
- ID kiểm thử tự động theo lớp: `UT-` (unit) · `API-` (API integration) · `COMP-` (component) · `E2E-` (end-to-end) · `PERF-` (hiệu năng).
- Trạng thái: ✅ có test & đang pass · 🟡 một phần · ⏳ đã lên kế hoạch / đang thực hiện · 🔴 chưa test.

---

## 1. Tìm kiếm sản phẩm

| ID | Tiêu chí kiểm thử | Loại test | Mã test | File | Trạng thái |
|----|-------------------|-----------|---------|------|-----------|
| TDW-01 | Nhập từ khóa **tồn tại** → trả về sản phẩm phù hợp | API + UT | API-SEARCH-01; UT-SEARCH-01 | `Plant_BE/__tests__/search.test.js` | ✅ |
| TDW-02 | Nhập từ khóa **không tồn tại** → xử lý không có kết quả | UT + E2E | UT-SEARCH-03; E2E-FULLSTACK-SEARCH-MISS | `search.test.js`, `tests/e2e/fullstack.spec.js` | ✅ unit + API DB thật trả `[]` |
| TDW-03 | Từ khóa **rỗng** → không thực hiện lọc keyword | UT + API | UT-SEARCH-02; API-SEARCH-01 | `search.test.js`, `product.test.js` | ✅ |
| TDW-04 | Hiển thị đúng tên, hình ảnh | Component | COMP-SHOP-01 | `Plant_FE/__tests__/Shop.test.jsx` | ✅ |
| TDW-05 | Thông báo "Không tìm thấy sản phẩm" | Component | COMP-SHOP-02 | `Plant_FE/__tests__/Shop.test.jsx` | ✅ |
| TDW-06 | Hiệu năng: response **< 3s** | PERF | PERF-SEARCH-01 | `Plant_BE/perf/load-search.js` | ✅ sau ensureDb + cache: 456 request, error 0%, p95 3.5ms, p99 2813.8ms |
| TDW-07 | Dữ liệu lớn: tìm kiếm liên tục không treo/lỗi | PERF | PERF-SEARCH-02 | `Plant_BE/perf/large-data-search.js` | ✅ seed 2000 sản phẩm, cache TTL=0, 4645 request, error 0%, p95 2.9ms, p99 531.9ms; cleanup sạch |

## 2. Giỏ hàng

| ID | Tiêu chí kiểm thử | Loại test | Mã test | File | Trạng thái |
|----|-------------------|-----------|---------|------|-----------|
| TDW-08 | Thêm sản phẩm thành công | UT + COMP | UT-CART-01; COMP-CART-01 | `CartContext.test.jsx`, `Cart.test.jsx` | ✅ |
| TDW-09 | Sản phẩm trùng → tăng số lượng | UT | UT-CART-02; UT-CART-REG-01 | `CartContext.test.jsx` | ✅ |
| TDW-10 | Số lượng hợp lệ → cập nhật đúng | UT + COMP | UT-CART-03; UT-CART-04; COMP-CART-03 | `CartContext.test.jsx`, `Cart.test.jsx` | ✅ |
| TDW-11 | Số lượng không hợp lệ (số âm/0) → không cho nhập số âm | UT + COMP | UT-CART-BOUNDARY-* | `CartContext.test.jsx` | ✅ |
| TDW-12 | Xóa một sản phẩm khỏi giỏ | UT + COMP | UT-CART-05; COMP-CART-03; COMP-CART-04 | `CartContext.test.jsx`, `Cart.test.jsx` | ✅ |
| TDW-13 | Hiển thị đúng danh sách và tổng tiền | COMP | COMP-CART-02 | `Cart.test.jsx` | ✅ |
| TDW-14 | Lưu trữ lưu đúng dữ liệu giỏ hàng | UT | UT-CART-08 | `CartContext.test.jsx` | ✅ |
| TDW-15 | Có sản phẩm trong giỏ / nhiều sản phẩm → load < 2s | E2E | E2E-FULLSTACK-CART-LOAD | `tests/e2e/fullstack.spec.js` | ✅ opt-in: render 3 item < 2s |

## 3. Đơn hàng

| ID | Tiêu chí kiểm thử | Loại test | Mã test | File | Trạng thái |
|----|-------------------|-----------|---------|------|-----------|
| TDW-16 | Tạo đơn khi nhập đúng | API + COMP | API-ORDER-01; COMP-CHECKOUT-03 | `order.test.js`, `Checkout.test.jsx` | ✅ |
| TDW-17 | Thất bại / nhập sai → báo lỗi | COMP + API | COMP-CHECKOUT-02; COMP-CHECKOUT-VALIDATION-*; API-ORDER-NEG-* | `Checkout.test.jsx`, `Checkout.validation.test.jsx`, `order.test.js` | ✅ |
| TDW-18 | Xác nhận: thông báo sau khi đặt thành công | COMP | COMP-CHECKOUT-03 | `Checkout.test.jsx` | ✅ |
| TDW-19 | Lưu đơn hàng tổng quát + chi tiết | API | API-ORDER-ATOMIC | `order.test.js`, `orderModel.placeOrderAtomic` | ✅ mock + smoke DB thật (POST order 201, rollback transaction) |
| TDW-20 | Chi tiết đơn: đúng sản phẩm, giá | API + COMP + E2E | COMP-ORDER-04; E2E-FULLSTACK-DETAIL | `authz.test.js`, `Order.test.jsx`, `tests/e2e/fullstack.spec.js` | ✅ mock + API DB thật (`pName`, `UnitPrice`) |
| TDW-21 | Xem các đơn hàng (đã đăng nhập) | API + COMP + E2E | API-ORDER-02; COMP-ORDER-01; E2E-01; E2E-FULLSTACK | `order.test.js`, `Order.test.jsx`, `tests/e2e/customer-checkout.spec.js`, `tests/e2e/fullstack.spec.js` | ✅ E2E mock + fullstack opt-in (DB thật) |
| TDW-22 | Truy cập khi **chưa đăng nhập** → chặn / buộc login | API + E2E | API-ORDER-401; API-ORDER-403; COMP-CHECKOUT-01; E2E-GUARD | `order.test.js`, `Checkout.test.jsx`, `tests/e2e/customer-checkout.spec.js` | ✅ |
| TDW-23 | Huỷ đơn hàng (user Cancel đơn của mình) | API + COMP | API-AUTHZ-* | `authz.test.js`, `Order.test.jsx` | ✅ BE authz; component hiển thị nút Cancel cho Pending |

## 4. Phân quyền

| ID | Tiêu chí kiểm thử | Loại test | Mã test | File | Trạng thái |
|----|-------------------|-----------|---------|------|-----------|
| TDW-24 | Đăng nhập đúng quyền | API | API-AUTH-01; API-AUTHZ-role | `auth.test.js`, `authz.test.js` | ✅ |
| TDW-25 | Không quyền → chặn truy cập trái phép | API | API-AUTHZ-401; API-AUTHZ-403 | `authz.test.js` | ✅ |
| TDW-26 | Ẩn/hiện menu theo trạng thái đăng nhập/quyền | Component | COMP-HEADER-AUTH-* | `Plant_FE/__tests__/Header.test.jsx` | ✅ (customer vs guest) |
| TDW-27 | Admin CRUD sản phẩm | API + E2E | API-AUTHZ-product; E2E-ADMIN-* | `authz.test.js`, `tests/e2e/admin-crud.spec.js` | ✅ add/edit/delete E2E + authz API |
| TDW-28 | Admin quản lý đơn / tồn kho / user | API | API-AUTHZ-order; API-AUTHZ-inventory-CRUD; API-AUTHZ-user | `authz.test.js` | ✅ authz + CRUD happy path (chưa edge-case) |
| TDW-29 | Register: sai email/sai dữ liệu; email đã tồn tại; thành công | API + COMP | COMP-REGISTER-*; API-REGISTER-*; API-AUTH-REG-DUP-* | `Register.test.jsx`, `auth.test.js` | ✅ API register + component; E2E register chưa có |
| TDW-30 | Order status state machine: chuyển hợp lệ/không hợp lệ | API | API-ORDER-STATUS-* | `authz.test.js` | ✅ trạng thái hợp lệ/không hợp lệ; chuyển legal transition chưa ràng buộc |

## 5. Checkout frontend validation

| ID | Tiêu chí kiểm thử | Loại test | Mã test | File | Trạng thái |
|----|-------------------|-----------|---------|------|-----------|
| TDW-31 | Name bắt buộc, không ký tự đặc biệt/số | COMP | COMP-CHECKOUT-02-name | `Checkout.test.jsx`, `Checkout.validation.test.jsx` | ✅ |
| TDW-32 | Phone 10-11 chữ số | COMP | COMP-CHECKOUT-02-phone | `Checkout.test.jsx`, `Checkout.validation.test.jsx` | ✅ |
| TDW-33 | Address tối thiểu 5 ký tự | COMP | COMP-CHECKOUT-02-address | `Checkout.test.jsx`, `Checkout.validation.test.jsx` | ✅ |
| TDW-34 | Expiration MM/YY, CVV 3-4 số, Card 13-19 số (khi Card) | COMP | COMP-CHECKOUT-VALIDATION-CARD-* | `Checkout.validation.test.jsx` | ✅ (`it.each` invalid/valid) |
| TDW-35 | Double submit 1 click = 1 request (regression) | COMP | COMP-CHECKOUT-03-ONCE | `Checkout.test.jsx` | ✅ |

---

## Bảng test case mẫu (chuẩn chỉnh hơn — dùng cho các case mới)

| Field | Nội dung |
|-------|----------|
| **Test Case ID** | `E2E-01`, `API-ORDER-01`, `UT-CART-01`, `PERF-SEARCH-01` |
| **Requirement** | ID + nội dung yêu cầu (vd `TDW-21`, GET /api/orders/my-orders) |
| **Test Type** | Functional / Interface / Security / Performance / Boundary / Negative / State-transition |
| **Pre-condition** | Trạng thái trước (đã login, có sản phẩm,...) |
| **Test Data** | Dữ liệu kiểm thử cụ thể (kể cả boundary / invalid / injection-like) |
| **Steps** | Các bước kiểm tra (Given - When - Then) |
| **Expected Result** | Kết quả mong đợi chi tiết (status code, message, side effects, thời gian) |
| **Priority** | Critical / High / Medium / Low |
| **Actual Result** | Kết quả thực tế sau khi chạy |
| **Status** | PASS / FAIL / BLOCKED / SKIPPED |
| **Defect ID** | Link issue khi FAIL (vd `#52`, `BUG-xxx`) |

## Nguyên tắc

1. **Không test tautology**: assert trên dữ liệu do test tự mock tạo ra nhưng không kiểm tra logic đúng (đã xảy ra ở `search.test.js`, đã sửa ở PR 7).
2. **Cả 3 nhánh**: valid / invalid / boundary / abnormal cho mỗi trường & điều kiện.
3. **Traceability**: test case nào không map về requirement → bỏ; requirement nào không có test → gắn trạng thái 🔴/⏳ + lý do.
4. **CI enforce**: test fail = job đỏ = không merge; `coverageThreshold` baseline + tăng dần.
