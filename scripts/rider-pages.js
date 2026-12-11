// ===== SHARED RIDER PAGES CONTROLLER (Dashboard, Active Deliveries, Available Orders, History) =====
var LFRider = window.LFRider || (() => {
  let pageMode = 'dashboard';
  let deliveryData = { active: [], available_queue: [], history: [], stats: {} };
  let lastSnapshot = '';
  let syncTimer = null;

  function filterQueue() {
    const area = document.getElementById('areaFilter')?.value || '';
    document.querySelectorAll('#activeList .delivery-card, #availableList .delivery-card').forEach(card => {
      card.style.display = (!area || card.dataset.area === area) ? '' : 'none';
    });
  }

  function filterHistory() {
    const q = (document.getElementById('historySearch')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#historyList .delivery-card').forEach(card => {
      const hay = (card.dataset.search || '').toLowerCase();
      card.style.display = (!q || hay.includes(q)) ? '' : 'none';
    });
  }

  function togglePOD(id) {
    document.getElementById(id)?.classList.toggle('show');
  }

  function hasOpenPOD() {
    return !!document.querySelector('.pod-section.show');
  }

  async function toggleAvailability(cb) {
    try {
      const res = await LFAPI.deliveries.setAvailability(cb.checked);
      document.getElementById('availDot')?.classList.toggle('offline', !res.is_available);
      const txt = document.getElementById('availText');
      if (txt) txt.textContent = res.is_available ? 'You are ONLINE and visible for dispatch.' : 'You are OFFLINE for new deliveries.';
    } catch (err) {
      cb.checked = !cb.checked;
      await LFModal.error(err.message, 'Availability Error');
    }
  }

  async function claimOrder(id) {
    try {
      const res = await LFAPI.deliveries.claim(id);
      const ordLabel = res.order_number ? `Order #${res.order_number}` : `Order #${id}`;
      await LFModal.success(`${ordLabel} claimed! Seller and buyer have been notified. Manage pickup in Active Deliveries.`, 'Delivery Claimed');
      if (pageMode === 'available' || pageMode === 'dashboard') {
        location.href = 'riderActiveDeliveries.html';
        return;
      }
      await loadDeliveries(true);
    } catch (e) {
      await LFModal.error(e.message, 'Cannot Claim Delivery');
    }
  }

  async function markPickedUp(id) {
    try {
      await LFAPI.deliveries.updateStatus({ order_id: id, status: 'picked_up' });
      await LFModal.success('Marked as Picked Up / In Transit. Seller and buyer have been notified!', 'Order Picked Up');
      await loadDeliveries(true);
    } catch (e) {
      await LFModal.error(e.message, 'Update Failed');
    }
  }

  async function markAttempted(id) {
    const notes = await LFModal.prompt('Enter reason for attempted delivery:', 'Buyer unreachable at address', { title: 'Log Delivery Attempt', confirmText: 'Log Attempt' });
    if (notes === null) return;
    try {
      await LFAPI.deliveries.updateStatus({ order_id: id, status: 'attempted', notes });
      await LFModal.success('Delivery attempt has been logged. Seller and buyer have been notified.', 'Attempt Logged');
      await loadDeliveries(true);
    } catch (e) {
      await LFModal.error(e.message, 'Update Failed');
    }
  }

  async function submitPOD(id) {
    const fileInput = document.getElementById('podFile-' + id);
    const pinInput = document.getElementById('podPin-' + id);
    try {
      let proof_photo = '';
      if (fileInput?.files?.[0]) {
        const up = await LFAPI.upload(fileInput.files[0], 'pod');
        proof_photo = up.url || '';
      }
      await LFAPI.deliveries.updateStatus({
        order_id: id,
        status: 'delivered',
        proof_photo,
        proof_pin: pinInput?.value.trim() || ''
      });
      await LFModal.success('Order has been marked as DELIVERED! Seller and buyer have been notified.', 'Delivery Completed');
      await loadDeliveries(true);
    } catch (e) {
      await LFModal.error(e.message, 'Delivery Update Failed');
    }
  }

  // Compact preview card on Dashboard -> redirects to riderActiveDeliveries.html
  function renderDashboardActivePreview(d) {
    const inTransit = d.delivery_status === 'in_transit' || d.order_status === 'out_for_delivery';
    return `
      <div class="delivery-card" data-area="${LFAPI.esc(d.area)}" style="cursor:pointer;" onclick="location.href='riderActiveDeliveries.html'">
        <div class="delivery-card__top">
          <div>
            <div class="delivery-card__id">Order #${LFAPI.esc(d.order_number || d.order_id)}</div>
            <div class="delivery-card__time">Assigned ${LFAPI.esc(d.assigned_at || '')}</div>
          </div>
          <span class="status-pill ${inTransit ? 'status-transit' : 'status-assigned'}">${inTransit ? 'In Transit' : 'Ready for Pickup'}</span>
        </div>
        <div class="delivery-card__info">
          <div class="delivery-card__info-item"><label>Pickup From</label><span>${LFAPI.esc(d.pickup_from)}</span></div>
          <div class="delivery-card__info-item"><label>Deliver To</label><span>${LFAPI.esc(d.buyer_name)}</span></div>
          <div class="delivery-card__info-item delivery-card__address"><label>Address</label><span>${LFAPI.esc(d.delivery_address || '—')}</span></div>
          <div class="delivery-card__info-item"><label>Items</label><span>${LFAPI.esc(d.items_summary)}</span></div>
        </div>
        <div class="delivery-actions">
          <a href="riderActiveDeliveries.html" class="action-btn btn-pickup" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;" onclick="event.stopPropagation();">
            ${LFIcons.svg('truck', 15)} Open in Active Deliveries →
          </a>
        </div>
      </div>`;
  }

  // Full management card on riderActiveDeliveries.html
  function renderActiveCard(d) {
    const inTransit = d.delivery_status === 'in_transit' || d.order_status === 'out_for_delivery';
    return `
      <div class="delivery-card" data-area="${LFAPI.esc(d.area)}">
        <div class="delivery-card__top">
          <div>
            <div class="delivery-card__id">Order #${LFAPI.esc(d.order_number || d.order_id)}</div>
            <div class="delivery-card__time">Assigned ${LFAPI.esc(d.assigned_at || '')}</div>
          </div>
          <span class="status-pill ${inTransit ? 'status-transit' : 'status-assigned'}">${inTransit ? 'In Transit' : 'Ready for Pickup'}</span>
        </div>
        <div class="delivery-card__info">
          <div class="delivery-card__info-item"><label>Pickup From</label><span>${LFAPI.esc(d.pickup_from)}</span></div>
          <div class="delivery-card__info-item"><label>Deliver To</label><span>${LFAPI.esc(d.buyer_name)}</span></div>
          <div class="delivery-card__info-item delivery-card__address"><label>Address</label><span>${LFAPI.esc(d.delivery_address || '—')}${d.buyer_phone ? ' · ' + LFAPI.esc(d.buyer_phone) : ''}</span></div>
          <div class="delivery-card__info-item"><label>Items</label><span>${LFAPI.esc(d.items_summary)}</span></div>
          <div class="delivery-card__info-item"><label>Payment</label><span>${LFAPI.esc((d.payment_method || 'cod').toUpperCase())} — ${LFAPI.formatPeso(d.total)}</span></div>
        </div>
        <div class="delivery-actions">
          ${!inTransit
            ? `<button class="action-btn btn-pickup" onclick="LFRider.markPickedUp(${d.order_id})">${LFIcons.svg('package', 15)} Picked Up / In Transit</button>`
            : `<button class="action-btn btn-delivered" onclick="LFRider.togglePOD('pod-${d.order_id}')">${LFIcons.svg('check-circle', 15)} Mark Delivered</button>`}
          <button class="action-btn btn-attempted" onclick="LFRider.markAttempted(${d.order_id})">${LFIcons.svg('alert-triangle', 15)} Attempted</button>
        </div>
        <div class="pod-section" id="pod-${d.order_id}">
          <label>Proof of Delivery — Upload photo (optional) or enter 4-digit PIN</label>
          <div class="pod-row">
            <input type="file" id="podFile-${d.order_id}" accept="image/*" />
            <input type="text" id="podPin-${d.order_id}" placeholder="PIN" maxlength="4" />
            <button class="pod-submit" onclick="LFRider.submitPOD(${d.order_id})">Confirm</button>
          </div>
        </div>
      </div>`;
  }

  function renderAvailableCard(d) {
    return `
      <div class="delivery-card" data-area="${LFAPI.esc(d.area)}">
        <div class="delivery-card__top">
          <div>
            <div class="delivery-card__id">Order #${LFAPI.esc(d.order_number || d.order_id)}</div>
            <div class="delivery-card__time">Packed by seller · Ready for pickup</div>
          </div>
          <span class="status-pill status-assigned">Open · ${LFAPI.formatPeso(d.delivery_fee)} fee</span>
        </div>
        <div class="delivery-card__info">
          <div class="delivery-card__info-item"><label>Pickup From</label><span>${LFAPI.esc(d.pickup_from)}</span></div>
          <div class="delivery-card__info-item"><label>Deliver To</label><span>${LFAPI.esc(d.buyer_name)}</span></div>
          <div class="delivery-card__info-item delivery-card__address"><label>Address</label><span>${LFAPI.esc(d.delivery_address || '—')}</span></div>
          <div class="delivery-card__info-item"><label>Items</label><span>${LFAPI.esc(d.items_summary)}</span></div>
        </div>
        <div class="delivery-actions">
          <button class="action-btn btn-pickup" onclick="LFRider.claimOrder(${d.order_id})">${LFIcons.svg('bike', 15)} Accept Delivery</button>
        </div>
      </div>`;
  }

  function renderHistoryCard(d) {
    const searchStr = `${d.order_number || d.order_id} ${d.buyer_name || ''} ${d.items_summary || ''} ${d.area || ''}`;
    return `
      <div class="delivery-card" data-search="${LFAPI.esc(searchStr)}">
        <div class="delivery-card__top">
          <div><div class="delivery-card__id">Order #${LFAPI.esc(d.order_number || d.order_id)}</div><div class="delivery-card__time">Delivered ${LFAPI.esc(d.delivered_at || '')}</div></div>
          <span class="status-pill status-done">Delivered</span>
        </div>
        <div class="delivery-card__info">
          <div class="delivery-card__info-item"><label>Buyer</label><span>${LFAPI.esc(d.buyer_name)}</span></div>
          <div class="delivery-card__info-item"><label>Items</label><span>${LFAPI.esc(d.items_summary)}</span></div>
          <div class="delivery-card__info-item"><label>Order Total</label><span>${LFAPI.formatPeso(d.total)}</span></div>
          <div class="delivery-card__info-item"><label>Delivery Fee Earned</label><span style="font-weight:700;color:var(--color-secondary-dark);">${LFAPI.formatPeso(d.delivery_fee)}</span></div>
        </div>
      </div>`;
  }

  function populateAreaFilter(sourceList) {
    const areaSel = document.getElementById('areaFilter');
    if (!areaSel) return;
    const areas = [...new Set(sourceList.map(d => d.area).filter(Boolean))].sort();
    const prev = areaSel.value;
    areaSel.innerHTML = '<option value="">All Areas</option>' + areas.map(a => `<option value="${LFAPI.esc(a)}">${LFAPI.esc(a)}</option>`).join('');
    areaSel.value = areas.includes(prev) ? prev : '';
  }

  function renderAll() {
    if (pageMode === 'dashboard') {
      const activeBadge = document.getElementById('activeTotalCount');
      if (activeBadge) activeBadge.textContent = String(deliveryData.active.length);
      const activeEl = document.getElementById('activeList');
      if (activeEl) {
        const preview = deliveryData.active.slice(0, 5);
        activeEl.innerHTML = preview.length
          ? preview.map(renderDashboardActivePreview).join('')
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:12px 0;">No active deliveries assigned right now. Accept an available order below to get started.</p>';
      }
      const top5El = document.getElementById('topAvailableList');
      const countBadge = document.getElementById('availTotalCount');
      if (countBadge) countBadge.textContent = String(deliveryData.available_queue.length);
      if (top5El) {
        const top5 = deliveryData.available_queue.slice(0, 5);
        top5El.innerHTML = top5.length
          ? top5.map(renderAvailableCard).join('')
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:12px 0;">No packed orders waiting for pickup right now.</p>';
      }
    } else if (pageMode === 'active') {
      populateAreaFilter(deliveryData.active);
      const countEl = document.getElementById('activeCountPill');
      if (countEl) countEl.textContent = `${deliveryData.active.length} active`;
      const activeEl = document.getElementById('activeList');
      if (activeEl) {
        activeEl.innerHTML = deliveryData.active.length
          ? deliveryData.active.map(renderActiveCard).join('')
          : `<div style="text-align:center;padding:42px 24px;background:var(--color-white);border:var(--border-card);border-radius:14px;color:var(--color-muted);">
               <p style="margin-bottom:14px;">You have no active deliveries right now.</p>
               <a href="riderAvailableOrders.html" class="btn-secondary" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;border-radius:10px;text-decoration:none;font-size:0.84rem;">Browse Available Orders →</a>
             </div>`;
      }
      filterQueue();
    } else if (pageMode === 'available') {
      populateAreaFilter(deliveryData.available_queue);
      const availEl = document.getElementById('availableList');
      const countEl = document.getElementById('availCountPill');
      if (countEl) countEl.textContent = `${deliveryData.available_queue.length} open order${deliveryData.available_queue.length === 1 ? '' : 's'}`;
      if (availEl) {
        availEl.innerHTML = deliveryData.available_queue.length
          ? deliveryData.available_queue.map(renderAvailableCard).join('')
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:16px 0;">No packed rider orders available right now.</p>';
      }
      filterQueue();
    } else if (pageMode === 'history') {
      const histEl = document.getElementById('historyList');
      if (histEl) {
        histEl.innerHTML = deliveryData.history.length
          ? deliveryData.history.map(renderHistoryCard).join('')
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:16px 0;">No completed deliveries yet.</p>';
      }
      filterHistory();
    }
  }

  async function loadDeliveries(forceRender = false) {
    try {
      const res = await LFAPI.deliveries.list();
      const snap = JSON.stringify({
        av: res.is_available,
        st: res.stats,
        ac: (res.active || []).map(x => [x.order_id, x.order_status, x.delivery_status]),
        aq: (res.available_queue || []).map(x => [x.order_id, x.order_status]),
        hi: (res.history || []).length
      });
      if (!forceRender && snap === lastSnapshot) return;
      if (!forceRender && pageMode === 'active' && hasOpenPOD()) return;

      lastSnapshot = snap;
      deliveryData = res;
      const tog = document.getElementById('availToggle');
      if (tog) tog.checked = !!res.is_available;
      document.getElementById('availDot')?.classList.toggle('offline', !res.is_available);
      const txt = document.getElementById('availText');
      if (txt) txt.textContent = res.is_available ? 'You are ONLINE and visible for dispatch.' : 'You are OFFLINE for new deliveries.';

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('statActive', res.stats.active_count);
      setTxt('statDone', res.stats.completed_today);
      setTxt('statMonth', res.stats.completed_month);
      setTxt('statEarnings', '₱' + Number(res.stats.earnings || 0).toLocaleString('en-PH'));
      renderAll();
    } catch (err) {
      if (forceRender) {
        const msg = `<div style="padding:18px 20px;border-radius:12px;background:rgba(220,38,38,0.08);border:1px solid rgba(220,38,38,0.22);color:#b91c1c;font-size:0.88rem;">${LFAPI.esc(err.message || 'Could not load deliveries right now. Please try again.')}</div>`;
        ['activeList', 'topAvailableList', 'availableList', 'historyList'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.innerHTML = msg;
        });
      }
    }
  }

  async function init(mode) {
    pageMode = mode || 'dashboard';
    const user = await LFAPI.requireAuth([LFAPI.ROLE.RIDER]);
    if (!user) return;
    const rn = document.getElementById('riderName');
    if (rn) rn.textContent = user.name;
    const rs = document.getElementById('riderSub');
    if (rs) rs.textContent = `${user.name}${user.municipality ? ' · ' + user.municipality : ''}`;
    await loadDeliveries(true);

    // Real-time background sync (every 2.5s while visible + instant sync on new notification or tab focus)
    if (syncTimer) clearInterval(syncTimer);
    syncTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadDeliveries(false).catch(() => {});
      }
    }, 2500);
    window.addEventListener('lf-live-notif', () => loadDeliveries(true).catch(() => {}));
    window.addEventListener('focus', () => loadDeliveries(false).catch(() => {}));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') loadDeliveries(false).catch(() => {});
    });
  }

  return {
    init,
    loadDeliveries,
    filterQueue,
    filterHistory,
    togglePOD,
    toggleAvailability,
    claimOrder,
    markPickedUp,
    markAttempted,
    submitPOD
  };
})();
window.LFRider = LFRider;
