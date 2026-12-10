import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Shop from '../pages/Shop';
import { AuthProvider } from '../contexts/AuthContext';

function renderShop() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Shop />
      </AuthProvider>
    </MemoryRouter>
  );
}

let fetchMock;

beforeEach(() => {
  vi.restoreAllMocks();
  fetchMock = vi.fn(async () => ({
    ok: true,
    json: async () => ({
      data: [
        { pId: 1, pName: 'Cây Sen Đá', pPrice: 150000, pDesc: 'Dễ trồng', ImgURL: 'idp1.jpg' },
        { pId: 2, pName: 'Cây Kim Tiền', pPrice: 120000, pDesc: 'Phong thủy', ImgURL: 'idp3.jpg' }
      ],
      totalPages: 2
    })
  }));
  vi.stubGlobal('fetch', fetchMock);
});

describe('Shop page (component test - RTW TDW-04/TDW-05)', () => {
  it('renders product names, images and prices from the API', async () => {
    renderShop();

    await waitFor(() => expect(screen.getByText('Cây Sen Đá')).toBeTruthy());
    expect(screen.getByText('Cây Kim Tiền')).toBeTruthy();
    expect(document.querySelectorAll('.plant__img').length).toBe(2);
    expect(document.body.textContent).toContain('$150000');
  });

  it('shows "Product not found!" when the API returns an empty list', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ data: [], totalPages: 1 })
    });

    renderShop();

    await waitFor(() => expect(screen.getByText('Product not found!')).toBeTruthy());
  });

  it('clicking Indoor sends categoryid=1 in the request', async () => {
    renderShop();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    fireEvent.click(screen.getByText('Indoor'));

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes('categoryid=1'))).toBe(true);
    });
  });

  it('clicking a price filter sends the corresponding price code', async () => {
    renderShop();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    fireEvent.click(screen.getByText('Less than 100$'));

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes('price=lt100'))).toBe(true);
    });
  });

  it('submitting the search form sends the keyword', async () => {
    renderShop();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    fireEvent.change(document.querySelector('.search-input'), { target: { value: 'sen' } });
    fireEvent.submit(document.querySelector('form'));

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes('keyword=sen'))).toBe(true);
    });
  });
});
