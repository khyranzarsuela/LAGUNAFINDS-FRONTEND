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
  let userTab = 'all';
  let adminData = { users: [], pending_approvals: [], categories: [], municipalities: [], riders: [], vouchers: [], history_events: [], heritage_landmarks: [] };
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
    const pendingCount = Number(s.pending_approvals || (adminData.pending_approvals || []).length || 0);
    setTxt('statUsers', Number(s.total_users || 0).toLocaleString());
    setTxt('statPendingApprovals', pendingCount.toLocaleString());
    setTxt('statPendingApprovalsSub', pendingCount > 0 ? `${pendingCount} waiting for review →` : 'All applications reviewed');
    setTxt('statSellers', Number(s.total_sellers || 0).toLocaleString());
    setTxt('statProductsSub', `${Number(s.total_products || 0).toLocaleString()} products across Laguna →`);
    setTxt('statRiders', Number(s.total_riders || 0).toLocaleString());

    const badge = document.getElementById('navPendingBadge');
    if (badge) {
      badge.textContent = String(pendingCount);
      badge.style.display = pendingCount > 0 ? 'inline-flex' : 'none';
    }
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

  function renderPendingApprovals() {
    const grid = document.getElementById('pendingApprovalsGrid');
    if (!grid) return;
    const list = adminData.pending_approvals || [];
    if (!list.length) {
      grid.innerHTML = `<p style="grid-column:1/-1;font-size:0.86rem;color:var(--color-secondary-dark);margin:0;">${LFIcons.svg('check-circle', 15)} No pending Shop, Seller, or Rider applications right now.</p>`;
      return;
    }
    grid.innerHTML = list.map(u => {
      const isShopApp = u.application_type === 'shop' || (u.role === 'buyer' && u.seller_status === 'pending');
      const isSeller = isShopApp || u.role === 'seller';
      const badgeLabel = isShopApp ? 'Shop Application' : u.role_name;
      const fullName = `${u.first_name} ${u.last_name}`.trim();
      const displayName = isShopApp && u.shop_name ? `${u.shop_name} (${fullName})` : fullName;
      const safeName = LFAPI.esc(displayName).replace(/'/g, '&#39;');
      return `
        <article class="approval-card">
          <div class="approval-card__top">
            <div>
              <div class="approval-card__name">${LFAPI.esc(isShopApp && u.shop_name ? u.shop_name : fullName)}</div>
              <div class="approval-card__meta">${isShopApp ? LFAPI.esc(fullName) + ' · ' : ''}@${LFAPI.esc(u.username || 'user')} · ${LFAPI.esc(u.email)}</div>
              <div class="approval-card__meta">${LFIcons.svg('map-pin', 12)} ${LFAPI.esc(u.municipality_name || 'Laguna')}${!isShopApp && u.shop_name ? ' · ' + LFAPI.esc(u.shop_name) : ''}${u.pickup_address ? ' · ' + LFAPI.esc(u.pickup_address) : ''}</div>
              ${u.maker_story ? `<div class="approval-card__meta" style="margin-top:4px;font-style:italic;">“${LFAPI.esc(u.maker_story.slice(0, 110))}${u.maker_story.length > 110 ? '…' : ''}”</div>` : ''}
            </div>
            <span class="badge ${isSeller ? 'badge-seller' : 'badge-rider'}">${LFAPI.esc(badgeLabel)}</span>
          </div>
          <div class="approval-card__actions">
            <button type="button" class="btn-sm btn-approve" onclick="LFAdmin.approveUser(${u.id}, '${safeName}', ${isShopApp})">${LFIcons.svg('check', 14)} ${isShopApp ? 'Verify Shop' : 'Approve'}</button>
            <button type="button" class="btn-sm btn-delete" onclick="LFAdmin.rejectUser(${u.id}, '${safeName}', ${isShopApp})">${LFIcons.svg('x', 14)} Decline</button>
          </div>
        </article>`;
    }).join('');
  }

  function setUserTab(tab) {
    userTab = tab || 'all';
    document.querySelectorAll('#userModTabs .admin-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === userTab);
    });
    renderUsers();
  }

  function renderUsers() {
    const tbody = document.getElementById('usersBody');
    if (!tbody) return;
    const all = adminData.users || [];
    const pendingSet = new Set((adminData.pending_approvals || []).map(u => Number(u.id)));
    const hasRole = (u, slug) => Array.isArray(u.roles) ? u.roles.includes(slug) : (u.role === slug);
    setTxt('ucnt-all', all.length);
    setTxt('ucnt-pending', pendingSet.size);
    setTxt('ucnt-buyer', all.filter(u => u.role === 'buyer').length);
    setTxt('ucnt-seller', all.filter(u => hasRole(u, 'seller') || u.role === 'seller').length);
    setTxt('ucnt-rider', all.filter(u => hasRole(u, 'rider') || u.role === 'rider').length);

    const q = (document.getElementById('userSearch')?.value || '').trim().toLowerCase();
    const list = all.filter(u => {
      const matchQ = !q || `${u.first_name} ${u.last_name} ${u.username} ${u.email} ${u.role_name} ${u.shop_name || ''} ${u.municipality_name || ''}`.toLowerCase().includes(q);
      if (!matchQ) return false;
      if (userTab === 'pending') return pendingSet.has(Number(u.id));
      if (userTab === 'seller') return hasRole(u, 'seller') || u.role === 'seller' || u.seller_status === 'pending';
      if (userTab === 'rider') return hasRole(u, 'rider') || u.role === 'rider';
      if (userTab === 'buyer') return (u.role || '').toLowerCase() === 'buyer';
      return true;
    });

    tbody.innerHTML = list.length
      ? list.map(u => {
          const active = Number(u.is_active) === 1;
          const isSelf = Number(u.id) === currentAdminId;
          const isShopPending = u.role === 'buyer' && u.seller_status === 'pending';
          const isUpgradedSeller = u.role === 'buyer' && (u.seller_status === 'verified' || hasRole(u, 'seller'));
          const appStatus = isShopPending ? 'pending' : (u.approval_status || (pendingSet.has(Number(u.id)) ? 'pending' : 'approved'));
          const statusBadge = isShopPending
            ? '<span class="badge badge-pending">Shop Verification Pending</span>'
            : appStatus === 'pending'
            ? '<span class="badge badge-pending">Pending Approval</span>'
            : appStatus === 'rejected'
            ? '<span class="badge badge-rejected">Declined</span>'
            : (active ? '<span class="badge badge-active">Active</span>' : '<span class="badge badge-inactive">Deactivated</span>');

          const safeFullName = LFAPI.esc((isShopPending && u.shop_name ? u.shop_name : (u.first_name + ' ' + u.last_name))).replace(/'/g, '&#39;');
          let actionsHtml = '<span style="font-size:0.75rem;color:var(--color-muted);">Current Admin</span>';
          if (!isSelf) {
            if (isShopPending) {
              actionsHtml = `
                <button class="btn-sm btn-approve" onclick="LFAdmin.approveUser(${u.id}, '${safeFullName}', true)">Verify Shop</button>
                <button class="btn-sm btn-delete" onclick="LFAdmin.rejectUser(${u.id}, '${safeFullName}', true)">Decline</button>`;
            } else if (appStatus === 'pending') {
              actionsHtml = `
                <button class="btn-sm btn-approve" onclick="LFAdmin.approveUser(${u.id}, '${safeFullName}', false)">Approve</button>
                <button class="btn-sm btn-delete" onclick="LFAdmin.rejectUser(${u.id}, '${safeFullName}', false)">Decline</button>`;
            } else if (appStatus === 'rejected') {
              actionsHtml = `
                <button class="btn-sm btn-approve" onclick="LFAdmin.approveUser(${u.id}, '${safeFullName}', false)">Approve</button>
                <button class="btn-sm btn-delete" onclick="LFAdmin.deleteUser(${u.id})">Delete</button>`;
            } else {
              actionsHtml = `
                <button class="btn-sm btn-toggle" onclick="LFAdmin.toggleUser(${u.id}, ${active ? 0 : 1})">${active ? 'Deactivate' : 'Activate'}</button>
                <button class="btn-sm btn-delete" onclick="LFAdmin.deleteUser(${u.id})">Delete</button>`;
            }
          }

          const roleBadges = isUpgradedSeller
            ? `<span class="badge badge-buyer">Buyer</span> <span class="badge badge-seller">Verified Seller</span>`
            : `<span class="badge ${u.role === 'seller' ? 'badge-seller' : u.role === 'rider' ? 'badge-rider' : 'badge-buyer'}">${LFAPI.esc(u.role_name)}</span>`;

          return `<tr>
            <td style="font-weight:600;">${LFAPI.esc(u.first_name + ' ' + u.last_name)}${u.shop_name ? '<div style="font-size:0.73rem;color:var(--color-muted);">' + LFAPI.esc(u.shop_name) + '</div>' : ''}</td>
            <td>${LFAPI.esc(u.username || '—')}</td>
            <td>${LFAPI.esc(u.email)}</td>
            <td>${roleBadges}</td>
            <td>${LFAPI.esc(u.municipality_name || '—')}</td>
            <td>${statusBadge}</td>
            <td><div class="action-cell">${actionsHtml}</div></td>
          </tr>`;
        }).join('')
      : '<tr><td colspan="7" style="color:var(--color-muted);">No matching accounts.</td></tr>';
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
    tbody.innerHTML = riders.length
      ? riders.map(r => {
          const active = Number(r.is_active) === 1;
          const appStatus = r.approval_status || (active ? 'approved' : 'pending');
          const appBadge = appStatus === 'pending'
            ? '<span class="badge badge-pending">Pending Approval</span>'
            : appStatus === 'rejected'
            ? '<span class="badge badge-rejected">Declined</span>'
            : (active ? '<span class="badge badge-active">Approved</span>' : '<span class="badge badge-inactive">Deactivated</span>');
          const availBadge = active
            ? `<span class="badge ${Number(r.is_available) === 1 ? 'badge-active' : 'badge-inactive'}">${Number(r.is_available) === 1 ? 'Online' : 'Offline'}</span>`
            : '<span class="badge badge-inactive">—</span>';
          const modHtml = appStatus === 'pending'
            ? `<button class="btn-sm btn-approve" onclick="LFAdmin.approveUser(${r.id}, '${LFAPI.esc(r.name)}')">Approve</button><button class="btn-sm btn-delete" onclick="LFAdmin.rejectUser(${r.id}, '${LFAPI.esc(r.name)}')">Decline</button>`
            : `<button class="btn-sm btn-toggle" onclick="LFAdmin.toggleUser(${r.id}, ${active ? 0 : 1})">${active ? 'Deactivate' : 'Activate'}</button>`;
          return `<tr>
            <td style="font-weight:600;">${LFAPI.esc(r.name)}${r.phone ? '<div style="font-size:0.74rem;color:var(--color-muted);">' + LFAPI.esc(r.phone) + '</div>' : ''}</td>
            <td>${LFAPI.esc(r.area || 'Laguna')}</td>
            <td>${appBadge}</td>
            <td>${availBadge}</td>
            <td>${r.active_deliveries}</td>
            <td><div class="action-cell">${modHtml}</div></td>
          </tr>`;
        }).join('')
      : '<tr><td colspan="6" style="color:var(--color-muted);">No riders registered.</td></tr>';
  }

  // ----- Actions -----
  async function approveUser(uid, name, isShopApp = false) {
    const promptMsg = isShopApp
      ? `Verify "${name || 'this shop'}" and grant Seller Mode (Switch Account) to this buyer?`
      : `Approve ${name || 'this account'} so they can sign in to LagunaFinds?`;
    const ok = await LFModal.confirm(promptMsg, {
      title: isShopApp ? 'Verify Seller Shop' : 'Approve Account',
      confirmText: isShopApp ? 'Verify Shop' : 'Approve'
    });
    if (!ok) return;
    try {
      await LFAPI.admin.approveUser(uid);
      const doneMsg = isShopApp
        ? `"${name || 'Shop'}" is now verified! The owner can immediately switch to Seller Account.`
        : `${name || 'Account'} has been approved and notified.`;
      await LFModal.success(doneMsg, isShopApp ? 'Shop Verified' : 'Account Approved');
      await loadOverview();
    } catch (e) { await LFModal.error(e.message, 'Approval Failed'); }
  }
  async function rejectUser(uid, name, isShopApp = false) {
    const promptMsg = isShopApp
      ? `Decline the shop application for "${name || 'this shop'}"? Their Buyer account will remain active.`
      : `Decline ${name || 'this application'}? They will not be able to sign in.`;
    const ok = await LFModal.confirm(promptMsg, {
      title: isShopApp ? 'Decline Shop Application' : 'Decline Application',
      confirmText: 'Decline',
      danger: true
    });
    if (!ok) return;
    try {
      await LFAPI.admin.rejectUser(uid);
      await LFModal.alert(`${name || 'Application'} has been declined.`, 'Application Declined', 'info');
      await loadOverview();
    } catch (e) { await LFModal.error(e.message, 'Action Failed'); }
  }
  async function toggleUser(uid, active) { try { await LFAPI.admin.toggleUser(uid, active); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); } }
  async function deleteUser(uid) {
    const ok = await LFModal.confirm('Delete this user account permanently?', { title: 'Delete User', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await LFAPI.admin.deleteUser(uid); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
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
    const clsEl = document.getElementById('cmsClassification');
    if (clsEl) clsEl.value = m.classification || 'municipality';
    const tagEl = document.getElementById('cmsTownTag');
    if (tagEl) tagEl.value = m.town_tag || 'general';
    const fndEl = document.getElementById('cmsFoundedYear');
    if (fndEl) fndEl.value = m.founded_year || '';
    const tlEl = document.getElementById('cmsTagline');
    if (tlEl) tlEl.value = m.tagline || '';
    const histEl = document.getElementById('cmsLocalHistory');
    if (histEl) histEl.value = m.local_history || '';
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
        classification: document.getElementById('cmsClassification')?.value || 'municipality',
        town_tag: document.getElementById('cmsTownTag')?.value || 'general',
        founded_year: document.getElementById('cmsFoundedYear')?.value.trim() || '',
        tagline: document.getElementById('cmsTagline')?.value.trim() || '',
        signature_product: document.getElementById('cmsProduct').value.trim(),
        products: document.getElementById('cmsProductsList').value.trim(),
        local_history: document.getElementById('cmsLocalHistory')?.value.trim() || '',
        image_url: cmsImageUrl
      });
      closeMuniCMS();
      await loadOverview();
    } catch (e) { await LFModal.error(e.message || 'Failed to save municipality.', 'Save Failed'); }
  }

  // ----- History & Landmarks CMS -----
  let histEditingId = null;
  let lmEditingId = null;
  let lmImageUrl = '';
  const ERA_LABELS = { spanish: '1571 Spanish Era', rizal: "1861 Rizal's Calamba", revolution: '1898 Revolution', crafts: 'Living Crafts' };

  function populateMuniSelect(selId, includeNone = false) {
    const sel = document.getElementById(selId);
    if (!sel) return;
    const munis = adminData.municipalities || [];
    sel.innerHTML = (includeNone ? '<option value="">— Province-wide —</option>' : '<option value="">Select town…</option>') +
      munis.map(m => `<option value="${m.id}">${LFAPI.esc(m.name)}</option>`).join('');
  }

  function renderHistoryPage() {
    const eBody = document.getElementById('historyEventsBody');
    const events = adminData.history_events || [];
    if (eBody) {
      eBody.innerHTML = events.length
        ? events.map(ev => `
            <tr>
              <td>#${ev.sort_order}</td>
              <td><span class="badge badge-blue">${LFAPI.esc(ERA_LABELS[ev.era] || ev.era)}</span></td>
              <td>${LFAPI.esc(ev.year_label)}</td>
              <td><strong>${LFAPI.esc(ev.title)}</strong><div style="font-size:0.75rem;color:var(--color-muted);max-width:340px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${LFAPI.esc(ev.description)}</div></td>
              <td>${LFAPI.esc(ev.municipality_name || 'Province-wide')}</td>
              <td><span class="badge ${Number(ev.is_active) ? 'badge-green' : 'badge-gray'}">${Number(ev.is_active) ? 'Visible' : 'Hidden'}</span></td>
              <td style="white-space:nowrap;">
                <button class="tbl-btn" onclick="LFAdmin.openHistoryModal(${ev.id})">Edit</button>
                <button class="tbl-btn" onclick="LFAdmin.toggleHistoryEvent(${ev.id}, ${Number(ev.is_active) ? 'false' : 'true'})">${Number(ev.is_active) ? 'Hide' : 'Show'}</button>
                <button class="tbl-btn tbl-btn--danger" onclick="LFAdmin.deleteHistoryEvent(${ev.id})">Delete</button>
              </td>
            </tr>`).join('')
        : '<tr><td colspan="7" style="color:var(--color-muted);">No history events yet. Import 008_heritage_history_cms.sql or click "+ Add History Event".</td></tr>';
    }

    const lBody = document.getElementById('landmarksBody');
    const lms = adminData.heritage_landmarks || [];
    if (lBody) {
      lBody.innerHTML = lms.length
        ? lms.map(l => {
            const imgSrc = l.image_url ? (l.image_url.startsWith('http') || l.image_url.startsWith('/') ? l.image_url : '../../' + l.image_url) : '';
            const thumb = imgSrc
              ? `<img src="${LFAPI.esc(imgSrc)}" alt="${LFAPI.esc(l.name)}" style="width:52px;height:36px;object-fit:cover;border-radius:6px;" />`
              : '<div style="width:52px;height:36px;border-radius:6px;background:linear-gradient(135deg,#1a4a5e,#2d6b4a);"></div>';
            return `
              <tr>
                <td>${thumb}</td>
                <td><strong>${LFAPI.esc(l.name)}</strong></td>
                <td>${LFAPI.esc(l.subtitle || '—')}</td>
                <td>${LFAPI.esc(l.municipality_name || '—')}</td>
                <td><span class="badge ${Number(l.is_featured) ? 'badge-green' : 'badge-gray'}">${Number(l.is_featured) ? 'Featured' : 'Hidden'}</span></td>
                <td style="white-space:nowrap;">
                  <button class="tbl-btn" onclick="LFAdmin.openLandmarkModal(${l.id})">Edit</button>
                  <button class="tbl-btn" onclick="LFAdmin.toggleLandmark(${l.id}, ${Number(l.is_featured) ? 'false' : 'true'})">${Number(l.is_featured) ? 'Hide' : 'Feature'}</button>
                  <button class="tbl-btn tbl-btn--danger" onclick="LFAdmin.deleteLandmark(${l.id})">Delete</button>
                </td>
              </tr>`;
          }).join('')
        : '<tr><td colspan="6" style="color:var(--color-muted);">No landmarks yet. Click "+ Add Landmark".</td></tr>';
    }
  }

  function openHistoryModal(id = null) {
    histEditingId = id;
    populateMuniSelect('histMuni', true);
    const ev = id ? (adminData.history_events || []).find(x => Number(x.id) === Number(id)) : null;
    const titleEl = document.getElementById('historyModalTitle');
    if (titleEl) titleEl.innerHTML = `${LFIcons.svg('book-open', 18)} ${ev ? 'Edit History Event' : 'Add History Event'}`;
    document.getElementById('histEra').value = ev?.era || 'spanish';
    document.getElementById('histSort').value = ev ? ev.sort_order : ((adminData.history_events || []).length + 1);
    document.getElementById('histYear').value = ev?.year_label || '';
    document.getElementById('histTitle').value = ev?.title || '';
    document.getElementById('histMuni').value = ev?.municipality_id ? String(ev.municipality_id) : '';
    document.getElementById('histDesc').value = ev?.description || '';
    document.getElementById('historyModal').style.display = 'flex';
  }

  function closeHistoryModal() {
    const el = document.getElementById('historyModal');
    if (el) el.style.display = 'none';
  }

  async function saveHistoryEvent() {
    const payload = {
      era: document.getElementById('histEra').value,
      sort_order: parseInt(document.getElementById('histSort').value, 10) || 0,
      year_label: document.getElementById('histYear').value.trim(),
      title: document.getElementById('histTitle').value.trim(),
      municipality_id: parseInt(document.getElementById('histMuni').value, 10) || 0,
      description: document.getElementById('histDesc').value.trim()
    };
    try {
      if (histEditingId) await LFAPI.admin.updateHistoryEvent({ id: histEditingId, ...payload });
      else await LFAPI.admin.createHistoryEvent(payload);
      closeHistoryModal();
      await loadOverview();
    } catch (e) { await LFModal.error(e.message || 'Failed to save history event.', 'Save Failed'); }
  }

  async function toggleHistoryEvent(id, active) {
    try { await LFAPI.admin.toggleHistoryEvent(id, active); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); }
  }

  async function deleteHistoryEvent(id) {
    const ok = await LFModal.confirm('Delete this history timeline event?', { title: 'Delete Event', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await LFAPI.admin.deleteHistoryEvent(id); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
  }

  function updateLandmarkPreview() {
    const prev = document.getElementById('lmPreview');
    if (!prev) return;
    const src = lmImageUrl ? (lmImageUrl.startsWith('http') || lmImageUrl.startsWith('/') ? lmImageUrl : '../../' + lmImageUrl) : '';
    prev.style.background = src ? `url('${src}') center/cover no-repeat` : 'linear-gradient(135deg,#1a4a5e,#2d6b4a)';
    const rm = document.getElementById('lmRemoveImgBtn');
    if (rm) rm.style.display = lmImageUrl ? 'inline-block' : 'none';
  }

  function openLandmarkModal(id = null) {
    lmEditingId = id;
    populateMuniSelect('lmMuni', false);
    const lm = id ? (adminData.heritage_landmarks || []).find(x => Number(x.id) === Number(id)) : null;
    lmImageUrl = lm?.image_url || '';
    const titleEl = document.getElementById('landmarkModalTitle');
    if (titleEl) titleEl.innerHTML = `${LFIcons.svg('landmark', 18)} ${lm ? 'Edit Heritage Landmark' : 'Add Heritage Landmark'}`;
    document.getElementById('lmName').value = lm?.name || '';
    document.getElementById('lmSubtitle').value = lm?.subtitle || '';
    document.getElementById('lmMuni').value = lm?.municipality_id ? String(lm.municipality_id) : '';
    document.getElementById('lmSort').value = lm ? lm.sort_order : ((adminData.heritage_landmarks || []).length + 1);
    document.getElementById('lmDesc').value = lm?.description || '';
    document.getElementById('lmFileInput').value = '';
    setTxt('lmUploadStatus', '');
    updateLandmarkPreview();
    document.getElementById('landmarkModal').style.display = 'flex';
  }

  function closeLandmarkModal() {
    const el = document.getElementById('landmarkModal');
    if (el) el.style.display = 'none';
  }

  function removeLandmarkPhoto() {
    lmImageUrl = '';
    updateLandmarkPreview();
  }

  async function saveLandmark() {
    const payload = {
      municipality_id: parseInt(document.getElementById('lmMuni').value, 10) || 0,
      name: document.getElementById('lmName').value.trim(),
      subtitle: document.getElementById('lmSubtitle').value.trim(),
      description: document.getElementById('lmDesc').value.trim(),
      sort_order: parseInt(document.getElementById('lmSort').value, 10) || 0,
      image_url: lmImageUrl
    };
    try {
      if (lmEditingId) await LFAPI.admin.updateLandmark({ id: lmEditingId, ...payload });
      else await LFAPI.admin.createLandmark(payload);
      closeLandmarkModal();
      await loadOverview();
    } catch (e) { await LFModal.error(e.message || 'Failed to save landmark.', 'Save Failed'); }
  }

  async function toggleLandmark(id, feat) {
    try { await LFAPI.admin.toggleLandmark(id, feat); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Update Failed'); }
  }

  async function deleteLandmark(id) {
    const ok = await LFModal.confirm('Delete this heritage landmark?', { title: 'Delete Landmark', confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await LFAPI.admin.deleteLandmark(id); await loadOverview(); } catch (e) { await LFModal.error(e.message, 'Delete Failed'); }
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
    const code  = (document.getElementById('vCode')?.value || '').trim().toUpperCase();
    const desc  = (document.getElementById('vDesc')?.value || '').trim();
    const type  = document.getElementById('vType')?.value || 'percent';
    const val   = Number(document.getElementById('vValue')?.value || 0);
    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
      await LFModal.error('Voucher code must be 3–40 letters, numbers, underscores, or hyphens (no spaces).', 'Invalid Code');
      return;
    }
    if (!desc || val <= 0) {
      await LFModal.error('Please enter a description and a positive discount value.', 'Missing Details');
      return;
    }
    if (type === 'percent' && val > 100) {
      await LFModal.error('Percentage discount cannot exceed 100%.', 'Invalid Discount');
      return;
    }
    const saveBtn = document.querySelector('#voucherModal .btn-primary');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving…'; }
    try {
      await LFAPI.admin.createVoucher({
        code,
        description: desc,
        discount_type: type,
        discount_value: val,
        min_spend: document.getElementById('vMin')?.value || 0,
        max_discount: document.getElementById('vMax')?.value || '',
        usage_limit: document.getElementById('vLimit')?.value || '',
        expires_at: document.getElementById('vExpiry')?.value || ''
      });
      closeVoucherModal();
      await loadOverview(true);
      await LFModal.success(`Promo voucher "${code}" has been created and is now active.`, 'Voucher Created');
    } catch (e) {
      await LFModal.error(e.message || 'Failed to create voucher.', 'Create Failed');
    } finally {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Create Voucher'; }
    }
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

  let lastModSnap = '';

  async function loadOverview(forceRender = true) {
    const res = await LFAPI.admin.overview();
    const snap = JSON.stringify({
      p: (res.pending_approvals || []).map(u => [u.id, u.approval_status, u.seller_status || 'none', u.application_type || '']),
      u: (res.users || []).map(u => [u.id, u.is_active, u.approval_status, u.seller_status || 'none']),
      r: (res.riders || []).map(r => [r.id, r.is_active, r.is_available, r.active_deliveries])
    });
    if (!forceRender && snap === lastModSnap) return;
    lastModSnap = snap;
    adminData = res;
    renderStats(res.stats || {});

    if (activePage === 'dashboard') {
      renderPendingApprovals();
      renderCharts(res.charts);
    } else if (activePage === 'users') {
      renderUsers();
    } else if (activePage === 'categories') {
      renderCategories();
    } else if (activePage === 'municipalities') {
      renderMunicipalities();
    } else if (activePage === 'history') {
      renderHistoryPage();
    } else if (activePage === 'vouchers') {
      renderVouchers();
    } else if (activePage === 'riders') {
      renderRiders();
    }
  }

  async function init(page) {
    activePage = page || 'dashboard';
    setTxt('todayDate', new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

    if (activePage === 'users') {
      const t = new URLSearchParams(location.search).get('tab');
      if (t && ['all', 'pending', 'buyer', 'seller', 'rider'].includes(t)) {
        userTab = t;
        document.querySelectorAll('#userModTabs .admin-tab').forEach(b => {
          b.classList.toggle('active', b.dataset.tab === userTab);
        });
      }
    }

    const muniModal = document.getElementById('muniCMS');
    if (muniModal) muniModal.addEventListener('click', e => { if (e.target.id === 'muniCMS') closeMuniCMS(); });
    const vModal = document.getElementById('voucherModal');
    if (vModal) vModal.addEventListener('click', e => { if (e.target.id === 'voucherModal') closeVoucherModal(); });
    const hModal = document.getElementById('historyModal');
    if (hModal) hModal.addEventListener('click', e => { if (e.target.id === 'historyModal') closeHistoryModal(); });
    const lModal = document.getElementById('landmarkModal');
    if (lModal) lModal.addEventListener('click', e => { if (e.target.id === 'landmarkModal') closeLandmarkModal(); });

    const lmFile = document.getElementById('lmFileInput');
    if (lmFile) {
      lmFile.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const st = document.getElementById('lmUploadStatus');
        const saveBtn = document.getElementById('lmSaveBtn');
        st.textContent = 'Uploading photo…';
        saveBtn.disabled = true;
        try {
          const up = await LFAPI.upload(f, 'heritage');
          lmImageUrl = up.url;
          updateLandmarkPreview();
          st.innerHTML = `${LFIcons.svg('check', 14)} Photo uploaded — click Save Landmark to apply.`;
        } catch (err) {
          st.textContent = err.message || 'Upload failed.';
        } finally {
          saveBtn.disabled = false;
        }
      });
    }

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

    await loadOverview(true);

    if (activePage === 'dashboard' || activePage === 'users' || activePage === 'riders') {
      setInterval(() => {
        if (document.visibilityState === 'visible') loadOverview(false).catch(() => {});
      }, 4000);
      window.addEventListener('focus', () => loadOverview(false).catch(() => {}));
    }
  }

  return {
    init,
    loadOverview,
    setUserTab,
    renderUsers,
    renderMunicipalities,
    approveUser,
    rejectUser,
    toggleUser,
    deleteUser,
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
    openHistoryModal,
    closeHistoryModal,
    saveHistoryEvent,
    toggleHistoryEvent,
    deleteHistoryEvent,
    openLandmarkModal,
    closeLandmarkModal,
    removeLandmarkPhoto,
    saveLandmark,
    toggleLandmark,
    deleteLandmark
  };
})();
window.LFAdmin = LFAdmin;
