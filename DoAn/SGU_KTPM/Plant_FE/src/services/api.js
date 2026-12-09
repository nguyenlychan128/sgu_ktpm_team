// Fetch helper: tự gắn Bearer token + header mặc định.
function authFetch(url, options = {}, tokenKey) {
  const token = localStorage.getItem(tokenKey);
  const headers = new Headers(options.headers || {});
  if (!headers.has('ngrok-skip-browser-warning')) headers.set('ngrok-skip-browser-warning', 'true');
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  return fetch(url, { ...options, headers });
}

// Request đã đăng nhập admin (token key admin_token)
export const adminFetch = (url, options = {}) => authFetch(url, options, 'admin_token');

// Request đã đăng nhập khách hàng (token key customer_token)
export const customerFetch = (url, options = {}) => authFetch(url, options, 'customer_token');
