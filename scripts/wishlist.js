// ===== WISHLIST (Normalized MySQL `wishlists` via product_id FK) =====
(function () {
  let cachedItems = [];

  function isWished(productId) {
    const pid = Number(productId);
    if (!pid) return false;
    return cachedItems.some(i => Number(i.product_id) === pid);
  }

  function updateBadges() {
    const n = cachedItems.length;
    document.querySelectorAll('.nav-wish__badge').forEach(b => {
      b.textContent = n;
      b.style.display = n ? 'inline-flex' : 'none';
    });
  }

  async function syncFromServer() {
    if (!window.LFAPI || !LFAPI.available()) return;
    try {
      const res = await LFAPI.wishlist.list();
      if (res && res.ok && Array.isArray(res.items)) {
        cachedItems = res.items;
        updateBadges();
        syncHeartButtons();
        renderWishlistPage();
      }
    } catch {}
  }

  async function toggleWishItem(productIdOrObj) {
    if (!window.LFAPI || !LFAPI.available()) return false;
    const pid = typeof productIdOrObj === 'object'
      ? Number(productIdOrObj.product_id || productIdOrObj.id || 0)
      : Number(productIdOrObj || 0);
    if (!pid) return false;
    const res = await LFAPI.wishlist.toggle(pid);
    await syncFromServer();
    return !!res.wished;
  }

  function injectStyles() {
    if (document.getElementById('lfWishStyle')) return;
    const st = document.createElement('style');
    st.id = 'lfWishStyle';
    st.textContent = `
      .wish-btn { position:absolute; top:10px; right:10px; z-index:4; width:34px; height:34px; border-radius:50%; border:none; background:rgba(255,255,255,0.92); color:#1a4a5e; font-size:1.05rem; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,0.12); transition:transform 0.15s,color 0.15s; }
      .wish-btn:hover { transform:scale(1.08); }
      .wish-btn.wished { color:#d64545; }
      .nav-wish { position:relative; display:inline-flex; align-items:center; }
      .nav-wish__badge { position:absolute; top:-6px; right:-10px; background:#d64545; color:#fff; font-size:0.62rem; font-weight:700; min-width:16px; height:16px; border-radius:999px; align-items:center; justify-content:center; padding:0 4px; display:none; }
      .wishlist-empty { text-align:center; padding:64px 20px; color:var(--color-muted); }
    `;
    document.head.appendChild(st);
  }

  function heartHtml(filled, size = 17) {
    return window.LFIcons ? LFIcons.svg(filled ? 'heart-filled' : 'heart', size) : '';
  }

  function syncHeartButtons() {
    document.querySelectorAll('.wish-btn[data-product-id]').forEach(btn => {
      const wished = isWished(btn.dataset.productId);
      btn.classList.toggle('wished', wished);
      btn.innerHTML = heartHtml(wished, 17);
    });
  }

  function enhanceCards() {
    injectStyles();
    document.querySelectorAll('.product-card').forEach(card => {
      const imgWrap = card.querySelector('.product-card__img-wrap');
      if (!imgWrap || imgWrap.querySelector('.wish-btn')) return;
      const pid = Number(card.dataset.id || card.querySelector('.product-card__quick-add')?.dataset.id || 0);
      if (!pid) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wish-btn' + (isWished(pid) ? ' wished' : '');
      btn.dataset.productId = String(pid);
      btn.setAttribute('aria-label', 'Save to wishlist');
      btn.innerHTML = heartHtml(isWished(pid), 17);
      btn.addEventListener('click', async e => {
        e.stopPropagation();
        e.preventDefault();
        await toggleWishItem(pid);
      });
      if (getComputedStyle(imgWrap).position === 'static') imgWrap.style.position = 'relative';
      imgWrap.appendChild(btn);
    });
    updateBadges();
  }

  function injectNavLink() {
    injectStyles();
    const actions = document.querySelector('.navbar__actions');
    const nav = actions ? actions.closest('.navbar') : null;
    if (!actions || (nav && nav.dataset.userNav === 'clean') || actions.querySelector('.nav-wish')) { updateBadges(); return; }
    const m = location.pathname.match(/^(.*\/)?pages\//);
    const depth = m ? '../'.repeat(location.pathname.slice(m[0].length).split('/').length) : '';
    const a = document.createElement('a');
    a.href = depth + 'pages/users/wishlist.html';
    a.className = 'nav-wish';
    a.innerHTML = heartHtml(false, 18) + '<span class="nav-wish__badge"></span>';
    a.title = 'My Wishlist';
    const cart = actions.querySelector('a[href*="cart.html"]');
    if (cart) actions.insertBefore(a, cart); else actions.appendChild(a);
    updateBadges();
  }

  function renderWishlistPage() {
    const root = document.getElementById('wishlistRoot');
    if (!root) return;
    if (!cachedItems.length) {
      root.innerHTML = `<div class="wishlist-empty">
        <div style="margin-bottom:12px;color:var(--color-muted);">${heartHtml(false, 44)}</div>
        <h2>Your wishlist is empty</h2>
        <p>Tap the heart icon on any product to save it for later.</p>
        <p style="margin-top:16px;"><a href="../catalog.html" style="color:var(--color-primary);font-weight:600;">Browse the catalog →</a></p>
      </div>`;
      return;
    }

    const byTown = {};
    cachedItems.forEach(i => { (byTown[i.town || 'Laguna'] = byTown[i.town || 'Laguna'] || []).push(i); });
    const pinIcon = window.LFIcons ? LFIcons.svg('map-pin', 17) : '';
    root.innerHTML = Object.entries(byTown).map(([town, list]) => `
      <div style="margin-bottom:32px;">
        <h3 style="font-family:var(--font-serif);color:var(--color-primary);margin-bottom:14px;display:flex;align-items:center;gap:6px;">${pinIcon} ${LFAPI.esc(town)}</h3>
        <div class="products-grid">
          ${list.map(i => `
            <div class="product-card" data-id="${i.product_id}">
              <div class="product-card__img-wrap" style="background:${i.img || 'linear-gradient(135deg,#c8a87a,#e8d5b0)'};cursor:pointer;" onclick="location.href='../product-detail.html?id=${i.product_id}'"></div>
              <div class="product-card__meta">
                <span class="product-card__municipality">${LFAPI.esc(i.town || 'Laguna')}</span>
                <span class="product-card__name" style="cursor:pointer;" onclick="location.href='../product-detail.html?id=${i.product_id}'">${LFAPI.esc(i.name)}</span>
                <span class="product-card__price">${LFAPI.formatPeso(i.price)}</span>
                <div style="display:flex;gap:8px;margin-top:10px;">
                  <button type="button" class="wl-add btn-secondary" data-pid="${i.product_id}" style="flex:1;padding:8px 10px;border-radius:3px;font-size:0.78rem;">Add to Cart</button>
                  <button type="button" class="wl-rem" data-pid="${i.product_id}" style="padding:8px 12px;background:transparent;border:1px solid #d4dde0;border-radius:3px;font-size:0.78rem;cursor:pointer;">Remove</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>`).join('');

    root.querySelectorAll('.wl-add').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = Number(btn.dataset.pid);
        const item = cachedItems.find(x => Number(x.product_id) === pid);
        if (item && window.addToCart) {
          addToCart({
            id: pid,
            product_id: pid,
            name: item.name,
            town: item.town || 'Laguna',
            price: Number(item.price || 0),
            img: item.img || '',
            qty: 1
          });
        }
      });
    });

    root.querySelectorAll('.wl-rem').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = Number(btn.dataset.pid);
        await LFAPI.wishlist.remove(pid).catch(() => {});
        await syncFromServer();
      });
    });
  }

  window.LFWishlist = { isWished, toggleWishItem, enhanceCards, syncFromServer };

  document.addEventListener('DOMContentLoaded', () => {
    injectNavLink();
    enhanceCards();
    syncFromServer();
  });
})();
