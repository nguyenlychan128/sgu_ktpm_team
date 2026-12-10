import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from '../components/Header';
import { AuthProvider } from '../contexts/AuthContext';

function renderHeader() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Header />
      </AuthProvider>
    </MemoryRouter>
  );
}

function openDropdown(container) {
  fireEvent.click(container.querySelector('.header__action-user'));
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Header - menu hiển thị theo trạng thái đăng nhập (TDW-26)', () => {
  it('khách chưa đăng nhập thấy Login/Register, không thấy Order/Log out', () => {
    const { container } = renderHeader();
    openDropdown(container);

    expect(screen.getByText('Login')).toBeTruthy();
    expect(screen.getByText('Register')).toBeTruthy();
    expect(screen.queryByText('Order')).toBeNull();
    expect(screen.queryByText('Log out')).toBeNull();
  });

  it('khách đã đăng nhập thấy Order/History/Log out, không thấy Login/Register', () => {
    localStorage.setItem('customer_token', 'fake-token');
    const { container } = renderHeader();
    openDropdown(container);

    expect(screen.getByText('Order')).toBeTruthy();
    expect(screen.getByText('History')).toBeTruthy();
    expect(screen.getByText('Log out')).toBeTruthy();
    expect(screen.queryByText('Login')).toBeNull();
    expect(screen.queryByText('Register')).toBeNull();
  });
});
