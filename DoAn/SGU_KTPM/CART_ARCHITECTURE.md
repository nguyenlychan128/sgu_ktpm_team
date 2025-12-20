# 🛒 Kiến trúc Giỏ hàng (Cart Architecture)

## 📐 Tổng quan

Hệ thống sử dụng **kiến trúc phân tán** cho quản lý giỏ hàng:
- **Frontend:** Quản lý state giỏ hàng (CartContext + localStorage)
- **Backend:** Cung cấp Product APIs và xử lý Orders

---

## 🔄 Luồng hoạt động

### 1️⃣ **Thêm sản phẩm vào giỏ hàng**

```
User clicks "Add to Cart"
        ↓
Frontend (Plant_FE)
├── Call API: GET /api/product/:id  ← [Backend API được test]
├── Get product details (name, price, image, etc.)
├── Update CartContext state
└── Save to localStorage
```

### 2️⃣ **Xem giỏ hàng**

```
User opens Cart page
        ↓
Frontend (Plant_FE)
├── Read from localStorage
├── Load CartContext
└── Display cart items
```

### 3️⃣ **Đặt hàng (Checkout)**

```
User clicks "Checkout"
        ↓
Frontend prepares order data from CartContext
        ↓
Backend (Plant_BE)
├── POST /api/order  ← [Backend API được test]
├── Create order in database
├── Reduce inventory
└── Return order confirmation
        ↓
Frontend
├── Clear CartContext
└── Clear localStorage
```

---

## 📁 Cấu trúc Frontend Cart (Plant_FE)

```
Plant_FE/
└── src/
    ├── contexts/
    │   └── CartContext.jsx        # React Context cho Cart state
    ├── pages/
    │   └── Cart.jsx               # Cart page component
    ├── components/
    │   ├── ProductCard.jsx        # "Add to Cart" button
    │   └── CartItem.jsx           # Cart item display
    └── utils/
        └── localStorage.js        # localStorage helpers
```

### CartContext API (Frontend)

```javascript
// CartContext provides:
const {
  cartItems,          // Array of cart items
  addToCart,          // (product) => void
  removeFromCart,     // (productId) => void
  updateQuantity,     // (productId, quantity) => void
  clearCart,          // () => void
  getTotalPrice,      // () => number
  getTotalItems       // () => number
} = useCart();
```

---

## 🔌 Backend APIs được sử dụng

### Product APIs (Tested in `product.test.js`)

```javascript
// Lấy danh sách sản phẩm (cho catalog/search)
GET /api/product?page=1&limit=8&keyword=...
Response: { data: [...], total, currentPage, totalPages }

// Lấy chi tiết sản phẩm (khi add to cart)
GET /api/product/:id
Response: { ProductID, pName, pPrice, pDesc, ImgURL, StockQuantity, ... }
```

### Order APIs (Tested in `order.test.js`)

```javascript
// Tạo đơn hàng từ cart
POST /api/order
Headers: { Authorization: "Bearer <token>" }
Body: {
  items: [
    { productId: 1, quantity: 2, price: 100000 },
    { productId: 3, quantity: 1, price: 150000 }
  ],
  totalAmount: 350000,
  customerName: "...",
  phoneNumber: "...",
  address: "..."
}
Response: { msg: "Order placed successfully!", orderId }
```

---

## ✅ Ưu điểm của kiến trúc này

### Frontend (CartContext + localStorage)
- ✅ **Fast:** Không cần API call mỗi lần thao tác cart
- ✅ **Offline-ready:** Cart vẫn hoạt động khi mất kết nối
- ✅ **Persistent:** Giữ cart khi reload trang
- ✅ **Better UX:** Instant feedback, no loading

### Backend (Product + Order APIs)
- ✅ **Stateless:** Không cần quản lý cart state
- ✅ **Simple:** Chỉ handle products và orders
- ✅ **Scalable:** Dễ scale horizontal
- ✅ **Secure:** Validate khi checkout, không trust frontend

---

## 🧪 Testing Strategy

### Frontend Tests (Không trong scope này)
```javascript
// CartContext.test.jsx
- Test addToCart()
- Test removeFromCart()
- Test updateQuantity()
- Test clearCart()
- Test localStorage persistence
```

### Backend Tests (✅ Đã implement)
```javascript
// product.test.js
✅ Test GET /api/product - List products
✅ Test GET /api/product/:id - Get product details

// order.test.js
✅ Test POST /api/order - Create order from cart
✅ Test GET /api/order/my-orders - Get user orders
```

---

## 🔐 Security Considerations

### Frontend Cart
- ⚠️ **Không tin tưởng frontend data** khi checkout
- Frontend cart chỉ là UX/UI state
- Có thể bị user modify trong localStorage

### Backend Validation
```javascript
// Khi checkout, backend PHẢI:
✅ Verify product IDs exist
✅ Check current prices (không dùng price từ frontend)
✅ Validate stock availability
✅ Verify user authentication
✅ Calculate total amount lại
```

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    USER ACTIONS                          │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
    Browse          Add to Cart        Checkout
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Frontend   │  │   Frontend   │  │   Frontend   │
│  GET /api/   │  │  CartContext │  │ POST /api/   │
│  product     │  │  localStorage│  │  order       │
└──────┬───────┘  └──────────────┘  └──────┬───────┘
       │                                    │
       │  ┌─────────────────────────────┐   │
       └─→│     Backend (Plant_BE)      │←──┘
          │                             │
          │  ├─ Product APIs (tested)   │
          │  ├─ Order APIs (tested)     │
          │  ├─ Auth APIs (tested)      │
          │  └─ Search APIs (tested)    │
          │                             │
          └─────────────┬───────────────┘
                        │
                        ▼
                  ┌──────────┐
                  │ Database │
                  │ (MSSQL)  │
                  └──────────┘
```

---

## 💡 Best Practices được áp dụng

### 1. **Separation of Concerns**
- Frontend: UI State & User Experience
- Backend: Business Logic & Data Persistence

### 2. **Progressive Enhancement**
- Cart hoạt động ngay cả khi backend chậm
- Graceful degradation khi offline

### 3. **Security First**
- Frontend cart chỉ là "draft"
- Backend validate mọi thứ khi checkout
- Price/stock được fetch real-time khi đặt hàng

### 4. **Performance Optimized**
- localStorage cho instant cart updates
- API calls chỉ khi cần (product details, checkout)
- Minimize backend load

---

## 🎯 Kết luận

**Giỏ hàng KHÔNG có backend API riêng** là design decision đúng đắn vì:

1. ✅ Better UX - Instant response
2. ✅ Less server load - Stateless backend
3. ✅ Simpler architecture - Frontend owns cart state
4. ✅ Secure - Backend validates khi checkout

**Backend tests** tập trung vào:
- Product APIs (để FE build cart)
- Order APIs (để FE checkout cart)
- Auth APIs (để secure checkout)
- Search APIs (để FE filter products)

**Đây là kiến trúc phổ biến và được recommend cho e-commerce applications! 🎉**
