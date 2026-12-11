// ===== DEDICATED PER-CITY / MUNICIPALITY SPOTLIGHT PAGE (100% DB-driven) =====
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const nameParam = (params.get('name') || params.get('municipality') || params.get('town') || 'Paete').trim();

  const heroBgEl = document.getElementById('muniHeroBg');
  const bcNameEl = document.getElementById('muniBcName');
  const pillEl = document.getElementById('muniPill');
  const titleEl = document.getElementById('muniTitle');
  const taglineEl = document.getElementById('muniTagline');
  const chipsEl = document.getElementById('muniMetaChips');
  const histHeadingEl = document.getElementById('muniHistoryHeading');
  const histTextEl = document.getElementById('muniHistoryText');
  const specChipsEl = document.getElementById('muniSpecialtyChips');
  const landmarksGrid = document.getElementById('muniLandmarksGrid');
  const prodHeadingEl = document.getElementById('muniProductsHeading');
  const prodSubEl = document.getElementById('muniProductsSub');
  const viewShopsLink = document.getElementById('muniViewShopsLink');
  const catBarEl = document.getElementById('muniCatBar');
  const prodGrid = document.getElementById('muniProductsGrid');
  const shopsHeadingEl = document.getElementById('muniShopsHeading');
  const shopsSubEl = document.getElementById('muniShopsSub');
  const shopsGrid = document.getElementById('muniShopsGrid');

  function resolveImg(url) {
    if (!url) return '';
    if (/^(https?:|\/)/.test(url)) return url;
    return '../' + url;
  }

  function classifyLabel(m) {
    const isCity = m.classification === 'city';
    const base = isCity
      ? (m.town_tag === 'heritage' ? 'Historic City' : 'Component City')
      : (m.town_tag === 'crafts'
          ? 'Craft & Artisan Town'
          : m.town_tag === 'heritage'
          ? 'Heritage Town'
          : m.town_tag === 'delicacies'
          ? 'Delicacy Town'
          : 'Laguna Municipality');
    return m.founded_year ? `${base} · Est. ${m.founded_year}` : base;
  }

  let currentMuni = null;
  let allProducts = [];
  let activeCategory = 'all';

  function renderProducts() {
    const list = activeCategory === 'all'
      ? allProducts
      : allProducts.filter(p => (p.category || 'Uncategorized') === activeCategory);

    if (!list.length) {
      prodGrid.innerHTML = `
        <div class="muni-empty">
          <p style="margin-bottom:14px;">No active products listed in <strong>${LFAPI.esc(currentMuni.name)}</strong> yet.</p>
          <a href="catalog.html" class="btn-secondary" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;border-radius:10px;text-decoration:none;font-size:0.84rem;">
            Explore All Laguna Products →
          </a>
        </div>`;
      return;
    }

    prodGrid.innerHTML = list.map(p => {
      const wished = window.LFWishlist && LFWishlist.isWished(p.id);
      const outOfStock = Number(p.stock) <= 0;
      const mediaHtml = p.image_url
        ? `<img src="${LFAPI.esc(resolveImg(p.image_url))}" alt="${LFAPI.esc(p.name)}" class="muni-prod-card__img" loading="lazy" />`
        : `<div class="muni-prod-card__img" style="background:${LFAPI.esc(p.bg_gradient || 'linear-gradient(135deg,#c8a87a,#e8d5b0)')};"></div>`;

      return `
        <article class="lf-card muni-prod-card" data-id="${p.id}">
          <div class="muni-prod-card__media">
            ${mediaHtml}
            <span class="muni-prod-card__town-pill">${LFAPI.esc(currentMuni.name)}</span>
            <button type="button" class="muni-prod-card__wish ${wished ? 'saved' : ''}" data-wish-id="${p.id}" aria-label="Save to Wishlist" title="Save to Wishlist">
              ${LFIcons.svg(wished ? 'heart-filled' : 'heart', 17)}
            </button>
          </div>
          <div class="muni-prod-card__body">
            <h3 class="muni-prod-card__name">${LFAPI.esc(p.name)}</h3>
            <div class="muni-prod-card__shop">${LFAPI.esc(p.shop_name || 'Verified Laguna Maker')}</div>
            <div class="muni-prod-card__price-row">
              <span class="muni-prod-card__price">${LFAPI.formatPeso(p.price)}</span>
              <span class="muni-prod-card__stock">${outOfStock ? 'Out of stock' : `${p.stock} left`}</span>
            </div>
            <button type="button" class="btn-secondary muni-prod-card__add" data-add-id="${p.id}" ${outOfStock ? 'disabled' : ''}>
              ${LFIcons.svg('shopping-cart', 15)} ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </article>`;
    }).join('');

    // Navigate to product detail when card clicked
    prodGrid.querySelectorAll('.muni-prod-card').forEach(card => {
      card.addEventListener('click', () => {
        location.href = `product-detail.html?id=${card.dataset.id}`;
      });
    });

    // Wishlist button
    prodGrid.querySelectorAll('.muni-prod-card__wish').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!window.LFWishlist) return;
        const pid = Number(btn.dataset.wishId);
        const nowWished = await LFWishlist.toggleWishItem(pid);
        btn.classList.toggle('saved', nowWished);
        btn.innerHTML = LFIcons.svg(nowWished ? 'heart-filled' : 'heart', 17);
      });
    });

    // Add to Cart button
    prodGrid.querySelectorAll('.muni-prod-card__add').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = allProducts.find(x => x.id === Number(btn.dataset.addId));
        if (!p || Number(p.stock) <= 0) return;
        addToCart({
          id: p.id,
          product_id: p.id,
          name: p.name,
          town: currentMuni.name,
          price: Number(p.price),
          img: p.image_url ? `url('${resolveImg(p.image_url)}') center/cover no-repeat` : (p.bg_gradient || '')
        });
        btn.innerHTML = `${LFIcons.svg('check', 15)} Added to Cart`;
        setTimeout(() => {
          btn.innerHTML = `${LFIcons.svg('shopping-cart', 15)} Add to Cart`;
        }, 1400);
      });
    });
  }

  try {
    if (window.LFWishlist) await LFWishlist.syncFromServer();
    const res = await LFAPI.municipalities.get(nameParam);
    const m = res.municipality;
    const landmarks = res.landmarks || [];
    const shops = res.shops || [];
    allProducts = res.products || [];
    currentMuni = m;

    // Hero
    document.title = `${m.name}, Laguna — LagunaFinds`;
    bcNameEl.textContent = m.name;
    pillEl.textContent = classifyLabel(m);
    titleEl.textContent = `${m.name}, Laguna`;
    taglineEl.textContent = m.tagline || `Discover authentic local crafts, delicacies, and verified makers from ${m.name}, Laguna.`;

    const heroPhoto = resolveImg(m.image_url || landmarks[0]?.image_url || '');
    if (heroPhoto) {
      heroBgEl.style.backgroundImage = `url('${heroPhoto}')`;
    }

    const chipItems = [];
    if (m.founded_year) {
      chipItems.push(`<span class="muni-meta-chip">Founded: <strong>${LFAPI.esc(m.founded_year)}</strong></span>`);
    }
    if (landmarks.length) {
      chipItems.push(`<span class="muni-meta-chip">Key Landmark: <strong>${LFAPI.esc(landmarks[0].name)}</strong></span>`);
    }
    if (m.signature_product) {
      chipItems.push(`<span class="muni-meta-chip">Signature: <strong>${LFAPI.esc(m.signature_product)}</strong></span>`);
    }
    chipItems.push(`<span class="muni-meta-chip">${LFIcons.svg('store', 13)} <strong>${shops.length}</strong> Verified Shop${shops.length === 1 ? '' : 's'}</span>`);
    chipsEl.innerHTML = chipItems.join('');

    // Left: Local History card
    histHeadingEl.textContent = `History of ${m.name}`;
    histTextEl.textContent = m.local_history || `${m.name} is one of Laguna's storied localities, proud of its community traditions and signature ${m.signature_product || 'local crafts and delicacies'}.`;

    const specialties = (m.featured_products || m.signature_product || '').split(',').map(s => s.trim()).filter(Boolean);
    specChipsEl.innerHTML = specialties.map(s => `<span class="muni-specialty-chip">${LFAPI.esc(s)}</span>`).join('');

    // Right: Iconic Landmarks (from `heritage_landmarks` where municipality_id = m.id)
    if (landmarks.length) {
      landmarksGrid.classList.remove('muni-landmarks-grid--single', 'muni-landmarks-grid--two');
      if (landmarks.length === 1) landmarksGrid.classList.add('muni-landmarks-grid--single');
      else if (landmarks.length === 2) landmarksGrid.classList.add('muni-landmarks-grid--two');

      landmarksGrid.innerHTML = landmarks.slice(0, 3).map(l => {
        const img = resolveImg(l.image_url);
        return `
          <article class="lf-card muni-landmark-card">
            <div class="muni-landmark-card__img-wrap">
              ${img
                ? `<img src="${LFAPI.esc(img)}" alt="${LFAPI.esc(l.name)}" class="muni-landmark-card__img" loading="lazy" />`
                : ''}
            </div>
            <div class="muni-landmark-card__body">
              <div class="muni-landmark-card__name">${LFAPI.esc(l.name)}</div>
              ${l.subtitle ? `<div class="muni-landmark-card__sub">${LFAPI.esc(l.subtitle)}</div>` : ''}
            </div>
          </article>`;
      }).join('');
    } else {
      landmarksGrid.classList.add('muni-landmarks-grid--single');
      const fallbackImg = resolveImg(m.image_url);
      landmarksGrid.innerHTML = `
        <article class="lf-card muni-landmark-fallback">
          ${fallbackImg
            ? `<img src="${LFAPI.esc(fallbackImg)}" alt="${LFAPI.esc(m.name)}" class="muni-landmark-fallback__img" />`
            : `<div class="muni-landmark-fallback__img"></div>`}
          <div class="muni-landmark-fallback__body">
            <span style="font-size:0.7rem;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--color-secondary-dark);">Local Heritage Spotlight</span>
            <h3 style="font-family:var(--font-serif);font-size:1.15rem;color:var(--color-text);margin:0;">${LFAPI.esc(m.signature_product || m.name + ' Heritage')}</h3>
            <p style="font-size:0.84rem;color:var(--color-muted);line-height:1.55;margin:0;">Explore authentic crafts and family workshops rooted in ${LFAPI.esc(m.name)}, Laguna.</p>
            <a href="history.html" class="muni-inline-link" style="margin-top:4px;">Explore Laguna Landmarks →</a>
          </div>
        </article>`;
    }

    // Products section
    prodHeadingEl.textContent = `Famous Products of ${m.name}`;
    prodSubEl.textContent = allProducts.length
      ? `${allProducts.length} authentic listing${allProducts.length === 1 ? '' : 's'} crafted or sourced directly from ${m.name}.`
      : `Browse local specialties from ${m.name}.`;
    viewShopsLink.href = `users/userShops.html?municipality=${encodeURIComponent(m.name)}`;
    viewShopsLink.textContent = `View All ${m.name} Shops →`;

    // Category filter pills when multiple categories exist in this town
    const cats = [...new Set(allProducts.map(p => p.category).filter(Boolean))];
    if (cats.length > 1) {
      catBarEl.style.display = 'flex';
      catBarEl.innerHTML = `
        <button type="button" class="muni-cat-pill active" data-cat="all">All (${allProducts.length})</button>
        ${cats.map(c => `<button type="button" class="muni-cat-pill" data-cat="${LFAPI.esc(c)}">${LFAPI.esc(c)}</button>`).join('')}`;
      catBarEl.querySelectorAll('.muni-cat-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          catBarEl.querySelectorAll('.muni-cat-pill').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeCategory = btn.dataset.cat;
          renderProducts();
        });
      });
    }

    renderProducts();

    // Verified Shops in [City]
    shopsHeadingEl.textContent = `Verified Shops in ${m.name}`;
    shopsSubEl.textContent = shops.length
      ? `${shops.length} verified local shop${shops.length === 1 ? '' : 's'} operating in ${m.name}, Laguna.`
      : `No verified shops registered in ${m.name} yet.`;

    if (!shops.length) {
      shopsGrid.innerHTML = `
        <div class="muni-empty">
          <p style="margin-bottom:14px;">Are you a local maker or shop owner in <strong>${LFAPI.esc(m.name)}</strong>?</p>
          <a href="auth/register.html" class="btn-secondary" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;border-radius:10px;text-decoration:none;font-size:0.84rem;">
            Register Your Shop →
          </a>
        </div>`;
    } else {
      shopsGrid.innerHTML = shops.map(s => {
        const cov = resolveImg(s.cover_image);
        return `
          <article class="lf-card muni-shop-card">
            <div class="muni-shop-card__cover">
              ${cov ? `<img src="${LFAPI.esc(cov)}" alt="${LFAPI.esc(s.shop_name)}" loading="lazy" />` : ''}
              <span class="muni-shop-card__verified">${LFIcons.svg('check', 12)} Verified</span>
            </div>
            <div class="muni-shop-card__body">
              <h3 class="muni-shop-card__name">${LFAPI.esc(s.shop_name)}</h3>
              <div class="muni-shop-card__meta">
                <span>${LFIcons.svg('map-pin', 13)} ${LFAPI.esc(m.name)}, Laguna</span>
                ${s.avg_rating ? `<span>${LFIcons.svg('star-filled', 13)} ${s.avg_rating}</span>` : ''}
              </div>
              <p class="muni-shop-card__story">${LFAPI.esc(s.maker_story || `Verified local shop in ${m.name}, Laguna offering authentic regional goods.`)}</p>
              <div class="muni-shop-card__foot">
                <span class="muni-shop-card__count">${LFIcons.svg('package', 14)} ${s.product_count} Product${s.product_count === 1 ? '' : 's'}</span>
                <a href="sellers/sellerShop.html?id=${s.id}" class="btn-secondary muni-shop-card__btn">Visit Shop →</a>
              </div>
            </div>
          </article>`;
      }).join('');
    }
  } catch (err) {
    titleEl.textContent = 'Municipality not found';
    taglineEl.textContent = err.message || 'We could not load this locality.';
    prodGrid.innerHTML = `<div class="muni-empty" style="color:#a62626;">${LFAPI.esc(err.message || 'Failed to load municipality.')}</div>`;
    shopsGrid.innerHTML = '';
  }
});
