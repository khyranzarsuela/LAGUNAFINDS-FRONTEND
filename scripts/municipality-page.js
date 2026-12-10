// ===== MUNICIPALITY SPOTLIGHT PAGE (100% DB-driven) =====
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const nameParam = (params.get('name') || params.get('municipality') || 'Paete').trim();

  const heroEl = document.getElementById('muniHero');
  const titleEl = document.getElementById('muniTitle');
  const sigEl = document.getElementById('muniSig');
  const shopAllEl = document.getElementById('muniShopAll');
  const prodGrid = document.getElementById('muniProductsGrid');

  try {
    const res = await LFAPI.municipalities.get(nameParam);
    const m = res.municipality;
    const products = res.products || [];
    const shops = res.shops || [];

    document.title = `${m.name} — LagunaFinds`;
    titleEl.textContent = m.name;
    sigEl.innerHTML = `Signature Craft & Delicacy: <strong>${LFAPI.esc(m.signature_product || 'Laguna Heritage')}</strong>`;
    shopAllEl.href = `catalog.html?municipality=${encodeURIComponent(m.name)}`;
    shopAllEl.textContent = `Shop ${m.name} Products →`;
    document.getElementById('muniProductsHeading').textContent = `Products from ${m.name}`;

    // Hero background: uploaded DB image_url or gradient fallback
    const cultural = (window.LAGUNA_MUNICIPALITIES || []).find(x => x.name.toLowerCase() === m.name.toLowerCase());
    const idx = Math.max(0, (window.LAGUNA_MUNICIPALITIES || []).findIndex(x => x.name.toLowerCase() === m.name.toLowerCase()));
    if (m.image_url) {
      heroEl.style.background = `linear-gradient(rgba(10,30,45,0.52), rgba(10,30,45,0.74)), url('${m.image_url}') center/cover no-repeat`;
    } else if (window.MUNI_GRADIENTS) {
      heroEl.style.background = MUNI_GRADIENTS[idx % MUNI_GRADIENTS.length];
    }

    if (cultural?.history) {
      document.getElementById('muniHistoryBox').style.display = 'block';
      document.getElementById('muniHistoryText').textContent = cultural.history;
      const featuredTags = (m.featured_products || '').split(',').map(s => s.trim()).filter(Boolean);
      const tags = featuredTags.length ? featuredTags : (cultural.products || []);
      document.getElementById('muniChips').innerHTML = tags.map(t =>
        `<span style="padding:5px 12px;background:#eaf3f7;color:var(--color-primary);border-radius:999px;font-size:0.78rem;font-weight:600;">${LFAPI.esc(t)}</span>`
      ).join('');
    }

    if (!products.length) {
      prodGrid.innerHTML = `<p style="color:var(--color-muted);">No active products listed for ${LFAPI.esc(m.name)} yet.</p>`;
    } else {
      prodGrid.innerHTML = products.map(p => {
        const bgStyle = p.image_url
          ? `background:url('${LFAPI.esc(p.image_url)}') center/cover no-repeat;`
          : `background:${LFAPI.esc(p.bg_gradient || 'linear-gradient(135deg,#c8a87a,#e8d5b0)')};`;
        return `
          <div class="product-card" data-id="${p.id}" onclick="location.href='product-detail.html?id=${p.id}'">
            <div class="product-card__img-wrap" style="${bgStyle}">
              ${p.badge ? `<span class="product-card__badge">${LFAPI.esc(p.badge)}</span>` : ''}
              <div class="product-card__quick-add" data-id="${p.id}">Add to Cart</div>
            </div>
            <div class="product-card__meta">
              <span class="product-card__municipality">${LFAPI.esc(m.name)}</span>
              <span class="product-card__name">${LFAPI.esc(p.name)}</span>
              <span class="product-card__price">${LFAPI.formatPeso(p.price)}</span>
            </div>
          </div>`;
      }).join('');

      prodGrid.querySelectorAll('.product-card__quick-add').forEach(btn => {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const p = products.find(x => x.id === Number(this.dataset.id));
          if (!p) return;
          addToCart({
            id: p.id, product_id: p.id, name: p.name, town: m.name, price: Number(p.price),
            img: p.image_url ? `url('${p.image_url}') center/cover no-repeat` : (p.bg_gradient || '')
          });
          this.innerHTML = (window.LFIcons ? LFIcons.svg('check', 14) + ' ' : '') + 'Added';
          setTimeout(() => { this.textContent = 'Add to Cart'; }, 1400);
        });
      });

      if (window.LFWishlist) LFWishlist.enhanceCards();
    }

    if (shops.length) {
      document.getElementById('muniShopsSection').style.display = 'block';
      document.getElementById('muniShopsHeading').textContent = `Local Makers in ${m.name}`;
      document.getElementById('muniShopsGrid').innerHTML = shops.map(s => `
        <a href="sellers/sellerShop.html?id=${s.id}" class="lf-card" style="display:block;padding:22px;text-decoration:none;color:inherit;">
          <div style="font-weight:700;font-size:1.05rem;color:var(--color-primary);margin-bottom:6px;">${LFAPI.esc(s.shop_name)}</div>
          <p style="font-size:0.84rem;color:var(--color-muted);margin-bottom:10px;">${LFAPI.esc(s.maker_story || 'Verified LagunaFinds seller.')}</p>
          <span style="font-size:0.78rem;font-weight:600;color:var(--color-secondary-dark);">${s.product_count} products →</span>
        </a>`).join('');
    }
  } catch (err) {
    titleEl.textContent = 'Municipality not found';
    prodGrid.innerHTML = `<p style="color:#a62626;">${LFAPI.esc(err.message)}</p>`;
  }
});
