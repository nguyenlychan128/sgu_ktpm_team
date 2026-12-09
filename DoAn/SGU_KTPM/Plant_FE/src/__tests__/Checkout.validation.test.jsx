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

let fetchMock;

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('customer_token', 'fake-token');
  fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({}) }));
  vi.stubGlobal('fetch', fetchMock);
});

function fill(name, value) {
  const el = document.querySelector(`[name="${name}"]`);
  fireEvent.change(el, { target: { name, value } });
}

function selectCod() {
  fireEvent.click(document.querySelector('.checkout-pay__cod'));
}

function fillRequired() {
  fill('name', 'Anh Bon');
  fill('phone', '0123456789');
  fill('address', '123 Test Street');
}

async function submitExpectError(errorText, expectedCalled = false) {
  fireEvent.submit(document.querySelector('form'));
  await waitFor(() => expect(screen.getByText(errorText)).toBeTruthy());
  if (!expectedCalled) expect(fetchMock).not.toHaveBeenCalled();
}

describe('Checkout validation - negative & boundary', () => {
  describe('name', () => {
    it.each(['', 'Anh123', 'Anh@', 'Anh_', 'A1 B'])('name=%p bị từ chối', async (value) => {
      renderCheckout();
      selectCod();
      fillRequired();
      fill('name', value);
      fireEvent.submit(document.querySelector('form'));
      // name rỗng -> 'Name is required'; sai ký tự -> 'Not contain special...'
      await waitFor(() => {
        const errs = [...document.querySelectorAll('.error-message')].map((e) => e.textContent || '');
        expect(errs.some((t) => /name is required|special characters/i.test(t))).toBe(true);
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('phone', () => {
    // Checkout.handlePhoneChange tự loại bỏ ký tự không phải số khi nhập,
    // nên chỉ test trường hợp số chữ số không đủ/dư hoặc rỗng.
    it.each(['123456789', '012345678901', '', '01234567890123'])('phone=%p bị từ chối', async (value) => {
      renderCheckout();
      selectCod();
      fillRequired();
      fill('phone', value);
      await submitExpectError(value === '' ? 'Phone is required' : 'Phone number must be 10-11 digits');
    });

    it.each(['0123456789', '01234567890'])('phone=%p hợp lệ (kiểm tra không lỗi phone)', async (value) => {
      renderCheckout();
      selectCod();
      fillRequired();
      fill('phone', value);
      fireEvent.submit(document.querySelector('form'));
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1)); // không có lỗi phone
    });
  });

  describe('address', () => {
    it.each(['', 'a', '1234', '   '])('address=%p bị từ chối', async (value) => {
      renderCheckout();
      selectCod();
      fillRequired();
      fill('address', value);
      if (value === '' || value === '   ') {
        // '   '.length >= 5... nhưng '   ' truthy length 3 <5 actually 3 spaces -> length<5
        await submitExpectError(value === '' ? 'Address is required' : 'Address must be at least 5 characters');
      } else {
        await submitExpectError(value === 'a' ? 'Address must be at least 5 characters' : 'Address must be at least 5 characters');
      }
    });
  });

  describe('card fields (paymentMethod=Card)', () => {
    it.each(['', '1/20', '12-20', '13/20', '00/20', '12/2020', '12/2x'])('expiration=%p bị từ chối', async (value) => {
      renderCheckout(); // Card mặc định
      fillRequired();
      fill('expiration', value);
      fill('cvv', '123');
      fill('cardNumber', '4111111111111111');
      await submitExpectError(value === '' ? 'Expiration date is required' : 'Date must be in MM/YY format');
    });

    it.each(['', '12', '12345', 'abc', '12 3'])('cvv=%p bị từ chối', async (value) => {
      renderCheckout();
      fillRequired();
      fill('expiration', '12/30');
      fill('cvv', value);
      fill('cardNumber', '4111111111111111');
      await submitExpectError(value === '' ? 'CVV is required' : 'CVV must be 3 or 4 digits');
    });

    it.each(['', '411111111111', '41111111111111111112', '4111 1111 1111', '411111111111111x', '1234567890123X'])(
      'cardNumber=%p bị từ chối',
      async (value) => {
        renderCheckout();
        fillRequired();
        fill('expiration', '12/30');
        fill('cvv', '123');
        fill('cardNumber', value);
        await submitExpectError(value === '' ? 'Card number is required' : 'Card number must be 13-19 digits');
      }
    );

    it.each(['4111111111111', '4111111111111111', '411111111111111111'])('cardNumber %p (13-19 chữ số) hợp lệ', async (value) => {
      renderCheckout();
      fillRequired();
      fill('expiration', '01/30');
      fill('cvv', '1234');
      fill('cardNumber', value);
      fireEvent.submit(document.querySelector('form'));
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    });
  });
});
