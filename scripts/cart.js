// ===== SHARED CART (localStorage) =====
// Item shape: { name, town, price (number), img (css background), qty }
const CART_KEY = 'lagunafinds_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
  renderCartSidebar();
}

function addToCart(item) {
  const cart = getCart();
  const qty = item.qty || 1;
  const existing = cart.find(i => i.name === item.name);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ ...item, qty });
  }
  saveCart(cart);
  showToast(item.name);
  return cartTotalQty();
}
window.addToCart = addToCart;

function setCartQty(name, qty) {
  const cart = getCart();
  const item = cart.find(i => i.name === name);
  if (!item) return;
  if (qty <= 0) {
    saveCart(cart.filter(i => i.name !== name));
  } else {
    item.qty = qty;
    saveCart(cart);
  }
}

function removeFromCart(name) {
  saveCart(getCart().filter(i => i.name !== name));
}

function clearCart() {
  saveCart([]);
}

function cartTotalQty() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

function cartSubtotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}

// Update every navbar "Cart (n)" link on the page
function updateCartBadges() {
  const n = cartTotalQty();
  document.querySelectorAll('a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (!/cart\.html/.test(href)) return;
    const span = a.querySelector('#cartCount, .cart-count');
    if (span) {
      span.textContent = n;
    } else if (/Cart\s*\(/.test(a.textContent)) {
      a.textContent = `Cart (${n})`;
    }
  });
}

// ===== SLIDE-IN CART =====
function getScrollbarWidth() {
  const outer = document.createElement('div');
  outer.style.visibility = 'hidden';
  outer.style.overflow = 'scroll';
  outer.style.msOverflowStyle = 'scrollbar';
  document.body.appendChild(outer);

  const inner = document.createElement('div');
  outer.appendChild(inner);

  const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
  outer.parentNode.removeChild(outer);

  return scrollbarWidth;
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

function initCartSidebar() {
  // Check if cart sidebar already exists
  if (document.getElementById('cartSidebar')) return;

  const cartPath = getCartPath();
  const checkoutPath = getCheckoutPath();

  // Inject cart sidebar HTML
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
      <div class="cart-sidebar__items" id="cartSidebarItems">
        <div class="cart-sidebar__empty">
          <div class="cart-sidebar__empty-icon">🛒</div>
          <p>Your cart is empty</p>
          <a href="#products" style="color: var(--color-primary); font-weight: 600; margin-top: 8px; display: inline-block;">Start Shopping →</a>
        </div>
      </div>
      <div class="cart-sidebar__footer">
        <div class="cart-sidebar__subtotal">
          <span>Subtotal</span>
          <span id="cartSidebarSubtotal">₱ 0.00</span>
        </div>
        <button class="cart-sidebar__checkout" id="cartCheckoutBtn">Checkout</button>
        <button class="cart-sidebar__view-full" id="cartViewFullBtn">View Full Cart</button>
        <button class="cart-sidebar__continue" onclick="closeCart()">Continue Shopping</button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', cartHTML);

  // Add event listeners
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);
  document.getElementById('cartCheckoutBtn').addEventListener('click', () => {
    location.href = checkoutPath;
  });
  document.getElementById('cartViewFullBtn').addEventListener('click', () => {
    location.href = cartPath;
  });
}

function openCart() {
  renderCartSidebar();
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if (sidebar) sidebar.classList.add('open');
  if (overlay) overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  document.body.style.paddingRight = getScrollbarWidth() + 'px';
}

function closeCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
}

function renderCartSidebar() {
  initCartSidebar();
  const container = document.getElementById('cartSidebarItems');
  const subtotalEl = document.getElementById('cartSidebarSubtotal');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-sidebar__empty">
        <div class="cart-sidebar__empty-icon">🛒</div>
        <p>Your cart is empty</p>
        <a href="#products" style="color: var(--color-primary); font-weight: 600; margin-top: 8px; display: inline-block;">Start Shopping →</a>
      </div>
    `;
  } else {
    container.innerHTML = cart.map((item, index) => `
      <div class="cart-sidebar__item" data-item-name="${encodeURIComponent(item.name)}">
        <div class="cart-sidebar__item-img" style="background: ${item.img || '#ece8e0'}"></div>
        <div class="cart-sidebar__item-details">
          <div class="cart-sidebar__item-name">${item.name}</div>
          <div class="cart-sidebar__item-town">${item.town}</div>
          <div class="cart-sidebar__item-price">₱ ${item.price.toFixed(2)}</div>
          <div class="cart-sidebar__item-qty">
            <button class="cart-sidebar__qty-btn" data-action="decrease">−</button>
            <span class="cart-sidebar__qty-value">${item.qty}</span>
            <button class="cart-sidebar__qty-btn" data-action="increase">+</button>
          </div>
          <div class="cart-sidebar__item-remove" data-action="remove">Remove</div>
        </div>
      </div>
    `).join('');

    // Add event listeners for the dynamically created buttons
    container.querySelectorAll('.cart-sidebar__item').forEach(itemEl => {
      const itemName = decodeURIComponent(itemEl.dataset.itemName);

      itemEl.querySelector('[data-action="decrease"]')?.addEventListener('click', () => {
        updateItemQty(itemName, getCart().find(i => i.name === itemName)?.qty - 1 || 0);
      });

      itemEl.querySelector('[data-action="increase"]')?.addEventListener('click', () => {
        updateItemQty(itemName, getCart().find(i => i.name === itemName)?.qty + 1 || 1);
      });

      itemEl.querySelector('[data-action="remove"]')?.addEventListener('click', () => {
        removeFromCart(itemName);
      });
    });
  }

  if (subtotalEl) {
    subtotalEl.textContent = `₱ ${cartSubtotal().toFixed(2)}`;
  }
}

function updateItemQty(name, qty) {
  setCartQty(name, qty);
}

// ===== TOAST NOTIFICATION =====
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
    <span class="toast__icon">✓</span>
    <div class="toast__content">
      <div class="toast__title">Added to Cart</div>
      <div class="toast__message">${itemName}</div>
    </div>
    <button class="toast__close" aria-label="Close">×</button>
  `;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Close button
  const closeBtn = toast.querySelector('.toast__close');
  closeBtn.addEventListener('click', () => {
    hideToast(toast);
  });

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    hideToast(toast);
  }, 3000);
}

function hideToast(toast) {
  toast.classList.remove('show');
  setTimeout(() => {
    toast.remove();
  }, 300);
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadges();
  renderCartSidebar();
  initToastContainer();

  // Cart button click - open sidebar instead of navigating
  document.querySelectorAll('a[href*="cart.html"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
  });

  // ESC key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });
});
