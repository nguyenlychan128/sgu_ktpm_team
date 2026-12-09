import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  // load giỏ hàng từ localStorage (nếu có); chịu được JSON hỏng
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      if (!savedCart) return [];
      const parsed = JSON.parse(savedCart);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      localStorage.removeItem("cart"); // dữ liệu cũ hỏng → reset
      return [];
    }
  });

  // Một nguồn duy nhất cho localStorage: effect này chịu trách nhiệm lưu/xoá.
  // clearCart() chỉ cập nhật state; nếu gọi removeItem() ở clearCart() thì
  // effect sẽ ghi lại "[]" ngay sau đó và khoá localStorage không bao giờ rỗng.
  useEffect(() => {
    if (cart.length === 0) {
      localStorage.removeItem("cart");
    } else {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart]);

  const addToCart = (product, quantity = 1, replace = false) => {
    // Boundary: số lượng phải là số nguyên >= 1; số âm/0/NaN/Infinity → 1.
    const n = Number(quantity);
    const safeQuantity = Number.isFinite(n) ? Math.max(1, Math.floor(n)) : 1;
    setCart((prevCart) => {
      // tìm sản phẩm đã có chưa
      const index = prevCart.findIndex((item) => Number(item.id) === Number(product.id));
      // console.log(product);

      if (index !== -1) {
        // Cập nhật đúng phần tử đã tìm thấy ở bước trên. So sánh lại bằng
        // item.id === product.id ở đây sẽ hỏng khi FE lưu id dạng string và
        // chi tiết sản phẩm trả id dạng number (hoặc ngược lại).
        return prevCart.map((item, i) =>
          i === index
            ? { ...item, quantity: replace ? safeQuantity : item.quantity + safeQuantity }
            : item
        );
      } else {
        // nếu chưa có -> thêm sản phẩm mới
        // console.log("Đã thêm sản phẩm");
        return [...prevCart, { ...product, quantity: safeQuantity }];
      }
    });
  };

  const increaseQty = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        Number(item.id) === Number(productId)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQty = (productId) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          Number(item.id) === Number(productId)
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0) // xoá nếu = 0
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => Number(item.id) !== Number(productId)));
  };

  const clearCart = () => {
    // Effect ở trên sẽ removeItem("cart") khi state rỗng.
    setCart([]);
  };


  const value = { cart, addToCart, increaseQty, decreaseQty, removeFromCart, clearCart};
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
