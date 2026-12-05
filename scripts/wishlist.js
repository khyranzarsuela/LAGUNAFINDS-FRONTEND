// ===== WISHLIST / SAVE FOR LATER (localStorage) =====
// - Heart buttons injected on .product-card elements (catalog, shop, index)
// - product-detail.html's #wishBtn is wired separately
// - Renders pages/users/wishlist.html grouped by municipality
// Depends on: mock-store.js (LF)

(function () {
  const WISH_KEY = 'lf_wishlist_v1';

  function getWishlist() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch { return []; }
  }
  function saveWishlist(items) {
    try { localStorage.setItem(WISH_KEY, JSON.stringify(items)); } catch {}
    updateBadges();
  }
  function isWished(key) { return getWishlist().some(i => i.key === key); }

  // Optimistic local toggle + server sync kapag may API
  async function toggleWishItem(item) {
    const list = getWishlist();
    const idx = list.findIndex(i => i.key === item.key);
    const nowWished = idx < 0;
    if (nowWished) list.push({ ...item, added: Date.now() });
    else list.splice(idx, 1);
    saveWishlist(list);

    if (window.LFAPI && LFAPI.available()) {
      try {
        const res = await LFAPI.wishlist.toggle(item);
        // Server is authoritative — reconcile local state
        const local = getWishlist();
        const li = local.findIndex(i => i.key === item.key);
        if (res.wished && li < 0) { local.push({ ...item, added: Date.now() }); saveWishlist(local); }
        if (!res.wished && li >= 0) { local.splice(li, 1); saveWishlist(local); }
        return res.wished;
      } catch { /* offline — keep local state */ }
    }
    return nowWished;
  }

  // Pull server wishlist on load (API mode lang)
  async function syncFromServer() {
    if (!window.LFAPI || !LFAPI.available()) return;
    try {
      const res = await LFAPI.wishlist.list();
      if (res.ok && Array.isArray(res.items)) {
        saveWishlist(res.items.map(i => ({ ...i, added: i.added || Date.now() })));
        // refresh heart states + badges
        document.querySelectorAll('.wish-heart').forEach(btn => {
          // rebuild is complex — easiest is re-inject on next render; just update badges
        });
        if (document.getElementById('wishlistRoot')) renderWishlistPage();
      }
    } catch { /* API offline — keep local */ }
  }

  // --- Inject styles once ---
  const style = document.createElement('style');
  style.textContent = `
    .wish-heart {
      position: absolute; top: 10px; right: 10px; z-index: 3;
      width: 34px; height: 34px; border-radius: 50%; border: none; cursor: pointer;
      background: rgba(255,255,255,0.92); font-size: 1rem; color: var(--color-muted, #5a7080);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15); transition: all .25s ease;
    }
    .wish-heart:hover { transform: scale(1.12); }
    .wish-heart.wished { color: #d64545; }
    .wish-heart.wished::after { content: '♥'; }
    .wish-heart:not(.wished)::after { content: '♡'; }
    .product-card__img-wrap { position: relative; }
    .nav-wish { position: relative; }
    .nav-wish__badge {
      position: absolute; top: -6px; right: -8px; background: #d64545; color: #fff;
      font-size: 0.62rem; font-weight: 700; min-width: 16px; height: 16px;
      border-radius: 999px; display: none; align-items: center; justify-content: center; padding: 0 4px;
    }
    .nav-wish__badge.show { display: flex; }
    .wishlist-page { max-width: 1000px; margin: 0 auto; padding: 110px 24px 60px; }
    .wishlist-page__title { font-family: var(--font-serif, Georgia, serif); font-size: 2rem; }
    .wishlist-group { margin-top: 34px; }
    .wishlist-group__town {
      font-size: 0.75rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
      color: var(--color-secondary, #2d6b4a); margin-bottom: 12px;
    }
    .wishlist-items { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
    .wishlist-item {
      background: #fff; border: 1px solid rgba(26,74,94,.1); border-radius: 12px; overflow: hidden;
      display: flex; flex-direction: column;
    }
    .wishlist-item__swatch { height: 110px; }
    .wishlist-item__body { padding: 12px 14px; flex: 1; display: flex; flex-direction: column; }
    .wishlist-item__name { font-weight: 700; font-size: .88rem; }
    .wishlist-item__town { font-size: .72rem; color: var(--color-muted, #5a7080); }
    .wishlist-item__price { font-weight: 700; color: var(--color-primary, #1a4a5e); margin-top: 4px; }
    .wishlist-item__actions { display: flex; gap: 8px; margin-top: 10px; }
    .wishlist-item__btn {
      flex: 1; font-size: .76rem; font-weight: 700; padding: 8px; border-radius: 8px; border: none; cursor: pointer;
    }
    .wishlist-item__btn--cart { background: var(--color-secondary, #2d6b4a); color: #fff; }
    .wishlist-item__btn--remove { background: #fff; color: #b03030; border: 1px solid #e0b0b0; }
    .wishlist-empty { text-align: center; padding: 80px 20px; color: var(--color-muted, #5a7080); }
    .wishlist-empty a { color: var(--color-primary, #1a4a5e); font-weight: 700; }
  `;
  document.head.appendChild(style);

  function updateBadges() {
    const n = getWishlist().length;
    document.querySelectorAll('.nav-wish__badge').forEach(b => {
      b.textContent = n;
      b.classList.toggle('show', n > 0);
    });
  }

  // --- Heart buttons on product cards ---
  function injectHearts() {
    document.querySelectorAll('.product-card').forEach(card => {
      const name = card.querySelector('.product-card__name, .product-card__title, h3, .shop-product__name')?.textContent?.trim();
      const existing = card.querySelector('.wish-heart');
      if (existing) {
        // already injected — just refresh its state (e.g. after server sync)
        const townRaw = card.querySelector('[class*="municipality"], [class*="town"], [class*="location"]')?.textContent?.trim() || '';
        const town = townRaw.replace(/,?\s*Laguna\.?$/i, '').trim();
        existing.classList.toggle('wished', isWished(name + '|' + town));
        return;
      }
      const priceEl = card.querySelector('.product-card__price, .price, [class*="price"]');
      const price = priceEl ? parseFloat(String(priceEl.textContent).replace(/[^0-9.]/g, '')) || 0 : 0;
      const townRaw = card.querySelector('[class*="municipality"], [class*="town"], [class*="location"]')?.textContent?.trim() || '';
      const town = townRaw.replace(/,?\s*Laguna\.?$/i, '').trim();
      const imgWrap = card.querySelector('.product-card__img-wrap') || card.querySelector('[class*="img"], [class*="image"], [class*="thumb"]') || card;
      const bg = (() => {
        const el = imgWrap;
        return el.style?.background || getComputedStyle(el).backgroundImage || '';
      })();
      if (!name) return;
      const key = name + '|' + town;
      const btn = document.createElement('button');
      btn.className = 'wish-heart' + (isWished(key) ? ' wished' : '');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Save to wishlist');
      btn.title = 'Save for Later';
      btn.addEventListener('click', async e => {
        e.stopPropagation();
        e.preventDefault();
        const nowWished = await toggleWishItem({ key, name, town, price, img: bg });
        btn.classList.toggle('wished', nowWished);
      });
      // ensure wrap is positioned for absolute heart
      if (getComputedStyle(imgWrap).position === 'static') imgWrap.style.position = 'relative';
      imgWrap.appendChild(btn);
    });
    updateBadges();
  }

  // --- Navbar wishlist link with badge ---
  function injectNavLink() {
    const actions = document.querySelector('.navbar__actions');
    if (!actions || actions.querySelector('.nav-wish')) { updateBadges(); return; }
    const depth = location.pathname.includes('/pages/users/') ? '../../'
      : location.pathname.includes('/pages/') ? '../' : '';
    const a = document.createElement('a');
    a.href = depth + 'pages/users/wishlist.html';
    a.className = 'nav-wish';
    a.innerHTML = '♡<span class="nav-wish__badge"></span>';
    a.title = 'My Wishlist';
    // insert before Cart link
    const cart = actions.querySelector('a[href*="cart.html"]');
    if (cart) actions.insertBefore(a, cart); else actions.appendChild(a);
    updateBadges();
  }

  // --- Wishlist page renderer ---
  function renderWishlistPage() {
    const root = document.getElementById('wishlistRoot');
    if (!root) return;
    const items = getWishlist();
    if (!items.length) {
      root.innerHTML = `<div class="wishlist-empty">
        <div style="font-size:3rem;">♡</div>
        <h2>Your wishlist is empty</h2>
        <p>Tap the <strong>♡</strong> on any product to save it for later.</p>
        <p style="margin-top:16px;"><a href="${root.dataset.home || '../catalog.html'}">Browse the catalog →</a></p>
      </div>`;
      return;
    }
    const byTown = {};
    items.forEach(i => { (byTown[i.town || 'Laguna'] = byTown[i.town || 'Laguna'] || []).push(i); });
    root.innerHTML = Object.entries(byTown).map(([town, list]) => `
      <div class="wishlist-group">
        <div class="wishlist-group__town">📍 ${town}</div>
        <div class="wishlist-items">
          ${list.map(i => `
            <div class="wishlist-item" data-key="${encodeURIComponent(i.key)}">
              <div class="wishlist-item__swatch" style="background:${i.img && i.img.startsWith('linear') ? i.img : 'linear-gradient(135deg,#c8d8de,#eef4f6)'}"></div>
              <div class="wishlist-item__body">
                <div class="wishlist-item__name">${i.name}</div>
                <div class="wishlist-item__town">${i.town || ''}</div>
                <div class="wishlist-item__price">₱ ${Number(i.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</div>
                <div class="wishlist-item__actions">
                  <button class="wishlist-item__btn wishlist-item__btn--cart" data-act="cart">Add to Cart</button>
                  <button class="wishlist-item__btn wishlist-item__btn--remove" data-act="remove">Remove</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>`).join('');

    root.addEventListener('click', e => {
      const btn = e.target.closest('.wishlist-item__btn');
      if (!btn) return;
      const card = btn.closest('.wishlist-item');
      const key = decodeURIComponent(card.dataset.key);
      const item = getWishlist().find(i => i.key === key);
      if (!item) return;
      if (btn.dataset.act === 'remove') {
        const remaining = getWishlist().filter(i => i.key !== item.key);
        saveWishlist(remaining);
        if (window.LFAPI && LFAPI.available()) {
          LFAPI.wishlist.remove(item.key).catch(() => {});
        }
        renderWishlistPage();
      } else if (btn.dataset.act === 'cart' && typeof addToCart === 'function') {
        addToCart({ name: item.name, town: item.town, price: item.price, img: item.img, qty: 1 });
        btn.textContent = 'Added ✓';
        btn.disabled = true;
        setTimeout(() => { btn.textContent = 'Add to Cart'; btn.disabled = false; }, 1500);
      }
    });
  }

  // --- Expose ---
  window.LFWishlist = { getWishlist, saveWishlist, isWished, toggleWishItem, injectHearts, injectNavLink, renderWishlistPage, updateBadges };

  document.addEventListener('DOMContentLoaded', () => {
    injectNavLink();
    syncFromServer().then(() => {
      if (document.getElementById('wishlistRoot')) renderWishlistPage();
      injectHearts(); // re-render hearts with server state
    });
    // defer heart injection slightly so page scripts can render cards first
    setTimeout(injectHearts, 300);
  });
})();
