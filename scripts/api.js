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

  function activeRole(roleOrUser) {
    if (roleOrUser && typeof roleOrUser === 'object') {
      const slug = String(roleOrUser.active_role || roleOrUser.role || '').toLowerCase();
      if (slug === 'admin' || slug === 'seller' || slug === 'rider' || slug === 'buyer') return slug;
      if (slug === 'user') return 'buyer';
      roleOrUser = roleOrUser.active_role_id || roleOrUser.role_id;
    }
    if (typeof roleOrUser === 'string') {
      const s = roleOrUser.toLowerCase();
      if (s === 'admin' || s === 'seller' || s === 'rider' || s === 'buyer') return s;
      if (s === 'user') return 'buyer';
    }
    const id = Number(roleOrUser);
    if (id === ROLE.ADMIN)  return 'admin';
    if (id === ROLE.SELLER) return 'seller';
    if (id === ROLE.RIDER)  return 'rider';
    return 'buyer';
  }

  function dashboardUrl(roleOrUser) {
    const root = rootUrl();
    const role = activeRole(roleOrUser);
    if (role === 'admin')  return root + 'pages/admin/adminDashboard.html';
    if (role === 'seller') return root + 'pages/sellers/sellerDashboard.html';
    if (role === 'rider')  return root + 'pages/riders/riderDashboard.html';
    return root + 'pages/users/userDashboard.html';
  }

  // Buyers land on index.html; Admin, Seller, Rider go to their role dashboards
  function postLoginUrl(roleOrUser) {
    const role = activeRole(roleOrUser);
    if (role === 'buyer') return rootUrl() + 'index.html';
    return dashboardUrl(role);
  }

  // Strict active-role RBAC route guard across all pages.
  // Returns true if allowed, or redirects immediately to the active role's default home/dashboard and returns false.
  function enforceRouteGuard(user) {
    if (!user || (!user.id && !user.loggedIn)) return true;
    const p = location.pathname.toLowerCase();
    // Never redirect-loop on login / register pages
    if (/\/pages\/auth\/(login|register)\.html$/.test(p)) return true;

    const role = activeRole(user);
    const isAdminRoute      = /\/pages\/admin\//.test(p);
    const isRiderRoute      = /\/pages\/riders\//.test(p);
    const isSellerShopView  = /\/pages\/sellers\/sellershop\.html$/.test(p);
    const isSellerRoute     = /\/pages\/sellers\//.test(p) && !isSellerShopView;
    const isAccountSettings = /\/pages\/users\/useraccountsettings\.html$/.test(p);

    if (role === 'admin') {
      if (!isAdminRoute) {
        location.replace(postLoginUrl('admin'));
        return false;
      }
      return true;
    }

    if (role === 'seller') {
      if (!isSellerRoute && !isSellerShopView && !isAccountSettings) {
        location.replace(postLoginUrl('seller'));
        return false;
      }
      return true;
    }

    if (role === 'rider') {
      if (!isRiderRoute && !isAccountSettings) {
        location.replace(postLoginUrl('rider'));
        return false;
      }
      return true;
    }

    // Active role: buyer — blocked from Admin, Seller portal, and Rider portal
    if (isAdminRoute || isSellerRoute || isRiderRoute) {
      location.replace(postLoginUrl('buyer'));
      return false;
    }
    return true;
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

  function encodePathSegments(p) {
    return String(p || '').split('/').map(seg => {
      if (!seg || seg === '.' || seg === '..') return seg;
      try {
        return encodeURIComponent(decodeURIComponent(seg)).replace(/'/g, '%27');
      } catch {
        return encodeURIComponent(seg).replace(/'/g, '%27');
      }
    }).join('/');
  }

  // Resolves any DB/asset image URL cleanly on both XAMPP (/LAGUNAFINDS-FRONTEND/) and Vercel (/)
  // and safely URL-encodes spaces, &, parentheses, and apostrophes in filenames.
  function imgUrl(url) {
    if (!url) return '';
    let u = String(url).trim();
    if (!u) return '';
    if (/^(data:|blob:)/i.test(u)) return u;

    // External http(s) URL
    if (/^https?:\/\//i.test(u)) {
      try {
        const parsed = new URL(u);
        parsed.pathname = encodePathSegments(parsed.pathname);
        return parsed.toString();
      } catch {
        return u;
      }
    }

    // Backend uploads path (proxied by vercel.json in production & served by XAMPP locally)
    if (/^\/?(LAGUNAFINDS-BACKEND\/)?uploads\//i.test(u) || /^\/LAGUNAFINDS-BACKEND\//i.test(u)) {
      const normalized = u.startsWith('/') ? u : '/' + u;
      return encodePathSegments(normalized);
    }

    // Frontend asset / picture path: strip XAMPP prefix or relative ../ so it works from any page depth
    u = u.replace(/^\/?LAGUNAFINDS-FRONTEND\//i, '');
    u = u.replace(/^(\.\.\/)+/, '').replace(/^\.\//, '').replace(/^\/+/, '');
    return rootUrl() + encodePathSegments(u);
  }

  function imgBg(url, fallback = 'linear-gradient(135deg,#c8a87a,#e8d5b0)') {
    const resolved = imgUrl(url);
    if (!resolved) return fallback;
    return `url('${resolved}') center/cover no-repeat`;
  }

  function syncSessionUser(user) {
    if (user && user.id) {
      const aRole = activeRole(user);
      const aRoleId = Number(user.active_role_id || user.role_id || (aRole === 'admin' ? 1 : aRole === 'seller' ? 2 : aRole === 'rider' ? 4 : 3));
      sessionStorage.setItem('lagunafinds_user', JSON.stringify({
        id: user.id,
        name: user.name,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
        email: user.email,
        phone: user.phone || '',
        municipality_id: user.municipality_id || null,
        primary_role_id: Number(user.primary_role_id || aRoleId),
        roles: Array.isArray(user.roles) ? user.roles : [aRole],
        active_role: aRole,
        active_role_id: aRoleId,
        role_id: aRoleId,
        role: aRole,
        role_name: user.role_name,
        seller_status: user.seller_status || 'none',
        shop_name: user.shop_name || '',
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
    switchRole: (role) => req('auth.php?action=switch_role', { method: 'POST', body: JSON.stringify({ role }) }),
    applySeller: (data) => req('auth.php?action=apply_seller', { method: 'POST', body: JSON.stringify(data) }),
    updateProfile: (data) => req('auth.php?action=update_profile', { method: 'POST', body: JSON.stringify(data) }),
    changePassword: (data) => req('auth.php?action=change_password', { method: 'POST', body: JSON.stringify(data) })
  };

  async function switchAccount(targetRole) {
    const res = await auth.switchRole(targetRole);
    if (res && res.ok && res.user) {
      syncSessionUser(res.user);
      location.href = postLoginUrl(res.user);
    }
    return res;
  }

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
        location.replace(postLoginUrl(res.user));
        return null;
      }
      if (!enforceRouteGuard(res.user)) {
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
    activeRole,
    dashboardUrl,
    postLoginUrl,
    enforceRouteGuard,
    switchAccount,
    formatPeso,
    esc,
    imgUrl,
    imgBg,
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
    history: {
      list: (params = {}) => req('history.php' + buildQuery(params))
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
      cancel: (order_id) => req('orders.php', { method: 'PUT', body: JSON.stringify({ order_id, status: 'cancelled' }) }),
      submitPayment: (order_id, payment_receipt) => req('orders.php', { method: 'PUT', body: JSON.stringify({ action: 'submit_payment', order_id, payment_receipt }) })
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
      approveUser: (user_id) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'approve_user', user_id }) }),
      rejectUser: (user_id) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'reject_user', user_id }) }),
      updateMunicipality: (data) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'update_municipality', ...data }) }),
      deleteUser: (user_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_user', user_id }) }),
      deleteProduct: (product_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_product', product_id }) }),
      deleteCategory: (category_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_category', category_id }) }),
      createVoucher: (data) => req('admin.php', { method: 'POST', body: JSON.stringify({ action: 'create_voucher', ...data }) }),
      toggleVoucher: (voucher_id, is_active) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'toggle_voucher', voucher_id, is_active: !!is_active }) }),
      deleteVoucher: (voucher_id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_voucher', voucher_id }) }),
      createHistoryEvent: (data) => req('admin.php', { method: 'POST', body: JSON.stringify({ action: 'create_history_event', ...data }) }),
      updateHistoryEvent: (data) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'update_history_event', ...data }) }),
      toggleHistoryEvent: (id, is_active) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'toggle_history_event', id, is_active: !!is_active }) }),
      deleteHistoryEvent: (id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_history_event', id }) }),
      createLandmark: (data) => req('admin.php', { method: 'POST', body: JSON.stringify({ action: 'create_landmark', ...data }) }),
      updateLandmark: (data) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'update_landmark', ...data }) }),
      toggleLandmark: (id, is_featured) => req('admin.php', { method: 'PUT', body: JSON.stringify({ action: 'toggle_landmark', id, is_featured: !!is_featured }) }),
      deleteLandmark: (id) => req('admin.php', { method: 'DELETE', body: JSON.stringify({ action: 'delete_landmark', id }) })
    }
  };
})();
window.LFAPI = LFAPI;

// ===== GLOBAL THEME MANAGER (Dark-Slate & Deep-Teal Dark Mode) =====
var LFTheme = window.LFTheme || (() => {
  const KEY = 'lf_theme';

  function injectDarkStyles() {
    if (document.getElementById('lfDarkThemeStyle')) return;
    const st = document.createElement('style');
    st.id = 'lfDarkThemeStyle';
    st.textContent = `
      html[data-theme="dark"] {
        --color-primary: #58b8d0;
        --color-secondary: #5CFF8A;
        --color-secondary-hover: #B8FFCC;
        --color-secondary-text: #0b2418;
        --color-secondary-dark: #5CFF8A;
        --color-bg: #0b151a;
        --color-text: #e8f1f5;
        --color-muted: #90a8b5;
        --color-white: #122129;
        --border-card: 1px solid rgba(148, 198, 218, 0.14);
        --shadow-card: 0 8px 24px rgba(0, 0, 0, 0.34), 0 1px 4px rgba(0, 0, 0, 0.22);
        --shadow-card-hover: 0 16px 36px rgba(0, 0, 0, 0.48), 0 4px 12px rgba(0, 0, 0, 0.28);
        color-scheme: dark;
      }
      html[data-theme="dark"] body {
        background-color: #0b151a;
        color: #e8f1f5;
      }
      html[data-theme="dark"] .navbar.scrolled {
        background: rgba(11, 21, 26, 0.94);
        backdrop-filter: blur(12px);
        color: #e8f1f5;
        box-shadow: 0 1px 14px rgba(0, 0, 0, 0.45);
        border-bottom: 1px solid rgba(148, 198, 218, 0.1);
      }
      html[data-theme="dark"] .navbar__mobile-menu {
        background: #122129;
        color: #e8f1f5;
        border-top: 1px solid rgba(148, 198, 218, 0.12);
      }
      html[data-theme="dark"] .section,
      html[data-theme="dark"] .ud-section--light,
      html[data-theme="dark"] .dash-main,
      html[data-theme="dark"] .admin-main,
      html[data-theme="dark"] .page-header,
      html[data-theme="dark"] .breadcrumb {
        background-color: #0b151a !important;
        color: #e8f1f5;
      }
      html[data-theme="dark"] .lf-card,
      html[data-theme="dark"] .product-card,
      html[data-theme="dark"] .stat-card,
      html[data-theme="dark"] .admin-stat,
      html[data-theme="dark"] .admin-card,
      html[data-theme="dark"] .chart-card,
      html[data-theme="dark"] .delivery-card,
      html[data-theme="dark"] .availability-banner,
      html[data-theme="dark"] .profile-card,
      html[data-theme="dark"] .acct-card,
      html[data-theme="dark"] .filter-sidebar,
      html[data-theme="dark"] .cart-summary,
      html[data-theme="dark"] .cart-item,
      html[data-theme="dark"] .cart-empty-card,
      html[data-theme="dark"] .checkout-card,
      html[data-theme="dark"] .order-summary-card,
      html[data-theme="dark"] .shop-sidebar__card,
      html[data-theme="dark"] .shop-cats-bar,
      html[data-theme="dark"] .ud-promo,
      html[data-theme="dark"] .ud-tx,
      html[data-theme="dark"] .modal-box,
      html[data-theme="dark"] .modal-card,
      html[data-theme="dark"] .cart-sidebar,
      html[data-theme="dark"] .muni-modal__card,
      html[data-theme="dark"] .admin-table-wrap,
      html[data-theme="dark"] .seller-order-card {
        background: #122129 !important;
        color: #e8f1f5 !important;
        border-color: rgba(148, 198, 218, 0.14) !important;
      }
      html[data-theme="dark"] .lf-profile__panel,
      html[data-theme="dark"] .lf-notif__panel {
        background: #122129;
        color: #e8f1f5;
        border-color: rgba(148, 198, 218, 0.16);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.55);
      }
      html[data-theme="dark"] .lf-profile__header {
        background: #0f1c23;
        border-bottom-color: rgba(148, 198, 218, 0.12);
      }
      html[data-theme="dark"] .lf-profile__name { color: #f1f7fa; }
      html[data-theme="dark"] .lf-profile__email { color: #90a8b5; }
      html[data-theme="dark"] .lf-profile__item,
      html[data-theme="dark"] .lf-profile__theme-row {
        color: #dce9ef !important;
      }
      html[data-theme="dark"] .lf-profile__item:hover,
      html[data-theme="dark"] .lf-profile__theme-row:hover {
        background: rgba(92, 255, 138, 0.08);
        color: #ffffff !important;
      }
      html[data-theme="dark"] .lf-profile__item .lf-svg { color: #8fb0c0; }
      html[data-theme="dark"] .lf-profile__footer { border-top-color: rgba(148, 198, 218, 0.12); }
      html[data-theme="dark"] .lf-profile__signout:hover { background: rgba(220, 38, 38, 0.14); }
      html[data-theme="dark"] .lf-notif__head { border-bottom-color: rgba(148, 198, 218, 0.12); color: #e8f1f5; }
      html[data-theme="dark"] .lf-notif__item { border-bottom-color: rgba(148, 198, 218, 0.08); color: #dce9ef; }
      html[data-theme="dark"] .lf-notif__item.unread { background: rgba(92, 255, 138, 0.08); }
      html[data-theme="dark"] .lf-notif__item span { color: #90a8b5; }
      html[data-theme="dark"] input,
      html[data-theme="dark"] select,
      html[data-theme="dark"] textarea {
        background: #172a34 !important;
        color: #e8f1f5 !important;
        border-color: rgba(148, 198, 218, 0.22) !important;
      }
      html[data-theme="dark"] input::placeholder,
      html[data-theme="dark"] textarea::placeholder {
        color: #7c97a6;
      }
      html[data-theme="dark"] .search-bar {
        background: #172a34 !important;
        border-color: rgba(148, 198, 218, 0.22) !important;
      }
      html[data-theme="dark"] .search-bar input {
        background: transparent !important;
        border-color: transparent !important;
      }
      html[data-theme="dark"] table th {
        background: #0f1d24 !important;
        color: #a9c1ce !important;
        border-bottom-color: rgba(148, 198, 218, 0.14) !important;
      }
      html[data-theme="dark"] table td {
        color: #dce9ef !important;
        border-bottom-color: rgba(148, 198, 218, 0.09) !important;
      }
      html[data-theme="dark"] table tr:hover td {
        background: rgba(92, 255, 138, 0.04);
      }
      html[data-theme="dark"] .admin-topbar,
      html[data-theme="dark"] .admin-user-pill,
      html[data-theme="dark"] .admin-user,
      html[data-theme="dark"] .admin-storefront-link {
        background: #122129 !important;
        color: #e8f1f5 !important;
        border-color: rgba(148, 198, 218, 0.14) !important;
      }
      html[data-theme="dark"] .admin-section,
      html[data-theme="dark"] .pending-card,
      html[data-theme="dark"] .seller-empty,
      html[data-theme="dark"] .modal,
      html[data-theme="dark"] .product-main,
      html[data-theme="dark"] .product-tabs,
      html[data-theme="dark"] .catalog-toolbar,
      html[data-theme="dark"] .filters,
      html[data-theme="dark"] .checkout-step,
      html[data-theme="dark"] .order-summary,
      html[data-theme="dark"] .ud-txn,
      html[data-theme="dark"] .ud-voucher,
      html[data-theme="dark"] .history-filters,
      html[data-theme="dark"] .shops-filterbar,
      html[data-theme="dark"] .story-section,
      html[data-theme="dark"] .muni-empty {
        background: #122129 !important;
        color: #e8f1f5 !important;
        border-color: rgba(148, 198, 218, 0.14) !important;
      }
      html[data-theme="dark"] .admin-sidebar {
        background: linear-gradient(180deg, #0d2633 0%, #091a24 100%) !important;
        border-right: 1px solid rgba(148, 198, 218, 0.12);
      }
      html[data-theme="dark"] .data-table {
        background: #122129 !important;
        color: #e8f1f5 !important;
      }
      html[data-theme="dark"] .login-right,
      html[data-theme="dark"] .register-card,
      html[data-theme="dark"] .auth-card {
        background: #122129 !important;
        color: #e8f1f5 !important;
      }
      html[data-theme="dark"] .demo-box,
      html[data-theme="dark"] .muni-modal__chip {
        background: #172a34 !important;
        color: #cfe4ed !important;
        border-color: rgba(148, 198, 218, 0.16) !important;
      }
      html[data-theme="dark"] .btn-cancel,
      html[data-theme="dark"] .btn-outline {
        background: #172a34 !important;
        color: #dce9ef !important;
        border-color: rgba(148, 198, 218, 0.24) !important;
      }
      html[data-theme="dark"] .stat-card__icon,
      html[data-theme="dark"] .acct-card__icon,
      html[data-theme="dark"] .profile-card__icon {
        background: rgba(92, 255, 138, 0.14) !important;
        color: #5CFF8A !important;
      }
      html[data-theme="dark"] .lf-restock-toast {
        background: #122129;
        color: #e8f1f5;
        border-color: rgba(148, 198, 218, 0.18);
      }
      html[data-theme="dark"] .lf-restock-toast__body { color: #90a8b5; }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function readCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch { return ''; }
  }

  function writeCookie(name, value) {
    try {
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax${secure}`;
    } catch {}
  }

  function get() {
    const c = readCookie(KEY);
    if (c === 'dark' || c === 'light') return c;
    return 'light';
  }

  function syncServerCookie(t) {
    try {
      if (window.LFAPI && LFAPI.available()) {
        fetch(LFAPI.baseUrl() + 'theme.php', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ theme: t })
        }).catch(() => {});
      }
    } catch {}
  }

  function apply(mode, persist = false) {
    const t = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    if (persist) {
      writeCookie(KEY, t);
      syncServerCookie(t);
    }
    injectDarkStyles();
    window.dispatchEvent(new CustomEvent('lf-theme-change', { detail: { theme: t } }));
    return t;
  }

  function toggle() {
    return apply(get() === 'dark' ? 'light' : 'dark', true);
  }

  // Apply immediately from browser cookie before paint
  apply(get(), false);
  return { get, apply, toggle, isDark: () => get() === 'dark' };
})();
window.LFTheme = LFTheme;

// ===== GLOBAL MODERN MODAL SYSTEM (replaces native browser alert / confirm / prompt) =====
var LFModal = window.LFModal || (() => {
  function ensureStyles() {
    if (document.getElementById('lfModalStyle')) return;
    const st = document.createElement('style');
    st.id = 'lfModalStyle';
    st.textContent = `
      .lf-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(8, 20, 28, 0.58);
        backdrop-filter: blur(5px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        opacity: 0;
        transition: opacity 250ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
      }
      .lf-modal-backdrop.open {
        opacity: 1;
      }
      .lf-modal {
        width: 100%;
        max-width: 430px;
        background: #ffffff;
        color: #102530;
        border-radius: 16px;
        border: 1px solid rgba(26, 74, 94, 0.12);
        box-shadow: 0 24px 60px rgba(8, 22, 32, 0.28);
        padding: 26px 26px 22px;
        transform-origin: center;
        opacity: 0;
        transform: scale(0.96);
        transition: opacity 250ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), transform 250ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
        font-family: var(--font-sans, 'Segoe UI', system-ui, sans-serif);
      }
      .lf-modal-backdrop.open .lf-modal {
        opacity: 1;
        transform: scale(1);
      }
      @media (prefers-reduced-motion: reduce) {
        .lf-modal { transform: none; }
      }
      html[data-theme="dark"] .lf-modal {
        background: #122129;
        color: #e8f1f5;
        border-color: rgba(148, 198, 218, 0.18);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
      }
      .lf-modal__head {
        display: flex;
        align-items: flex-start;
        gap: 14px;
        margin-bottom: 14px;
      }
      .lf-modal__icon {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .lf-modal__icon--success { background: rgba(92, 255, 138, 0.22); color: #15803d; }
      .lf-modal__icon--error   { background: rgba(220, 38, 38, 0.14); color: #dc2626; }
      .lf-modal__icon--warning { background: rgba(217, 119, 6, 0.16); color: #d97706; }
      .lf-modal__icon--info    { background: rgba(26, 74, 94, 0.12);  color: #1a4a5e; }
      html[data-theme="dark"] .lf-modal__icon--success { background: rgba(92, 255, 138, 0.16); color: #5CFF8A; }
      html[data-theme="dark"] .lf-modal__icon--error   { background: rgba(248, 113, 113, 0.16); color: #f87171; }
      html[data-theme="dark"] .lf-modal__icon--warning { background: rgba(251, 191, 36, 0.16); color: #fbbf24; }
      html[data-theme="dark"] .lf-modal__icon--info    { background: rgba(88, 184, 208, 0.16); color: #58b8d0; }
      .lf-modal__title {
        font-family: var(--font-serif, Georgia, serif);
        font-size: 1.16rem;
        font-weight: 700;
        margin: 2px 0 6px;
        line-height: 1.25;
      }
      .lf-modal__msg {
        font-size: 0.9rem;
        line-height: 1.55;
        color: #4f6775;
        white-space: pre-line;
        word-break: break-word;
      }
      html[data-theme="dark"] .lf-modal__msg { color: #a7becb; }
      .lf-modal__input {
        width: 100%;
        margin-top: 14px;
        padding: 11px 14px;
        border: 1.5px solid #c9dae1;
        border-radius: 10px;
        font-size: 0.92rem;
        font-family: inherit;
        color: #102530;
        background: #fff;
      }
      .lf-modal__input:focus {
        outline: none;
        border-color: #1a4a5e;
        box-shadow: 0 0 0 3px rgba(92, 255, 138, 0.25);
      }
      .lf-modal__actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 22px;
      }
      .lf-modal__btn {
        padding: 10px 20px;
        border-radius: 10px;
        font-size: 0.85rem;
        font-weight: 700;
        cursor: pointer;
        border: none;
        font-family: inherit;
        transition: background-color 160ms ease, transform 160ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
      }
      .lf-modal__btn:active { transform: scale(0.97); }
      .lf-modal__btn--primary {
        background: #5CFF8A;
        color: #0e2b1d;
      }
      .lf-modal__btn--primary:hover { background: #B8FFCC; }
      .lf-modal__btn--danger {
        background: #dc2626;
        color: #ffffff;
      }
      .lf-modal__btn--danger:hover { background: #b91c1c; }
      .lf-modal__btn--cancel {
        background: #edf3f6;
        color: #334e5c;
      }
      .lf-modal__btn--cancel:hover { background: #dde8ed; }
      html[data-theme="dark"] .lf-modal__btn--cancel {
        background: #1b313d;
        color: #d6e6ee;
      }
      html[data-theme="dark"] .lf-modal__btn--cancel:hover { background: #233f4e; }
    `;
    document.head.appendChild(st);
  }

  function iconSvg(type) {
    const map = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
    if (window.LFIcons) return LFIcons.svg(map[type] || 'info', 22);
    return '';
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function open(opts = {}) {
    ensureStyles();
    const {
      mode = 'alert', // 'alert' | 'confirm' | 'prompt'
      type = 'info',  // 'success' | 'error' | 'warning' | 'info'
      title = '',
      message = '',
      confirmText = mode === 'confirm' ? 'Confirm' : 'OK',
      cancelText = 'Cancel',
      danger = false,
      defaultValue = '',
      placeholder = ''
    } = opts;

    const autoTitle = title || (
      type === 'success' ? 'Success' :
      type === 'error' ? 'Action Failed' :
      type === 'warning' ? 'Please Confirm' :
      'LagunaFinds'
    );

    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'lf-modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');

      const inputHtml = mode === 'prompt'
        ? `<input type="text" class="lf-modal__input" value="${esc(defaultValue)}" placeholder="${esc(placeholder)}" />`
        : '';

      backdrop.innerHTML = `
        <div class="lf-modal">
          <div class="lf-modal__head">
            <div class="lf-modal__icon lf-modal__icon--${esc(type)}">${iconSvg(type)}</div>
            <div style="flex:1;min-width:0;">
              <div class="lf-modal__title">${esc(autoTitle)}</div>
              <div class="lf-modal__msg">${esc(message)}</div>
            </div>
          </div>
          ${inputHtml}
          <div class="lf-modal__actions">
            ${mode !== 'alert' ? `<button type="button" class="lf-modal__btn lf-modal__btn--cancel" data-act="cancel">${esc(cancelText)}</button>` : ''}
            <button type="button" class="lf-modal__btn ${danger ? 'lf-modal__btn--danger' : 'lf-modal__btn--primary'}" data-act="ok">${esc(confirmText)}</button>
          </div>
        </div>
      `;

      document.body.appendChild(backdrop);
      requestAnimationFrame(() => backdrop.classList.add('open'));
      const inputEl = backdrop.querySelector('.lf-modal__input');
      const okBtn = backdrop.querySelector('[data-act="ok"]');
      const cancelBtn = backdrop.querySelector('[data-act="cancel"]');
      let closing = false;

      function finish(val) {
        if (closing) return;
        closing = true;
        document.removeEventListener('keydown', onKey);
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        backdrop.classList.remove('open');
        setTimeout(() => {
          backdrop.remove();
          resolve(val);
        }, reduceMotion ? 60 : 210);
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          finish(mode === 'prompt' ? null : (mode === 'confirm' ? false : undefined));
        } else if (e.key === 'Enter' && (mode !== 'alert' || document.activeElement === okBtn || document.activeElement === inputEl)) {
          e.preventDefault();
          finish(mode === 'prompt' ? (inputEl ? inputEl.value : '') : (mode === 'confirm' ? true : undefined));
        }
      }

      okBtn.addEventListener('click', () => {
        finish(mode === 'prompt' ? (inputEl ? inputEl.value : '') : (mode === 'confirm' ? true : undefined));
      });
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          finish(mode === 'prompt' ? null : false);
        });
      }
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          finish(mode === 'prompt' ? null : (mode === 'confirm' ? false : undefined));
        }
      });

      document.addEventListener('keydown', onKey);
      if (inputEl) { inputEl.focus(); inputEl.select(); }
      else { okBtn.focus(); }
    });
  }

  return {
    open,
    alert:   (message, title = 'LagunaFinds', type = 'info') => open({ mode: 'alert', type, title, message }),
    success: (message, title = 'Success') => open({ mode: 'alert', type: 'success', title, message }),
    error:   (message, title = 'Something went wrong') => open({ mode: 'alert', type: 'error', title, message }),
    warning: (message, title = 'Notice') => open({ mode: 'alert', type: 'warning', title, message }),
    confirm: (message, opts = {}) => open({
      mode: 'confirm',
      type: opts.danger ? 'error' : (opts.type || 'warning'),
      title: opts.title || 'Confirm Action',
      message,
      confirmText: opts.confirmText || 'Confirm',
      cancelText: opts.cancelText || 'Cancel',
      danger: !!opts.danger
    }),
    prompt:  (message, defaultValue = '', opts = {}) => open({
      mode: 'prompt',
      type: 'info',
      title: opts.title || 'Enter Details',
      message,
      defaultValue,
      placeholder: opts.placeholder || '',
      confirmText: opts.confirmText || 'Save',
      cancelText: opts.cancelText || 'Cancel'
    })
  };
})();
window.LFModal = LFModal;
