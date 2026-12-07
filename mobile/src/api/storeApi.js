import { API_BASE_URL, http } from './client';

export function productImageSource(imageUrl) {
  if (!imageUrl) return undefined;
  return { uri: imageUrl.startsWith('/') ? `${API_BASE_URL}${imageUrl}` : imageUrl };
}

/** Xác thực khách hàng */
export const authApi = {
  register: (payload) => http.post('/api/auth/register', payload, { auth: false }),
  login: (payload) => http.post('/api/auth/login', payload, { auth: false }),
  me: () => http.get('/api/auth/me'),
};

/** Danh mục / sản phẩm — không cần đăng nhập */
export const productApi = {
  list: ({ q = '', categoryId, sort = 'default', page = 0, size = 10 } = {}) =>
    http.get('/api/products', { q, categoryId, sort, page, size }, { auth: false }),
  detail: (id) => http.get(`/api/products/${id}`, null, { auth: false }),
  categories: () => http.get('/api/categories', null, { auth: false }),
};

/** Giỏ hàng — cần token */
export const cartApi = {
  get: () => http.get('/api/cart'),
  add: (productId, quantity = 1) => http.post('/api/cart/items', { productId, quantity }),
  update: (itemId, quantity) => http.put(`/api/cart/items/${itemId}`, { quantity }),
  remove: (itemId) => http.delete(`/api/cart/items/${itemId}`),
  clear: () => http.delete('/api/cart'),
};
