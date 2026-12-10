// ===== HOMEPAGE (100% DB-driven: featured products, marquee, verified shops) =====
document.addEventListener('DOMContentLoaded', async () => {
  // Transparent -> scrolled navbar transition
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const updateNav = () => {
      if (window.scrollY > 60) {
        navbar.classList.remove('transparent');
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
        navbar.classList.add('transparent');
      }
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
  }

  if (!window.LFAPI || !LFAPI.available()) return;

  // 1. Marquee strip from DB municipalities
  const marquee = document.getElementById('marqueeInner');
  if (marquee) {
    LFAPI.municipalities.list().then(res => {
      const list = (res && res.ok && res.municipalities) ? res.municipalities : [];
      const spans = list.map(m => `<span>${LFAPI.esc(m.name)} · ${LFAPI.esc(m.signature_product || 'Laguna')}</span>`).join('');
      marquee.innerHTML = spans + spans;
    }).catch(() => {});
  }

  // 2. Featured Products from DB `products`
  const prodGrid = document.getElementById('featuredProductsGrid');
  if (prodGrid) {
    try {
      const res = await LFAPI.catalog.list({ limit: 8 });
      const products = (res && res.ok && res.products) ? res.products : [];
      if (!products.length) {
        prodGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-muted);padding:28px;">No products available yet.</p>';
      } else {
        prodGrid.innerHTML = products.map(p => {
          const bgStyle = p.image_url
            ? `background:url('${LFAPI.esc(p.image_url)}') center/cover no-repeat;`
            : `background:${LFAPI.esc(p.bg_gradient || 'linear-gradient(135deg,#c8a87a,#e8d5b0)')};`;
          return `
            <div class="product-card" data-id="${p.id}" onclick="location.href='pages/product-detail.html?id=${p.id}'">
              <div class="product-card__img-wrap" style="${bgStyle}">
                ${p.badge ? `<div class="product-card__badge">${LFAPI.esc(p.badge)}</div>` : ''}
                <div class="product-card__quick-add" data-id="${p.id}">Add to Cart</div>
              </div>
              <div class="product-card__meta">
                <span class="product-card__municipality">${LFAPI.esc(p.municipality_name)}</span>
                <span class="product-card__name">${LFAPI.esc(p.name)}</span>
                <span class="product-card__price">${LFAPI.formatPeso(p.price)}</span>
              </div>
            </div>`;
        }).join('');

        prodGrid.querySelectorAll('.product-card__quick-add').forEach(btn => {
          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const pid = Number(this.dataset.id);
            const p = products.find(x => x.id === pid);
            if (!p) return;
            addToCart({
              id: p.id,
              product_id: p.id,
              name: p.name,
              town: p.municipality_name || 'Laguna',
              price: Number(p.price),
              img: p.image_url ? `url('${p.image_url}') center/cover no-repeat` : (p.bg_gradient || '')
            });
            this.innerHTML = (window.LFIcons ? LFIcons.svg('check', 14) + ' ' : '') + 'Added';
            setTimeout(() => { this.textContent = 'Add to Cart'; }, 1400);
          });
        });

        if (window.LFWishlist) LFWishlist.enhanceCards();
      }
    } catch (err) {
      prodGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#a62626;padding:28px;">${LFAPI.esc(err.message)}</p>`;
    }
  }

  // 3. Verified Shops from DB `users` (sellers)
  const shopsGrid = document.getElementById('featuredShopsGrid');
  if (shopsGrid) {
    try {
      const res = await LFAPI.shops.list();
      const shops = (res && res.ok && res.shops) ? res.shops.slice(0, 6) : [];
      if (!shops.length) {
        shopsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-muted);padding:20px;">No verified shops yet.</p>';
      } else {
        shopsGrid.innerHTML = shops.map((s, idx) => `
          <a href="pages/sellers/sellerShop.html?id=${s.id}" class="lf-card" style="display:block;text-decoration:none;color:inherit;">
            <div style="height:96px;background:${(window.MUNI_GRADIENTS || ['linear-gradient(135deg,#1a4a5e,#2d6b4a)'])[idx % 8]};padding:16px;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;">
              <span style="font-size:0.74rem;opacity:0.9;display:inline-flex;align-items:center;gap:4px;">${window.LFIcons ? LFIcons.svg('map-pin', 13) : ''} ${LFAPI.esc(s.municipality_name || 'Laguna')}</span>
              <strong style="font-family:var(--font-serif);font-size:1.15rem;">${LFAPI.esc(s.shop_name)}</strong>
            </div>
            <div style="padding:16px;">
              <p style="font-size:0.84rem;color:var(--color-muted);margin:0 0 10px;line-height:1.5;">${LFAPI.esc(s.maker_story || 'Verified Laguna local seller.')}</p>
              <span style="font-size:0.78rem;font-weight:600;color:var(--color-primary);display:inline-flex;align-items:center;gap:5px;">${window.LFIcons ? LFIcons.svg('package', 14) : ''} ${s.product_count} products · View Store →</span>
            </div>
          </a>`).join('');
      }
    } catch {
      shopsGrid.innerHTML = '';
    }
  }
});
