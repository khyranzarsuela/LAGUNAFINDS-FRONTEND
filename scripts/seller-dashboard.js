// ===== SELLER DASHBOARD (100% DB-driven, zero mocks) =====
(function () {
  let products = [];
  let orders = [];
  let currentUser = null;
  let municipalities = [];
  let categories = [];
  let editingId = null;
  let uploadedImgUrl = '';
  let galleryUrls = [];
  let lastOrderSnap = '';
  let ordersInitialized = false;
  const knownOrderIds = new Set();
  const freshOrderIds = new Set();

  function resolveImg(url) {
    return window.LFAPI && LFAPI.imgUrl ? LFAPI.imgUrl(url) : (url || '');
  }

  function timeAgo(dateStr) {
    if (!dateStr) return 'Recently placed';
    const d = new Date(String(dateStr).replace(' ', 'T'));
    if (isNaN(d.getTime())) return String(dateStr).slice(0, 10);
    const diffMin = Math.max(1, Math.floor((Date.now() - d.getTime()) / 60000));
    if (diffMin < 60) return `Placed ${diffMin} min ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `Placed ${diffHr} hr${diffHr === 1 ? '' : 's'} ago`;
    const diffDay = Math.floor(diffHr / 24);
    return diffDay === 1 ? 'Placed yesterday' : `Placed ${diffDay} days ago`;
  }

  async function loadShopProfile(user) {
    try {
      const res = await LFAPI.shop.get();
      if (res.ok && res.shop) {
        const s = res.shop;
        const subEl = document.getElementById('sellerSub');
        if (subEl) subEl.textContent = (s.shop_name || s.name || user.name) + ' · ' + (s.municipality_name || 'Laguna');
        const storeLink = document.getElementById('navViewStore');
        if (storeLink) storeLink.href = `sellerShop.html?id=${s.id}`;
      }
    } catch {}
  }

  async function loadMunicipalities() {
    try {
      const res = await LFAPI.municipalities.list();
      municipalities = res.municipalities || [];
      const sel = document.getElementById('prodMuniInput');
      if (sel) {
        sel.innerHTML = municipalities.map(m => `<option value="${m.id}">${LFAPI.esc(m.name)}</option>`).join('');
      }
    } catch {}
  }

  async function loadCategories() {
    try {
      const res = await LFAPI.categories.list();
      categories = res.categories || [];
      const sel = document.getElementById('prodCatInput');
      if (sel) {
        sel.innerHTML = categories.map(c => `<option value="${c.id}" data-name="${LFAPI.esc(c.name)}">${LFAPI.esc(c.name)}</option>`).join('');
      }
    } catch {}
  }

  function renderGalleryThumbs() {
    const wrap = document.getElementById('prodGalleryThumbs');
    if (!wrap) return;
    wrap.innerHTML = galleryUrls.map((url, idx) => `
      <div style="position:relative;width:56px;height:56px;border-radius:6px;overflow:hidden;border:1px solid #c8d8de;">
        <img src="${LFAPI.esc(url)}" alt="Gallery ${idx + 1}" style="width:100%;height:100%;object-fit:cover;display:block;" />
        <button type="button" onclick="removeGalleryImg(${idx})" style="position:absolute;top:2px;right:2px;width:18px;height:18px;border:none;border-radius:50%;background:rgba(0,0,0,0.65);color:#fff;font-size:0.7rem;cursor:pointer;line-height:1;">×</button>
      </div>`).join('');
  }

  function removeGalleryImg(idx) {
    galleryUrls.splice(idx, 1);
    renderGalleryThumbs();
  }

  function showSilentRestockToasts(lowItems) {
    if (!lowItems.length) return;
    let stack = document.getElementById('sellerSilentToasts');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'sellerSilentToasts';
      stack.className = 'seller-toast-stack';
      document.body.appendChild(stack);
    }
    const seenKey = 'lf_seller_restock_seen';
    const seen = JSON.parse(sessionStorage.getItem(seenKey) || '{}');
    const toShow = lowItems.filter(p => seen[p.id] !== Number(p.stock)).slice(0, 3);
    if (!toShow.length) return;

    toShow.forEach((p, idx) => {
      seen[p.id] = Number(p.stock);
      const isOut = Number(p.stock) === 0;
      const toast = document.createElement('div');
      toast.className = 'seller-toast ' + (isOut ? 'seller-toast--out' : 'seller-toast--low');
      const icon = window.LFIcons ? LFIcons.svg('alert-triangle', 17) : '';
      toast.innerHTML = `
        <div class="seller-toast__icon">${icon}</div>
        <div class="seller-toast__body">
          <div class="seller-toast__title">${isOut ? 'Out of Stock — Restock Needed' : `Low Stock (${p.stock} left)`}</div>
          <div class="seller-toast__msg">${LFAPI.esc(p.name)}</div>
          <button type="button" class="seller-toast__action" onclick="restockProduct(${p.id})">Restock Now →</button>
        </div>
        <button type="button" class="seller-toast__close" aria-label="Dismiss">×</button>`;
      const dismiss = () => {
        toast.classList.remove('is-visible');
        setTimeout(() => toast.remove(), 260);
      };
      toast.querySelector('.seller-toast__close').addEventListener('click', dismiss);
      stack.appendChild(toast);
      setTimeout(() => toast.classList.add('is-visible'), 120 + idx * 140);
      setTimeout(dismiss, 9000 + idx * 1500);
    });
    sessionStorage.setItem(seenKey, JSON.stringify(seen));
  }

  function restockProduct(id) {
    editProduct(id);
    setTimeout(() => {
      const inp = document.getElementById('prodStockInput');
      if (inp) { inp.focus(); inp.select(); }
    }, 80);
  }

  async function loadProducts() {
    const res = await LFAPI.products.list();
    products = res.products || [];
    renderProducts();
    const needRestock = Array.isArray(res.low_stock)
      ? res.low_stock
      : products.filter(p => Number(p.is_active) === 1 && Number(p.stock) <= 5);
    showSilentRestockToasts(needRestock);
  }

  async function loadOrders(forceRender = false) {
    const res = await LFAPI.orders.list();
    const next = res.orders || [];
    const snap = JSON.stringify(next.map(o => [o.id, o.status, o.rider_id, o.delivery_status, o.quantity]));
    if (!forceRender && snap === lastOrderSnap) return;

    let hasBrandNew = false;
    next.forEach(o => {
      const oid = Number(o.id);
      if (ordersInitialized && !knownOrderIds.has(oid)) {
        freshOrderIds.add(oid);
        hasBrandNew = true;
        setTimeout(() => {
          freshOrderIds.delete(oid);
          document.querySelectorAll(`.pending-card[data-order-id="${oid}"]`).forEach(el => el.classList.remove('pending-card--fresh'));
        }, 6500);
      }
      knownOrderIds.add(oid);
    });
    ordersInitialized = true;

    lastOrderSnap = snap;
    orders = next;
    renderPendingOrders();
    updateStats();
    if (hasBrandNew && !document.getElementById('addModal')?.classList.contains('show')) {
      loadProducts().catch(() => {});
    }
  }

  function updateStats() {
    const activeProds = products.filter(p => Number(p.is_active) === 1);
    const totalStock = activeProds.reduce((s, p) => s + Number(p.stock || 0), 0);
    const pendingList = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
    const nonCancelled = orders.filter(o => o.status !== 'cancelled');
    const totalSales = nonCancelled.reduce((s, o) => s + Number(o.price || 0), 0);

    document.getElementById('statActiveProducts').textContent = activeProds.length;
    document.getElementById('statStockSummary').textContent = `${totalStock} item${totalStock === 1 ? '' : 's'} in stock`;
    document.getElementById('statPendingOrders').textContent = pendingList.length;
    document.getElementById('statPendingSub').textContent = pendingList.length
      ? `${pendingList.length} awaiting pack & ship`
      : 'All orders packed';
    const pendingPill = document.getElementById('statPendingPill');
    if (pendingPill) {
      pendingPill.textContent = pendingList.length ? 'Needs action' : 'All clear';
      pendingPill.className = 'stat-card__pill ' + (pendingList.length ? 'stat-card__pill--warn' : 'stat-card__pill--live');
    }
    document.getElementById('statTotalSales').textContent = LFAPI.formatPeso(totalSales);
    document.getElementById('statOrderCountSub').textContent = `From ${nonCancelled.length} order${nonCancelled.length === 1 ? '' : 's'}`;

    const dot = document.getElementById('pendingDot');
    if (dot) dot.style.display = pendingList.length > 0 ? 'inline-block' : 'none';
  }

  function renderPendingOrders() {
    const wrap = document.getElementById('sellerPendingOrders');
    if (!wrap) return;
    const pending = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');

    if (!pending.length) {
      wrap.innerHTML = `
        <div class="seller-empty" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;text-align:left;padding:24px 28px;">
          <div style="display:flex;align-items:center;gap:14px;">
            <span style="width:42px;height:42px;border-radius:12px;background:rgba(92,255,138,0.2);color:var(--color-secondary-dark);display:inline-flex;align-items:center;justify-content:center;">${LFIcons.svg('check-circle', 22)}</span>
            <div>
              <div style="font-weight:700;color:var(--color-text);font-size:0.96rem;">All caught up!</div>
              <div style="font-size:0.84rem;color:var(--color-muted);">No pending orders waiting to pack right now.</div>
            </div>
          </div>
          <a href="sellerOrders.html" class="btn-outline">View All Orders →</a>
        </div>`;
      return;
    }

    const shown = pending.slice(0, 3);
    wrap.innerHTML = shown.map(o => {
      const thumb = resolveImg(o.product_image);
      const payLabel = String(o.payment_method || 'cod').toLowerCase() === 'gcash' ? 'GCash' : 'Cash on delivery';
      const addr = o.delivery_address || o.buyer_address || o.municipality_name || 'Laguna';
      const isFresh = freshOrderIds.has(Number(o.id));
      return `
        <article class="pending-card${isFresh ? ' pending-card--fresh' : ''}" data-order-id="${o.id}">
          <div class="pending-card__alert">
            <span>${LFIcons.svg('bell', 14)} New order · action needed</span>
            <span>${LFIcons.svg('clock', 14)} ${LFAPI.esc(timeAgo(o.placed_at))} · Pack within 24 hrs</span>
          </div>
          <div class="pending-card__body">
            <div class="pending-card__prod">
              <div class="pending-card__thumb">
                ${thumb ? `<img src="${LFAPI.esc(thumb)}" alt="${LFAPI.esc(o.product_name || 'Order')}" loading="lazy" />` : LFIcons.svg('package', 24)}
              </div>
              <div style="min-width:0;">
                <div class="pending-card__order-num">Order #${LFAPI.esc(o.order_number || o.id)}</div>
                <div class="pending-card__name">${LFAPI.esc(o.product_name || 'Order Item')}</div>
                <div class="pending-card__meta">Qty ${Number(o.quantity || 1)} · <strong>${LFAPI.formatPeso(o.price)}</strong> · ${payLabel}</div>
              </div>
            </div>
            <div class="pending-card__buyer">
              <span>${LFIcons.svg('user', 15)} ${LFAPI.esc(o.contact_name || o.buyer_name || 'Buyer')}</span>
              <span>${LFIcons.svg('map-pin', 15)} ${LFAPI.esc(addr)}</span>
            </div>
            <div class="pending-card__actions">
              <button type="button" class="btn-primary" onclick="acceptAndPackOrder(${o.id}, '${LFAPI.esc(o.order_number || o.id)}')">
                ${LFIcons.svg('package', 15)} Accept &amp; Pack
              </button>
              <button type="button" class="btn-outline" onclick="showOrderDetails(${o.id})">Details</button>
            </div>
          </div>
          <div class="pending-card__stepper">
            <span class="s-step done"><span class="s-step__dot">${LFIcons.svg('check', 13)}</span> New</span>
            <span class="s-step__line"></span>
            <span class="s-step"><span class="s-step__dot">2</span> Packed</span>
            <span class="s-step__line"></span>
            <span class="s-step"><span class="s-step__dot">3</span> Rider pickup</span>
            <span class="s-step__line"></span>
            <span class="s-step"><span class="s-step__dot">4</span> Delivered</span>
          </div>
        </article>`;
    }).join('') + (pending.length > 3
      ? `<div style="text-align:right;"><a href="sellerOrders.html?tab=pending" class="dash-section__link">View all ${pending.length} pending orders →</a></div>`
      : '');
  }

  function renderProducts() {
    const grid = document.getElementById('sellerProductsGrid');
    if (!grid) return;
    if (!products.length) {
      grid.innerHTML = '<div class="seller-empty" style="grid-column:1/-1;">No products yet. Click "+ Add Product" to create your first listing.</div>';
      updateStats();
      return;
    }
    grid.innerHTML = products.map(p => {
      const inactive = Number(p.is_active) === 0;
      const badge = inactive ? 'Archived' : Number(p.stock) === 0 ? 'Out of Stock' : Number(p.stock) < 5 ? 'Low Stock' : '• Active';
      const badgeCls = (inactive || Number(p.stock) === 0) ? 'seller-prod-card__status--hidden' : Number(p.stock) < 5 ? 'seller-prod-card__status--low' : '';
      const imgUrl = resolveImg(p.image_url);
      const media = imgUrl
        ? `<img src="${LFAPI.esc(imgUrl)}" alt="${LFAPI.esc(p.name)}" class="seller-prod-card__img" loading="lazy" />`
        : `<div class="seller-prod-card__img" style="background:${LFAPI.esc(p.bg_gradient || 'linear-gradient(135deg,#c8a87a,#e8d5b0)')};"></div>`;
      return `
        <article class="lf-card seller-prod-card" data-id="${p.id}">
          <div class="seller-prod-card__media">
            ${media}
            <span class="seller-prod-card__status ${badgeCls}">${badge}</span>
            <button type="button" class="seller-prod-card__del" onclick="deleteProduct(${p.id})" title="Delete Product" aria-label="Delete Product">
              ${LFIcons.svg('x', 15)}
            </button>
          </div>
          <div class="seller-prod-card__body">
            <div class="seller-prod-card__meta-top">
              <span class="seller-prod-card__cat">${LFAPI.esc(p.category || 'Product')}</span>
              <span class="seller-prod-card__stock">Stock: ${Number(p.stock)}</span>
            </div>
            <h3 class="seller-prod-card__name">${LFAPI.esc(p.name)}</h3>
            <div class="seller-prod-card__price-row">
              <span class="seller-prod-card__price">${LFAPI.formatPeso(p.price)}</span>
            </div>
            <div class="seller-prod-card__btns">
              <button type="button" class="btn-teal" onclick="editProduct(${p.id})">${LFIcons.svg('edit', 14)} Edit</button>
              <a href="sellerShop.html?id=${encodeURIComponent(currentUser ? currentUser.id : '')}" class="btn-outline">${LFIcons.svg('eye', 14)} View Store</a>
            </div>
          </div>
        </article>`;
    }).join('');
    updateStats();
  }

  async function acceptAndPackOrder(orderId, orderNumber) {
    const ok = await LFModal.confirm(
      `Accept & pack Order #${orderNumber}?\nIt will move to Shipped (ready for rider pickup) and notify the buyer immediately.`,
      { title: 'Accept & Pack Order', confirmText: 'Accept & Pack' }
    );
    if (!ok) return;
    try {
      await LFAPI.orders.updateStatus(orderId, 'packed');
      await LFModal.success(`Order #${orderNumber} is packed and ready for rider pickup. The buyer has been notified!`, 'Order Packed');
      await loadOrders(true);
    } catch (err) {
      await LFModal.error(err.message || 'Could not update order status.', 'Action Failed');
    }
  }

  async function showOrderDetails(orderId) {
    const o = orders.find(x => Number(x.id) === Number(orderId));
    if (!o) return;
    const msg = [
      `Order: #${o.order_number || o.id}`,
      `Product: ${o.product_name || 'Item'} × ${o.quantity || 1}`,
      `Amount: ${LFAPI.formatPeso(o.price)}`,
      `Buyer: ${o.contact_name || o.buyer_name || 'Buyer'}${o.contact_phone ? ' (' + o.contact_phone + ')' : ''}`,
      `Address: ${o.delivery_address || o.buyer_address || 'Pickup'}`,
      `Payment: ${String(o.payment_method || 'cod').toUpperCase()} · Fulfillment: ${String(o.fulfillment || 'rider').toUpperCase()}`,
      o.delivery_notes ? `Notes: ${o.delivery_notes}` : ''
    ].filter(Boolean).join('\n');
    await LFModal.alert(msg, `Order #${o.order_number || o.id}`, 'info');
  }

  function openAddModal() {
    editingId = null;
    uploadedImgUrl = '';
    galleryUrls = [];
    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('modalSaveBtn').textContent = 'Add Product';
    document.getElementById('prodNameInput').value = '';
    document.getElementById('prodPriceInput').value = '';
    document.getElementById('prodStockInput').value = '10';
    document.getElementById('prodDescInput').value = '';
    document.getElementById('prodImgFile').value = '';
    document.getElementById('prodImgStatus').textContent = '';
    const gf = document.getElementById('prodGalleryFiles');
    if (gf) gf.value = '';
    renderGalleryThumbs();
    document.getElementById('addModal').classList.add('show');
  }

  function editProduct(id) {
    const p = products.find(x => Number(x.id) === Number(id));
    if (!p) return;
    editingId = p.id;
    uploadedImgUrl = p.image_url || '';
    galleryUrls = Array.isArray(p.gallery_images) ? [...p.gallery_images] : [];
    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('modalSaveBtn').textContent = 'Update Product';
    document.getElementById('prodNameInput').value = p.name || '';
    document.getElementById('prodPriceInput').value = p.price || '';
    document.getElementById('prodStockInput').value = p.stock ?? 0;
    const catSel = document.getElementById('prodCatInput');
    if (p.category_id) {
      catSel.value = String(p.category_id);
    } else if (p.category) {
      const matched = categories.find(c => c.name.toLowerCase() === p.category.toLowerCase());
      if (matched) catSel.value = String(matched.id);
    }
    if (p.municipality_id) document.getElementById('prodMuniInput').value = p.municipality_id;
    document.getElementById('prodDescInput').value = p.description || '';
    document.getElementById('prodImgFile').value = '';
    document.getElementById('prodImgStatus').innerHTML = uploadedImgUrl ? ((window.LFIcons ? LFIcons.svg('check', 14) + ' ' : '') + 'Current photo saved') : '';
    const gf = document.getElementById('prodGalleryFiles');
    if (gf) gf.value = '';
    renderGalleryThumbs();
    document.getElementById('addModal').classList.add('show');
  }

  function closeProductModal() {
    document.getElementById('addModal').classList.remove('show');
  }

  async function saveProduct() {
    const name = document.getElementById('prodNameInput').value.trim();
    const price = parseFloat(document.getElementById('prodPriceInput').value) || 0;
    const stock = parseInt(document.getElementById('prodStockInput').value, 10) || 0;
    const catSel = document.getElementById('prodCatInput');
    const category_id = parseInt(catSel.value, 10) || 0;
    const category = catSel.options[catSel.selectedIndex]?.textContent || '';
    const municipality_id = parseInt(document.getElementById('prodMuniInput').value, 10) || 0;
    const description = document.getElementById('prodDescInput').value.trim();

    if (!name || price <= 0 || stock < 0 || !municipality_id || (!category_id && !category)) {
      await LFModal.warning('Please fill in all required product fields.', 'Incomplete Form');
      return;
    }

    try {
      const payload = {
        name, price, stock, category_id, category, municipality_id, description,
        image_url: uploadedImgUrl,
        gallery_images: galleryUrls
      };
      if (editingId) {
        await LFAPI.products.update({ product_id: editingId, ...payload });
      } else {
        await LFAPI.products.create(payload);
      }
      closeProductModal();
      await loadProducts();
    } catch (err) {
      await LFModal.error(err.message || 'Failed to save product.', 'Save Failed');
    }
  }

  async function deleteProduct(id) {
    const ok = await LFModal.confirm('Delete this product from your store?', { title: 'Delete Product', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      const res = await LFAPI.products.delete(id);
      if (res.archived && res.message) {
        await LFModal.alert(res.message, 'Product Archived', 'info');
      }
      await loadProducts();
    } catch (err) {
      await LFModal.error(err.message || 'Failed to delete product.', 'Delete Failed');
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await LFAPI.requireAuth([LFAPI.ROLE.SELLER]);
    if (!user) return;
    currentUser = user;

    document.getElementById('prodImgFile').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const st = document.getElementById('prodImgStatus');
      st.textContent = 'Uploading photo…';
      try {
        const up = await LFAPI.upload(f, 'products');
        uploadedImgUrl = up.url;
        st.style.color = 'var(--color-secondary-dark)';
        st.innerHTML = (window.LFIcons ? LFIcons.svg('check', 14) + ' ' : '') + 'Photo uploaded';
      } catch (err) {
        st.style.color = '#a62626';
        st.textContent = err.message || 'Upload failed';
      }
    });

    const galleryInput = document.getElementById('prodGalleryFiles');
    if (galleryInput) {
      galleryInput.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        for (const f of files) {
          try {
            const up = await LFAPI.upload(f, 'products');
            if (up.url) {
              galleryUrls.push(up.url);
              renderGalleryThumbs();
            }
          } catch (err) {
            await LFModal.error(err.message || 'Gallery upload failed.', 'Upload Error');
          }
        }
        e.target.value = '';
      });
    }

    document.getElementById('addModal').addEventListener('click', e => {
      if (e.target.id === 'addModal') closeProductModal();
    });

    await Promise.all([loadShopProfile(user), loadMunicipalities(), loadCategories(), loadProducts(), loadOrders(true)]);
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOrders(false).catch(() => {});
        if (!document.getElementById('addModal')?.classList.contains('show')) {
          loadProducts().catch(() => {});
        }
      }
    }, 2500);
    window.addEventListener('lf-live-notif', () => {
      loadOrders(true).catch(() => {});
      if (!document.getElementById('addModal')?.classList.contains('show')) {
        loadProducts().catch(() => {});
      }
    });
    window.addEventListener('focus', () => loadOrders(false).catch(() => {}));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') loadOrders(false).catch(() => {});
    });
  });

  window.openAddModal = openAddModal;
  window.editProduct = editProduct;
  window.closeProductModal = closeProductModal;
  window.saveProduct = saveProduct;
  window.deleteProduct = deleteProduct;
  window.removeGalleryImg = removeGalleryImg;
  window.restockProduct = restockProduct;
  window.acceptAndPackOrder = acceptAndPackOrder;
  window.showOrderDetails = showOrderDetails;
})();
