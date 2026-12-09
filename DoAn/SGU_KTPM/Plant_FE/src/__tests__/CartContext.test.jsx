// Frontend Cart Tests - Testing CartContext functionality
// Note: Đây là FRONTEND test, chạy với Vitest + React Testing Library

import { renderHook, act } from '@testing-library/react';
import { CartProvider, useCart } from '../contexts/CartContext';

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

global.localStorage = localStorageMock;

describe('Cart Context Tests (Frontend Giỏ hàng)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('addToCart - Thêm sản phẩm vào giỏ hàng', () => {
    it('should add a new product to cart successfully', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct = {
        id: 1,
        name: 'Cây Sen Đá',
        price: 150000,
        image: 'sen-da.jpg'
      };

      act(() => {
        result.current.addToCart(mockProduct, 2);
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0]).toMatchObject({
        id: 1,
        name: 'Cây Sen Đá',
        quantity: 2
      });

      // Verify localStorage was updated
      const savedCart = JSON.parse(localStorage.getItem('cart'));
      expect(savedCart).toHaveLength(1);
      expect(savedCart[0].quantity).toBe(2);
    });

    it('should increase quantity when adding existing product', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct = {
        id: 1,
        name: 'Cây Sen Đá',
        price: 150000,
        image: 'sen-da.jpg'
      };

      // Add product first time
      act(() => {
        result.current.addToCart(mockProduct, 2);
      });

      // Add same product again
      act(() => {
        result.current.addToCart(mockProduct, 1);
      });

      // Should have only 1 item but quantity increased
      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].quantity).toBe(3); // 2 + 1
    });

    it('khi thêm sản phẩm trùng, không sửa nhầm sản phẩm khác', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => {
        result.current.addToCart({ id: 1, name: 'A', price: 1000 }, 1);
        result.current.addToCart({ id: 2, name: 'B', price: 1000 }, 5);
      });
      act(() => result.current.addToCart({ id: 1, name: 'A', price: 1000 }, 1));

      expect(result.current.cart.find((i) => i.id === 1).quantity).toBe(2);
      expect(result.current.cart.find((i) => i.id === 2).quantity).toBe(5); // không đổi
    });

    it('should merge items when id types differ (string from cart, number from API)', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => {
        result.current.addToCart({ id: '1', name: 'Cây Sen Đá', price: 150000 }, 1);
      });
      act(() => {
        result.current.addToCart({ id: 1, name: 'Cây Sen Đá', price: 150000 }, 2);
      });

      // Regression: trước đây findIndex dùng Number(...) nhưng map dùng ===,
      // nên tạo ra 2 dòng trùng cùng một sản phẩm.
      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].quantity).toBe(3);
    });
  });

  describe('Boundary - số lượng không hợp lệ', () => {
    const mockProduct = { id: 1, name: 'Product 1', price: 100000 };

    it.each([
      [0, 1],
      [-3, 1],
      [1.9, 1],
      [NaN, 1],
      [Infinity, 1],
      ['abc', 1],
      [5, 5]
    ])('addToCart với quantity=%p → quantity %p', (input, expected) => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => {
        result.current.addToCart(mockProduct, input);
      });

      expect(result.current.cart[0].quantity).toBe(expected);
    });

    it('addToCart sản phẩm đã có với quantity âm không làm giảm số lượng', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => result.current.addToCart(mockProduct, 3));
      act(() => result.current.addToCart(mockProduct, -1));

      expect(result.current.cart[0].quantity).toBe(4); // 3 + max(1, -1)=1
    });

    it('decreaseQty khi quantity = 1 → xoá, không bao giờ để số lượng âm', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => result.current.addToCart(mockProduct, 1));
      act(() => result.current.decreaseQty(1));
      expect(result.current.cart).toHaveLength(0);
    });
  });

  describe('removeFromCart - Xóa sản phẩm khỏi giỏ hàng', () => {
    it('should remove product from cart successfully', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct1 = { id: 1, name: 'Product 1', price: 100000 };
      const mockProduct2 = { id: 2, name: 'Product 2', price: 200000 };

      // Add two products
      act(() => {
        result.current.addToCart(mockProduct1, 1);
        result.current.addToCart(mockProduct2, 1);
      });

      expect(result.current.cart).toHaveLength(2);

      // Remove first product
      act(() => {
        result.current.removeFromCart(1);
      });

      expect(result.current.cart).toHaveLength(1);
      expect(result.current.cart[0].id).toBe(2);
      
      // Verify localStorage was updated
      const savedCart = JSON.parse(localStorage.getItem('cart'));
      expect(savedCart).toHaveLength(1);
    });
  });

  describe('increaseQty - Tăng số lượng sản phẩm', () => {
    it('chỉ tăng sản phẩm được chọn, không đụng sản phẩm khác', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => {
        result.current.addToCart({ id: 1, name: 'A', price: 1000 }, 1);
        result.current.addToCart({ id: 2, name: 'B', price: 1000 }, 3);
      });
      act(() => result.current.increaseQty(1));

      expect(result.current.cart.find((i) => i.id === 1).quantity).toBe(2);
      expect(result.current.cart.find((i) => i.id === 2).quantity).toBe(3); // không đổi
    });

    it('should increase product quantity', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct = { id: 1, name: 'Product 1', price: 100000 };

      act(() => {
        result.current.addToCart(mockProduct, 1);
      });

      expect(result.current.cart[0].quantity).toBe(1);

      act(() => {
        result.current.increaseQty(1);
      });

      expect(result.current.cart[0].quantity).toBe(2);
    });
  });

  describe('decreaseQty - Giảm số lượng sản phẩm', () => {
    it('chỉ giảm sản phẩm được chọn, không đụng sản phẩm khác', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      act(() => {
        result.current.addToCart({ id: 1, name: 'A', price: 1000 }, 3);
        result.current.addToCart({ id: 2, name: 'B', price: 1000 }, 3);
      });
      act(() => result.current.decreaseQty(1));

      expect(result.current.cart.find((i) => i.id === 1).quantity).toBe(2);
      expect(result.current.cart.find((i) => i.id === 2).quantity).toBe(3); // không đổi
    });

    it('should decrease product quantity', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct = { id: 1, name: 'Product 1', price: 100000 };

      act(() => {
        result.current.addToCart(mockProduct, 3);
      });

      expect(result.current.cart[0].quantity).toBe(3);

      act(() => {
        result.current.decreaseQty(1);
      });

      expect(result.current.cart[0].quantity).toBe(2);
    });

    it('should remove product when quantity becomes 0', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct = { id: 1, name: 'Product 1', price: 100000 };

      act(() => {
        result.current.addToCart(mockProduct, 1);
      });

      expect(result.current.cart).toHaveLength(1);

      // Decrease to 0 should remove product
      act(() => {
        result.current.decreaseQty(1);
      });

      expect(result.current.cart).toHaveLength(0);
    });
  });

  describe('clearCart - Xóa toàn bộ giỏ hàng', () => {
    it('should clear all items from cart', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct1 = { id: 1, name: 'Product 1', price: 100000 };
      const mockProduct2 = { id: 2, name: 'Product 2', price: 200000 };

      act(() => {
        result.current.addToCart(mockProduct1, 2);
        result.current.addToCart(mockProduct2, 1);
      });

      expect(result.current.cart).toHaveLength(2);

      act(() => {
        result.current.clearCart();
      });

      expect(result.current.cart).toHaveLength(0);
      
      // Verify localStorage was cleared
      const savedCart = localStorage.getItem('cart');
      expect(savedCart).toBeNull();
    });
  });

  describe('localStorage persistence - Lưu trữ giỏ hàng', () => {
    it('localStorage rỗng → giỏ hàng trống', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });
      expect(result.current.cart).toEqual([]);
    });

    it('localStorage chứa JSON hỏng → reset về [] thay vì crash', () => {
      localStorage.setItem('cart', 'not-json{');
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });
      expect(result.current.cart).toEqual([]);
      expect(localStorage.getItem('cart')).toBeNull();
    });

    it('localStorage chứa JSON không phải mảng → reset về []', () => {
      localStorage.setItem('cart', '{"foo":1}');
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });
      expect(result.current.cart).toEqual([]);
    });

    it('should persist cart to localStorage when adding items', () => {
      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      const mockProduct = { id: 1, name: 'Product 1', price: 100000 };

      act(() => {
        result.current.addToCart(mockProduct, 2);
      });

      const savedCart = JSON.parse(localStorage.getItem('cart'));
      expect(savedCart).toBeDefined();
      expect(savedCart).toHaveLength(1);
      expect(savedCart[0]).toMatchObject({
        id: 1,
        name: 'Product 1',
        quantity: 2
      });
    });

    it('should load cart from localStorage on initialization', () => {
      // Pre-populate localStorage
      const initialCart = [
        { id: 1, name: 'Product 1', price: 100000, quantity: 2 },
        { id: 2, name: 'Product 2', price: 200000, quantity: 1 }
      ];
      localStorage.setItem('cart', JSON.stringify(initialCart));

      const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
      const { result } = renderHook(() => useCart(), { wrapper });

      // Should load from localStorage
      expect(result.current.cart).toHaveLength(2);
      expect(result.current.cart[0].quantity).toBe(2);
      expect(result.current.cart[1].quantity).toBe(1);
    });
  });
});
