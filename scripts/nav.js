// ===== MOBILE NAV MENU + HOME BUTTON (shared across all pages) =====
// - Adds a "← Home" button to .navbar__actions on inner pages
// - Wires any .navbar__hamburger to a dropdown built from .navbar__actions links.

// Resolve the relative path back to index.html from any page depth
function getHomeUrl() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return '../index.html';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1; // exclude filename
  return '../'.repeat(dirsBelowPages + 1) + 'index.html';
}

// Resolve the path to the project root from any page depth
function getRootUrl() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return ''; // already at root (index.html)
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1;
  return '../'.repeat(dirsBelowPages + 1);
}
function getLoginUrl() {
  const m = location.pathname.match(/^(.*\/)?pages\//);
  if (!m) return 'pages/auth/login.html';
  const afterPages = location.pathname.slice(m[0].length);
  const dirsBelowPages = afterPages.split('/').length - 1; // exclude filename
  return '../'.repeat(dirsBelowPages) + 'auth/login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const actions = document.querySelector('.navbar__actions');
  const isHome = /index\.html$/.test(location.pathname) || location.pathname.endsWith('/');

  // "← Home" button on inner pages (also picked up by the mobile menu below)
  if (!isHome && actions && !actions.querySelector('.navbar__home')) {
    const home = document.createElement('a');
    home.href = getHomeUrl();
    home.className = 'navbar__home';
    home.textContent = '← Home';
    actions.insertBefore(home, actions.firstChild);
  }

  // If logged in, swap the "Login" link for a "Logout" button and
  // move it to the far right (after Cart)
  if (actions) {
    const loggedIn = (() => {
      try {
        const u = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
        return !!(u && u.loggedIn);
      } catch { return false; }
    })();

    if (loggedIn) {
      const loginLink = actions.querySelector('a[href*="login.html"]');
      const cartLink = actions.querySelector('a[href*="cart.html"]');

      // Add "My Account" link pointing to the correct dashboard
      if (!actions.querySelector('.navbar__account')) {
        try {
          const u = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');

          // getRootUrl() gives the path back to the project root from anywhere
          const root = getRootUrl();
          const roleUrls = {
            buyer:  root + 'pages/users/userDashboard.html',
            seller: root + 'pages/sellers/sellerDashboard.html',
            rider:  root + 'pages/riders/riderDashboard.html',
            admin:  root + 'pages/admin/dashboard.html'
          };

          const acct = document.createElement('a');
          acct.href = roleUrls[u.role] || roleUrls.buyer;
          acct.className = 'navbar__account';
          acct.textContent = 'My Account';
          if (loginLink) actions.insertBefore(acct, loginLink);
          else if (cartLink) actions.insertBefore(acct, cartLink);
          else actions.appendChild(acct);
        } catch { /* not logged in */ }
      }

      if (loginLink) {
        loginLink.textContent = 'Logout';
        loginLink.removeAttribute('href');
        loginLink.href = '#';
        loginLink.classList.add('navbar__logout');
        loginLink.addEventListener('click', (e) => {
          e.preventDefault();
          sessionStorage.removeItem('lagunafinds_user');
          location.href = getLoginUrl();
        });
        // Swap placement: Logout goes after Cart (rightmost)
        if (cartLink) actions.appendChild(loginLink);
      }
    }
  }

  // Hide nav links that point to the current page (e.g. no "Explore" on catalog)
  if (actions) {
    const currentPath = location.pathname;
    actions.querySelectorAll('a').forEach(a => {
      if (a.classList.contains('navbar__logout')) return;
      if (a.classList.contains('navbar__account')) return;
      if (a.id === 'navDash') return;
      try {
        if (new URL(a.href).pathname === currentPath) {
          a.classList.add('navbar__link--hidden');
        }
      } catch { /* ignore invalid hrefs like "#" */ }
    });
  }

  const hamburger = document.querySelector('.navbar__hamburger');
  if (!hamburger) return;

  // Use existing menu element, or build one from the desktop actions
  let menu = document.querySelector('.navbar__mobile-menu');
  const navbar = hamburger.closest('.navbar');

  if (!menu && actions && navbar) {
    menu = document.createElement('div');
    menu.className = 'navbar__mobile-menu';
    actions.querySelectorAll('a').forEach(link => {
      if (link.classList.contains('navbar__link--hidden')) return;
      const a = document.createElement('a');
      a.href = link.getAttribute('href') || '#';
      a.textContent = link.textContent;
      if (link.classList.contains('navbar__logout')) {
        a.classList.add('navbar__logout');
        a.addEventListener('click', (e) => {
          e.preventDefault();
          sessionStorage.removeItem('lagunafinds_user');
          location.href = getLoginUrl();
        });
      }
      menu.appendChild(a);
    });
    navbar.appendChild(menu);
  }

  if (!menu) return;

  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
    hamburger.classList.toggle('active');
  });

  // Close when a link is tapped or clicking outside
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => menu.classList.remove('open'));
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
      menu.classList.remove('open');
    }
  });
});

// ===== NOTIFICATION BELL (mock, role-aware) =====
document.addEventListener('DOMContentLoaded', () => {
  const actions = document.querySelector('.navbar__actions');
  if (!actions || actions.querySelector('.lf-notif')) return;

  // Load api.js + mock-store.js on demand (http mode lang para sa API)
  const needApi = /^https?:$/.test(location.protocol) && typeof LFAPI === 'undefined';
  const needLF = typeof LF === 'undefined';

  if (needApi || needLF) {
    let pending = (needApi ? 1 : 0) + (needLF ? 1 : 0);
    const done = () => { if (--pending === 0) initNotifBell(actions); };
    if (needApi) {
      const s = document.createElement('script');
      s.src = getRootUrl() + 'scripts/api.js';
      s.onload = done; s.onerror = done;
      document.head.appendChild(s);
    }
    if (needLF) {
      const s = document.createElement('script');
      s.src = getRootUrl() + 'scripts/mock-store.js';
      s.onload = done; s.onerror = done;
      document.head.appendChild(s);
    }
    return;
  }
  initNotifBell(actions);
});

function initNotifBell(actions) {
  if (typeof LF === 'undefined' || actions.querySelector('.lf-notif')) return;

  // Inject bell styles once
  if (!document.getElementById('lfNotifStyle')) {
    const st = document.createElement('style');
    st.id = 'lfNotifStyle';
    st.textContent = `
      .lf-notif { position: relative; }
      .lf-notif__btn {
        background: none; border: none; font-size: 1.15rem; cursor: pointer;
        position: relative; padding: 4px; line-height: 1;
      }
      .lf-notif__badge {
        position: absolute; top: -4px; right: -6px; background: #d64545; color: #fff;
        font-size: 0.6rem; font-weight: 700; min-width: 16px; height: 16px;
        border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 0 4px;
      }
      .lf-notif__panel {
        position: absolute; right: 0; top: calc(100% + 10px); width: 300px; max-width: 86vw;
        background: #fff; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.18);
        border: 1px solid rgba(26,74,94,0.1); z-index: 3000; overflow: hidden;
        display: none;
      }
      .lf-notif__panel.open { display: block; }
      .lf-notif__head {
        padding: 12px 16px; font-weight: 700; font-size: 0.85rem;
        border-bottom: 1px solid rgba(26,74,94,0.08); display: flex; justify-content: space-between; align-items: center;
      }
      .lf-notif__head button { background: none; border: none; color: var(--color-primary, #1a4a5e); font-size: 0.72rem; cursor: pointer; font-weight: 600; }
      .lf-notif__list { max-height: 300px; overflow-y: auto; }
      .lf-notif__item { padding: 11px 16px; border-bottom: 1px solid rgba(26,74,94,0.05); font-size: 0.8rem; }
      .lf-notif__item.unread { background: #f0f7f2; }
      .lf-notif__item strong { display: block; font-size: 0.82rem; }
      .lf-notif__item span { color: var(--color-muted, #5a7080); font-size: 0.72rem; }
      .lf-notif__item time { display: block; color: #9aa8b0; font-size: 0.66rem; margin-top: 2px; }
      .lf-notif__empty { padding: 24px; text-align: center; color: var(--color-muted, #5a7080); font-size: 0.82rem; }
    `;
    document.head.appendChild(st);
  }

  // Determine role from mock login session (default buyer)
  let role = 'buyer';
  try {
    const u = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
    if (u && u.role) role = u.role;
  } catch {}

  const wrap = document.createElement('span');
  wrap.className = 'lf-notif';
  wrap.innerHTML = `
    <button class="lf-notif__btn" aria-label="Notifications">🔔<span class="lf-notif__badge" hidden></span></button>
    <div class="lf-notif__panel">
      <div class="lf-notif__head">Notifications <button class="lf-notif__markall">Mark all read</button></div>
      <div class="lf-notif__list"></div>
    </div>`;

  // insert before the wishlist/cart area — after last link is fine
  actions.appendChild(wrap);

  const badge = wrap.querySelector('.lf-notif__badge');
  const panel = wrap.querySelector('.lf-notif__panel');
  const list = wrap.querySelector('.lf-notif__list');

  // Real API notifications kapag naka-login; mock feed kung guest
  let apiMode = false;
  try {
    const u = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
    apiMode = !!(u && u.loggedIn && window.LFAPI && LFAPI.available());
  } catch {}

  async function fetchItems() {
    if (apiMode) {
      try {
        const res = await LFAPI.notifications.list();
        if (res.ok) return res.items.map(n => ({ title: n.title, body: n.body, time: n.time, read: n.is_read }));
      } catch { apiMode = false; }
    }
    return LF.getNotifications(role);
  }

  async function render() {
    const items = await fetchItems();
    const unread = items.filter(n => !n.read).length;
    badge.hidden = unread === 0;
    badge.textContent = unread;
    list.innerHTML = items.length ? items.map(n => `
      <div class="lf-notif__item ${n.read ? '' : 'unread'}">
        <strong>${n.title}</strong>${n.body}<time>${n.time || ''}</time>
      </div>`).join('')
      : '<div class="lf-notif__empty">No notifications yet.</div>';
  }

  wrap.querySelector('.lf-notif__btn').addEventListener('click', e => {
    e.stopPropagation();
    const opening = !panel.classList.contains('open');
    panel.classList.toggle('open');
    if (opening) {
      render();
      if (apiMode) LFAPI.notifications.readAll().catch(() => {});
      else LF.markNotificationsRead(role);
      setTimeout(render, 400);
    }
  });
  wrap.querySelector('.lf-notif__markall').addEventListener('click', () => {
    if (apiMode) LFAPI.notifications.readAll().catch(() => {});
    else LF.markNotificationsRead(role);
    render();
  });
  document.addEventListener('click', e => {
    if (!wrap.contains(e.target)) panel.classList.remove('open');
  });

  render();
});
