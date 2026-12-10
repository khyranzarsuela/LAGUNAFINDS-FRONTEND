// ===== SELLER DASHBOARD (100% DB-driven, zero mocks) =====
(function () {
  let products = [];
  let orders = [];
  let municipalities = [];
  let categories = [];
  let editingId = null;
  let uploadedImgUrl = '';
  let galleryUrls = [];

  async function loadShopProfile(user) {
    try {
      const res = await LFAPI.shop.get();
      if (res.ok && res.shop) {
        const s = res.shop;
        document.getElementById('sellerSidebarName').textContent = s.shop_name || s.name || user.name;
        document.getElementById('sellerSidebarRole').textContent = 'Seller · ' + (s.municipality_name || 'Laguna');
        document.getElementById('sellerSub').textContent = (s.shop_name || s.name) + ' · ' + (s.municipality_name || 'Laguna');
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
    const needRestock = products.filter(p => Number(p.is_active) === 1 && Number(p.stock) <= 5);
    showSilentRestockToasts(needRestock);
  }

  async function loadOrders() {
    const res = await LFAPI.orders.list();
    orders = res.orders || [];
    renderOrders();
    updateStats();
  }

  function updateStats() {
    document.getElementById('statActiveProducts').textContent = products.filter(p => Number(p.is_active) === 1).length;
    document.getElementById('statPendingOrders').textContent = orders.filter(o => o.status === 'pending' || o.status === 'confirmed').length;
    const totalSales = orders.reduce((s, o) => s + Number(o.price || 0), 0);
    document.getElementById('statTotalSales').textContent = LFAPI.formatPeso(totalSales);
  }

  function renderProducts() {
    const grid = document.getElementById('sellerProductsGrid');
    if (!grid) return;
    if (!products.length) {
      grid.innerHTML = '<p style="color:var(--color-muted);">No products yet. Click "+ Add Product" to create your first listing.</p>';
      updateStats();
      return;
    }
    grid.innerHTML = products.map(p => {
      const inactive = Number(p.is_active) === 0;
      const badge = inactive ? 'Archived' : Number(p.stock) === 0 ? 'Out of Stock' : Number(p.stock) < 5 ? 'Low Stock' : 'Active';
      const badgeCls = (inactive || Number(p.stock) === 0) ? 'product-card__badge--hidden' : Number(p.stock) < 5 ? 'product-card__badge--low' : '';
      const bg = p.image_url
        ? `background:url('${LFAPI.esc(p.image_url)}') center/cover no-repeat;`
        : `background:${LFAPI.esc(p.bg_gradient || 'linear-gradient(135deg,#c8a87a,#e8d5b0)')};`;
      return `
        <div class="product-card" data-id="${p.id}">
          <div class="product-card__img-wrap" style="${bg}">
            <div class="product-card__badge ${badgeCls}">${badge}</div>
            <div class="product-card__actions">
              <button class="product-card__action-btn product-card__action-btn--edit" onclick="editProduct(${p.id})">Edit</button>
              <button class="product-card__action-btn product-card__action-btn--delete" onclick="deleteProduct(${p.id})">Delete</button>
            </div>
          </div>
          <div class="product-card__meta">
            <span class="product-card__municipality">${LFAPI.esc(p.category || 'Product')} · Stock: ${p.stock}</span>
            <span class="product-card__name">${LFAPI.esc(p.name)}</span>
            <span class="product-card__price">${LFAPI.formatPeso(p.price)}</span>
          </div>
        </div>`;
    }).join('');
    updateStats();
  }

  function renderOrders() {
    const tbody = document.getElementById('sellerOrdersBody');
    if (!tbody) return;
    if (!orders.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="color:var(--color-muted);">No incoming orders yet.</td></tr>';
      return;
    }
    tbody.innerHTML = orders.map(o => `
      <tr>
        <td style="font-weight:600;">#${LFAPI.esc(o.order_number || o.id)}</td>
        <td>${LFAPI.esc(o.buyer_name || 'Buyer')}</td>
        <td>${LFAPI.esc(o.product_name || 'Items')}</td>
        <td>${o.quantity || 1}</td>
        <td>${LFAPI.formatPeso(o.price)}</td>
        <td><span class="status-pill">${LFAPI.esc(o.status)}</span></td>
        <td>
          <select onchange="updateOrderStatus(this, ${o.id})" style="padding:5px 8px;border:1px solid #c8d8de;border-radius:3px;font-size:0.78rem;">
            <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="confirmed" ${o.status === 'confirmed' ? 'selected' : ''}>Confirm</option>
            <option value="packed" ${o.status === 'packed' ? 'selected' : ''}>Packed</option>
            <option value="out_for_delivery" ${o.status === 'out_for_delivery' ? 'selected' : ''} disabled>Out for Delivery</option>
            <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''} disabled>Delivered</option>
          </select>
        </td>
      </tr>`).join('');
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

  async function updateOrderStatus(sel, orderId) {
    try {
      await LFAPI.orders.updateStatus(orderId, sel.value);
      await loadOrders();
    } catch (err) {
      await LFModal.error(err.message || 'Invalid status transition.', 'Status Update Failed');
      await loadOrders();
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await LFAPI.requireAuth([LFAPI.ROLE.SELLER]);
    if (!user) return;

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

    await Promise.all([loadShopProfile(user), loadMunicipalities(), loadCategories(), loadProducts(), loadOrders()]);
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadProducts().catch(() => {});
        loadOrders().catch(() => {});
      }
    }, 30000);
  });

  window.openAddModal = openAddModal;
  window.editProduct = editProduct;
  window.closeProductModal = closeProductModal;
  window.saveProduct = saveProduct;
  window.deleteProduct = deleteProduct;
  window.updateOrderStatus = updateOrderStatus;
  window.removeGalleryImg = removeGalleryImg;
  window.restockProduct = restockProduct;
})();
