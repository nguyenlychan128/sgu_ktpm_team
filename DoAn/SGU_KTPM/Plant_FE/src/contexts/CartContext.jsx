import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  // load giỏ hàng từ localStorage (nếu có)
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // mỗi khi cart thay đổi → lưu vào localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1, replace = false) => {
    setCart((prevCart) => {
      // tìm sản phẩm đã có chưa
      const index = prevCart.findIndex((item) => Number(item.id) === Number(product.id));
      // console.log(product);

      if (index !== -1) {
        // console.log("Sản phẩm đã tồn tại trong giỏ hàng")
        // nếu có rồi -> ghi đè số lượng
        return prevCart.map(item =>
        item.id === product.id ? { ...item, quantity: replace ? quantity : item.quantity + quantity } : item);
      } else {
        // nếu chưa có -> thêm sản phẩm mới
        // console.log("Đã thêm sản phẩm");
        return [...prevCart, { ...product, quantity }];
      }
    });
  };

  const increaseQty = (productId) => {
    // console.log("Đã tăng sản phẩm");
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQty = (productId) => {
    // console.log("Đã giảm sản phẩm");
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0) // xoá nếu = 0
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);                // reset state
    localStorage.removeItem("cart"); // xóa trong localStorage
  };


  const value = { cart, addToCart, increaseQty, decreaseQty, removeFromCart, clearCart};
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
