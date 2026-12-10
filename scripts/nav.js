// ===== SHARED NAVBAR + LIVE $_SESSION SYNC + ROLE AVATAR DROPDOWN + LIVE NOTIFICATIONS =====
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
    'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'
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

function ensureProfileStyles() {
  if (document.getElementById('lfProfileStyle')) return;
  const st = document.createElement('style');
  st.id = 'lfProfileStyle';
  st.textContent = `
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
    .lf-profile__trigger:hover {
      background: rgba(26, 74, 94, 0.08);
    }
    .navbar.transparent .lf-profile__trigger:hover {
      background: rgba(255, 255, 255, 0.14);
    }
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
    .lf-profile.open .lf-profile__chev {
      transform: rotate(180deg);
      opacity: 1;
    }
    .lf-profile__panel {
      position: absolute;
      right: 0;
      top: calc(100% + 10px);
      width: 268px;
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
    .lf-profile.open .lf-profile__panel {
      display: block;
      animation: lfDropIn 0.16s ease-out;
    }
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
    .lf-profile__avatar--lg {
      width: 44px;
      height: 44px;
      font-size: 0.98rem;
    }
    .lf-profile__meta {
      min-width: 0;
      flex: 1;
    }
    .lf-profile__name {
      font-size: 0.94rem;
      font-weight: 700;
      color: #0f2530;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lf-profile__email {
      font-size: 0.78rem;
      color: #64748b;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lf-profile__role-tag {
      display: inline-block;
      margin-top: 5px;
      font-size: 0.64rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      padding: 2px 8px;
      border-radius: 999px;
      background: #e6fff0;
      color: #15803d;
    }
    .lf-profile__list {
      padding: 8px 0;
    }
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
    .lf-profile__item:hover {
      background: #f1f7f5;
      color: #0f2530 !important;
      opacity: 1 !important;
    }
    .lf-profile__item .lf-svg {
      color: #475569;
      flex-shrink: 0;
    }
    .lf-profile__item:hover .lf-svg {
      color: #1a4a5e;
    }
    .lf-profile__footer {
      border-top: 1px solid rgba(26, 74, 94, 0.08);
      padding: 8px 0;
    }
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
    .lf-profile__signout:hover {
      background: #fef2f2;
    }
    .lf-profile__signout .lf-svg {
      color: #dc2626;
    }
  `;
  document.head.appendChild(st);
}

document.addEventListener('DOMContentLoaded', () => {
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

  async function doSignOut() {
    if (window.LFAPI) { await LFAPI.logout(); return; }
    sessionStorage.removeItem('lagunafinds_user');
    location.href = getLoginUrl();
  }

  function applyNavbarAuth(u) {
    currentAuthUser = (u && (u.loggedIn || u.id)) ? u : null;
    if (!actions) return;

    const isLoggedIn = !!currentAuthUser;
    const loginLink = actions.querySelector('a[href*="login.html"], a.navbar__logout, a[data-hidden-by-auth="1"]');
    const legacyAcct = actions.querySelector('.navbar__account');
    if (legacyAcct) legacyAcct.remove();

    const existingProfile = actions.querySelector('.lf-profile');

    if (isLoggedIn) {
      ensureProfileStyles();

      // Hide separate Login/Logout link because Sign Out lives inside the Avatar Dropdown
      if (loginLink) {
        loginLink.dataset.hiddenByAuth = '1';
        loginLink.style.display = 'none';
      }

      const initials = getInitials(currentAuthUser);
      const fullName = currentAuthUser.name || [currentAuthUser.first_name, currentAuthUser.last_name].filter(Boolean).join(' ') || currentAuthUser.username || 'Account';
      const email = currentAuthUser.email || '';
      const roleName = currentAuthUser.role_name || '';
      const items = getRoleMenuItems(currentAuthUser);

      let wrap = existingProfile;
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'lf-profile';
        actions.appendChild(wrap);
      } else {
        // Keep avatar dropdown as the rightmost control in .navbar__actions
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
        // Close notification panel if open
        document.querySelectorAll('.lf-notif__panel.open').forEach(p => p.classList.remove('open'));
        const isOpen = wrap.classList.toggle('open');
        trigger.setAttribute('aria-expanded', String(isOpen));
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
    }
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

    // Add direct navbar links (excluding hidden links and links inside .lf-profile)
    actions.querySelectorAll(':scope > a').forEach(link => {
      if (link.classList.contains('navbar__link--hidden') || link.style.display === 'none') return;
      const a = document.createElement('a');
      a.href = link.getAttribute('href') || '#';
      a.textContent = link.textContent.trim() || link.title || 'Link';
      a.addEventListener('click', () => menu.classList.remove('open'));
      menu.appendChild(a);
    });

    // Add role-specific profile menu items & Sign Out in mobile drawer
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

  // Expose refresh hook (used by Account Settings after updating name/email)
  window.LFNavRefresh = (u) => {
    applyNavbarAuth(u);
    rebuildMobileMenu();
  };

  // Hide current page link (direct children only)
  if (actions) {
    const currentPath = location.pathname;
    actions.querySelectorAll(':scope > a').forEach(a => {
      if (a.classList.contains('navbar__logout') || a.classList.contains('navbar__account')) return;
      try {
        if (new URL(a.href).pathname === currentPath) {
          a.classList.add('navbar__link--hidden');
        }
      } catch {}
    });
  }

  // Render cached user immediately, then verify live PHP $_SESSION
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

  // Sync live PHP $_SESSION and mount DB notification bell if signed in
  if (/^https?:$/.test(location.protocol)) {
    ensureApiLoaded(() => {
      if (!window.LFAPI || !LFAPI.available()) return;
      LFAPI.auth.me().then(res => {
        const liveUser = (res && res.ok && res.user) ? res.user : null;
        LFAPI.syncSessionUser(liveUser);
        applyNavbarAuth(liveUser);
        if (liveUser && actions) {
          initNotifBell(actions);
        }
        rebuildMobileMenu();
        // Welcome banner on homepage if present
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

  if (!document.getElementById('lfNotifStyle')) {
    const st = document.createElement('style');
    st.id = 'lfNotifStyle';
    st.textContent = `
      .lf-notif { position: relative; display: inline-flex; align-items: center; }
      .lf-notif__btn { background: none; border: none; color: currentColor; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; position: relative; padding: 4px; line-height: 1; }
      .lf-notif__badge { position: absolute; top: -4px; right: -6px; background: #d64545; color: #fff; font-size: 0.6rem; font-weight: 700; min-width: 16px; height: 16px; border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 0 4px; }
      .lf-notif__panel { position: absolute; right: 0; top: calc(100% + 10px); width: 300px; max-width: 86vw; background: #fff; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.18); border: 1px solid rgba(26,74,94,0.1); z-index: 3000; overflow: hidden; display: none; color: #1a2a30; text-transform: none; letter-spacing: normal; }
      .lf-notif__panel.open { display: block; }
      .lf-notif__head { padding: 12px 16px; font-weight: 700; font-size: 0.85rem; border-bottom: 1px solid rgba(26,74,94,0.08); display: flex; justify-content: space-between; align-items: center; }
      .lf-notif__head button { background: none; border: none; color: var(--color-primary, #1a4a5e); font-size: 0.72rem; cursor: pointer; font-weight: 600; }
      .lf-notif__list { max-height: 300px; overflow-y: auto; }
      .lf-notif__item { padding: 11px 16px; border-bottom: 1px solid rgba(26,74,94,0.05); font-size: 0.8rem; }
      .lf-notif__item.unread { background: #f0f7f2; }
      .lf-notif__item strong { display: block; font-size: 0.82rem; }
      .lf-notif__item span { color: #5a7080; font-size: 0.74rem; display: block; }
      .lf-notif__item time { display: block; color: #9aa8b0; font-size: 0.66rem; margin-top: 2px; }
      .lf-notif__empty { padding: 24px; text-align: center; color: #5a7080; font-size: 0.82rem; }
    `;
    document.head.appendChild(st);
  }

  const wrap = document.createElement('span');
  wrap.className = 'lf-notif';
  const bellSvg = lfNavIcon('bell', 18);
  wrap.innerHTML = `
    <button class="lf-notif__btn" aria-label="Notifications">${bellSvg}<span class="lf-notif__badge" hidden></span></button>
    <div class="lf-notif__panel">
      <div class="lf-notif__head">Notifications <button class="lf-notif__markall">Mark all read</button></div>
      <div class="lf-notif__list"></div>
    </div>`;

  // Always insert notification bell right before the Avatar Dropdown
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
    // Close avatar dropdown if open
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
