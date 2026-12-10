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
    'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'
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

function getRoleMenuItems(u) {
  const root = getRootUrl();
  const roleId = Number(u.role_id);
  const settingsUrl = root + 'pages/users/userAccountSettings.html';

  if (roleId === 1) {
    return [
      { label: 'Admin Dashboard', icon: 'bar-chart', href: root + 'pages/admin/adminDashboard.html' },
      { label: 'Account Settings', icon: 'settings', href: settingsUrl }
    ];
  }
  if (roleId === 2) {
    const storeUrl = root + 'pages/sellers/sellerShop.html' + (u.id ? `?id=${encodeURIComponent(u.id)}` : '');
    return [
      { label: 'My Dashboard', icon: 'layout-dashboard', href: root + 'pages/sellers/sellerDashboard.html' },
      { label: 'My Profile', icon: 'user', href: root + 'pages/sellers/sellerShopProfile.html' },
      { label: 'Account Settings', icon: 'settings', href: settingsUrl },
      { label: 'View Store', icon: 'store', href: storeUrl }
    ];
  }
  if (roleId === 4) {
    return [
      { label: 'My Dashboard', icon: 'layout-dashboard', href: root + 'pages/riders/riderDashboard.html' },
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
    { label: 'My Transactions', icon: 'receipt', href: root + 'pages/users/userTransactions.html' },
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
    .navbar.transparent .lf-nav-pill:hover {
      background: rgba(255, 255, 255, 0.16);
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
      transition: background 0.2s ease, transform 0.15s ease;
    }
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
      transition: background 0.2s ease, transform 0.15s ease;
    }
    .lf-nav-login-btn:hover {
      background: var(--color-secondary-hover, #B8FFCC);
      opacity: 1 !important;
      transform: translateY(-1px);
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
      display: none;
      color: #1a2a30;
      text-transform: none;
      letter-spacing: normal;
    }
    .lf-notif__panel.open { display: block; animation: lfDropIn 0.16s ease-out; }
    .lf-notif__head { padding: 13px 16px; font-weight: 700; font-size: 0.86rem; border-bottom: 1px solid rgba(26,74,94,0.08); display: flex; justify-content: space-between; align-items: center; }
    .lf-notif__head button { background: none; border: none; color: var(--color-primary, #1a4a5e); font-size: 0.74rem; cursor: pointer; font-weight: 600; }
    .lf-notif__list { max-height: 310px; overflow-y: auto; }
    .lf-notif__item { padding: 11px 16px; border-bottom: 1px solid rgba(26,74,94,0.05); font-size: 0.8rem; }
    .lf-notif__item.unread { background: #f0f7f2; }
    .lf-notif__item strong { display: block; font-size: 0.82rem; }
    .lf-notif__item span { color: #5a7080; font-size: 0.75rem; display: block; margin-top: 2px; }
    .lf-notif__item time { display: block; color: #9aa8b0; font-size: 0.66rem; margin-top: 3px; }
    .lf-notif__empty { padding: 26px; text-align: center; color: #5a7080; font-size: 0.82rem; }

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
      transition: transform 0.2s ease;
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
      display: none;
      text-transform: none;
      letter-spacing: normal;
      font-family: var(--font-sans, system-ui, sans-serif);
    }
    .lf-profile.open .lf-profile__panel { display: block; animation: lfDropIn 0.16s ease-out; }
    @keyframes lfDropIn {
      from { opacity: 0; transform: translateY(-6px) scale(0.98); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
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

    /* Unified Global Footer */
    .lf-footer {
      background: linear-gradient(180deg, #10242e 0%, #0a171e 100%);
      color: #dce9ef;
      padding: 60px 40px 28px;
      border-top: 1px solid rgba(92, 255, 138, 0.16);
      margin-top: 40px;
    }
    .lf-footer__inner {
      max-width: 1200px;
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
      transition: color 0.18s ease, transform 0.18s ease;
    }
    .lf-footer__links a:hover {
      color: #ffffff;
      transform: translateX(3px);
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
  if (/\/pages\/sellers\/(sellerdashboard|sellershopprofile)\.html/.test(p)) return false;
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
            <li><a href="${root}index.html#municipalities">Municipalities</a></li>
            <li><a href="${root}pages/catalog.html">All Products</a></li>
            <li><a href="${root}pages/users/userShops.html">Local Shops</a></li>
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

  // Upgrade Store, Shop, Cart, and Login links with crisp SVG icons & modern styling
  function enhanceNavbarLinks() {
    if (!actions) return;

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

      // Upgrade Store / All Shops link with store SVG icon
      if ((/userShops\.html/.test(href) || txt === 'store' || txt === 'all shops') && !a.dataset.enhanced) {
        const label = a.textContent.trim();
        a.dataset.enhanced = 'store';
        a.classList.add('lf-nav-pill');
        a.innerHTML = `${lfNavIcon('store', 15)}<span>${lfEsc(label)}</span>`;
        return;
      }

      // Upgrade Shop / Catalog link with shopping-bag SVG icon
      if ((/catalog\.html/.test(href) || txt === 'shop') && !a.dataset.enhanced) {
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
      const items = getRoleMenuItems(currentAuthUser);
      const isDark = window.LFTheme ? LFTheme.isDark() : false;

      let wrap = existingProfile;
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'lf-profile';
        actions.appendChild(wrap);
      }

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
              ${roleName ? `<span class="lf-profile__role-tag">${lfEsc(roleName)}</span>` : ''}
            </div>
          </div>
          <div class="lf-profile__list">
            ${items.map(it => `
              <a class="lf-profile__item" role="menuitem" href="${lfEsc(it.href)}">
                ${lfNavIcon(it.icon, 17)}
                <span>${lfEsc(it.label)}</span>
              </a>`).join('')}
          </div>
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
  applyNavbarAuth(cachedUser);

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

  // Sync live PHP $_SESSION and mount DB notification bell in top-right icon cluster
  if (/^https?:$/.test(location.protocol)) {
    ensureApiLoaded(() => {
      if (!window.LFAPI || !LFAPI.available()) return;
      LFAPI.auth.me().then(res => {
        const liveUser = (res && res.ok && res.user) ? res.user : null;
        LFAPI.syncSessionUser(liveUser);
        applyNavbarAuth(liveUser);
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

  async function render() {
    try {
      const res = await LFAPI.notifications.list();
      const items = res.ok ? (res.items || []) : [];
      const unread = items.filter(n => !n.is_read).length;
      badge.hidden = unread === 0;
      badge.textContent = unread;
      list.innerHTML = items.length
        ? items.map(n => `
            <div class="lf-notif__item ${n.is_read ? '' : 'unread'}">
              <strong>${LFAPI.esc(n.title)}</strong>
              <span>${LFAPI.esc(n.body)}</span>
              <time>${LFAPI.esc(n.time || '')}</time>
            </div>`).join('')
        : '<div class="lf-notif__empty">No notifications yet.</div>';
    } catch {
      badge.hidden = true;
      list.innerHTML = '<div class="lf-notif__empty">No notifications yet.</div>';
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
}
