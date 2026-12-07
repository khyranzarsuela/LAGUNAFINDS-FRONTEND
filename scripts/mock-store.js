// ===== MOCK DATA STORE (frontend demo) =====
// Shared localStorage-backed store so buyer/admin/rider pages stay in sync.
// In production this is replaced by PHP + MySQL.
//
//   LF.getOrders()            -> array of orders
//   LF.setOrderStatus(id, st) -> update status + notify buyer
//   LF.getNotifications(role)-> array
//   LF.pushNotification(role, {title, body, time})
//   LF.markNotificationsRead(role)
//   LF.getWishlist() / LF.saveWishlist(arr)
//   LF.renderOrderStepper(el, orderId)

const LF = (() => {
  const K = {
    orders: 'lf_orders_v1',
    notifs: 'lf_notifications_v1',
    wishlist: 'lf_wishlist_v1',
    read: 'lf_notif_read_v1'
  };

  // Order status flow (matches user-facing stepper)
  const FLOW = ['pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered'];
  const STATUS_LABEL = {
    pending: 'Pending', confirmed: 'Confirmed', packed: 'Packed',
    out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled'
  };

  const SEED_ORDERS = [
    {
      id: 'LF-48291', buyer: 'Juan dela Cruz', items: 'Hand-Carved Wooden Figure × 1',
      towns: 'Paete', seller: "Mang Arturo's Woodcraft", rider: 'Kuya Mark',
      total: 450, fulfillment: 'Local Rider', payment: 'COD',
      address: 'Brgy. Dagatan, Los Baños, Laguna', status: 'out_for_delivery',
      placed: 'Nov 27, 2026', eta: 'Today, before 6 PM'
    },
    {
      id: 'LF-48190', buyer: 'Maria Santos', items: 'Classic Buko Pie × 2 + Embroidered Table Runner',
      towns: 'Bay / Lumban', seller: "Bay Buko Pie House + Aling Nena's", rider: null,
      total: 1100, fulfillment: 'Standard Courier', payment: 'GCash',
      address: 'Brgy. Sto. Niño, Calamba, Laguna', status: 'confirmed',
      placed: 'Nov 25, 2026', eta: 'Dec 2, 2026'
    },
    {
      id: 'LF-48180', buyer: 'Maria Santos', items: 'Classic Buko Pie × 2',
      towns: 'Bay', seller: "Bay Buko Pie House", rider: 'Kuya Mark',
      total: 440, fulfillment: 'Local Rider', payment: 'GCash — Paid',
      address: 'Brgy. Sto. Niño, Calamba, Laguna', status: 'out_for_delivery',
      placed: 'Nov 26, 2026', eta: 'Today, before 6 PM'
    },
    {
      id: 'LF-48310', buyer: 'Juan dela Cruz', items: 'Embroidered Table Runner × 1',
      towns: 'Lumban', seller: "Aling Nena's Embroidery", rider: null,
      total: 680, fulfillment: 'Store Pickup', payment: 'COD',
      address: 'Brgy. Dagatan, Los Baños, Laguna', status: 'pending',
      placed: 'Nov 28, 2026', eta: 'Awaiting seller confirmation'
    },
    {
      id: 'LF-48225', buyer: 'Juan dela Cruz', items: 'Liliw Leather Slippers × 1',
      towns: 'Liliw', seller: 'Liliw Footwear Co.', rider: null,
      total: 950, fulfillment: 'Local Rider', payment: 'GCash',
      address: 'Brgy. Dagatan, Los Baños, Laguna', status: 'packed',
      placed: 'Nov 26, 2026', eta: 'Out for delivery soon'
    },
    {
      id: 'LF-48100', buyer: 'Carlo Reyes', items: 'Woven Bayong Basket × 1',
      towns: 'Pangil', seller: 'Pangil Weavers Coop', rider: 'Kuya Mark',
      total: 290, fulfillment: 'Local Rider', payment: 'COD',
      address: 'Brgy. Poblacion, Lumban, Laguna', status: 'delivered',
      placed: 'Nov 20, 2026', eta: 'Delivered Nov 21, 2026'
    },
    {
      id: 'LF-47850', buyer: 'Juan dela Cruz', items: 'Arabica Coffee (200g) × 2',
      towns: 'Majayjay', seller: 'Mt. Banahaw Coffee Farm', rider: 'Ate Leni',
      total: 640, fulfillment: 'Standard Courier', payment: 'COD',
      address: 'Brgy. Dagatan, Los Baños, Laguna', status: 'delivered',
      placed: 'Nov 10, 2026', eta: 'Delivered Nov 14, 2026'
    }
  ];

  const SEED_NOTIFS = {
    buyer: [
      { title: 'Out for Delivery', body: 'Order LF-48291 is on the way — Kuya Mark is your rider.', time: '12 min ago', read: false },
      { title: 'Order Confirmed', body: 'LF-48190 has been confirmed by the seller and is being packed.', time: '2 hrs ago', read: false },
      { title: 'Delivered', body: 'LF-48100 was delivered. Leave a verified review!', time: '3 days ago', read: true },
      { title: 'Promo', body: 'LAGUNA20 — 20% off Paete woodcraft ends Dec 31.', time: '1 week ago', read: true }
    ],
    seller: [
      { title: 'New Order', body: 'Order LF-48291 includes your Hand-Carved Wooden Figure.', time: '1 hr ago', read: false },
      { title: 'Low Stock', body: '"Hand-Carved Wooden Figure" is down to 3 pieces.', time: '5 hrs ago', read: false },
      { title: 'Review', body: 'Maria S. left you a 5★ review on Wooden Figure.', time: '2 days ago', read: true }
    ],
    rider: [
      { title: 'New Assignment', body: 'Order LF-48180 assigned to you — pickup at Bay Buko Pie House.', time: '30 min ago', read: false },
      { title: 'Reminder', body: 'You have 3 deliveries scheduled for today.', time: '1 hr ago', read: false }
    ],
    admin: [
      { title: 'New Orders', body: '5 new orders placed in the last 24 hours.', time: '20 min ago', read: false },
      { title: 'Low Stock Alert', body: '4 products are below 5 units across the platform.', time: '3 hrs ago', read: false },
      { title: 'New Seller', body: 'Victoria Duck Farm completed shop verification.', time: '1 day ago', read: true }
    ]
  };

  function read(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v === null ? fallback : v;
    } catch { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function getOrders() {
    const orders = read(K.orders, null);
    if (!orders) { write(K.orders, SEED_ORDERS); return SEED_ORDERS.map(o => ({ ...o })); }
    return orders;
  }
  function saveOrders(orders) { write(K.orders, orders); }

  function setOrderStatus(orderId, status) {
    const orders = getOrders();
    const o = orders.find(x => x.id === orderId);
    if (!o) return false;
    o.status = status;
    saveOrders(orders);
    pushNotification('buyer', {
      title: 'Order ' + STATUS_LABEL[status],
      body: `Your order ${orderId} is now "${STATUS_LABEL[status]}".`,
      time: 'Just now'
    });
    return true;
  }

  function getNotifications(role) {
    const all = read(K.notifs, null);
    if (!all) { write(K.notifs, JSON.parse(JSON.stringify(SEED_NOTIFS))); return getNotifications(role); }
    const list = all[role] || [];
    const readIds = read(K.read + '_' + role, []);
    return list.map((n, i) => ({ ...n, read: readIds.includes(i) || n.read }));
  }
  function pushNotification(role, n) {
    const all = read(K.notifs, JSON.parse(JSON.stringify(SEED_NOTIFS)));
    if (!all[role]) all[role] = [];
    all[role].unshift({ read: false, time: 'Just now', ...n });
    write(K.notifs, all);
  }
  function markNotificationsRead(role) {
    const list = getNotifications(role);
    write(K.read + '_' + role, list.map((_, i) => i));
  }

  function getWishlist() { return read(K.wishlist, []); }
  function saveWishlist(items) { write(K.wishlist, items); }

  // ---- Order stepper renderer (used by user dashboard / transactions) ----
  const STEPS = ['Pending', 'Confirmed', 'Packed', 'On the Way', 'Delivered'];
  function renderOrderStepper(el, orderId) {
    const order = getOrders().find(o => o.id === orderId);
    if (!el || !order) return;
    if (order.status === 'cancelled') {
      el.innerHTML = `<div class="stepper stepper--cancelled">⚠️ Order ${order.id} was cancelled — contact support if this is a mistake.</div>`;
      return;
    }
    if (order.status === 'delivered') {
      el.innerHTML = `<div class="stepper stepper--delivered">✓ Delivered${order.eta ? ' · ' + order.eta : ''}</div>`;
      return;
    }
    const idx = FLOW.indexOf(order.status);
    el.innerHTML = `
      <div class="stepper" data-order="${order.id}">
        ${STEPS.map((label, i) => {
          const cls = i < idx ? 'done' : i === idx ? 'active' : '';
          const dot = i < idx ? '✓' : i === idx ? '●' : '○';
          const line = i < STEPS.length - 1
            ? `<div class="step-line ${i < idx ? 'done' : ''}"></div>` : '';
          return `<div class="step"><div class="step__dot ${cls}">${dot}</div><div class="step__label ${cls}">${label}</div></div>${line}`;
        }).join('')}
      </div>`;
  }

  return {
    getOrders, saveOrders, setOrderStatus, STATUS_LABEL, FLOW,
    getNotifications, pushNotification, markNotificationsRead,
    getWishlist, saveWishlist, renderOrderStepper
  };
})();
