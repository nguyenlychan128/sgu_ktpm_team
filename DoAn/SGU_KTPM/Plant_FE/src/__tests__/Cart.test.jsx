import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Cart from '../pages/Cart';
import { CartProvider } from '../contexts/CartContext';
import { AuthProvider } from '../contexts/AuthContext';
import { ModalProvider } from '../contexts/ModalContext';

function renderCart() {
  return render(
    <MemoryRouter>
      <ModalProvider>
        <AuthProvider>
          <CartProvider>
            <Cart />
          </CartProvider>
        </AuthProvider>
      </ModalProvider>
    </MemoryRouter>
  );
}

beforeEach(() => localStorage.clear());

describe('Cart page (component test)', () => {
  it('renders an empty cart state when there are no items', () => {
    const { container } = renderCart();
    expect(container.querySelector('.empty-cart')).not.toBeNull();
    expect(screen.queryByText('Shopping cart')).toBeNull();
  });

  it('renders items and computes the total amount', () => {
    localStorage.setItem(
      'cart',
      JSON.stringify([
        { id: 1, name: 'Cây Sen Đá', price: 150000, quantity: 2, desc: '', img: '' },
        { id: 2, name: 'Cây Kim Tiền', price: 100000, quantity: 1, desc: '', img: '' }
      ])
    );

    renderCart();

    expect(screen.getByText('Shopping cart')).toBeTruthy();
    expect(screen.getByText('Cây Sen Đá')).toBeTruthy();
    expect(screen.getByText('Cây Kim Tiền')).toBeTruthy();
    // (150000*2 + 100000) = 400000 ; separator phụ thuộc locale (. hoặc ,)
    expect(/\$400[.,]000/.test(document.body.textContent)).toBe(true);
  });

  it('removing and adjusting quantity updates totals', () => {
    localStorage.setItem(
      'cart',
      JSON.stringify([{ id: 1, name: 'Cây Sen Đá', price: 150000, quantity: 1, desc: '', img: '' }])
    );
    const { container } = renderCart();

    act(() => {
      fireEvent.click(container.querySelector('.cart__action--increase'));
    });
    expect(/\$300[.,]000/.test(document.body.textContent)).toBe(true);

    act(() => {
      fireEvent.click(container.querySelector('.cart__action--delete'));
    });
    expect(container.querySelector('.empty-cart')).not.toBeNull();
  });

  it('clear cart button empties the cart and localStorage', () => {
    localStorage.setItem('cart', JSON.stringify([{ id: 1, name: 'A', price: 1000, quantity: 1 }]));
    renderCart();

    act(() => {
      fireEvent.click(screen.getByText('Clear cart'));
    });

    expect(localStorage.getItem('cart')).toBeNull();
  });
});
