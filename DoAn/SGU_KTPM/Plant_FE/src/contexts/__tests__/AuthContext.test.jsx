import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext.jsx';

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('AuthContext', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it('should provide customer and admin state', () => {
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.customer).toBeNull();
    expect(result.current.admin).toBeNull();
    expect(typeof result.current.loginCustomer).toBe('function');
    expect(typeof result.current.logoutCustomer).toBe('function');
    expect(typeof result.current.loginAdmin).toBe('function');
    expect(typeof result.current.logoutAdmin).toBe('function');
  });

  it('should load customer from localStorage on mount', () => {
    localStorageMock.setItem('customer_token', 'test-token');
    
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.customer).toEqual({ token: 'test-token' });
  });

  it('should login customer and save to localStorage', () => {
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.loginCustomer({ token: 'new-token', name: 'Test User' });
    });

    expect(result.current.customer).toEqual({ token: 'new-token', name: 'Test User' });
    expect(localStorageMock.getItem('customer_token')).toBe('new-token');
  });

  it('should logout customer and remove from localStorage', () => {
    localStorageMock.setItem('customer_token', 'test-token');
    
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.logoutCustomer();
    });

    expect(result.current.customer).toBeNull();
    expect(localStorageMock.getItem('customer_token')).toBeNull();
  });

  it('should login admin and save to localStorage', () => {
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.loginAdmin({ token: 'admin-token', role: 'admin' });
    });

    expect(result.current.admin).toEqual({ token: 'admin-token', role: 'admin' });
    expect(localStorageMock.getItem('admin_token')).toBe('admin-token');
  });
});

