// ===== LAGUNAFINDS API CLIENT =====
// Connects all HTML/CSS/JS pages to LAGUNAFINDS-BACKEND PHP endpoints with $_SESSION cookies.
// Role IDs (`roles` table): 1 = Admin, 2 = Seller, 3 = User, 4 = Rider

var LFAPI = window.LFAPI || (() => {
  const ROLE = Object.freeze({
    ADMIN: 1,
    SELLER: 2,
    USER: 3,
    RIDER: 4
  });

  function rootUrl() {
    const m = location.pathname.match(/^(.*\/)?pages\//);
    if (!m) return '';
    const afterPages = location.pathname.slice(m[0].length);
    const dirsBelowPages = afterPages.split('/').length - 1;
    return '../'.repeat(dirsBelowPages + 1);
  }

  function apiBaseUrl() {
    if (window.LAGUNAFINDS_API_BASE) {
      return window.LAGUNAFINDS_API_BASE.replace(/\/+$/, '') + '/';
    }
    const marker = '/LAGUNAFINDS-FRONTEND';
    const idx = location.pathname.toUpperCase().indexOf(marker);
    if (idx !== -1) {
      return location.pathname.slice(0, idx) + '/LAGUNAFINDS-BACKEND/src/api/';
    }
    return '/LAGUNAFINDS-BACKEND/src/api/';
  }

  function available() {
    return /^https?:$/.test(location.protocol);
  }

  function guestToken() {
    let t = localStorage.getItem('lf_guest_token');
    if (!t) {
      t = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      localStorage.setItem('lf_guest_token', t);
    }
    return t;
  }

  function loginUrl() {
    return rootUrl() + 'pages/auth/login.html';
  }

  function dashboardUrl(roleId) {
    const root = rootUrl();
    const id = Number(roleId);
    if (id === ROLE.ADMIN)  return root + 'pages/admin/adminDashboard.html';
    if (id === ROLE.SELLER) return root + 'pages/sellers/sellerDashboard.html';
    if (id === ROLE.USER)   return root + 'pages/users/userDashboard.html';
    if (id === ROLE.RIDER)  return root + 'pages/riders/riderDashboard.html';
    return root + 'index.html';
  }

  // Users (role_id = 3) land on index.html after login; Admin, Seller, Rider go to dashboards
  function postLoginUrl(roleId) {
    const id = Number(roleId);
    if (id === ROLE.USER) return rootUrl() + 'index.html';
    return dashboardUrl(id);
  }

  function formatPeso(n) {
    return '₱ ' + Number(n || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function syncSessionUser(user) {
    if (user && user.id) {
      sessionStorage.setItem('lagunafinds_user', JSON.stringify({
        id: user.id,
        name: user.name,
        username: user.username || '',
        email: user.email,
        role_id: Number(user.role_id),
        role: user.role,
        role_name: user.role_name,
        loggedIn: true
      }));
    } else {
      sessionStorage.removeItem('lagunafinds_user');
    }
  }

  function buildQuery(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const s = qs.toString();
    return s ? '?' + s : '';
  }

  async function req(path, opts = {}) {
    const res = await fetch(apiBaseUrl() + path, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Guest-Token': guestToken(),
        ...(opts.headers || {})
      },
      ...opts
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Bad response from server' }));
    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || ('HTTP ' + res.status));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function uploadFile(file, folder = 'products') {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    const res = await fetch(apiBaseUrl() + 'upload.php', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Guest-Token': guestToken() },
      body: fd
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Bad upload response' }));
    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || ('HTTP ' + res.status));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  const auth = {
    login: (identifier, password) => req('auth.php?action=login', { method: 'POST', body: JSON.stringify({ identifier, password }) }),
    register: (payload) => req('auth.php?action=register', { method: 'POST', body: JSON.stringify(payload) }),
    logout: () => req('auth.php?action=logout', { method: 'POST' }),
    me: () => req('auth.php?action=me'),
    updateProfile: (data) => req('auth.php?action=update_profile', { method: 'POST', body: JSON.stringify(data) }),
    changePassword: (data) => req('auth.php?action=change_password', { method: 'POST', body: JSON.stringify(data) })
  };

  async function requireAuth(allowedRoleIds = null) {
    if (!available()) {
      syncSessionUser(null);
      location.replace(loginUrl());
      return null;
    }
    try {
      const res = await auth.me();
      if (!res.ok || !res.user) {
        syncSessionUser(null);
        location.replace(loginUrl());
        return null;
      }
      syncSessionUser(res.user);
      if (Array.isArray(allowedRoleIds) && !allowedRoleIds.includes(Number(res.user.role_id))) {
        location.replace(dashboardUrl(res.user.role_id));
        return null;
      }
      return res.user;
    } catch {
      syncSessionUser(null);
      location.replace(loginUrl());
      return null;
    }
  }

  async function logout() {
    if (available()) {
      await auth.logout().catch(() => {});
    }
    syncSessionUser(null);
    sessionStorage.removeItem('lagunafinds_voucher');
    sessionStorage.removeItem('lagunafinds_cart_merged_uid');
    location.href = loginUrl();
  }

  return {
    ROLE,
    available,
    baseUrl: apiBaseUrl,
    rootUrl,
    loginUrl,
    dashboardUrl,
    postLoginUrl,
    formatPeso,
    esc,
    syncSessionUser,
    requireAuth,
    logout,
    guestToken,
    upload: uploadFile,
    get: (path) => req(path),
    post: (path, data) => req(path, { method: 'POST', body: JSON.stringify(data || {}) }),
    del: (path) => req(path, { method: 'DELETE' }),
    auth,
    catalog: {
      list: (params = {}) => req('catalog.php' + buildQuery(params)),
      get: (id) => req('catalog.php?id=' + encodeURIComponent(id))
    },
    municipalities: {
      list: () => req('municipalities.php'),
      get: (idOrName) => {
        const isNum = /^\d+$/.test(String(idOrName));
        return req('municipalities.php?' + (isNum ? 'id=' : 'name=') + encodeURIComponent(idOrName));
      }
    },
    categories: {
      list: () => req('categories.php')
    },
    shops: {
      list: (params = {}) => req('shops.php' + buildQuery(params)),
      get: (id) => req('shops.php?id=' + encodeURIComponent(id))
    },
    reviews: {
      list: (productId) => req('reviews.php?product_id=' + encodeURIComponent(productId)),
      create: (data) => req('reviews.php', { method: 'POST', body: JSON.stringify(data) })
    },
    cart: {
      list: () => req('cart.php'),
      add: (product_id, quantity = 1) => req('cart.php', { method: 'POST', body: JSON.stringify({ product_id, quantity }) }),
      merge: (items) => req('cart.php', { method: 'POST', body: JSON.stringify({ items }) }),
      setQty: (product_id, quantity) => req('cart.php', { method: 'PUT', body: JSON.stringify({ product_id, quantity }) }),
      remove: (product_id) => req('cart.php?product_id=' + encodeURIComponent(product_id), { method: 'DELETE' }),
      clear: () => req('cart.php?all=1', { method: 'DELETE' })
    },
    vouchers: {
      list: () => req('vouchers.php'),
      validate: (code, subtotal) => req('vouchers.php', { method: 'POST', body: JSON.stringify({ code, subtotal }) })
    },
    wishlist: {
      list: () => req('wishlist.php'),
      toggle: (product_id) => {
        const pid = typeof product_id === 'object' ? (product_id.product_id || product_id.id) : product_id;
        return req('wishlist.php', { method: 'POST', body: JSON.stringify({ product_id: Number(pid) }) });
      },
      remove: (product_id) => req('wishlist.php?product_id=' + encodeURIComponent(product_id), { method: 'DELETE' })
    },
    notifications: {
      list: () => req('notifications.php'),
      readAll: () => req('notifications.php', { method: 'POST', body: JSON.stringify({ action: 'read_all' }) }),
      read: (ids) => req('notifications.php', { method: 'POST', body: JSON.stringify({ action: 'read', ids }) })
    },
    products: {
      list: () => req('products.php'),
      create: (data) => req('products.php', { method: 'POST', body: JSON.stringify(data) }),
      update: (data) => req('products.php', { method: 'PUT', body: JSON.stringify(data) }),
      restock: (product_id, add_qty) => req('products.php', { method: 'PUT', body: JSON.stringify({ action: 'restock', product_id, add_qty }) }),
      delete: (product_id) => req('products.php', { method: 'DELETE', body: JSON.stringify({ product_id }) })
    },
    shop: {
      get: () => req('shop.php'),
      update: (data) => req('shop.php', { method: 'PUT', body: JSON.stringify(data) })
    },
    orders: {
      list: () => req('orders.php'),
      create: (payload) => req('orders.php', { method: 'POST', body: JSON.stringify(payload) }),
      updateStatus: (order_id, status) => req('orders.php', { method: 'PUT', body: JSON.stringify({ order_id, status }) }),
      cancel: (order_id) => req('orders.php', { method: 'PUT', body: JSON.stringify({ order_id, status: 'cancelled' }) })
    },
    deliveries: {
      list: () => req('deliveries.php'),
      setAvailability: (is_available) => req('deliveries.php', { method: 'POST', body: JSON.stringify({ action: 'availability', is_available: !!is_available }) }),
      claim: (order_id) => req('deliveries.php', { method: 'POST', body: JSON.stringify({ action: 'claim', order_id }) }),
      updateStatus: (payload) => req('deliveries.php', { method: 'PUT', body: JSON.stringify(payload) })
    },
    admin: {
      overview: () => req('admin.php'),
      createCategory: (name) => req('admin.php', { method: 'POST', body: JSON.stringify({ action: 'create_category', name }) }),
      createMunicipality: (data) => req('admin.php', { method: 'POST', body: JSON.stringify({ action: 'create_municipality', ...data }) }),
      toggleUser: (user_id, is_active) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'toggle_user', user_id, is_active: !!is_active }) }),
      toggleProduct: (product_id, is_active) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'toggle_product', product_id, is_active: !!is_active }) }),
      assignRider: (order_id, rider_id) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'assign_rider', order_id, rider_id }) }),
      updateOrderStatus: (order_id, status) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'update_order_status', order_id, status }) }),
      updateMunicipality: (data) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'update_municipality', ...data }) }),
      deleteUser: (user_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_user', user_id }) }),
      deleteProduct: (product_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_product', product_id }) }),
      deleteCategory: (category_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_category', category_id }) }),
      createVoucher: (data) => req('admin.php', { method: 'POST', body: JSON.stringify({ action: 'create_voucher', ...data }) }),
      toggleVoucher: (voucher_id, is_active) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'toggle_voucher', voucher_id, is_active: !!is_active }) }),
      deleteVoucher: (voucher_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_voucher', voucher_id }) })
    }
  };
})();
window.LFAPI = LFAPI;
