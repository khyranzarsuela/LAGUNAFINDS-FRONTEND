// ===== NAVBAR: transparent over hero, solid on scroll =====
const navbar = document.getElementById('navbar');

function updateNavbar() {
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.classList.remove('transparent');
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
    navbar.classList.add('transparent');
  }
}

if (navbar) {
  window.addEventListener('scroll', updateNavbar);
  updateNavbar(); // run on load
}


// ===== HERO: welcome greeting for logged-in users =====
(function showWelcome() {
  const el = document.getElementById('heroWelcome');
  if (!el) return;
  try {
    const user = JSON.parse(sessionStorage.getItem('lagunafinds_user') || 'null');
    if (user && user.loggedIn) {
      el.textContent = `Welcome, ${user.name || user.email}!`;
      el.hidden = false;
    }
  } catch { /* not logged in */ }
})();


// ===== HERO: subtle parallax on scroll =====
const heroBg = document.getElementById('heroBg');

window.addEventListener('scroll', () => {
  if (heroBg) {
    const scrollY = window.scrollY;
    const photo = heroBg.querySelector('.hero__photo');
    if (photo) {
      photo.style.transform = `translateY(${scrollY * 0.25}px) scale(1.05)`;
    } else {
      heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
    }
  }
});


// ===== SMOOTH SCROLL for anchor links =====
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


// ===== MUNICIPALITY CARDS: click to filter products (placeholder) =====
document.querySelectorAll('.muni-card').forEach(card => {
  card.addEventListener('click', () => {
    const muniName = card.querySelector('.muni-card__name')?.textContent;
    if (muniName) {
      // Scroll to products section
      const productsSection = document.getElementById('products');
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
      }
      // TODO: filter products by municipality when backend is connected
      console.log(`Filtering products for: ${muniName}`);
    }
  });
});


// ===== PRODUCT CARDS: add to cart =====
document.querySelectorAll('.product-card__quick-add').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const card = btn.closest('.product-card');
    const name = card.querySelector('.product-card__name')?.textContent?.trim();
    const town = card.querySelector('.product-card__municipality')?.textContent?.trim();
    const priceText = card.querySelector('.product-card__price')?.textContent || '';
    const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
    const imgWrap = card.querySelector('.product-card__img-wrap');
    const img = imgWrap ? imgWrap.style.background : '';

    if (name) {
      addToCart({ name, town: town || '', price, img });
    }

    // Visual feedback
    btn.textContent = 'Added ✓';
    btn.style.background = 'rgba(59, 110, 69, 0.9)';

    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.style.background = '';
    }, 1500);
  });
});


// ===== NEWSLETTER FORM =====
const newsletterForm = document.querySelector('.newsletter__form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('.newsletter__input');
    const email = input?.value.trim();

    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }

    // TODO: send to backend
    alert(`Thank you! We'll keep ${email} in the loop.`);
    if (input) input.value = '';
  });
}


// ===== HERO CHAT BUBBLE =====
const chatBubble = document.querySelector('.hero__chat');
if (chatBubble) {
  chatBubble.addEventListener('click', () => {
    alert('Live chat coming soon! For now, reach us at lagunafinds@email.com');
  });
}
