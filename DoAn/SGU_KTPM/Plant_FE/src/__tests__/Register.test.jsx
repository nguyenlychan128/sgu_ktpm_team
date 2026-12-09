import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../pages/Register';
import { AuthProvider } from '../contexts/AuthContext';
import { ModalProvider } from '../contexts/ModalContext';

function renderRegister() {
  return render(
    <MemoryRouter>
      <ModalProvider>
        <AuthProvider>
          <Register />
        </AuthProvider>
      </ModalProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Register page (component test + regression: stale validation)', () => {
  it('blocks invalid input without calling the API, then submits valid input', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ msg: 'Register successful!' }) }));
    vi.stubGlobal('fetch', fetchMock);

    renderRegister();

    // Native `required` would block a real browser; fireEvent.submit bypasses it
    // so we exercise the component's own validation.
    fireEvent.submit(document.querySelector('form'));

    await waitFor(() => expect(screen.getByText('Name is required')).toBeTruthy());
    expect(screen.getByText('Email is required')).toBeTruthy();
    expect(screen.getByText('Password is required')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    // Case sửa lỗi stale `errors`: sau khi nhập dữ liệu hợp lệ, submit lại phải chạy.
    fireEvent.change(document.querySelector('input[name="name"]'), { target: { name: 'name', value: 'Anh Bon' } });
    fireEvent.change(document.querySelector('input[name="email"]'), { target: { name: 'email', value: 'anh@example.com' } });
    fireEvent.change(document.querySelector('input[name="password"]'), { target: { name: 'password', value: '123456' } });
    fireEvent.change(document.querySelector('input[name="repassword"]'), { target: { name: 'repassword', value: '123456' } });

    fireEvent.submit(document.querySelector('form'));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/user\/register$/);
    const body = JSON.parse(options.body);
    expect(body).toEqual({ name: 'Anh Bon', email: 'anh@example.com', password: '123456' });
  });

  it('flags mismatched password confirmation and invalid email', async () => {
    vi.stubGlobal('fetch', vi.fn());
    renderRegister();

    fireEvent.change(document.querySelector('input[name="name"]'), { target: { name: 'name', value: 'Anh Bon' } });
    fireEvent.change(document.querySelector('input[name="email"]'), { target: { name: 'email', value: 'not-an-email' } });
    fireEvent.change(document.querySelector('input[name="password"]'), { target: { name: 'password', value: '123456' } });
    fireEvent.change(document.querySelector('input[name="repassword"]'), { target: { name: 'repassword', value: '1234567' } });

    fireEvent.submit(document.querySelector('form'));

    await waitFor(() => expect(screen.getByText('Email is invalid')).toBeTruthy());
    expect(screen.getByText('Passwords do not match')).toBeTruthy();
  });
});
