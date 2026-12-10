// ===== SHARED ADMIN MULTI-PAGE CONTROLLER =====
var LFAdmin = window.LFAdmin || (() => {
  const STATUS_LABELS = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    packed: 'Packed',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
  };

  let activePage = 'dashboard';
  let adminData = { users: [], products: [], orders: [], categories: [], municipalities: [], riders: [], low_stock: [], vouchers: [] };
  let currentAdminId = 0;
  let chartMuni = null;
  let chartCat = null;
  let cmsEditingId = 0;
  let cmsImageUrl = '';

  function setTxt(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderStats(s) {
    setTxt('statUsers', Number(s.total_users || 0).toLocaleString());
    setTxt('statProducts', Number(s.total_products || 0).toLocaleString());
    setTxt('statOrders', Number(s.total_orders || 0).toLocaleString());
    setTxt('statRevenue', 'Revenue: ' + LFAPI.formatPeso(s.total_revenue || 0));
    setTxt('statPending', Number(s.pending_orders || 0).toLocaleString());
  }

  function renderCharts(charts) {
    if (!window.Chart) return;
    const mCanvas = document.getElementById('chartMuni');
    if (mCanvas) {
      const mRows = charts.municipalities || [];
      const hasSales = mRows.some(r => Number(r.sales) > 0);
      if (chartMuni) chartMuni.destroy();
      chartMuni = new Chart(mCanvas, {
        type: 'bar',
        data: {
          labels: mRows.map(r => r.name),
          datasets: [{
            label: hasSales ? 'Sales (₱)' : 'Active Products',
            data: mRows.map(r => hasSales ? Number(r.sales) : Number(r.product_count)),
            backgroundColor: '#5CFF8A',
            hoverBackgroundColor: '#B8FFCC',
            borderRadius: 6
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
      });
    }

    const cCanvas = document.getElementById('chartCat');
    if (cCanvas) {
      const cRows = charts.categories || [];
      if (chartCat) chartCat.destroy();
      chartCat = new Chart(cCanvas, {
        type: 'doughnut',
        data: {
          labels: cRows.map(c => c.name),
          datasets: [{
            data: cRows.map(c => Number(c.product_count)),
            backgroundColor: ['#5CFF8A', '#1a4a5e', '#B8FFCC', '#7ab8c8', '#c8873a', '#8a6d9e']
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } } } }
      });
    }
  }

  function renderLowStock() {
    const el = document.getElementById('lowStockGrid');
    if (!el) return;
    const items = adminData.low_stock || [];
    el.innerHTML = items.length
      ? items.map(p => `<div class="lowstock-card"><div class="lowstock-card__name">${LFAPI.esc(p.name)}</div><div class="lowstock-card__meta">${LFAPI.esc(p.municipality_name)} · ${LFAPI.esc(p.seller_name)}</div><div class="lowstock-card__stock">${p.stock} <small>left</small></div></div>`).join('')
      : `<p style="font-size:0.84rem;color:var(--color-secondary-dark);">${LFIcons.svg('check-circle', 15)} All active products are sufficiently stocked.</p>`;
  }

  function renderRecentOrdersPreview() {
    const tbody = document.getElementById('recentOrdersPreviewBody');
    if (!tbody) return;
    const list = (adminData.orders || []).slice(0, 5);
    tbody.innerHTML = list.length
      ? list.map(o => `<tr>
          <td class="nowrap" style="font-weight:600;">#${LFAPI.esc(o.order_number || o.id)}</td>
          <td>${LFAPI.esc(o.contact_name || o.buyer_name)}</td>
          <td>${LFAPI.esc(o.seller_names || '—')}</td>
          <td class="nowrap">${LFAPI.formatPeso(o.total)}</td>
          <td><span class="badge badge-active">${LFAPI.esc(STATUS_LABELS[o.status] || o.status)}</span></td>
        </tr>`).join('')
      : '<tr><td colspan="5" style="color:var(--color-muted);">No orders yet.</td></tr>';
  }

  function renderUsers() {
    const tbody = document.getElementById('usersBody');
    if (!tbody) return;
    const q = (document.getElementById('userSearch')?.value || '').trim().toLowerCase();
    const roleFilter = (document.getElementById('userRoleFilter')?.value || '').trim().toLowerCase();
    const list = (adminData.users || []).filter(u => {
      const matchQ = !q || `${u.first_name} ${u.last_name} ${u.username} ${u.email} ${u.role_name}`.toLowerCase().includes(q);
      const matchRole = !roleFilter || (u.role || '').toLowerCase() === roleFilter;
      return matchQ && matchRole;
    });
    tbody.innerHTML = list.length
      ? list.map(u => {
          const active = Number(u.is_active) === 1;
          const isSelf = Number(u.id) === currentAdminId;
          return `<tr>
            <td style="font-weight:600;">${LFAPI.esc(u.first_name + ' ' + u.last_name)}</td>
            <td>${LFAPI.esc(u.username || '—')}</td>
            <td>${LFAPI.esc(u.email)}</td>
            <td><span class="badge ${u.role === 'seller' ? 'badge-seller' : u.role === 'rider' ? 'badge-rider' : 'badge-buyer'}">${LFAPI.esc(u.role_name)} (${u.role_id})</span></td>
            <td>${LFAPI.esc(u.municipality_name || '—')}</td>
            <td><span class="badge ${active ? 'badge-active' : 'badge-inactive'}">${active ? 'Active' : 'Inactive'}</span></td>
            <td><div class="action-cell">${isSelf ? '<span style="font-size:0.75rem;color:var(--color-muted);">Current Admin</span>' : `<button class="btn-sm btn-toggle" onclick="LFAdmin.toggleUser(${u.id}, ${active ? 0 : 1})">${active ? 'Deactivate' : 'Activate'}</button><button class="btn-sm btn-delete" onclick="LFAdmin.deleteUser(${u.id})">Delete</button>`}</div></td>
          </tr>`;
        }).join('')
      : '<tr><td colspan="7" style="color:var(--color-muted);">No matching users.</td></tr>';
  }

  function renderProducts() {
    const tbody = document.getElementById('productsBody');
    if (!tbody) return;
    const q = (document.getElementById('prodSearch')?.value || '').trim().toLowerCase();
    const vis = document.getElementById('prodVisFilter')?.value || '';
    const list = (adminData.products || []).filter(p => {
      const matchQ = !q || `${p.name} ${p.seller_name} ${p.municipality_name} ${p.category || ''}`.toLowerCase().includes(q);
      const active = Number(p.is_active) === 1;
      const matchV = !vis || (vis === 'visible' && active) || (vis === 'hidden' && !active);
      return matchQ && matchV;
    });
    tbody.innerHTML = list.length
      ? list.map(p => {
          const active = Number(p.is_active) === 1;
          return `<tr>
            <td style="font-weight:600;">${LFAPI.esc(p.name)}</td>
            <td>${LFAPI.esc(p.seller_name)}</td>
            <td>${LFAPI.esc(p.municipality_name)}</td>
            <td class="nowrap">${LFAPI.formatPeso(p.price)}</td>
            <td>${p.stock}</td>
            <td><span class="badge ${active ? 'badge-active' : 'badge-inactive'}">${active ? 'Visible' : 'Hidden'}</span></td>
            <td><div class="action-cell"><button class="btn-sm btn-toggle" onclick="LFAdmin.toggleProduct(${p.id}, ${active ? 0 : 1})">${active ? 'Hide' : 'Show'}</button><button class="btn-sm btn-delete" onclick="LFAdmin.deleteProduct(${p.id})">Delete</button></div></td>
          </tr>`;
        }).join('')
      : '<tr><td colspan="7" style="color:var(--color-muted);">No matching products.</td></tr>';
  }

  function renderOrders() {
    const tbody = document.getElementById('ordersBody');
    if (!tbody) return;
    const f = document.getElementById('orderStatusFilter')?.value || '';
    const riders = adminData.riders || [];
    const list = (adminData.orders || []).filter(o => !f || o.status === f);
    tbody.innerHTML = list.length
      ? list.map(o => {
          const rOpts = '<option value="">Unassigned</option>' + riders.map(r => `<option value="${r.id}" ${Number(o.rider_id) === Number(r.id) ? 'selected' : ''}>${LFAPI.esc(r.name)}</option>`).join('');
          const sOpts = Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v}</option>`).join('');
          return `<tr>
            <td class="nowrap" style="font-weight:600;">#${LFAPI.esc(o.order_number || o.id)}</td>
            <td>${LFAPI.esc(o.contact_name || o.buyer_name)}</td>
            <td>${LFAPI.esc(o.seller_names || '—')}</td>
            <td><select class="admin-select admin-select--sm" onchange="LFAdmin.assignRider(this, ${o.id})">${rOpts}</select></td>
            <td class="nowrap">${LFAPI.formatPeso(o.total)}</td>
            <td><span class="badge badge-active">${LFAPI.esc(STATUS_LABELS[o.status] || o.status)}</span></td>
            <td><div class="action-cell"><button class="btn-sm waybill-btn" onclick="LFAdmin.printWaybill(${o.id})" title="Print waybill" aria-label="Print waybill">${LFIcons.svg('printer', 15)}</button><select class="admin-select admin-select--sm" onchange="LFAdmin.adminUpdateOrder(this, ${o.id})">${sOpts}</select></div></td>
          </tr>`;
        }).join('')
      : '<tr><td colspan="7" style="color:var(--color-muted);">No orders yet.</td></tr>';
  }

  function renderCategories() {
    const tbody = document.getElementById('categoriesBody');
    if (!tbody) return;
    const list = adminData.categories || [];
    tbody.innerHTML = list.length
      ? list.map(c =>
          `<tr><td style="font-weight:600;">${LFAPI.esc(c.name)}</td><td>${c.product_count}</td><td><button class="btn-sm btn-delete" onclick="LFAdmin.deleteCategory(${c.id})">Delete</button></td></tr>`
        ).join('')
      : '<tr><td colspan="3" style="color:var(--color-muted);">No categories yet.</td></tr>';
  }

  function renderMunicipalities() {
    const tbody = document.getElementById('municipalitiesBody');
    if (!tbody) return;
    const q = (document.getElementById('muniSearch')?.value || '').trim().toLowerCase();
    const all = adminData.municipalities || [];
    setTxt('muniCountTitle', `Municipalities (${all.length})`);
    const list = all.filter(m => !q || m.name.toLowerCase().includes(q) || (m.signature_product || '').toLowerCase().includes(q));
    tbody.innerHTML = list.map(m => `
      <tr>
        <td>${m.image_url ? `<img src="${LFAPI.esc(m.image_url)}" alt="${LFAPI.esc(m.name)}" style="width:48px;height:34px;object-fit:cover;border-radius:6px;display:block;" />` : '<span style="font-size:0.72rem;color:var(--color-muted);">No photo</span>'}</td>
        <td style="font-weight:600;">${LFAPI.esc(m.name)}</td>
        <td>${LFAPI.esc(m.signature_product || '—')}</td>
        <td>${m.seller_count}</td>
        <td>${m.product_count}</td>
        <td><button class="btn-sm btn-edit" onclick="LFAdmin.openMuniCMS(${m.id})">Edit / Photo</button></td>
      </tr>`).join('');
  }

  function renderVouchers() {
    const tbody = document.getElementById('vouchersBody');
    if (!tbody) return;
    const list = adminData.vouchers || [];
    tbody.innerHTML = list.length
      ? list.map(v => {
          const active = Number(v.is_active) === 1;
          const discLabel = v.discount_type === 'percent' ? `${v.discount_value}%${v.max_discount ? ' (max ₱' + v.max_discount + ')' : ''}` : LFAPI.formatPeso(v.discount_value);
          const usedLabel = v.usage_limit ? `${v.used_count} / ${v.usage_limit}` : `${v.used_count} / ∞`;
          const expLabel = v.expires_at ? v.expires_at.slice(0, 10) : 'No expiry';
          return `<tr>
            <td class="nowrap" style="font-weight:700;">${LFAPI.esc(v.code)}</td>
            <td>${LFAPI.esc(v.description)}</td>
            <td class="nowrap">${discLabel}</td>
            <td class="nowrap">${LFAPI.formatPeso(v.min_spend)}</td>
            <td class="nowrap">${usedLabel}</td>
            <td class="nowrap">${LFAPI.esc(expLabel)}</td>
            <td><span class="badge ${active ? 'badge-active' : 'badge-inactive'}">${active ? 'Active' : 'Inactive'}</span></td>
            <td><div class="action-cell"><button class="btn-sm btn-toggle" onclick="LFAdmin.toggleVoucher(${v.id}, ${active ? 0 : 1})">${active ? 'Disable' : 'Enable'}</button><button class="btn-sm btn-delete" onclick="LFAdmin.deleteVoucher(${v.id})">Delete</button></div></td>
          </tr>`;
        }).join('')
      : '<tr><td colspan="8" style="color:var(--color-muted);">No vouchers yet.</td></tr>';
  }

  function renderRiders() {
    const tbody = document.getElementById('ridersBody');
    if (!tbody) return;
    const riders = adminData.riders || [];
    const unassigned = (adminData.orders || []).filter(o => !o.rider_id && o.fulfillment === 'rider' && o.status !== 'cancelled' && o.status !== 'delivered');
    const ordOpts = '<option value="">Assign order…</option>' + unassigned.map(o => `<option value="${o.id}">#${LFAPI.esc(o.order_number || o.id)} (${LFAPI.esc(o.contact_name || o.buyer_name)})</option>`).join('');
    tbody.innerHTML = riders.length
      ? riders.map(r => `<tr>
          <td style="font-weight:600;">${LFAPI.esc(r.name)}</td>
          <td>${LFAPI.esc(r.area || 'Laguna')}</td>
          <td><span class="badge ${Number(r.is_available) === 1 ? 'badge-active' : 'badge-inactive'}">${Number(r.is_available) === 1 ? 'Available' : 'Offline'}</span></td>
          <td>${r.active_deliveries}</td>
          <td>${unassigned.length ? `<select class="admin-select admin-select--sm" onchange="LFAdmin.dispatchToRider(this, ${r.id})">${ordOpts}</select>` : '<span style="font-size:0.78rem;color:var(--color-muted);">No unassigned orders</span>'}</td>
        </tr>`).join('')
      : '<tr><td colspan="5" style="color:var(--color-muted);">No riders registered.</td></tr>';
  }

  // ----- Actions -----
  async function toggleUser(uid, active) { try { await LFAPI.admin.toggleUser(uid, active); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); } }
  async function deleteUser(uid) {
    const ok = await LFModal.confirm('Delete this user account permanently?', { title: 'Delete User', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await LFAPI.admin.deleteUser(uid); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
  }
  async function toggleProduct(pid, active) { try { await LFAPI.admin.toggleProduct(pid, active); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); } }
  async function deleteProduct(pid) {
    const ok = await LFModal.confirm('Delete this product from the platform?', { title: 'Delete Product', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      const res = await LFAPI.admin.deleteProduct(pid);
      if (res.archived && res.message) await LFModal.alert(res.message, 'Product Archived', 'info');
      await loadOverview();
    } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
  }
  async function assignRider(sel, orderId) {
    const rid = Number(sel.value);
    if (!rid) return;
    try { await LFAPI.admin.assignRider(orderId, rid); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Dispatch Failed'); await loadOverview(); }
  }
  async function dispatchToRider(sel, riderId) {
    const oid = Number(sel.value);
    if (!oid) return;
    try { await LFAPI.admin.assignRider(oid, riderId); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Dispatch Failed'); }
  }
  async function adminUpdateOrder(sel, orderId) {
    try { await LFAPI.admin.updateOrderStatus(orderId, sel.value); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); await loadOverview(); }
  }
  async function addCategory() {
    const name = await LFModal.prompt('Enter the new product category name:', '', { title: 'Add Category', placeholder: 'e.g. Woven Crafts', confirmText: 'Create Category' });
    if (!name || !name.trim()) return;
    try { await LFAPI.admin.createCategory(name.trim()); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Create Failed'); }
  }
  async function deleteCategory(cid) {
    const ok = await LFModal.confirm('Delete this category?', { title: 'Delete Category', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await LFAPI.admin.deleteCategory(cid); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
  }
  async function addMuni() {
    const name = await LFModal.prompt('Enter the municipality name:', '', { title: 'Add Municipality', placeholder: 'e.g. Victoria', confirmText: 'Next' });
    if (!name || !name.trim()) return;
    const sig = await LFModal.prompt('Signature product for ' + name.trim() + ' (optional):', '', { title: 'Signature Product', placeholder: 'e.g. Duck Products / Itlog na Maalat', confirmText: 'Create' });
    if (sig === null) return;
    try { await LFAPI.admin.createMunicipality({ name: name.trim(), signature_product: sig.trim() }); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Create Failed'); }
  }

  // ----- Municipality CMS Modal (Upload-only, no URL paste) -----
  function updateCmsPreview(name, sig) {
    const prev = document.getElementById('cmsPreview');
    if (!prev) return;
    prev.style.background = cmsImageUrl
      ? `url('${cmsImageUrl}') center/cover no-repeat`
      : 'linear-gradient(135deg,#1a4a5e,#2d6b4a)';
    setTxt('cmsPrevName', name || '');
    setTxt('cmsPrevSig', sig || '');
    const rmBtn = document.getElementById('cmsRemoveImgBtn');
    if (rmBtn) rmBtn.style.display = cmsImageUrl ? 'inline-block' : 'none';
  }

  function openMuniCMS(muniId) {
    const m = (adminData.municipalities || []).find(x => Number(x.id) === Number(muniId));
    if (!m) return;
    cmsEditingId = m.id;
    cmsImageUrl = m.image_url || '';
    const titleEl = document.getElementById('cmsModalTitle');
    if (titleEl) titleEl.innerHTML = `${LFIcons.svg('landmark', 18)} Edit ${LFAPI.esc(m.name)}`;
    document.getElementById('cmsProduct').value = m.signature_product || '';
    document.getElementById('cmsProductsList').value = m.products || '';
    document.getElementById('cmsFileInput').value = '';
    setTxt('cmsUploadStatus', '');
    updateCmsPreview(m.name, m.signature_product || '');
    document.getElementById('muniCMS').style.display = 'flex';
  }

  function closeMuniCMS() {
    const el = document.getElementById('muniCMS');
    if (el) el.style.display = 'none';
  }

  function removeCmsPhoto() {
    cmsImageUrl = '';
    const m = (adminData.municipalities || []).find(x => Number(x.id) === Number(cmsEditingId));
    updateCmsPreview(m?.name || '', document.getElementById('cmsProduct')?.value || '');
  }

  async function saveCMS() {
    try {
      await LFAPI.admin.updateMunicipality({
        id: cmsEditingId,
        signature_product: document.getElementById('cmsProduct').value.trim(),
        products: document.getElementById('cmsProductsList').value.trim(),
        image_url: cmsImageUrl
      });
      closeMuniCMS();
      await loadOverview();
    } catch (e) { await LFModal.error(e.message || 'Failed to save municipality.', 'Save Failed'); }
  }

  // ----- Vouchers Modal -----
  function openVoucherModal() {
    ['vCode', 'vDesc', 'vValue', 'vMax', 'vLimit', 'vExpiry'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const minEl = document.getElementById('vMin'); if (minEl) minEl.value = '0';
    const typeEl = document.getElementById('vType'); if (typeEl) typeEl.value = 'percent';
    const modal = document.getElementById('voucherModal');
    if (modal) modal.style.display = 'flex';
  }

  function closeVoucherModal() {
    const modal = document.getElementById('voucherModal');
    if (modal) modal.style.display = 'none';
  }

  async function saveVoucher() {
    try {
      await LFAPI.admin.createVoucher({
        code: document.getElementById('vCode').value.trim().toUpperCase(),
        description: document.getElementById('vDesc').value.trim(),
        discount_type: document.getElementById('vType').value,
        discount_value: document.getElementById('vValue').value,
        min_spend: document.getElementById('vMin').value,
        max_discount: document.getElementById('vMax').value,
        usage_limit: document.getElementById('vLimit').value,
        expires_at: document.getElementById('vExpiry').value
      });
      closeVoucherModal();
      await loadOverview();
    } catch (e) { await LFModal.error(e.message || 'Failed to create voucher.', 'Create Failed'); }
  }

  async function toggleVoucher(vid, active) { try { await LFAPI.admin.toggleVoucher(vid, active); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); } }
  async function deleteVoucher(vid) {
    const ok = await LFModal.confirm('Delete this promo voucher?', { title: 'Delete Voucher', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await LFAPI.admin.deleteVoucher(vid); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
  }

  // ----- Waybill Print -----
  function printWaybill(oid) {
    const o = (adminData.orders || []).find(x => Number(x.id) === Number(oid));
    if (!o) return;
    const wbContent = document.getElementById('waybillContent');
    if (!wbContent) return;
    wbContent.innerHTML = `
      <h2>${LFIcons.svg('package', 20)} LagunaFinds — Waybill / Packing Slip</h2>
      <p style="font-size:0.8rem;color:#555;">Order <strong>${LFAPI.esc(o.order_number || o.id)}</strong> · ${LFAPI.esc(o.placed_at || '')}</p>
      <table>
        <tr><th>Buyer</th><td>${LFAPI.esc(o.contact_name || o.buyer_name)}</td><th>Phone</th><td>${LFAPI.esc(o.contact_phone || '—')}</td></tr>
        <tr><th>Deliver To</th><td colspan="3">${LFAPI.esc(o.delivery_address || 'Store Pickup')}</td></tr>
        <tr><th>Items</th><td colspan="3">${LFAPI.esc(o.items_summary || '—')}</td></tr>
        <tr><th>Rider</th><td>${LFAPI.esc(o.rider_name || 'Unassigned')}</td><th>Payment</th><td>${LFAPI.esc((o.payment_method || 'cod').toUpperCase())}</td></tr>
        <tr><th>Total</th><td>${LFAPI.formatPeso(o.total)}</td><th>Status</th><td>${LFAPI.esc(STATUS_LABELS[o.status] || o.status)}</td></tr>
      </table>`;
    const wb = document.getElementById('waybill');
    wb.classList.add('printing');
    setTimeout(() => { window.print(); setTimeout(() => wb.classList.remove('printing'), 400); }, 100);
  }

  async function loadOverview() {
    const res = await LFAPI.admin.overview();
    adminData = res;
    if (activePage === 'dashboard') {
      renderStats(res.stats);
      renderCharts(res.charts);
      renderLowStock();
      renderRecentOrdersPreview();
    } else if (activePage === 'users') {
      renderUsers();
    } else if (activePage === 'products') {
      renderProducts();
    } else if (activePage === 'orders') {
      renderOrders();
    } else if (activePage === 'categories') {
      renderCategories();
    } else if (activePage === 'municipalities') {
      renderMunicipalities();
    } else if (activePage === 'vouchers') {
      renderVouchers();
    } else if (activePage === 'riders') {
      renderRiders();
    }
  }

  async function init(page) {
    activePage = page || 'dashboard';
    setTxt('todayDate', new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

    const muniModal = document.getElementById('muniCMS');
    if (muniModal) muniModal.addEventListener('click', e => { if (e.target.id === 'muniCMS') closeMuniCMS(); });
    const vModal = document.getElementById('voucherModal');
    if (vModal) vModal.addEventListener('click', e => { if (e.target.id === 'voucherModal') closeVoucherModal(); });

    const cmsFile = document.getElementById('cmsFileInput');
    if (cmsFile) {
      cmsFile.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const st = document.getElementById('cmsUploadStatus');
        const saveBtn = document.getElementById('cmsSaveBtn');
        st.textContent = 'Uploading photo…';
        saveBtn.disabled = true;
        try {
          const up = await LFAPI.upload(f, 'municipalities');
          cmsImageUrl = up.url;
          const m = (adminData.municipalities || []).find(x => Number(x.id) === Number(cmsEditingId));
          updateCmsPreview(m?.name || '', document.getElementById('cmsProduct')?.value || '');
          st.innerHTML = `${LFIcons.svg('check', 14)} Photo uploaded — click Save Changes to apply.`;
        } catch (err) {
          st.textContent = err.message || 'Upload failed.';
        } finally {
          saveBtn.disabled = false;
        }
      });
    }

    const user = await LFAPI.requireAuth([LFAPI.ROLE.ADMIN]);
    if (!user) return;
    currentAdminId = Number(user.id);
    setTxt('adminUserLabel', `${user.name} · Admin`);

    // Mount sleek Dark Mode toggle pill in Admin topbar
    const topRight = document.querySelector('.admin-topbar__right');
    if (topRight && window.LFTheme && !topRight.querySelector('.admin-theme-btn')) {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'admin-user-pill admin-theme-btn';
      tBtn.style.cursor = 'pointer';
      const syncBtn = () => {
        const dark = LFTheme.isDark();
        tBtn.innerHTML = `${window.LFIcons ? LFIcons.svg(dark ? 'sun' : 'moon', 15) : ''}<span>${dark ? 'Light' : 'Dark'}</span>`;
      };
      syncBtn();
      tBtn.addEventListener('click', () => { LFTheme.toggle(); syncBtn(); });
      window.addEventListener('lf-theme-change', syncBtn);
      topRight.insertBefore(tBtn, topRight.firstChild);
    }

    await loadOverview();
  }

  return {
    init,
    loadOverview,
    renderUsers,
    renderProducts,
    renderOrders,
    renderMunicipalities,
    toggleUser,
    deleteUser,
    toggleProduct,
    deleteProduct,
    assignRider,
    dispatchToRider,
    adminUpdateOrder,
    addCategory,
    deleteCategory,
    addMuni,
    openMuniCMS,
    closeMuniCMS,
    removeCmsPhoto,
    saveCMS,
    openVoucherModal,
    closeVoucherModal,
    saveVoucher,
    toggleVoucher,
    deleteVoucher,
    printWaybill
  };
})();
window.LFAdmin = LFAdmin;
