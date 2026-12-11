// ===== SHARED CART (localStorage + MySQL cart_items sync when logged in) =====
const CART_KEY = 'lagunafinds_cart';
const CART_MERGED_KEY = 'lagunafinds_cart_merged_uid';

function isLoggedInClient() {
  try {
    const u = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
    return !!(u && u.loggedIn && u.id);
  } catch { return false; }
}

function getLoggedInUid() {
  try {
    const u = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
    return (u && u.loggedIn && u.id) ? String(u.id) : null;
  } catch { return null; }
}

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
  renderCartSidebar();
  window.dispatchEvent(new CustomEvent('lf:cart-updated', { detail: { items: cart } }));
}

async function syncCartWithServer() {
  if (!window.LFAPI || !LFAPI.available()) return getCart();
  const uid = getLoggedInUid();
  if (!uid) return getCart();

  try {
    const localItems = getCart();
    const mergeable = localItems
      .filter(i => Number(i.product_id || i.id) > 0)
      .map(i => ({ product_id: Number(i.product_id || i.id), quantity: Number(i.qty || 1) }));

    let res;
    if (mergeable.length && sessionStorage.getItem(CART_MERGED_KEY) !== uid) {
      res = await LFAPI.cart.merge(mergeable);
      sessionStorage.setItem(CART_MERGED_KEY, uid);
    } else {
      res = await LFAPI.cart.list();
      sessionStorage.setItem(CART_MERGED_KEY, uid);
    }
    if (res && res.ok && Array.isArray(res.items)) {
      saveCart(res.items);
      return res.items;
    }
  } catch {}
  return getCart();
}
window.syncCartWithServer = syncCartWithServer;

function addToCart(item) {
  const cart = getCart();
  const qty = Number(item.qty || 1);
  const pid = Number(item.product_id || item.id || 0);
  const existing = cart.find(i => (pid > 0 && Number(i.product_id || i.id) === pid) || i.name === item.name);
  if (existing) {
    existing.qty += qty;
    if (pid > 0) { existing.id = pid; existing.product_id = pid; }
  } else {
    cart.push({ ...item, id: pid || item.id, product_id: pid || item.product_id, qty });
  }
  saveCart(cart);
  showToast(item.name);

  if (pid > 0 && window.LFAPI && LFAPI.available() && isLoggedInClient()) {
    LFAPI.cart.add(pid, qty).then(res => {
      if (res && res.ok && Array.isArray(res.items)) saveCart(res.items);
    }).catch(() => {});
  }
  return cartTotalQty();
}
window.addToCart = addToCart;

function setCartQty(name, qty) {
  const cart = getCart();
  const item = cart.find(i => i.name === name);
  if (!item) return;
  const pid = Number(item.product_id || item.id || 0);
  if (qty <= 0) {
    saveCart(cart.filter(i => i.name !== name));
  } else {
    item.qty = qty;
    saveCart(cart);
  }
  if (pid > 0 && window.LFAPI && LFAPI.available() && isLoggedInClient()) {
    LFAPI.cart.setQty(pid, qty).then(res => {
      if (res && res.ok && Array.isArray(res.items)) saveCart(res.items);
    }).catch(() => {});
  }
}

function removeFromCart(name) {
  const cart = getCart();
  const item = cart.find(i => i.name === name);
  const pid = item ? Number(item.product_id || item.id || 0) : 0;
  saveCart(cart.filter(i => i.name !== name));
  if (pid > 0 && window.LFAPI && LFAPI.available() && isLoggedInClient()) {
    LFAPI.cart.remove(pid).then(res => {
      if (res && res.ok && Array.isArray(res.items)) saveCart(res.items);
    }).catch(() => {});
  }
}

function clearCart() {
  saveCart([]);
  if (window.LFAPI && LFAPI.available() && isLoggedInClient()) {
    LFAPI.cart.clear().catch(() => {});
  }
}

function cartTotalQty() {
  return getCart().reduce((sum, i) => sum + Number(i.qty || 0), 0);
}

function cartSubtotal() {
  return getCart().reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0), 0);
}

function updateCartBadges() {
  const n = cartTotalQty();
  document.querySelectorAll('a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (!/cart\.html/.test(href)) return;
    const span = a.querySelector('#cartCount, .cart-count');
    if (span) {
      span.textContent = n;
      span.dataset.count = String(n);
    } else if (/Cart\s*\(/.test(a.textContent)) {
      a.textContent = `Cart (${n})`;
    }
  });
}

function getCartPath() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return 'pages/cart.html';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1;
  return '../'.repeat(dirsBelowPages) + 'cart.html';
}

function getCheckoutPath() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return 'pages/checkout.html';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1;
  return '../'.repeat(dirsBelowPages) + 'checkout.html';
}

function getCatalogPath() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return 'pages/catalog.html';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1;
  return '../'.repeat(dirsBelowPages) + 'catalog.html';
}

function initCartSidebar() {
  if (document.getElementById('cartSidebar')) return;

  const cartHTML = `
    <div class="cart-overlay" id="cartOverlay"></div>
    <div class="cart-sidebar" id="cartSidebar">
      <div class="cart-sidebar__header">
        <h2 class="cart-sidebar__title">Your Cart</h2>
        <button class="cart-sidebar__close" id="cartClose" aria-label="Close cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div class="cart-sidebar__items" id="cartSidebarItems"></div>
      <div class="cart-sidebar__footer">
        <div class="cart-sidebar__subtotal">
          <span>Subtotal</span>
          <span id="cartSidebarSubtotal">₱ 0.00</span>
        </div>
        <button class="cart-sidebar__checkout" id="cartCheckoutBtn">Checkout</button>
        <button class="cart-sidebar__view-full" id="cartViewFullBtn">View Full Cart</button>
        <button class="cart-sidebar__continue" onclick="closeCart()">Continue Shopping</button>
      </div>
    </div>`;

  document.body.insertAdjacentHTML('beforeend', cartHTML);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);
  document.getElementById('cartCheckoutBtn').addEventListener('click', () => { location.href = getCheckoutPath(); });
  document.getElementById('cartViewFullBtn').addEventListener('click', () => { location.href = getCartPath(); });
}

function openCart() {
  renderCartSidebar();
  document.getElementById('cartSidebar')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

function renderCartSidebar() {
  initCartSidebar();
  const container = document.getElementById('cartSidebarItems');
  const subtotalEl = document.getElementById('cartSidebarSubtotal');
  if (!container) return;

  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = `
      <div class="cart-sidebar__empty">
        <div class="cart-sidebar__empty-icon">${window.LFIcons ? LFIcons.svg('shopping-cart', 28) : ''}</div>
        <p>Your cart is empty</p>
        <a href="${getCatalogPath()}" style="color:var(--color-primary);font-weight:600;margin-top:8px;display:inline-block;">Start Shopping →</a>
      </div>`;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-sidebar__item" data-item-name="${encodeURIComponent(item.name)}">
        <div class="cart-sidebar__item-img" style="background:${item.image_url && window.LFAPI ? LFAPI.imgBg(item.image_url) : (item.img || 'linear-gradient(135deg,#c8a87a,#e8d5b0)')}"></div>
        <div class="cart-sidebar__item-details">
          <div class="cart-sidebar__item-name">${item.name}</div>
          <div class="cart-sidebar__item-town">${item.town || 'Laguna'}</div>
          <div class="cart-sidebar__item-price">₱ ${Number(item.price).toFixed(2)}</div>
          <div class="cart-sidebar__item-qty">
            <button class="cart-sidebar__qty-btn" data-action="decrease">−</button>
            <span class="cart-sidebar__qty-value">${item.qty}</span>
            <button class="cart-sidebar__qty-btn" data-action="increase">+</button>
          </div>
          <div class="cart-sidebar__item-remove" data-action="remove">Remove</div>
        </div>
      </div>`).join('');

    container.querySelectorAll('.cart-sidebar__item').forEach(itemEl => {
      const itemName = decodeURIComponent(itemEl.dataset.itemName);
      itemEl.querySelector('[data-action="decrease"]')?.addEventListener('click', () => {
        setCartQty(itemName, (getCart().find(i => i.name === itemName)?.qty || 1) - 1);
      });
      itemEl.querySelector('[data-action="increase"]')?.addEventListener('click', () => {
        setCartQty(itemName, (getCart().find(i => i.name === itemName)?.qty || 0) + 1);
      });
      itemEl.querySelector('[data-action="remove"]')?.addEventListener('click', () => {
        removeFromCart(itemName);
      });
    });
  }

  if (subtotalEl) subtotalEl.textContent = `₱ ${cartSubtotal().toFixed(2)}`;
}

function initToastContainer() {
  if (document.getElementById('toastContainer')) return;
  const container = document.createElement('div');
  container.id = 'toastContainer';
  container.className = 'toast-container';
  document.body.appendChild(container);
}

function showToast(itemName) {
  initToastContainer();
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast toast--success';
  toast.innerHTML = `
    <span class="toast__icon">${window.LFIcons ? LFIcons.svg('check', 18) : ''}</span>
    <div class="toast__content">
      <div class="toast__title">Added to Cart</div>
      <div class="toast__message">${itemName}</div>
    </div>
    <button class="toast__close" aria-label="Close">×</button>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  const close = () => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); };
  toast.querySelector('.toast__close').addEventListener('click', close);
  setTimeout(close, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadges();
  renderCartSidebar();
  initToastContainer();
  syncCartWithServer();

  document.querySelectorAll('a[href*="cart.html"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      openCart();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCart();
  });
});
