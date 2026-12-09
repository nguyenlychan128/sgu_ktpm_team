import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Order from '../pages/Order';
import { CartProvider } from '../contexts/CartContext';
import { AuthProvider } from '../contexts/AuthContext';
import { ModalProvider } from '../contexts/ModalContext';

function renderOrder() {
  return render(
    <MemoryRouter>
      <ModalProvider>
        <AuthProvider>
          <CartProvider>
            <Order />
          </CartProvider>
        </AuthProvider>
      </ModalProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('customer_token', 'fake-token');
  vi.restoreAllMocks();
});

const sampleOrder = {
  OrderID: 1,
  OrderDate: '2026-12-01',
  Status: 'Pending',
  CustomerName: 'Anh Bon',
  TotalAmount: 300000
};

describe('Order page (component test)', () => {
  it('renders orders returned by the API and sends the bearer token', async () => {
    const fetchMock = vi.fn(async (url) => ({
      ok: true,
      json: async () =>
        String(url).includes('my-orders') ? { data: [sampleOrder], totalPages: 1 } : []
    }));
    vi.stubGlobal('fetch', fetchMock);

    renderOrder();

    await waitFor(() => expect(screen.getByText('Order ID: 1')).toBeTruthy());
    expect(screen.getByText('Customer Name: Anh Bon')).toBeTruthy();
    expect(screen.getByText('$300000')).toBeTruthy();

    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/orders/my-orders');
    // customerFetch dùng Headers; đọc bằng .get()
    const auth = options.headers.get ? options.headers.get('Authorization') : options.headers.Authorization;
    expect(auth).toBe('Bearer fake-token');
  });

  it('empty order list shows empty state', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ data: [], totalPages: 1 }) })));
    const { container } = renderOrder();
    await waitFor(() => expect(container.querySelector('.empty-cart')).not.toBeNull());
  });

  it('filtering by status re-fetches with the chosen status', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ data: [], totalPages: 1 }) }));
    vi.stubGlobal('fetch', fetchMock);

    renderOrder();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: 'Pending' }));

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([u]) => String(u));
      expect(urls.some((u) => u.includes('status=Pending'))).toBe(true);
    });
  });

  it('viewing order detail loads items into the modal', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (String(url).includes('my-orders')) {
        return { ok: true, json: async () => ({ data: [sampleOrder], totalPages: 1 }) };
      }
      // order-detail
      return {
        ok: true,
        json: async () => [{ OrderDetailID: 1, ProductID: 1, Quantity: 2, UnitPrice: 150000, SubTotal: 300000, pName: 'Cây', ImgURL: 'x.jpg' }]
      };
    });
    vi.stubGlobal('fetch', fetchMock);

    renderOrder();
    await waitFor(() => expect(screen.getByText('Order ID: 1')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'View' }));

    await waitFor(() => expect(screen.getByText('$300000')).toBeTruthy());
    expect(screen.getByText('Product ID')).toBeTruthy();
  });
});
