// ===== SHARED NAVBAR + ROLE AVATAR DROPDOWN + DARK MODE + NOTIFICATIONS + GLOBAL FOOTER =====
function getHomeUrl() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return 'index.html';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1;
  return '../'.repeat(dirsBelowPages + 1) + 'index.html';
}

function getRootUrl() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return '';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1;
  return '../'.repeat(dirsBelowPages + 1);
}

function getLoginUrl() {
  return getRootUrl() + 'pages/auth/login.html';
}

function ensureApiLoaded(cb) {
  if (window.LFAPI) { cb(); return; }
  const existing = document.querySelector('script[src*="scripts/api.js"]');
  if (existing) {
    existing.addEventListener('load', cb);
    return;
  }
  const s = document.createElement('script');
  s.src = getRootUrl() + 'scripts/api.js';
  s.onload = cb;
  document.head.appendChild(s);
}

function lfNavIcon(name, size) {
  if (window.LFIcons) return LFIcons.svg(name, size || 16);
  const fallback = {
    'chevron-down': '<polyline points="6 9 12 15 18 9"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'shopping-cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>',
    'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>',
    'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'compass': '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'
  };
  const inner = fallback[name] || fallback['user'];
  const s = size || 16;
  return `<svg class="lf-svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function lfEsc(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function getInitials(u) {
  if (!u) return 'LF';
  const f = (u.first_name || '').trim();
  const l = (u.last_name || '').trim();
  if (f && l) return (f[0] + l[0]).toUpperCase();
  const parts = String(u.name || u.username || u.email || 'LF').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

function getSwitchAccountTargets(u) {
  if (!u) return [];
  const active = String(u.active_role || u.role || (Number(u.role_id) === 1 ? 'admin' : Number(u.role_id) === 2 ? 'seller' : Number(u.role_id) === 4 ? 'rider' : 'buyer')).toLowerCase();
  const roles = Array.isArray(u.roles) ? u.roles.map(r => String(r).toLowerCase()) : [active];
  // Admins never have Switch Account; single-role accounts don't show Switch Account
  if (active === 'admin' || roles.includes('admin') || roles.length <= 1) return [];

  const targets = [];
  if (active === 'buyer') {
    if (roles.includes('seller')) {
      targets.push({ role: 'seller', label: 'Switch to Seller Account', sub: 'Manage products & shop orders', icon: 'store' });
    }
    if (roles.includes('rider')) {
      targets.push({ role: 'rider', label: 'Switch to Rider Account', sub: 'Claim & complete deliveries', icon: 'truck' });
    }
  } else if (active === 'seller' || active === 'rider') {
    if (roles.includes('buyer')) {
      targets.push({ role: 'buyer', label: 'Switch to Buyer Account', sub: 'Browse & shop Laguna crafts', icon: 'shopping-bag' });
    }
  }
  return targets;
}

function getRoleMenuItems(u) {
  const root = getRootUrl();
  const roleId = Number(u.active_role_id || u.role_id);
  const settingsUrl = root + 'pages/users/userAccountSettings.html';

  if (roleId === 1) {
    return [
      { label: 'Admin Dashboard', icon: 'bar-chart', href: root + 'pages/admin/adminDashboard.html' }
    ];
  }
  if (roleId === 2) {
    const storeUrl = root + 'pages/sellers/sellerShop.html' + (u.id ? `?id=${encodeURIComponent(u.id)}` : '');
    return [
      { label: 'My Dashboard', icon: 'layout-dashboard', href: root + 'pages/sellers/sellerDashboard.html' },
      { label: 'Orders', icon: 'receipt', href: root + 'pages/sellers/sellerOrders.html' },
      { label: 'My Products', icon: 'package', href: root + 'pages/sellers/sellerDashboard.html#products' },
      { label: 'View Store', icon: 'store', href: storeUrl },
      { label: 'My Profile', icon: 'user', href: root + 'pages/sellers/sellerShopProfile.html' },
      { label: 'Account Settings', icon: 'settings', href: settingsUrl }
    ];
  }
  if (roleId === 4) {
    return [
      { label: 'My Dashboard', icon: 'layout-dashboard', href: root + 'pages/riders/riderDashboard.html' },
      { label: 'Active Deliveries', icon: 'truck', href: root + 'pages/riders/riderActiveDeliveries.html' },
      { label: 'Available Orders', icon: 'sparkles', href: root + 'pages/riders/riderAvailableOrders.html' },
      { label: 'History', icon: 'clock', href: root + 'pages/riders/riderHistory.html' },
      { label: 'My Profile', icon: 'user', href: root + 'pages/riders/riderProfile.html' },
      { label: 'Account Settings', icon: 'settings', href: settingsUrl }
    ];
  }
  // Role 3 (Buyer / User)
  return [
    { label: 'My Dashboard', icon: 'layout-dashboard', href: root + 'pages/users/userDashboard.html' },
    { label: 'Account Settings', icon: 'settings', href: settingsUrl },
    { label: 'My Orders', icon: 'shopping-bag', href: root + 'pages/users/userTransactions.html' },
    { label: 'Wishlist', icon: 'heart', href: root + 'pages/users/wishlist.html' },
    { label: 'Vouchers', icon: 'ticket', href: root + 'pages/users/vouchers.html' }
  ];
}

function ensureNavAndFooterStyles() {
  if (document.getElementById('lfNavGlobalStyle')) return;
  const st = document.createElement('style');
  st.id = 'lfNavGlobalStyle';
  st.textContent = `
    /* Enhanced Navbar Pills & Utility Icon Cluster */
    .navbar__actions {
      gap: 10px !important;
    }
    .lf-nav-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      transition: background 0.2s ease, color 0.2s ease, opacity 0.2s ease;
    }
    .lf-nav-pill:hover {
      background: rgba(26, 74, 94, 0.08);
      opacity: 1 !important;
    }
    .lf-nav-pill.lf-nav-active {
      background: rgba(92, 255, 138, 0.18);
      box-shadow: inset 0 -2px 0 var(--color-secondary, #5CFF8A);
    }
    .navbar.transparent .lf-nav-pill:hover {
      background: rgba(255, 255, 255, 0.16);
    }
    .navbar.transparent .lf-nav-pill.lf-nav-active {
      background: rgba(255, 255, 255, 0.16);
      box-shadow: inset 0 -2px 0 var(--color-secondary, #5CFF8A);
    }
    html[data-theme="dark"] .navbar.scrolled .lf-nav-pill:hover {
      background: rgba(92, 255, 138, 0.12);
    }
    .lf-nav-sep {
      width: 1px;
      height: 22px;
      background: currentColor;
      opacity: 0.2;
      margin: 0 4px;
      flex-shrink: 0;
    }
    .lf-nav-icon-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 999px;
      background: transparent;
      border: none;
      color: currentColor;
      cursor: pointer;
      transition: background-color 180ms ease, transform 160ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    .lf-nav-icon-btn:active { transform: scale(0.95); }
    .lf-nav-icon-btn:hover {
      background: rgba(26, 74, 94, 0.09);
      opacity: 1 !important;
    }
    .navbar.transparent .lf-nav-icon-btn:hover {
      background: rgba(255, 255, 255, 0.16);
    }
    html[data-theme="dark"] .navbar.scrolled .lf-nav-icon-btn:hover {
      background: rgba(92, 255, 138, 0.12);
    }
    .lf-cart-badge {
      position: absolute;
      top: 2px;
      right: 1px;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 999px;
      background: var(--color-secondary, #5CFF8A);
      color: #0e2b1d;
      font-size: 0.64rem;
      font-weight: 800;
      letter-spacing: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
      transition: transform 0.2s ease, opacity 0.2s ease;
    }
    .lf-cart-badge[data-count="0"] {
      background: rgba(128, 148, 160, 0.45);
      color: #ffffff;
      box-shadow: none;
    }
    .lf-nav-login-btn {
      padding: 7px 16px;
      border-radius: 999px;
      background: var(--color-secondary, #5CFF8A);
      color: #0e2b1d !important;
      font-weight: 700;
      font-size: 0.76rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      transition: background-color 180ms ease, transform 160ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    .lf-nav-login-btn:active { transform: scale(0.97); }
    @media (hover: hover) and (pointer: fine) {
      .lf-nav-login-btn:hover {
        background: var(--color-secondary-hover, #B8FFCC);
        opacity: 1 !important;
        transform: translateY(-1px);
      }
    }

    /* Notification Bell in Utility Cluster */
    .lf-notif {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .lf-notif__btn {
      width: 38px;
      height: 38px;
      border-radius: 999px;
      background: transparent;
      border: none;
      color: currentColor;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      transition: background 0.2s ease;
    }
    .lf-notif__btn:hover {
      background: rgba(26, 74, 94, 0.09);
    }
    .navbar.transparent .lf-notif__btn:hover {
      background: rgba(255, 255, 255, 0.16);
    }
    html[data-theme="dark"] .navbar.scrolled .lf-notif__btn:hover {
      background: rgba(92, 255, 138, 0.12);
    }
    .lf-notif__badge {
      position: absolute;
      top: 2px;
      right: 2px;
      background: #ef4444;
      color: #fff;
      font-size: 0.62rem;
      font-weight: 800;
      min-width: 17px;
      height: 17px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
      box-shadow: 0 2px 6px rgba(239, 68, 68, 0.4);
    }
    .lf-notif__panel {
      position: absolute;
      right: 0;
      top: calc(100% + 10px);
      width: 310px;
      max-width: 86vw;
      background: #fff;
      border-radius: 14px;
      box-shadow: 0 14px 42px rgba(15, 40, 54, 0.18);
      border: 1px solid rgba(26, 74, 94, 0.1);
      z-index: 3000;
      overflow: hidden;
      color: #1a2a30;
      text-transform: none;
      letter-spacing: normal;
      transform-origin: top right;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: scale(0.95);
      transition: opacity 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), transform 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), visibility 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    .lf-notif__panel.open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: scale(1);
    }
    .lf-notif__head { padding: 13px 16px; font-weight: 700; font-size: 0.86rem; border-bottom: 1px solid rgba(26,74,94,0.08); display: flex; justify-content: space-between; align-items: center; }
    .lf-notif__head button { background: none; border: none; color: var(--color-primary, #1a4a5e); font-size: 0.74rem; cursor: pointer; font-weight: 600; }
    .lf-notif__list { max-height: 310px; overflow-y: auto; }
    .lf-notif__item { padding: 11px 16px; border-bottom: 1px solid rgba(26,74,94,0.05); font-size: 0.8rem; display: block; text-decoration: none; color: inherit; transition: background-color 160ms ease; }
    .lf-notif__item[href]:hover { background: rgba(26,74,94,0.06); }
    .lf-notif__item.unread { background: #f0f7f2; }
    .lf-notif__item strong { display: block; font-size: 0.82rem; }
    .lf-notif__item span { color: #5a7080; font-size: 0.75rem; display: block; margin-top: 2px; }
    .lf-notif__item time { display: block; color: #9aa8b0; font-size: 0.66rem; margin-top: 3px; }
    .lf-notif__empty { padding: 26px; text-align: center; color: #5a7080; font-size: 0.82rem; }
    .lf-live-toast-stack { position: fixed; right: 20px; bottom: 20px; z-index: 9500; display: flex; flex-direction: column; gap: 10px; max-width: 340px; width: calc(100vw - 32px); pointer-events: none; }
    .lf-live-toast { pointer-events: auto; display: flex; align-items: flex-start; gap: 11px; padding: 13px 15px; border-radius: 12px; background: #ffffff; color: #102530; border: 1px solid rgba(26,74,94,0.12); border-left: 4px solid #5CFF8A; box-shadow: 0 12px 32px rgba(10,30,42,0.18); opacity: 0; transform: translateY(16px); transition: opacity 280ms var(--ease-out, cubic-bezier(0.23,1,0.32,1)), transform 280ms var(--ease-out, cubic-bezier(0.23,1,0.32,1)); cursor: pointer; font-family: var(--font-sans, system-ui, sans-serif); }
    .lf-live-toast.show { opacity: 1; transform: translateY(0); }
    html[data-theme="dark"] .lf-live-toast { background: #12242e; color: #e8f1f5; border-color: rgba(148,198,218,0.18); }
    .lf-live-toast__icon { width: 32px; height: 32px; border-radius: 8px; background: rgba(92,255,138,0.2); color: #15803d; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    html[data-theme="dark"] .lf-live-toast__icon { color: #5CFF8A; }
    .lf-live-toast__title { font-size: 0.82rem; font-weight: 700; line-height: 1.25; }
    .lf-live-toast__body { font-size: 0.76rem; color: #5a7080; margin-top: 2px; line-height: 1.4; }
    html[data-theme="dark"] .lf-live-toast__body { color: #9bb5c4; }
    @media (prefers-reduced-motion: reduce) { .lf-live-toast { transform: none !important; } }

    /* Profile Avatar Dropdown */
    .lf-profile {
      position: relative;
      display: inline-flex;
      align-items: center;
      text-transform: none;
      letter-spacing: normal;
    }
    .lf-profile__trigger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: 2px solid transparent;
      border-radius: 999px;
      padding: 3px 8px 3px 3px;
      cursor: pointer;
      color: currentColor;
      transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .lf-profile__trigger:hover { background: rgba(26, 74, 94, 0.08); }
    .navbar.transparent .lf-profile__trigger:hover { background: rgba(255, 255, 255, 0.14); }
    .lf-profile.open .lf-profile__trigger,
    .lf-profile__trigger:focus-visible {
      outline: none;
      border-color: #1a4a5e;
      background: rgba(92, 255, 138, 0.14);
      box-shadow: 0 0 0 2px rgba(92, 255, 138, 0.35);
    }
    .navbar.transparent .lf-profile.open .lf-profile__trigger {
      border-color: #5CFF8A;
      background: rgba(255, 255, 255, 0.16);
    }
    .lf-profile__avatar {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1a4a5e, #2d6b4a);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.78rem;
      letter-spacing: 0.03em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(15, 40, 54, 0.18);
    }
    .lf-profile__dot {
      position: absolute;
      bottom: -1px;
      right: -1px;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #10b981;
      border: 2px solid #ffffff;
      box-sizing: border-box;
    }
    .lf-profile__chev {
      display: inline-flex;
      align-items: center;
      opacity: 0.75;
      transition: transform 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), opacity 180ms ease;
    }
    .lf-profile.open .lf-profile__chev { transform: rotate(180deg); opacity: 1; }
    .lf-profile__panel {
      position: absolute;
      right: 0;
      top: calc(100% + 10px);
      width: 272px;
      max-width: 88vw;
      background: #ffffff;
      color: #0f2530;
      border-radius: 14px;
      box-shadow: 0 14px 40px rgba(15, 40, 54, 0.16), 0 2px 8px rgba(15, 40, 54, 0.06);
      border: 1px solid rgba(26, 74, 94, 0.1);
      z-index: 3100;
      overflow: hidden;
      text-transform: none;
      letter-spacing: normal;
      font-family: var(--font-sans, system-ui, sans-serif);
      transform-origin: top right;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: scale(0.95);
      transition: opacity 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), transform 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), visibility 200ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    .lf-profile.open .lf-profile__panel {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: scale(1);
    }
    @media (prefers-reduced-motion: reduce) {
      .lf-notif__panel, .lf-profile__panel { transform: none !important; }
    }
    .lf-profile__header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 18px;
      border-bottom: 1px solid rgba(26, 74, 94, 0.08);
      background: #fafcfd;
    }
    .lf-profile__avatar--lg { width: 44px; height: 44px; font-size: 0.98rem; }
    .lf-profile__meta { min-width: 0; flex: 1; }
    .lf-profile__name { font-size: 0.94rem; font-weight: 700; color: #0f2530; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lf-profile__email { font-size: 0.78rem; color: #64748b; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lf-profile__role-tag { display: inline-block; margin-top: 5px; font-size: 0.64rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; padding: 2px 8px; border-radius: 999px; background: #e6fff0; color: #15803d; }
    .lf-profile__list { padding: 8px 0; }
    .lf-profile__item {
      display: flex !important;
      align-items: center;
      gap: 12px;
      padding: 10px 18px;
      font-size: 0.88rem;
      font-weight: 500;
      color: #1e293b !important;
      text-decoration: none;
      text-transform: none !important;
      letter-spacing: normal !important;
      opacity: 1 !important;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .lf-profile__item:hover { background: #f1f7f5; color: #0f2530 !important; opacity: 1 !important; }
    .lf-profile__item .lf-svg { color: #475569; flex-shrink: 0; }
    .lf-profile__item:hover .lf-svg { color: #1a4a5e; }
    .lf-profile__theme-row {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      background: none;
      border: none;
      border-top: 1px solid rgba(26, 74, 94, 0.08);
      cursor: pointer;
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 500;
      color: #1e293b;
      transition: background 0.15s ease;
    }
    .lf-profile__theme-row:hover { background: #f1f7f5; }
    .lf-profile__theme-left { display: inline-flex; align-items: center; gap: 12px; }
    .lf-theme-switch {
      width: 38px;
      height: 22px;
      border-radius: 999px;
      background: #cbd5e1;
      position: relative;
      transition: background 0.2s ease;
      flex-shrink: 0;
    }
    .lf-theme-switch::after {
      content: '';
      position: absolute;
      top: 3px;
      left: 3px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #ffffff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.2);
      transition: transform 0.2s ease;
    }
    .lf-theme-switch.on { background: #5CFF8A; }
    .lf-theme-switch.on::after { transform: translateX(16px); background: #0e2b1d; }
    .lf-profile__footer { border-top: 1px solid rgba(26, 74, 94, 0.08); padding: 8px 0; }
    .lf-profile__signout {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 18px;
      background: none;
      border: none;
      cursor: pointer;
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 600;
      color: #dc2626;
      text-align: left;
      transition: background 0.15s ease;
    }
    .lf-profile__signout:hover { background: #fef2f2; }
    .lf-profile__signout .lf-svg { color: #dc2626; }

    /* Seamless Switch Account Toggle in Profile Dropdown */
    .lf-profile__switch-wrap {
      padding: 8px 12px;
      border-top: 1px solid rgba(26, 74, 94, 0.08);
      background: linear-gradient(180deg, rgba(92, 255, 138, 0.06), rgba(26, 74, 94, 0.03));
    }
    html[data-theme="dark"] .lf-profile__switch-wrap {
      border-top-color: rgba(148, 198, 218, 0.12);
      background: rgba(92, 255, 138, 0.05);
    }
    .lf-profile__switch-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid rgba(26, 74, 94, 0.14);
      background: #ffffff;
      color: #0f2b38;
      cursor: pointer;
      text-align: left;
      font-family: inherit;
      transition: background-color 160ms ease, border-color 160ms ease, transform 160ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    .lf-profile__switch-btn + .lf-profile__switch-btn { margin-top: 6px; }
    .lf-profile__switch-btn:active { transform: scale(0.97); }
    @media (hover: hover) and (pointer: fine) {
      .lf-profile__switch-btn:hover {
        background: #ecfff3;
        border-color: #5CFF8A;
      }
    }
    html[data-theme="dark"] .lf-profile__switch-btn {
      background: #172b35;
      color: #e8f1f5;
      border-color: rgba(92, 255, 138, 0.24);
    }
    @media (hover: hover) and (pointer: fine) {
      html[data-theme="dark"] .lf-profile__switch-btn:hover {
        background: rgba(92, 255, 138, 0.14);
        border-color: #5CFF8A;
      }
    }
    .lf-profile__switch-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: rgba(92, 255, 138, 0.22);
      color: #14532d;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    html[data-theme="dark"] .lf-profile__switch-icon {
      background: rgba(92, 255, 138, 0.16);
      color: #5CFF8A;
    }
    .lf-profile__switch-label { display: block; font-size: 0.82rem; font-weight: 700; line-height: 1.2; }
    .lf-profile__switch-sub { display: block; font-size: 0.7rem; color: #5b7280; margin-top: 2px; }
    html[data-theme="dark"] .lf-profile__switch-sub { color: #90a8b5; }

    /* Buyer "Register your shop" CTA Banner & Modal */
    .lf-shop-cta {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
      padding: 28px 32px;
      border-radius: 18px;
      background: linear-gradient(135deg, #103240 0%, #1a4a5e 60%, #1d5750 100%);
      color: #ffffff;
      border: 1px solid rgba(92, 255, 138, 0.24);
      box-shadow: 0 14px 36px rgba(10, 30, 42, 0.16);
    }
    .lf-shop-cta::after {
      content: '';
      position: absolute;
      width: 240px;
      height: 240px;
      right: -60px;
      top: -80px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(92, 255, 138, 0.18), transparent 70%);
      pointer-events: none;
    }
    .lf-shop-cta__copy { position: relative; z-index: 1; max-width: 680px; }
    .lf-shop-cta__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 11px;
      border-radius: 999px;
      background: rgba(92, 255, 138, 0.16);
      border: 1px solid rgba(92, 255, 138, 0.34);
      color: #5CFF8A;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .lf-shop-cta__title {
      font-family: var(--font-serif, Georgia, serif);
      font-size: clamp(1.22rem, 2.2vw, 1.56rem);
      font-weight: 700;
      line-height: 1.3;
      color: #ffffff;
      margin: 0 0 6px;
    }
    .lf-shop-cta__desc {
      font-size: 0.88rem;
      color: rgba(232, 244, 248, 0.86);
      line-height: 1.55;
      margin: 0;
    }
    .lf-shop-cta__btn {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 13px 26px;
      border-radius: 12px;
      border: none;
      background: #5CFF8A;
      color: #0b2418;
      font-size: 0.88rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      cursor: pointer;
      text-decoration: none;
      box-shadow: 0 8px 22px rgba(92, 255, 138, 0.28);
      transition: background-color 180ms ease, transform 160ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), box-shadow 180ms ease;
    }
    .lf-shop-cta__btn:active { transform: scale(0.97); }
    @media (hover: hover) and (pointer: fine) {
      .lf-shop-cta__btn:hover {
        background: #B8FFCC;
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(92, 255, 138, 0.34);
      }
    }
    .lf-shop-cta--pending {
      background: linear-gradient(135deg, #163340 0%, #1c4152 100%);
      border-color: rgba(250, 204, 21, 0.35);
    }
    .lf-shop-cta__status-pill {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(250, 204, 21, 0.16);
      border: 1px solid rgba(250, 204, 21, 0.42);
      color: #fde68a;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .lf-shop-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9950;
      background: rgba(8, 20, 28, 0.62);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      opacity: 0;
      transition: opacity 240ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    .lf-shop-modal-backdrop.open { opacity: 1; }
    .lf-shop-modal {
      width: 100%;
      max-width: 540px;
      max-height: 90vh;
      overflow-y: auto;
      background: #ffffff;
      color: #102530;
      border-radius: 18px;
      border: 1px solid rgba(26, 74, 94, 0.12);
      box-shadow: 0 26px 64px rgba(8, 22, 32, 0.3);
      padding: 26px 28px 24px;
      opacity: 0;
      transform: scale(0.96);
      transition: opacity 240ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)), transform 240ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
      font-family: var(--font-sans, 'Segoe UI', system-ui, sans-serif);
    }
    .lf-shop-modal-backdrop.open .lf-shop-modal { opacity: 1; transform: scale(1); }
    html[data-theme="dark"] .lf-shop-modal {
      background: #122129;
      color: #e8f1f5;
      border-color: rgba(148, 198, 218, 0.18);
    }
    .lf-shop-modal__head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 18px; }
    .lf-shop-modal__title { font-family: var(--font-serif, Georgia, serif); font-size: 1.32rem; font-weight: 700; margin: 0 0 4px; color: var(--color-primary, #1a4a5e); }
    html[data-theme="dark"] .lf-shop-modal__title { color: #e8f1f5; }
    .lf-shop-modal__sub { font-size: 0.84rem; color: #5b7280; margin: 0; line-height: 1.45; }
    html[data-theme="dark"] .lf-shop-modal__sub { color: #90a8b5; }
    .lf-shop-modal__close {
      width: 34px; height: 34px; border-radius: 999px; border: none; background: rgba(26, 74, 94, 0.08);
      color: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      transition: background-color 160ms ease;
    }
    .lf-shop-modal__close:hover { background: rgba(26, 74, 94, 0.16); }
    .lf-shop-form__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    @media (max-width: 560px) { .lf-shop-form__grid { grid-template-columns: 1fr; } .lf-shop-cta { padding: 22px 20px; } }
    .lf-shop-form__group { margin-bottom: 14px; }
    .lf-shop-form__label { display: block; font-size: 0.76rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #36505e; margin-bottom: 6px; }
    html[data-theme="dark"] .lf-shop-form__label { color: #a7becb; }
    .lf-shop-form__input {
      width: 100%; padding: 11px 13px; border-radius: 10px; border: 1.5px solid #cbd9e0;
      font-size: 0.9rem; font-family: inherit; background: #ffffff; color: #102530; box-sizing: border-box;
    }
    .lf-shop-form__input:focus { outline: none; border-color: #1a4a5e; box-shadow: 0 0 0 3px rgba(92, 255, 138, 0.24); }
    .lf-shop-form__err { display: none; padding: 10px 13px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); border: 1px solid rgba(220, 38, 38, 0.25); color: #dc2626; font-size: 0.82rem; margin-bottom: 14px; }
    html[data-theme="dark"] .lf-shop-form__err { color: #fca5a5; }
    .lf-shop-form__actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px; }
    @media (prefers-reduced-motion: reduce) { .lf-shop-modal { transform: none !important; } }

    /* Unified Global Footer */
    .lf-footer {
      background: linear-gradient(180deg, #10242e 0%, #0a171e 100%);
      color: #dce9ef;
      padding: 56px var(--page-gutter, 24px) 28px;
      border-top: 1px solid rgba(92, 255, 138, 0.16);
      margin-top: 40px;
    }
    .lf-footer__inner {
      max-width: var(--page-max, 1640px);
      margin: 0 auto;
    }
    .lf-footer__grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr 1.15fr 1.15fr;
      gap: 40px;
      padding-bottom: 40px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
    }
    .lf-footer__logo {
      font-family: var(--font-serif, Georgia, serif);
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #ffffff;
      margin-bottom: 12px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .lf-footer__logo-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #5CFF8A;
      display: inline-block;
    }
    .lf-footer__desc {
      font-size: 0.86rem;
      color: #9cb4c2;
      line-height: 1.7;
      max-width: 320px;
      margin-bottom: 16px;
    }
    .lf-footer__pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(92, 255, 138, 0.12);
      border: 1px solid rgba(92, 255, 138, 0.25);
      color: #5CFF8A;
      font-size: 0.74rem;
      font-weight: 600;
    }
    .lf-footer__title {
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #5CFF8A;
      margin-bottom: 16px;
    }
    .lf-footer__links {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .lf-footer__links a,
    .lf-footer__links span {
      font-size: 0.86rem;
      color: #b7ccd7;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      transition: color 180ms ease, transform 180ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    }
    @media (hover: hover) and (pointer: fine) {
      .lf-footer__links a:hover {
        color: #ffffff;
        transform: translateX(3px);
      }
    }
    .lf-footer__bottom {
      padding-top: 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 0.8rem;
      color: #829dab;
    }
    @media (max-width: 960px) {
      .lf-footer__grid { grid-template-columns: 1fr 1fr; gap: 28px; }
    }
    @media (max-width: 560px) {
      .lf-footer { padding: 44px 20px 24px; }
      .lf-footer__grid { grid-template-columns: 1fr; gap: 24px; }
    }
  `;
  document.head.appendChild(st);
}

function shouldRenderGlobalFooter() {
  const p = location.pathname.toLowerCase();
  // Skip Login/Register and Admin/Seller/Rider dashboards (keep on Storefront, Seller View Store, and User pages)
  if (/\/pages\/auth\//.test(p)) return false;
  if (/\/pages\/admin\//.test(p)) return false;
  if (/\/pages\/riders\//.test(p)) return false;
  if (/\/pages\/sellers\/(sellerdashboard|sellerorders|sellershopprofile)\.html/.test(p)) return false;
  return true;
}

function renderGlobalFooter() {
  if (!shouldRenderGlobalFooter()) return;
  const root = getRootUrl();
  const existing = document.querySelector('footer.footer, footer.lf-footer');
  const footer = document.createElement('footer');
  footer.className = 'lf-footer';
  footer.innerHTML = `
    <div class="lf-footer__inner">
      <div class="lf-footer__grid">
        <div>
          <a href="${root}index.html" class="lf-footer__logo">LagunaFinds <span class="lf-footer__logo-dot"></span></a>
          <p class="lf-footer__desc">
            Connecting Laguna's local artisans, farmers, and family workshops directly with buyers across the province and beyond.
          </p>
          <span class="lf-footer__pill">${lfNavIcon('map-pin', 14)} 29 Municipalities · Laguna, PH</span>
        </div>

        <div>
          <div class="lf-footer__title">Explore</div>
          <ul class="lf-footer__links">
            <li><a href="${root}pages/history.html">History of Laguna</a></li>
            <li><a href="${root}pages/towns.html">Towns &amp; Cities</a></li>
            <li><a href="${root}pages/catalog.html">All Products</a></li>
            <li><a href="${root}pages/users/userShops.html">Verified Shops</a></li>
            <li><a href="${root}pages/users/userPromos.html">Promos &amp; Vouchers</a></li>
          </ul>
        </div>

        <div>
          <div class="lf-footer__title">Popular Crafts</div>
          <ul class="lf-footer__links">
            <li><a href="${root}pages/catalog.html?category=Woodcarving">Woodcarving (Paete)</a></li>
            <li><a href="${root}pages/catalog.html?category=Embroidery%20%2F%20Barong">Embroidery / Barong</a></li>
            <li><a href="${root}pages/catalog.html?category=Footwear%20%2F%20Tsinelas">Footwear / Tsinelas</a></li>
            <li><a href="${root}pages/catalog.html?category=Pasalubong%20%26%20Delicacies">Pasalubong &amp; Delicacies</a></li>
          </ul>
        </div>

        <div>
          <div class="lf-footer__title">Marketplace Info</div>
          <ul class="lf-footer__links">
            <li><a href="${root}index.html#makers">Verified Local Makers</a></li>
            <li><a href="${root}pages/catalog.html">Cash on Delivery &amp; GCash</a></li>
            <li><span>${lfNavIcon('truck', 14)} Rider Delivery &amp; Town Pickup</span></li>
            <li><a href="mailto:support@lagunafinds.ph">${lfNavIcon('mail', 14)} support@lagunafinds.ph</a></li>
          </ul>
        </div>
      </div>

      <div class="lf-footer__bottom">
        <span>© 2026 LagunaFinds. Supporting Authentic Laguna Craftsmanship.</span>
        <span style="display:inline-flex;align-items:center;gap:6px;">${lfNavIcon('globe', 14)} Built for the Province of Laguna, Philippines</span>
      </div>
    </div>
  `;

  if (existing) existing.replaceWith(footer);
  else document.body.appendChild(footer);
}

document.addEventListener('DOMContentLoaded', () => {
  ensureNavAndFooterStyles();
  renderGlobalFooter();

  // Global Cookie Dark Mode toggle on Admin sidebar & Auth pages (pages without .navbar__actions)
  (function mountStandaloneThemeToggle() {
    const adminLogout = document.querySelector('.admin-sidebar .admin-logout');
    if (adminLogout && !document.querySelector('.admin-theme-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'admin-theme-btn';
      btn.style.cssText = 'width:100%;margin-bottom:10px;padding:10px 14px;background:rgba(255,255,255,0.1);color:#e8f4f8;border:1px solid rgba(255,255,255,0.18);border-radius:10px;font-size:0.82rem;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:space-between;font-family:inherit;transition:background-color 180ms ease;';
      const syncBtn = () => {
        const dark = window.LFTheme && LFTheme.isDark();
        btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:8px;">${lfNavIcon(dark ? 'sun' : 'moon', 15)} ${dark ? 'Light Mode' : 'Dark Mode'}</span><span class="lf-theme-switch ${dark ? 'on' : ''}"></span>`;
      };
      btn.addEventListener('click', () => { if (window.LFTheme) LFTheme.toggle(); });
      window.addEventListener('lf-theme-change', syncBtn);
      syncBtn();
      adminLogout.insertBefore(btn, adminLogout.firstChild);
    } else if (!document.querySelector('.navbar__actions') && !document.querySelector('.lf-float-theme-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lf-float-theme-btn';
      btn.style.cssText = 'position:fixed;top:16px;right:16px;z-index:900;width:40px;height:40px;border-radius:999px;border:1px solid rgba(26,74,94,0.18);background:var(--color-white,#fff);color:var(--color-text,#1a2630);box-shadow:0 6px 18px rgba(10,30,42,0.16);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:transform 160ms var(--ease-out);';
      const syncBtn = () => {
        const dark = window.LFTheme && LFTheme.isDark();
        btn.title = dark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
        btn.setAttribute('aria-label', btn.title);
        btn.innerHTML = lfNavIcon(dark ? 'sun' : 'moon', 18);
      };
      btn.addEventListener('click', () => { if (window.LFTheme) LFTheme.toggle(); });
      window.addEventListener('lf-theme-change', syncBtn);
      syncBtn();
      document.body.appendChild(btn);
    }
  })();

  const actions = document.querySelector('.navbar__actions');
  const isHome = /index\.html$/.test(location.pathname) || location.pathname.endsWith('/');
  let currentAuthUser = null;

  if (!isHome && actions && !actions.querySelector('.navbar__home')) {
    const home = document.createElement('a');
    home.href = getHomeUrl();
    home.className = 'navbar__home';
    home.textContent = '← Home';
    actions.insertBefore(home, actions.firstChild);
  }

  // Inject History & Towns automatically on storefront navbars (skip clean user-account & dashboard navbars)
  function injectHeritageNavLinks() {
    if (!actions) return;
    const navEl = actions.closest('.navbar');
    const pathLow = location.pathname.toLowerCase();
    if (navEl && navEl.dataset.userNav === 'clean') return;
    if (/\/pages\/(admin|riders|auth)\//.test(pathLow)) return;
    if (/\/pages\/sellers\/(sellerdashboard|sellershopprofile)\.html/.test(pathLow)) return;

    const root = getRootUrl();
    const anchorBefore = actions.querySelector('a[href*="userShops.html"], a[href*="catalog.html"], a[href*="cart.html"]');

    if (!actions.querySelector('a[href*="history.html"]')) {
      const h = document.createElement('a');
      h.href = root + 'pages/history.html';
      h.textContent = 'History';
      if (anchorBefore) actions.insertBefore(h, anchorBefore);
      else actions.appendChild(h);
    }
    if (!actions.querySelector('a[href*="towns.html"]')) {
      const t = document.createElement('a');
      t.href = root + 'pages/towns.html';
      t.textContent = 'Towns';
      if (anchorBefore) actions.insertBefore(t, anchorBefore);
      else actions.appendChild(t);
    }
  }

  // Upgrade History, Towns, Store, Shop, Cart, and Login links with crisp SVG icons & modern styling
  function enhanceNavbarLinks() {
    if (!actions) return;
    injectHeritageNavLinks();

    // Remove any stray heart links
    actions.querySelectorAll('.nav-wish').forEach(el => el.remove());

    actions.querySelectorAll(':scope > a').forEach(a => {
      const href = a.getAttribute('href') || '';
      const txt = a.textContent.trim().toLowerCase();

      // Upgrade Cart link into clean SVG shopping-cart icon + numeric pill badge
      if (/cart\.html/.test(href) && !a.dataset.enhanced) {
        const match = a.textContent.match(/\d+/);
        const initialCount = match ? match[0] : '0';
        a.dataset.enhanced = 'cart';
        a.classList.add('lf-nav-icon-btn', 'lf-nav-cart');
        a.setAttribute('aria-label', 'Shopping Cart');
        a.setAttribute('title', 'Shopping Cart');
        a.innerHTML = `${lfNavIcon('shopping-cart', 19)}<span id="cartCount" class="cart-count lf-cart-badge" data-count="${lfEsc(initialCount)}">${lfEsc(initialCount)}</span>`;
        return;
      }

      // Upgrade History link with book-open SVG icon
      if (/history\.html/.test(href) && !a.dataset.enhanced) {
        a.dataset.enhanced = 'history';
        a.classList.add('lf-nav-pill');
        a.innerHTML = `${lfNavIcon('book-open', 15)}<span>History</span>`;
        return;
      }

      // Upgrade Towns link with compass SVG icon
      if (/towns\.html/.test(href) && !a.dataset.enhanced) {
        a.dataset.enhanced = 'towns';
        a.classList.add('lf-nav-pill');
        a.innerHTML = `${lfNavIcon('compass', 15)}<span>Towns</span>`;
        return;
      }

      // Upgrade Store / All Shops link with store SVG icon
      if ((/userShops\.html/.test(href) || txt === 'store' || txt === 'shops' || txt === 'all shops') && !a.dataset.enhanced) {
        const label = a.textContent.trim();
        a.dataset.enhanced = 'store';
        a.classList.add('lf-nav-pill');
        a.innerHTML = `${lfNavIcon('store', 15)}<span>${lfEsc(label)}</span>`;
        return;
      }

      // Upgrade Shop / Products link with shopping-bag SVG icon
      if ((/catalog\.html/.test(href) || txt === 'shop' || txt === 'products') && !a.dataset.enhanced) {
        const label = a.textContent.trim();
        a.dataset.enhanced = 'shop';
        a.classList.add('lf-nav-pill');
        a.innerHTML = `${lfNavIcon('shopping-bag', 15)}<span>${lfEsc(label)}</span>`;
        return;
      }

      // Upgrade Home link with subtle pill hover
      if (txt === 'home' && !a.classList.contains('navbar__home') && !a.dataset.enhanced) {
        a.dataset.enhanced = 'home';
        a.classList.add('lf-nav-pill');
        a.innerHTML = `${lfNavIcon('home', 15)}<span>Home</span>`;
        return;
      }

      // Upgrade Login button for guests
      if (/login\.html/.test(href) && !a.dataset.enhanced) {
        a.dataset.enhanced = 'login';
        a.classList.add('lf-nav-login-btn');
      }
    });

    // Mark active nav pill cleanly instead of hiding History/Towns/Store/Shop
    const curPath = location.pathname;
    actions.querySelectorAll(':scope > a.lf-nav-pill').forEach(a => {
      try {
        const same = new URL(a.href).pathname === curPath;
        a.classList.toggle('lf-nav-active', same);
        a.classList.remove('navbar__link--hidden');
      } catch {}
    });
  }

  // Keep utility icons (Cart, Bell, Guest Theme Toggle, Avatar Dropdown) neatly grouped on the right
  function arrangeUtilityCluster() {
    if (!actions) return;
    const cartEl    = actions.querySelector('.lf-nav-cart');
    const bellEl    = actions.querySelector('.lf-notif');
    const themeBtn  = actions.querySelector('.lf-guest-theme-btn');
    const profileEl = actions.querySelector('.lf-profile');
    const loginEl   = actions.querySelector('a[data-enhanced="login"]');

    let sep = actions.querySelector('.lf-nav-sep');
    const hasLeftLinks = Array.from(actions.querySelectorAll(':scope > a')).some(a =>
      !a.classList.contains('lf-nav-cart') &&
      a.dataset.enhanced !== 'login' &&
      !a.classList.contains('navbar__link--hidden') &&
      a.style.display !== 'none'
    );
    const hasRightCluster = !!(cartEl || bellEl || themeBtn || profileEl || (loginEl && loginEl.style.display !== 'none'));

    if (hasLeftLinks && hasRightCluster) {
      if (!sep) {
        sep = document.createElement('span');
        sep.className = 'lf-nav-sep';
        sep.setAttribute('aria-hidden', 'true');
      }
      actions.appendChild(sep);
    } else if (sep) {
      sep.remove();
    }

    if (cartEl) actions.appendChild(cartEl);
    if (bellEl) actions.appendChild(bellEl);
    if (themeBtn) actions.appendChild(themeBtn);
    if (profileEl) actions.appendChild(profileEl);
    if (loginEl && loginEl.style.display !== 'none') actions.appendChild(loginEl);
  }

  function updateThemeControls() {
    const isDark = window.LFTheme ? LFTheme.isDark() : false;
    document.querySelectorAll('.lf-theme-switch').forEach(sw => sw.classList.toggle('on', isDark));
    document.querySelectorAll('.lf-profile__theme-icon').forEach(el => {
      el.innerHTML = lfNavIcon(isDark ? 'sun' : 'moon', 17);
    });
    document.querySelectorAll('.lf-guest-theme-btn').forEach(btn => {
      btn.innerHTML = lfNavIcon(isDark ? 'sun' : 'moon', 18);
      btn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    });
  }

  window.addEventListener('lf-theme-change', updateThemeControls);

  async function doSignOut() {
    if (window.LFAPI) { await LFAPI.logout(); return; }
    sessionStorage.removeItem('lagunafinds_user');
    location.href = getLoginUrl();
  }

  function applyNavbarAuth(u) {
    currentAuthUser = (u && (u.loggedIn || u.id)) ? u : null;
    if (!actions) return;

    enhanceNavbarLinks();

    const isLoggedIn = !!currentAuthUser;
    const loginLink = actions.querySelector('a[href*="login.html"], a.navbar__logout, a[data-hidden-by-auth="1"]');
    const legacyAcct = actions.querySelector('.navbar__account');
    if (legacyAcct) legacyAcct.remove();

    const existingProfile = actions.querySelector('.lf-profile');
    const existingGuestTheme = actions.querySelector('.lf-guest-theme-btn');

    if (isLoggedIn) {
      if (existingGuestTheme) existingGuestTheme.remove();
      if (loginLink) {
        loginLink.dataset.hiddenByAuth = '1';
        loginLink.style.display = 'none';
      }

      const initials = getInitials(currentAuthUser);
      const fullName = currentAuthUser.name || [currentAuthUser.first_name, currentAuthUser.last_name].filter(Boolean).join(' ') || currentAuthUser.username || 'Account';
      const email = currentAuthUser.email || '';
      const roleName = currentAuthUser.role_name || '';
      const activeRole = String(currentAuthUser.active_role || currentAuthUser.role || 'buyer').toLowerCase();
      const items = getRoleMenuItems(currentAuthUser);
      const switchTargets = getSwitchAccountTargets(currentAuthUser);
      const isDark = window.LFTheme ? LFTheme.isDark() : false;

      // Dynamic active-role navbar adjustments: Seller/Rider modes stay strictly inside their workspace
      const navLogo = document.querySelector('.navbar__logo');
      const homePill = actions.querySelector('.navbar__home');
      if (activeRole === 'seller' || activeRole === 'rider') {
        if (homePill) homePill.style.display = 'none';
        if (navLogo && window.LFAPI) navLogo.setAttribute('href', LFAPI.postLoginUrl(activeRole));
        // On shared pages like Account Settings or Seller Own Store preview, hide Buyer-only nav links
        actions.querySelectorAll('a[href*="cart.html"], a[href*="history.html"], a[href*="towns.html"], a[href*="userShops.html"], a[href*="catalog.html"]').forEach(a => {
          a.style.display = 'none';
        });
      } else if (activeRole === 'buyer') {
        if (homePill) homePill.style.display = '';
        if (navLogo) navLogo.setAttribute('href', getHomeUrl());
      }

      let wrap = existingProfile;
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'lf-profile';
        actions.appendChild(wrap);
      }

      const switchHtml = switchTargets.length ? `
          <div class="lf-profile__switch-wrap">
            ${switchTargets.map(t => `
              <button type="button" class="lf-profile__switch-btn" data-switch-role="${lfEsc(t.role)}" role="menuitem">
                <span class="lf-profile__switch-icon">${lfNavIcon(t.icon, 16)}</span>
                <span style="min-width:0;flex:1;">
                  <span class="lf-profile__switch-label">${lfEsc(t.label)}</span>
                  <span class="lf-profile__switch-sub">${lfEsc(t.sub)}</span>
                </span>
              </button>`).join('')}
          </div>` : '';

      wrap.innerHTML = `
        <button type="button" class="lf-profile__trigger" aria-haspopup="menu" aria-expanded="false" aria-label="Account menu">
          <span class="lf-profile__avatar">${lfEsc(initials)}<span class="lf-profile__dot" aria-hidden="true"></span></span>
          <span class="lf-profile__chev">${lfNavIcon('chevron-down', 15)}</span>
        </button>
        <div class="lf-profile__panel" role="menu">
          <div class="lf-profile__header">
            <span class="lf-profile__avatar lf-profile__avatar--lg">${lfEsc(initials)}</span>
            <div class="lf-profile__meta">
              <div class="lf-profile__name">${lfEsc(fullName)}</div>
              ${email ? `<div class="lf-profile__email">${lfEsc(email)}</div>` : ''}
              ${roleName ? `<span class="lf-profile__role-tag">${lfEsc(roleName)} Mode</span>` : ''}
            </div>
          </div>
          <div class="lf-profile__list">
            ${items.map(it => `
              <a class="lf-profile__item" role="menuitem" href="${lfEsc(it.href)}">
                ${lfNavIcon(it.icon, 17)}
                <span>${lfEsc(it.label)}</span>
              </a>`).join('')}
          </div>
          ${switchHtml}
          <button type="button" class="lf-profile__theme-row" role="menuitemcheckbox" aria-checked="${isDark}">
            <span class="lf-profile__theme-left">
              <span class="lf-profile__theme-icon">${lfNavIcon(isDark ? 'sun' : 'moon', 17)}</span>
              <span>Dark Mode</span>
            </span>
            <span class="lf-theme-switch ${isDark ? 'on' : ''}"></span>
          </button>
          <div class="lf-profile__footer">
            <button type="button" class="lf-profile__signout" role="menuitem">
              ${lfNavIcon('log-out', 17)}
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      `;

      const trigger = wrap.querySelector('.lf-profile__trigger');
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.lf-notif__panel.open').forEach(p => p.classList.remove('open'));
        const isOpen = wrap.classList.toggle('open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });

      wrap.querySelectorAll('.lf-profile__switch-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const targetRole = btn.dataset.switchRole;
          if (!targetRole || !window.LFAPI) return;
          btn.disabled = true;
          const lbl = btn.querySelector('.lf-profile__switch-label');
          if (lbl) lbl.textContent = 'Switching account…';
          try {
            await LFAPI.switchAccount(targetRole);
          } catch (err) {
            btn.disabled = false;
            if (window.LFModal) {
              LFModal.error(err.message || 'Please try again.', 'Unable to Switch Account');
            }
          }
        });
      });

      const themeRow = wrap.querySelector('.lf-profile__theme-row');
      themeRow.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.LFTheme) {
          const next = LFTheme.toggle();
          themeRow.setAttribute('aria-checked', String(next === 'dark'));
        }
      });

      wrap.querySelector('.lf-profile__signout').addEventListener('click', (e) => {
        e.preventDefault();
        doSignOut();
      });
    } else {
      if (existingProfile) existingProfile.remove();
      const existingBell = actions.querySelector('.lf-notif');
      if (existingBell) existingBell.remove();

      if (loginLink) {
        loginLink.style.display = '';
        delete loginLink.dataset.hiddenByAuth;
        if (loginLink.classList.contains('navbar__logout')) {
          loginLink.classList.remove('navbar__logout');
          loginLink.textContent = 'Login';
          loginLink.href = loginLink.dataset.origHref || getLoginUrl();
        }
      }

      // Guest Moon/Sun dark-mode button right beside Login
      if (!existingGuestTheme) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lf-nav-icon-btn lf-guest-theme-btn';
        btn.addEventListener('click', () => {
          if (window.LFTheme) LFTheme.toggle();
        });
        actions.appendChild(btn);
        updateThemeControls();
      }
    }

    arrangeUtilityCluster();
    if (typeof updateCartBadges === 'function') updateCartBadges();
  }

  document.addEventListener('click', (e) => {
    document.querySelectorAll('.lf-profile.open').forEach(wrap => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove('open');
        const btn = wrap.querySelector('.lf-profile__trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.lf-profile.open').forEach(wrap => {
        wrap.classList.remove('open');
        const btn = wrap.querySelector('.lf-profile__trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  function rebuildMobileMenu() {
    const hamburger = document.querySelector('.navbar__hamburger');
    if (!hamburger || !actions) return;
    const navbar = hamburger.closest('.navbar');
    if (!navbar) return;

    let menu = navbar.querySelector('.navbar__mobile-menu');
    if (!menu) {
      menu = document.createElement('div');
      menu.className = 'navbar__mobile-menu';
      navbar.appendChild(menu);
    }
    menu.innerHTML = '';

    actions.querySelectorAll(':scope > a').forEach(link => {
      if (link.classList.contains('navbar__link--hidden') || link.style.display === 'none') return;
      const a = document.createElement('a');
      a.href = link.getAttribute('href') || '#';
      if (link.classList.contains('lf-nav-cart')) {
        const cnt = link.querySelector('.cart-count')?.textContent || '0';
        a.textContent = `Cart (${cnt})`;
      } else {
        a.textContent = link.textContent.trim() || link.title || 'Link';
      }
      a.addEventListener('click', () => menu.classList.remove('open'));
      menu.appendChild(a);
    });

    const themeLink = document.createElement('a');
    themeLink.href = '#';
    themeLink.textContent = (window.LFTheme && LFTheme.isDark()) ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    themeLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.LFTheme) LFTheme.toggle();
      themeLink.textContent = (window.LFTheme && LFTheme.isDark()) ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    });
    menu.appendChild(themeLink);

    if (currentAuthUser) {
      getRoleMenuItems(currentAuthUser).forEach(it => {
        const a = document.createElement('a');
        a.href = it.href;
        a.textContent = it.label;
        a.addEventListener('click', () => menu.classList.remove('open'));
        menu.appendChild(a);
      });
      getSwitchAccountTargets(currentAuthUser).forEach(t => {
        const sw = document.createElement('a');
        sw.href = '#';
        sw.textContent = t.label;
        sw.style.color = '#15803d';
        sw.style.fontWeight = '700';
        sw.addEventListener('click', async (e) => {
          e.preventDefault();
          menu.classList.remove('open');
          if (window.LFAPI) {
            try { await LFAPI.switchAccount(t.role); } catch (err) {
              if (window.LFModal) LFModal.error(err.message || 'Please try again.', 'Switch Failed');
            }
          }
        });
        menu.appendChild(sw);
      });
      const out = document.createElement('a');
      out.href = '#';
      out.textContent = 'Sign Out';
      out.style.color = '#dc2626';
      out.addEventListener('click', (e) => {
        e.preventDefault();
        menu.classList.remove('open');
        doSignOut();
      });
      menu.appendChild(out);
    }
  }

  window.LFNavRefresh = (u) => {
    applyNavbarAuth(u);
    rebuildMobileMenu();
  };

  // Hide current page link (direct children only; never hide cart icon)
  if (actions) {
    const currentPath = location.pathname;
    actions.querySelectorAll(':scope > a').forEach(a => {
      if (a.classList.contains('navbar__logout') || a.classList.contains('navbar__account')) return;
      if (/cart\.html/.test(a.getAttribute('href') || '')) return;
      try {
        if (new URL(a.href).pathname === currentPath) {
          a.classList.add('navbar__link--hidden');
        }
      } catch {}
    });
  }

  let cachedUser = null;
  try {
    const parsed = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
    if (parsed && parsed.loggedIn) cachedUser = parsed;
  } catch {}
  if (cachedUser && window.LFAPI && !LFAPI.enforceRouteGuard(cachedUser)) return;
  applyNavbarAuth(cachedUser);
  renderShopApplyCtas(cachedUser);

  const hamburger = document.querySelector('.navbar__hamburger');
  const navbar = hamburger ? hamburger.closest('.navbar') : null;
  if (hamburger && actions && navbar) {
    rebuildMobileMenu();
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      const currentMenu = navbar.querySelector('.navbar__mobile-menu');
      if (currentMenu) currentMenu.classList.toggle('open');
      hamburger.classList.toggle('active');
    });
    document.addEventListener('click', (e) => {
      const currentMenu = navbar.querySelector('.navbar__mobile-menu');
      if (currentMenu && !currentMenu.contains(e.target) && !hamburger.contains(e.target)) {
        currentMenu.classList.remove('open');
      }
    });
  }

  // Sync live PHP $_SESSION, enforce strict active-role RBAC route guards, and mount DB notification bell
  if (/^https?:$/.test(location.protocol)) {
    ensureApiLoaded(() => {
      if (!window.LFAPI || !LFAPI.available()) return;
      LFAPI.auth.me().then(res => {
        const liveUser = (res && res.ok && res.user) ? res.user : null;
        LFAPI.syncSessionUser(liveUser);
        if (liveUser && !LFAPI.enforceRouteGuard(liveUser)) return;
        applyNavbarAuth(liveUser);
        renderShopApplyCtas(liveUser);
        if (liveUser && actions) {
          initNotifBell(actions);
          arrangeUtilityCluster();
        }
        rebuildMobileMenu();
        const welcomeEl = document.getElementById('heroWelcome');
        if (welcomeEl) {
          if (liveUser) {
            welcomeEl.textContent = `Welcome back, ${liveUser.first_name || liveUser.name}`;
            welcomeEl.hidden = false;
          } else {
            welcomeEl.hidden = true;
          }
        }
      }).catch(() => {});
    });
  }
});

// ===== BUYER "REGISTER YOUR SHOP" CTA BANNER & MODAL =====
function renderShopApplyCtas(user) {
  const mounts = document.querySelectorAll('[data-shop-cta]');
  if (!mounts.length) return;
  const root = getRootUrl();

  mounts.forEach(el => {
    const mode = el.dataset.shopCta || 'buyer-only';

    // Guest state
    if (!user || (!user.id && !user.loggedIn)) {
      if (mode === 'guest-fallback') {
        el.hidden = false;
        el.innerHTML = `
          <div class="lf-shop-cta">
            <div class="lf-shop-cta__copy">
              <span class="lf-shop-cta__eyebrow">${lfNavIcon('store', 13)} Verified Artisan Marketplace</span>
              <h3 class="lf-shop-cta__title">Are you a local Laguna artisan or shop owner?</h3>
              <p class="lf-shop-cta__desc">Join our verified marketplace and share your authentic Laguna crafts, delicacies, or harvest with buyers across the province.</p>
            </div>
            <a href="${root}pages/auth/register.html?role=seller" class="lf-shop-cta__btn">
              ${lfNavIcon('store', 16)} Register your shop
            </a>
          </div>`;
      } else {
        el.innerHTML = '';
        el.hidden = true;
      }
      return;
    }

    const active = String(user.active_role || user.role || 'buyer').toLowerCase();
    const roles = Array.isArray(user.roles) ? user.roles.map(r => String(r).toLowerCase()) : [active];
    const sellerStatus = String(user.seller_status || 'none').toLowerCase();

    // STRICT RESTRICTION: Hide completely for Admins, Riders, and already-verified Sellers
    if (
      active !== 'buyer' ||
      roles.includes('admin') ||
      roles.includes('rider') ||
      roles.includes('seller') ||
      sellerStatus === 'verified'
    ) {
      el.innerHTML = '';
      el.hidden = true;
      return;
    }

    el.hidden = false;
    if (sellerStatus === 'pending') {
      const shopLabel = user.shop_name ? `"${lfEsc(user.shop_name)}"` : 'your shop';
      el.innerHTML = `
        <div class="lf-shop-cta lf-shop-cta--pending">
          <div class="lf-shop-cta__copy">
            <span class="lf-shop-cta__eyebrow">${lfNavIcon('clock', 13)} Shop Verification Pending</span>
            <h3 class="lf-shop-cta__title">Your application for ${shopLabel} is under review</h3>
            <p class="lf-shop-cta__desc">An Admin is reviewing your local Laguna shop details. Once approved, you'll automatically unlock <strong>Switch to Seller Account</strong> in your profile menu.</p>
          </div>
          <span class="lf-shop-cta__status-pill">${lfNavIcon('clock', 15)} Pending Admin Approval</span>
        </div>`;
      return;
    }

    const rejectedNote = sellerStatus === 'rejected'
      ? '<p class="lf-shop-cta__desc" style="color:#fde68a;margin-top:6px;">Your previous shop application was declined. You may update your shop details and submit again.</p>'
      : '';

    el.innerHTML = `
      <div class="lf-shop-cta">
        <div class="lf-shop-cta__copy">
          <span class="lf-shop-cta__eyebrow">${lfNavIcon('store', 13)} Sell on LagunaFinds</span>
          <h3 class="lf-shop-cta__title">Are you a local Laguna artisan or shop owner? Join our verified marketplace.</h3>
          <p class="lf-shop-cta__desc">Apply once from your Buyer account. After Admin verification, switch seamlessly between Buyer Mode and Seller Mode without logging out.</p>
          ${rejectedNote}
        </div>
        <button type="button" class="lf-shop-cta__btn" data-open-shop-modal>
          ${lfNavIcon('store', 16)} Register your shop
        </button>
      </div>`;

    const btn = el.querySelector('[data-open-shop-modal]');
    if (btn) {
      btn.addEventListener('click', () => openShopRegistrationModal(user));
    }
  });
}

async function openShopRegistrationModal(user) {
  if (!window.LFAPI) return;
  const existing = document.getElementById('lfShopRegisterBackdrop');
  if (existing) existing.remove();

  // Fetch municipalities for dropdown
  let munis = [];
  try {
    const mRes = await LFAPI.municipalities.list();
    if (mRes && mRes.ok) munis = mRes.municipalities || [];
  } catch {}

  const preMuniId = Number(user && user.municipality_id ? user.municipality_id : 0);
  const muniOpts = [
    '<option value="">Select your Laguna town or city…</option>',
    ...munis.map(m => `<option value="${Number(m.id)}"${Number(m.id) === preMuniId ? ' selected' : ''}>${lfEsc(m.name)}</option>`)
  ].join('');

  const backdrop = document.createElement('div');
  backdrop.id = 'lfShopRegisterBackdrop';
  backdrop.className = 'lf-shop-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.innerHTML = `
    <div class="lf-shop-modal">
      <div class="lf-shop-modal__head">
        <div>
          <h3 class="lf-shop-modal__title">Register Your Laguna Shop</h3>
          <p class="lf-shop-modal__sub">Submit your workshop or store details for Admin verification. Once approved, Seller Mode unlocks on your account.</p>
        </div>
        <button type="button" class="lf-shop-modal__close" aria-label="Close modal">${lfNavIcon('x', 18)}</button>
      </div>
      <div class="lf-shop-form__err" id="lfShopApplyErr"></div>
      <form id="lfShopApplyForm">
        <div class="lf-shop-form__group">
          <label class="lf-shop-form__label" for="lfApplyShopName">Shop / Workshop Name *</label>
          <input class="lf-shop-form__input" id="lfApplyShopName" type="text" required maxlength="120" value="${lfEsc(user?.shop_name || '')}" placeholder="e.g., Paete Heritage Woodcrafts" />
        </div>
        <div class="lf-shop-form__grid">
          <div class="lf-shop-form__group">
            <label class="lf-shop-form__label" for="lfApplyMuni">Town / City in Laguna *</label>
            <select class="lf-shop-form__input" id="lfApplyMuni" required>${muniOpts}</select>
          </div>
          <div class="lf-shop-form__group">
            <label class="lf-shop-form__label" for="lfApplyPhone">Contact Phone</label>
            <input class="lf-shop-form__input" id="lfApplyPhone" type="tel" maxlength="20" value="${lfEsc(user?.phone || '')}" placeholder="09XX XXX XXXX" />
          </div>
        </div>
        <div class="lf-shop-form__group">
          <label class="lf-shop-form__label" for="lfApplyPickup">Shop / Rider Pickup Address *</label>
          <input class="lf-shop-form__input" id="lfApplyPickup" type="text" required maxlength="255" placeholder="House/Stall No., Street, Barangay, Town, Laguna" />
        </div>
        <div class="lf-shop-form__group">
          <label class="lf-shop-form__label" for="lfApplyStory">Maker Story / What You Sell</label>
          <textarea class="lf-shop-form__input" id="lfApplyStory" rows="3" maxlength="1000" placeholder="Tell LagunaFinds buyers about your craft, family tradition, or specialty products…"></textarea>
        </div>
        <div class="lf-shop-form__actions">
          <button type="button" class="lf-modal__btn lf-modal__btn--cancel" data-close-shop-modal>Cancel</button>
          <button type="submit" class="lf-modal__btn lf-modal__btn--primary" id="lfApplySubmitBtn">Submit Shop Application</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(backdrop);
  requestAnimationFrame(() => backdrop.classList.add('open'));

  function closeModal() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    backdrop.classList.remove('open');
    document.removeEventListener('keydown', onEsc);
    setTimeout(() => backdrop.remove(), reduce ? 50 : 210);
  }
  function onEsc(e) { if (e.key === 'Escape') closeModal(); }
  document.addEventListener('keydown', onEsc);

  backdrop.querySelector('.lf-shop-modal__close').addEventListener('click', closeModal);
  backdrop.querySelector('[data-close-shop-modal]').addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

  const form = backdrop.querySelector('#lfShopApplyForm');
  const errBox = backdrop.querySelector('#lfShopApplyErr');
  const submitBtn = backdrop.querySelector('#lfApplySubmitBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.style.display = 'none';
    const payload = {
      shop_name: backdrop.querySelector('#lfApplyShopName').value.trim(),
      municipality_id: Number(backdrop.querySelector('#lfApplyMuni').value || 0),
      phone: backdrop.querySelector('#lfApplyPhone').value.trim(),
      pickup_address: backdrop.querySelector('#lfApplyPickup').value.trim(),
      maker_story: backdrop.querySelector('#lfApplyStory').value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';
    try {
      const res = await LFAPI.auth.applySeller(payload);
      if (res && res.ok && res.user) {
        LFAPI.syncSessionUser(res.user);
        renderShopApplyCtas(res.user);
        if (window.LFNavRefresh) window.LFNavRefresh(res.user);
      }
      closeModal();
      if (window.LFModal) {
        LFModal.success(
          (res && res.message) || 'An Admin will review your shop details shortly.',
          'Shop Application Submitted!'
        );
      }
    } catch (err) {
      errBox.textContent = err.message || 'Could not submit shop application.';
      errBox.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Shop Application';
    }
  });
}

function initNotifBell(actions) {
  if (!actions || actions.querySelector('.lf-notif')) return;

  const wrap = document.createElement('span');
  wrap.className = 'lf-notif';
  const bellSvg = lfNavIcon('bell', 19);
  wrap.innerHTML = `
    <button type="button" class="lf-notif__btn" aria-label="Notifications" title="Notifications">${bellSvg}<span class="lf-notif__badge" hidden></span></button>
    <div class="lf-notif__panel">
      <div class="lf-notif__head">Notifications <button type="button" class="lf-notif__markall">Mark all read</button></div>
      <div class="lf-notif__list"></div>
    </div>`;

  const profileWrap = actions.querySelector('.lf-profile');
  if (profileWrap) actions.insertBefore(wrap, profileWrap);
  else actions.appendChild(wrap);

  const badge = wrap.querySelector('.lf-notif__badge');
  const panel = wrap.querySelector('.lf-notif__panel');
  const list  = wrap.querySelector('.lf-notif__list');
  const root  = getRootUrl();
  let initialized = false;
  let maxSeenId = 0;

  function showLiveToast(n) {
    let stack = document.getElementById('lfLiveToastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'lfLiveToastStack';
      stack.className = 'lf-live-toast-stack';
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = 'lf-live-toast';
    el.innerHTML = `
      <div class="lf-live-toast__icon">${lfNavIcon('bell', 16)}</div>
      <div style="flex:1;min-width:0;">
        <div class="lf-live-toast__title">${LFAPI.esc(n.title)}</div>
        <div class="lf-live-toast__body">${LFAPI.esc(n.body)}</div>
      </div>`;
    if (n.link) {
      el.addEventListener('click', () => {
        const href = /^(https?:|\/)/.test(n.link) ? n.link : root + String(n.link).replace(/^\/+/, '');
        location.href = href;
      });
    }
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 5500);
  }

  async function render() {
    try {
      const res = await LFAPI.notifications.list();
      const items = res.ok ? (res.items || []) : [];
      const unread = items.filter(n => !n.is_read).length;
      badge.hidden = unread === 0;
      badge.textContent = unread;

      const latestId = items.reduce((m, n) => Math.max(m, Number(n.id || 0)), 0);
      if (initialized && latestId > maxSeenId) {
        const fresh = items.filter(n => Number(n.id || 0) > maxSeenId && !n.is_read);
        fresh.slice(0, 2).forEach(showLiveToast);
        window.dispatchEvent(new CustomEvent('lf-live-notif', { detail: { items: fresh } }));
      }
      if (latestId > maxSeenId) maxSeenId = latestId;
      initialized = true;

      list.innerHTML = items.length
        ? items.map(n => {
            const href = n.link ? (/^(https?:|\/)/.test(n.link) ? n.link : root + String(n.link).replace(/^\/+/, '')) : '';
            const tag = href ? 'a' : 'div';
            const attr = href ? ` href="${LFAPI.esc(href)}"` : '';
            return `
              <${tag}${attr} class="lf-notif__item ${n.is_read ? '' : 'unread'}">
                <strong>${LFAPI.esc(n.title)}</strong>
                <span>${LFAPI.esc(n.body)}</span>
                <time>${LFAPI.esc(n.time || '')}</time>
              </${tag}>`;
          }).join('')
        : '<div class="lf-notif__empty">No notifications yet.</div>';
    } catch {
      if (!initialized) {
        badge.hidden = true;
        list.innerHTML = '<div class="lf-notif__empty">No notifications yet.</div>';
      }
    }
  }

  wrap.querySelector('.lf-notif__btn').addEventListener('click', e => {
    e.stopPropagation();
    document.querySelectorAll('.lf-profile.open').forEach(p => {
      p.classList.remove('open');
      const b = p.querySelector('.lf-profile__trigger');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
    const opening = !panel.classList.contains('open');
    panel.classList.toggle('open');
    if (opening) {
      LFAPI.notifications.readAll().catch(() => {});
      setTimeout(render, 250);
    }
  });

  wrap.querySelector('.lf-notif__markall').addEventListener('click', async () => {
    await LFAPI.notifications.readAll().catch(() => {});
    render();
  });

  document.addEventListener('click', e => {
    if (!wrap.contains(e.target)) panel.classList.remove('open');
  });

  render();
  setInterval(() => {
    if (document.visibilityState === 'visible') render();
  }, 2500);
  window.addEventListener('focus', () => render());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
}
