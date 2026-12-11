// ===== HOMEPAGE (100% DB-driven: History preview, Landmarks collage, Towns, Products, Shops) =====
document.addEventListener('DOMContentLoaded', async () => {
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

  // 0a. Marketing-only once-per-visit scroll reveal for homepage sections
  const revealSections = document.querySelectorAll('#story, #municipalities, #featured, #makers');
  if (revealSections.length && 'IntersectionObserver' in window) {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    revealSections.forEach(sec => {
      sec.classList.add('lf-reveal');
      if (reduceMotion) sec.setAttribute('data-visible', '');
    });
    if (!reduceMotion) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', '');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });
      revealSections.forEach(sec => obs.observe(sec));
    }
  }

  if (!window.LFAPI || !LFAPI.available()) return;

  // 0. The Story of Laguna Preview (100% live from MySQL `laguna_history_events` + `heritage_landmarks`)
  const storyList = document.getElementById('homeStoryTimeline');
  const storyCollage = document.getElementById('homeStoryCollage');
  if (storyList || storyCollage) {
    LFAPI.history.list().then(res => {
      const events = (res && res.ok && res.events) ? res.events : [];
      const landmarks = (res && res.ok && res.landmarks) ? res.landmarks : [];

      if (storyList) {
        const preview = events.slice(0, 3);
        storyList.innerHTML = preview.length
          ? preview.map(ev => `<li><strong>${LFAPI.esc(ev.year_label.split('·')[0].trim())}</strong> — ${LFAPI.esc(ev.title)}</li>`).join('')
          : '<li>Explore centuries of Laguna lakeside heritage and craftsmanship.</li>';
      }

      if (storyCollage) {
        const top3 = landmarks.slice(0, 3);
        storyCollage.innerHTML = top3.map((l, idx) => `
          <a href="pages/history.html" class="story-photo ${idx === 2 ? 'story-photo--wide' : ''}">
            ${l.image_url ? `<img src="${LFAPI.esc(l.image_url)}" alt="${LFAPI.esc(l.name)}" loading="lazy" />` : '<div style="width:100%;height:100%;background:linear-gradient(135deg,#1a4a5e,#2d6b4a);"></div>'}
            <span>${LFAPI.esc(l.name)}</span>
          </a>`).join('');
      }
    }).catch(() => {});
  }

  // 1. Explore Every Town 4-Column Showcase Grid (100% live from MySQL `municipalities`)
  const townsGrid = document.getElementById('homeTownsGrid');
  if (townsGrid) {
    const GRADIENTS = [
      'linear-gradient(135deg,#1a4a5e,#2d6b4a)',
      'linear-gradient(135deg,#5a3e28,#8b6240)',
      'linear-gradient(135deg,#2d5c38,#4a8f5e)',
      'linear-gradient(135deg,#6b3a5a,#9c5e88)'
    ];
    let allMunis = [];
    let townFilter = 'all';

    function renderHomeTowns() {
      const q = (document.getElementById('homeTownSearch')?.value || '').trim().toLowerCase();
      let list = allMunis.filter(m => {
        if (q) {
          const hay = `${m.name} ${m.signature_product || ''} ${m.featured_products || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (townFilter === 'cities') return m.classification === 'city';
        if (townFilter === 'heritage') return m.town_tag === 'heritage';
        if (townFilter === 'crafts') return m.town_tag === 'crafts';
        if (townFilter === 'delicacies') return m.town_tag === 'delicacies';
        return true;
      });

      // Put towns with active products/sellers first, then alphabetical
      if (townFilter === 'all' && !q) {
        list = [...list].sort((a, b) => (b.product_count - a.product_count) || (b.seller_count - a.seller_count) || a.name.localeCompare(b.name));
      }

      const shown = list.slice(0, 8);
      if (!shown.length) {
        townsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-muted);padding:24px;">No matching towns found.</p>';
        return;
      }

      townsGrid.innerHTML = shown.map((m, idx) => `
        <a href="pages/municipality.html?name=${encodeURIComponent(m.name)}" class="home-town-card" style="background:${GRADIENTS[idx % GRADIENTS.length]};">
          ${m.image_url ? `<img src="${LFAPI.esc(m.image_url)}" alt="${LFAPI.esc(m.name)}" loading="lazy" />` : ''}
          <span class="home-town-card__overlay"></span>
          <div class="home-town-card__meta">
            <div class="home-town-card__name">${LFAPI.esc(m.name)}</div>
            <div class="home-town-card__sig">${LFAPI.esc(m.signature_product || 'Laguna Heritage')}</div>
          </div>
        </a>`).join('');
    }

    document.querySelectorAll('#homeTownPills .home-town-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#homeTownPills .home-town-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        townFilter = btn.dataset.filter;
        renderHomeTowns();
      });
    });

    document.getElementById('homeTownSearch')?.addEventListener('input', renderHomeTowns);

    try {
      const res = await LFAPI.municipalities.list();
      allMunis = (res && res.ok && res.municipalities) ? res.municipalities : [];
      renderHomeTowns();
    } catch {
      townsGrid.innerHTML = '';
    }
  }

  // 2. Famous Products from DB `products`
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
        shopsGrid.innerHTML = shops.map((s, idx) => {
          const coverBg = s.cover_image
            ? `background:linear-gradient(180deg,rgba(8,22,30,0.14),rgba(8,22,30,0.78)),url('${LFAPI.esc(s.cover_image)}') center/cover no-repeat;`
            : `background:linear-gradient(135deg,#1a4a5e,#2d6b4a);`;
          return `
            <a href="pages/sellers/sellerShop.html?id=${s.id}" class="lf-card" style="display:block;text-decoration:none;color:inherit;">
              <div style="position:relative;height:132px;${coverBg}padding:16px;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;">
                <span style="position:absolute;top:12px;right:12px;padding:3px 10px;border-radius:999px;background:var(--color-secondary);color:var(--color-secondary-text);font-size:0.68rem;font-weight:800;display:inline-flex;align-items:center;gap:4px;">${window.LFIcons ? LFIcons.svg('check', 12) : ''} Verified</span>
                <span style="font-size:0.74rem;opacity:0.92;display:inline-flex;align-items:center;gap:4px;">${window.LFIcons ? LFIcons.svg('map-pin', 13) : ''} ${LFAPI.esc(s.municipality_name || 'Laguna')}</span>
                <strong style="font-family:var(--font-serif);font-size:1.18rem;">${LFAPI.esc(s.shop_name)}</strong>
              </div>
              <div style="padding:16px 18px;">
                <p style="font-size:0.84rem;color:var(--color-muted);margin:0 0 12px;line-height:1.55;">${LFAPI.esc(s.maker_story || 'Verified Laguna local seller.')}</p>
                <span style="font-size:0.8rem;font-weight:700;color:var(--color-primary);display:inline-flex;align-items:center;gap:5px;">${window.LFIcons ? LFIcons.svg('package', 14) : ''} ${s.product_count} products · Visit Shop →</span>
              </div>
            </a>`;
        }).join('');
      }
    } catch {
      shopsGrid.innerHTML = '';
    }
  }
});
