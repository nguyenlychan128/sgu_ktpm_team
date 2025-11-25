import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Header from '../Header';

// Mock AuthContext
const mockAuthContext = {
  customer: null,
  logoutCustomer: vi.fn()
};

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => mockAuthContext
}));

// Mock FontAwesome
vi.mock('@fortawesome/react-fontawesome', () => ({
  FontAwesomeIcon: ({ icon, className }) => (
    <i className={className} data-icon={icon.iconName} />
  )
}));

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('Header Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render header with logo', () => {
    renderWithRouter(<Header />);
    const logo = screen.getByAltText('');
    expect(logo).toBeInTheDocument();
  });

  it('should render navigation links', () => {
    renderWithRouter(<Header />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Shop')).toBeInTheDocument();
    expect(screen.getByText('About us')).toBeInTheDocument();
    expect(screen.getByText('Contact us')).toBeInTheDocument();
  });

  it('should show login and register links when user is not logged in', () => {
    mockAuthContext.customer = null;
    renderWithRouter(<Header />);
    
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
  });

  it('should show order, history, and logout links when user is logged in', () => {
    mockAuthContext.customer = { id: 1, name: 'Test User' };
    renderWithRouter(<Header />);
    
    expect(screen.getByText('Order')).toBeInTheDocument();
    expect(screen.getByText('History')).toBeInTheDocument();
    expect(screen.getByText('Log out')).toBeInTheDocument();
  });

  it('should render cart icon', () => {
    renderWithRouter(<Header />);
    const cartIcon = screen.getByRole('link', { name: /cart/i });
    expect(cartIcon).toBeInTheDocument();
  });
});

