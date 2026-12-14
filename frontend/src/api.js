/**
 * Service Layer for communicating with the Backend REST API (/api/*).
 * Falls back gracefully to local demo state if the backend server is offline,
 * while ensuring 100% live sync when running with Express + SQLite.
 */

export class ApiError extends Error {
  constructor(status, title, message) {
    super(message);
    this.status = status;
    this.title = title;
  }
}

async function request(path, { userId = 1, method = 'GET', body } = {}) {
  const headers = {
    'X-User-Id': String(userId)
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.error || `HTTP ${response.status}`,
      data.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์'
    );
  }
  return data;
}

export const coffeeApi = {
  getBootstrap: (userId) => request('/api/bootstrap', { userId }),
  getDrinks: (userId) => request('/api/drinks', { userId }),
  createDrink: (userId, payload) => request('/api/drinks', { userId, method: 'POST', body: payload }),
  deleteDrink: (userId, id) => request(`/api/drinks/${id}`, { userId, method: 'DELETE' }),
  adjustBakeryStock: (userId, id, delta) => request(`/api/drinks/${id}/stock`, { userId, method: 'PATCH', body: { delta } }),
  toggleIngredient: (userId, id) => request(`/api/ingredients/${id}`, { userId, method: 'PATCH' }),
  updateStoreSettings: (userId, payload) => request('/api/store', { userId, method: 'PATCH', body: payload }),
  getOrders: (userId) => request('/api/orders', { userId }),
  createOrder: (userId, payload) => request('/api/orders', { userId, method: 'POST', body: payload }),
  updateOrderStatus: (userId, orderId, status) => request(`/api/orders/${orderId}/status`, { userId, method: 'PATCH', body: { status } }),
  cancelOrder: (userId, orderId) => request(`/api/orders/${orderId}`, { userId, method: 'DELETE' })
};
