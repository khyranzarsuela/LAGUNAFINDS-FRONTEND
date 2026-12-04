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
