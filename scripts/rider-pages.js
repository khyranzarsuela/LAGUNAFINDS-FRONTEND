// ===== SHARED RIDER PAGES CONTROLLER (Dashboard, Available Orders, History) =====
var LFRider = window.LFRider || (() => {
  let pageMode = 'dashboard';
  let deliveryData = { active: [], available_queue: [], history: [], stats: {} };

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
      await LFAPI.deliveries.claim(id);
      await loadDeliveries();
    } catch (e) {
      await LFModal.error(e.message, 'Cannot Claim Delivery');
    }
  }

  async function markPickedUp(id) {
    try {
      await LFAPI.deliveries.updateStatus({ order_id: id, status: 'picked_up' });
      await loadDeliveries();
    } catch (e) {
      await LFModal.error(e.message, 'Update Failed');
    }
  }

  async function markAttempted(id) {
    const notes = await LFModal.prompt('Enter reason for attempted delivery:', 'Buyer unreachable at address', { title: 'Log Delivery Attempt', confirmText: 'Log Attempt' });
    if (notes === null) return;
    try {
      await LFAPI.deliveries.updateStatus({ order_id: id, status: 'attempted', notes });
      await LFModal.success('Delivery attempt has been logged.', 'Attempt Logged');
      await loadDeliveries();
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
      await LFModal.success('Order has been marked as DELIVERED!', 'Delivery Completed');
      await loadDeliveries();
    } catch (e) {
      await LFModal.error(e.message, 'Delivery Update Failed');
    }
  }

  function renderActiveCard(d) {
    const inTransit = d.delivery_status === 'in_transit' || d.order_status === 'out_for_delivery';
    return `
      <div class="delivery-card" data-area="${LFAPI.esc(d.area)}">
        <div class="delivery-card__top">
          <div><div class="delivery-card__id">Order #${LFAPI.esc(d.order_number || d.order_id)}</div><div class="delivery-card__time">Assigned ${LFAPI.esc(d.assigned_at || '')}</div></div>
          <span class="status-pill ${inTransit ? 'status-transit' : 'status-assigned'}">${inTransit ? 'In Transit' : 'Assigned'}</span>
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
            ? `<button class="action-btn btn-pickup" onclick="LFRider.markPickedUp(${d.order_id})">${LFIcons.svg('package', 15)} Picked Up</button>`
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
          <div><div class="delivery-card__id">Order #${LFAPI.esc(d.order_number || d.order_id)}</div><div class="delivery-card__time">Status: ${LFAPI.esc(d.order_status)}</div></div>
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
      populateAreaFilter([...deliveryData.active, ...deliveryData.available_queue]);
      const activeEl = document.getElementById('activeList');
      if (activeEl) {
        activeEl.innerHTML = deliveryData.active.length
          ? deliveryData.active.map(renderActiveCard).join('')
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:12px 0;">No active deliveries assigned right now.</p>';
      }
      const top5El = document.getElementById('topAvailableList');
      const countBadge = document.getElementById('availTotalCount');
      if (countBadge) countBadge.textContent = String(deliveryData.available_queue.length);
      if (top5El) {
        const top5 = deliveryData.available_queue.slice(0, 5);
        top5El.innerHTML = top5.length
          ? top5.map(renderAvailableCard).join('')
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:12px 0;">No unassigned rider orders available right now.</p>';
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
          : '<p style="color:var(--color-muted);font-size:0.88rem;padding:16px 0;">No unassigned rider orders available right now.</p>';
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

  async function loadDeliveries() {
    const res = await LFAPI.deliveries.list();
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
  }

  async function init(mode) {
    pageMode = mode || 'dashboard';
    const user = await LFAPI.requireAuth([LFAPI.ROLE.RIDER]);
    if (!user) return;
    const rn = document.getElementById('riderName');
    if (rn) rn.textContent = user.name;
    const rs = document.getElementById('riderSub');
    if (rs) rs.textContent = `${user.name}${user.municipality ? ' · ' + user.municipality : ''}`;
    await loadDeliveries();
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
