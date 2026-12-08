'use strict';

const byId = (id) => document.getElementById(id);
const loginView = byId('login-view');
const loginForm = byId('login-form');
const dashboard = byId('dashboard');
const search = byId('search');
const category = byId('category');
const statusFilter = byId('status');
const rows = byId('product-rows');
const editor = byId('editor');
const editorForm = byId('editor-form');
const refresh = byId('refresh');
const logout = byId('logout');
const pageSize = 8;
const lowStockLimit = 10;
const numberFormat = new Intl.NumberFormat('vi-VN');
const currencyFormat = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
let products = [];
let page = 0;
let selectedProduct = null;

async function request(path, method = 'GET', data) {
  const response = await fetch(`/api/admin${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    const error = new Error(payload?.message || 'Máy chủ chưa phản hồi. Vui lòng thử lại.');
    error.status = response.status;
    throw error;
  }
  return payload;
}

function showMessage(id, message = '', isError = false) {
  const element = byId(id);
  element.textContent = message;
  element.hidden = !message;
  element.classList.toggle('is-error', isError);
}

function showLogin(message = '') {
  if (editor.open) editor.close();
  dashboard.hidden = true;
  loginView.hidden = false;
  byId('startup').hidden = true;
  products = [];
  rows.replaceChildren();
  loginForm.elements.namedItem('password').value = '';
  showMessage('dashboard-message');
  showMessage('login-message', message, true);
  byId('email').focus();
}

function showDashboard(result) {
  products = result.products;
  byId('account-email').textContent = result.email;
  updateCategoryOptions();
  renderCatalog();
  byId('startup').hidden = true;
  loginView.hidden = true;
  dashboard.hidden = false;
}

function updateCategoryOptions() {
  const selection = category.value;
  const names = [...new Set(products.map((product) => product.category))];
  names.sort((a, b) => a.localeCompare(b, 'vi'));
  category.replaceChildren(new Option('Tất cả danh mục', ''), ...names.map((name) => new Option(name, name)));
  if (names.includes(selection)) category.value = selection;
}

function lowStock(product) {
  return product.active && product.stock <= lowStockLimit;
}

function searchKey(value) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

function renderCatalog() {
  const active = products.filter((product) => product.active);
  byId('total-stat').textContent = numberFormat.format(products.length);
  byId('active-stat').textContent = numberFormat.format(active.length);
  byId('low-stat').textContent = numberFormat.format(active.filter(lowStock).length);
  byId('stock-stat').textContent = numberFormat.format(active.reduce((total, product) => total + product.stock, 0));

  const term = searchKey(search.value.trim());
  const filtered = products.filter((product) => {
    if (category.value && product.category !== category.value) return false;
    if (statusFilter.value === 'active' && !product.active) return false;
    if (statusFilter.value === 'low' && !lowStock(product)) return false;
    if (statusFilter.value === 'hidden' && product.active) return false;
    return searchKey(product.name).includes(term);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(page, pages - 1);
  const first = page * pageSize;
  rows.replaceChildren(...filtered.slice(first, first + pageSize).map(productRow));
  byId('result-count').textContent = `${numberFormat.format(filtered.length)} sản phẩm`;
  byId('empty').hidden = filtered.length > 0;
  byId('pagination').hidden = pages === 1;
  byId('page-label').textContent = `${page + 1} / ${pages}`;
  byId('prev').disabled = page === 0;
  byId('next').disabled = page >= pages - 1;
}

function productHeading(product) {
  const heading = document.createElement('div');
  heading.className = 'product-name';
  const image = document.createElement('img');
  image.alt = '';
  image.className = 'thumbnail';
  image.loading = 'lazy';
  image.addEventListener('error', () => image.removeAttribute('src'), { once: true });
  if (product.imageUrl) {
    try {
      const url = new URL(product.imageUrl, location.origin);
      if (url.protocol === 'https:' || url.origin === location.origin) image.src = url.href;
    } catch {
      // Keep the thumbnail background when an image address is invalid.
    }
  }
  const title = document.createElement('div');
  const name = document.createElement('strong');
  name.textContent = product.name;
  title.append(name);
  if (product.subtitle) {
    const sub = document.createElement('small');
    sub.textContent = product.subtitle;
    title.append(sub);
  }
  heading.append(image, title);
  return heading;
}

function productRow(product) {
  const row = document.createElement('tr');
  row.insertCell().append(productHeading(product));
  row.insertCell().textContent = product.category;
  const price = row.insertCell();
  price.className = 'number';
  price.textContent = currencyFormat.format(product.price);
  const stock = row.insertCell();
  stock.className = 'number';
  stock.textContent = numberFormat.format(product.stock);
  const pill = document.createElement('span');
  pill.className = 'pill';
  if (!product.active) {
    pill.textContent = 'Đã ẩn';
  } else if (lowStock(product)) {
    pill.classList.add('low');
    pill.textContent = product.stock === 0 ? 'Hết hàng' : 'Sắp hết';
  } else {
    pill.classList.add('active');
    pill.textContent = 'Đang bán';
  }
  row.insertCell().append(pill);
  const edit = document.createElement('button');
  edit.className = 'button neutral';
  edit.type = 'button';
  edit.textContent = 'Chỉnh sửa';
  edit.dataset.productId = product.id;
  edit.setAttribute('aria-label', `Chỉnh sửa ${product.name}`);
  edit.addEventListener('click', () => openEditor(product));
  row.insertCell().append(edit);
  return row;
}

function openEditor(product) {
  if (refresh.disabled) return;
  selectedProduct = product;
  byId('editor-product').replaceChildren(productHeading(product));
  editorForm.elements.namedItem('price').value = product.price;
  editorForm.elements.namedItem('stock').value = product.stock;
  editorForm.elements.namedItem('active').checked = product.active;
  showMessage('editor-message');
  editor.showModal();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = byId('login-submit');
  submit.disabled = true;
  showMessage('login-message');
  try {
    const form = new FormData(loginForm);
    await request('/login', 'POST', { email: form.get('email').trim(), password: form.get('password') });
    loginForm.elements.namedItem('password').value = '';
    showDashboard(await request('/catalog'));
    byId('overview-title').focus();
  } catch (error) {
    showMessage('login-message', error.message, true);
  } finally {
    submit.disabled = false;
  }
});

refresh.addEventListener('click', async () => {
  refresh.disabled = logout.disabled = true;
  try {
    showDashboard(await request('/catalog'));
    showMessage('dashboard-message', 'Đã cập nhật dữ liệu.');
  } catch (error) {
    if (error.status === 401) showLogin('Phiên đăng nhập đã hết hạn.');
    else showMessage('dashboard-message', error.message, true);
  } finally {
    refresh.disabled = logout.disabled = false;
  }
});

logout.addEventListener('click', async () => {
  refresh.disabled = logout.disabled = true;
  try {
    await request('/session', 'DELETE');
    showLogin();
  } catch (error) {
    if (error.status === 401) showLogin();
    else showMessage('dashboard-message', error.message, true);
  } finally {
    refresh.disabled = logout.disabled = false;
  }
});

editorForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selectedProduct) return;
  const id = selectedProduct.id;
  const save = byId('save-product');
  const close = byId('close-editor');
  const cancel = byId('cancel-editor');
  const changes = {
    price: editorForm.elements.namedItem('price').valueAsNumber,
    stock: editorForm.elements.namedItem('stock').valueAsNumber,
    active: editorForm.elements.namedItem('active').checked,
  };
  save.disabled = close.disabled = cancel.disabled = true;
  showMessage('editor-message');
  try {
    const updated = await request(`/products/${id}`, 'PATCH', changes);
    products = products.map((product) => product.id === updated.id ? updated : product);
    editor.close();
    renderCatalog();
    showMessage('dashboard-message', `Đã cập nhật ${updated.name}.`);
    (rows.querySelector(`[data-product-id="${id}"]`) || search).focus();
  } catch (error) {
    if (error.status === 401) showLogin('Phiên đăng nhập đã hết hạn.');
    else showMessage('editor-message', error.message, true);
  } finally {
    save.disabled = close.disabled = cancel.disabled = false;
  }
});

for (const id of ['close-editor', 'cancel-editor']) byId(id).addEventListener('click', () => editor.close());
editor.addEventListener('cancel', (event) => {
  if (byId('save-product').disabled) event.preventDefault();
});
editor.addEventListener('close', () => { selectedProduct = null; });

for (const filter of [search, category, statusFilter]) {
  filter.addEventListener(filter === search ? 'input' : 'change', () => {
    page = 0;
    renderCatalog();
  });
}
byId('prev').addEventListener('click', () => { page -= 1; renderCatalog(); });
byId('next').addEventListener('click', () => { page += 1; renderCatalog(); });

function updateNavigation() {
  const current = location.hash === '#products' ? '#products' : '#overview';
  for (const link of document.querySelectorAll('.nav-link')) {
    if (link.hash === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('hashchange', updateNavigation);
updateNavigation();
request('/catalog')
  .then(showDashboard)
  .catch((error) => showLogin(error.status === 401 ? '' : error.message));
