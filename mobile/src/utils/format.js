// Định dạng tiền VND / số liệu dùng trong UI

const vnd = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export function formatVnd(value) {
  const n = Number(value ?? 0);
  try {
    return vnd.format(n);
  } catch {
    return `${n.toLocaleString('vi-VN')}đ`;
  }
}

export function formatCompactVnd(value) {
  const n = Number(value ?? 0);
  if (n >= 1000000) return `${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}tr`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
  return String(n);
}

export function formatStock(stock) {
  const n = Number(stock ?? 0);
  if (n <= 0) return 'Tạm hết hàng';
  if (n <= 5) return `Chỉ còn ${n} sản phẩm`;
  return `Còn ${n} sản phẩm`;
}

export function formatRating(rating) {
  const n = Number(rating ?? 0);
  return n > 0 ? n.toFixed(1) : '—';
}
