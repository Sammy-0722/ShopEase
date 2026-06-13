const API_BASE = '/api';

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

const API = {
  // Auth
  register: (body) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => apiFetch('/auth/me'),

  // Products
  getProducts: (params = {}) => apiFetch('/products?' + new URLSearchParams(params)),
  getProduct: (id) => apiFetch(`/products/${id}`),
  getCategories: () => apiFetch('/products/categories'),

  // Cart
  getCart: () => apiFetch('/cart'),
  addToCart: (productId, quantity) => apiFetch('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  removeFromCart: (productId) => apiFetch(`/cart/items/${productId}`, { method: 'DELETE' }),
  clearCart: () => apiFetch('/cart', { method: 'DELETE' }),

  // Orders
  placeOrder: (body) => apiFetch('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getOrders: () => apiFetch('/orders'),
  getOrder: (id) => apiFetch(`/orders/${id}`),
};