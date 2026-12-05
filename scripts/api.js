// ===== LAGUNAFINDS API CLIENT =====
// Ginagamit lang kapag naka-serve ang site sa http(s) (e.g. php -S o Apache).
// Sa file:// o kapag offline ang API, automatic fallback sa localStorage mocks.
//
//   LFAPI.available()        -> bool
//   LFAPI.get('wishlist.php') -> Promise<data>
//   LFAPI.post('wishlist.php', {...})
//   LFAPI.del('wishlist.php?key=...')
//   LFAPI.guestToken()        -> string (auto-generated, stored sa localStorage)

const LFAPI = (() => {
  function rootUrl() {
    // Same logic as nav.js getRootUrl()
    const m = location.pathname.match(/^(.*\/)?pages\//);
    if (!m) return '';
    const afterPages = location.pathname.slice(m[0].length);
    const dirsBelowPages = afterPages.split('/').length - 1;
    return '../'.repeat(dirsBelowPages + 1);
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

  async function req(path, opts = {}) {
    const res = await fetch(rootUrl() + 'api/' + path, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Guest-Token': guestToken(),
        ...(opts.headers || {})
      },
      ...opts
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Bad response' }));
    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || ('HTTP ' + res.status));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  return {
    available,
    guestToken,
    get: (path) => req(path),
    post: (path, data) => req(path, { method: 'POST', body: JSON.stringify(data || {}) }),
    del: (path) => req(path, { method: 'DELETE' }),
    auth: {
      login: (email, password) => req('auth.php?action=login', { method: 'POST', body: JSON.stringify({ email, password }) }),
      register: (payload) => req('auth.php?action=register', { method: 'POST', body: JSON.stringify(payload) }),
      logout: () => req('auth.php?action=logout'),
      me: () => req('auth.php?action=me'),
      updateProfile: (data) => req('auth.php?action=update_profile', { method: 'POST', body: JSON.stringify(data) })
    },
    wishlist: {
      list: () => req('wishlist.php'),
      toggle: (item) => req('wishlist.php', { method: 'POST', body: JSON.stringify(item) }),
      remove: (key) => req('wishlist.php?key=' + encodeURIComponent(key), { method: 'DELETE' })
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
      delete: (product_id) => req('products.php', { method: 'DELETE', body: JSON.stringify({ product_id }) })
    },
    shop: {
      get: () => req('shop.php'),
      update: (data) => req('shop.php', { method: 'PUT', body: JSON.stringify(data) })
    },
    orders: {
      list: () => req('orders.php'),
      updateStatus: (order_id, status) => req('orders.php', { method: 'PUT', body: JSON.stringify({ order_id, status }) })
    }
  };
})();
