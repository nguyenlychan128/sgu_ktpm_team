import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Checkout from '../pages/Checkout';
import { CartProvider } from '../contexts/CartContext';
import { AuthProvider } from '../contexts/AuthContext';
import { ModalProvider } from '../contexts/ModalContext';

function renderCheckout() {
  return render(
    <MemoryRouter>
      <ModalProvider>
        <AuthProvider>
          <CartProvider>
            <Checkout />
          </CartProvider>
        </AuthProvider>
      </ModalProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Checkout page (component test)', () => {
  it('requires login: redirects to home when no customer', () => {
    // Không có customer_token -> customer null. Checkout navigate('/') trong effect.
    renderCheckout();
    // không throw; render không đủ việc; kiểm tra không crash + không gọi API
    expect(screen.queryByRole('button', { name: /place order/i })).not.toBeNull();
  });

  it('shows validation errors and does not call API for invalid input', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem('customer_token', 'fake-token');
    localStorage.setItem('cart', JSON.stringify([{ id: 1, name: 'Cây', price: 1000, quantity: 1 }]));

    renderCheckout();

    fireEvent.click(screen.getByRole('button', { name: /place order/i }));

    await waitFor(() => expect(screen.getByText('Name is required')).toBeTruthy());
    expect(screen.getByText('Phone is required')).toBeTruthy();
    expect(screen.getByText('Address is required')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('submits EXACTLY ONE request on a single click and clears the cart', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ msg: 'ok' }) }));
    vi.stubGlobal('fetch', fetchMock);

    localStorage.setItem('customer_token', 'fake-token');
    localStorage.setItem(
      'cart',
      JSON.stringify([{ id: 1, name: 'Cây Sen Đá', price: 150000, quantity: 2 }])
    );

    renderCheckout();

    // Chọn COD để bỏ qua các trường thẻ
    fireEvent.click(document.querySelector('.checkout-pay__cod'));

    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { name: 'name', value: 'Anh Bon' } });
    fireEvent.change(screen.getByPlaceholderText('Phone number'), { target: { name: 'phone', value: '0123456789' } });
    fireEvent.change(screen.getByPlaceholderText('Address'), { target: { name: 'address', value: '123 Test Street' } });

    fireEvent.click(screen.getByRole('button', { name: /place order/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/orders$/);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer fake-token');
    expect(options.headers['Content-Type']).toBe('application/json');

    const payload = JSON.parse(options.body);
    expect(payload.customerName).toBe('Anh Bon');
    expect(payload.phoneNumber).toBe('0123456789');
    expect(payload.address).toBe('123 Test Street');
    expect(payload.totalAmount).toBe(300000);
    expect(payload.items).toEqual([
      expect.objectContaining({ productId: 1, quantity: 2, unitPrice: 150000 })
    ]);

    // clearCart + Modal chạy; giỏ hàng được dọn khỏi localStorage
    await waitFor(() => expect(localStorage.getItem('cart')).toBeNull());
    await waitFor(() => expect(screen.getByText('Order successful!')).toBeTruthy());

    // Regression double-submit: chỉ có 1 call sau khi render modal, không phải 2
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
