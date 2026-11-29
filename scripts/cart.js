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
  return cartTotalQty();
}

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

document.addEventListener('DOMContentLoaded', updateCartBadges);
