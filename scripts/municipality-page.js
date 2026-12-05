// ===== MUNICIPALITY DETAIL PAGE =====
// Reads ?name=<MunicipalityName> from the URL and populates the page.

// ---- Sample sellers per municipality ----
// In production these will come from the PHP/database layer.
const MUNI_SELLERS = {
  'Paete':      [{ avatar: '🛖', name: "Mang Arturo's Woodcraft",   tagline: '3rd generation carver · Paete, Laguna',         rating: '4.9', products: 48 },
                 { avatar: '🪵', name: "Dela Cruz Wood Arts",        tagline: 'Religious images & decor · Paete, Laguna',      rating: '4.7', products: 23 }],
  'Lumban':     [{ avatar: '🧵', name: "Aling Nena's Embroidery",   tagline: 'Hand-embroidered barong & table linens',         rating: '5.0', products: 31 },
                 { avatar: '👗', name: "Burdang Lumban Atelier",     tagline: 'Filipiniana & wedding gowns · Lumban, Laguna',   rating: '4.8', products: 17 }],
  'Liliw':      [{ avatar: '👟', name: "Liliw Footwear Co.",         tagline: 'Handmade tsinelas & sandals · Liliw, Laguna',    rating: '4.6', products: 55 },
                 { avatar: '🥿', name: "Gat Tayaw Shoes",            tagline: 'Leather shoes & slippers · Liliw, Laguna',      rating: '4.5', products: 38 }],
  'Los Baños':  [{ avatar: '🥧', name: "Nanay's Buko Pie",           tagline: 'Fresh-baked buko pie daily · Los Baños, Laguna', rating: '4.9', products: 12 }],
  'Bay':        [{ avatar: '🍞', name: "Ba-i Bakery",                tagline: 'Traditional monay & local baked goods',          rating: '4.7', products: 20 }],
  'Majayjay':   [{ avatar: '☕', name: "Mt. Banahaw Coffee Farm",    tagline: 'Sun-dried arabica · Majayjay, Laguna',           rating: '4.8', products: 9  }],
  'Pakil':      [{ avatar: '🎄', name: "Pakil Parol House",          tagline: 'Handmade parols & wood crafts · Pakil, Laguna',  rating: '4.6', products: 15 }],
  'Pangil':     [{ avatar: '🧺', name: "Pangil Weavers Coop",        tagline: 'Woven bamboo crafts · Pangil, Laguna',           rating: '4.5', products: 27 }],
  'Pila':       [{ avatar: '🥚', name: "Pila Salted Eggs",           tagline: 'Itlog na maalat & kesong puti · Pila, Laguna',   rating: '4.8', products: 8  }],
  'Calamba':    [{ avatar: '🐟', name: "Calamba Fresh Catch",        tagline: 'Bangus & freshwater fish · Calamba, Laguna',     rating: '4.6', products: 14 }],
  'Calauan':    [{ avatar: '🍍', name: "Calauan Pinya Farm",         tagline: 'Pineapple products & atchara · Calauan, Laguna', rating: '4.7', products: 11 }],
  'Santa Cruz': [{ avatar: '🧀', name: "Sta. Cruz Kesong Puti",      tagline: 'Fresh kesong puti & bibingka',                   rating: '4.8', products: 10 }],
  'Nagcarlan':  [{ avatar: '🍚', name: "Nagcarlan Kakanin Haus",     tagline: 'Local kakanin & rice products',                  rating: '4.5', products: 16 }],
  'Luisiana':   [{ avatar: '👜', name: "Luisiana Pandan Crafts",     tagline: 'Bayong, banig & pandan bags · Luisiana, Laguna', rating: '4.7', products: 22 }],
  'Cavinti':    [{ avatar: '🎩', name: "Cavinti Sambalilo Weavers",  tagline: 'Handwoven hats & pandan mats',                   rating: '4.6', products: 13 }],
  'Famy':       [{ avatar: '🎋', name: "Famy Kawayan Crafts",        tagline: 'Bamboo baskets, fans & salakot',                 rating: '4.5', products: 19 }],
  'Kalayaan':   [{ avatar: '🍰', name: "Kalayaan Cassava Sweets",    tagline: 'Cassava cake, chips & suman',                    rating: '4.6', products: 7  }],
  'Pagsanjan':  [{ avatar: '🛶', name: "Pagsanjan Banig Weavers",    tagline: 'Handwoven banig mats · Pagsanjan, Laguna',       rating: '4.7', products: 11 }],
  'Mabitac':    [{ avatar: '🪑', name: "Mabitac Rattan Works",       tagline: 'Rattan furniture & abaca crafts',                rating: '4.5', products: 14 }],
  'Magdalena':  [{ avatar: '🎍', name: "Magdalena Bamboo Studio",    tagline: 'Bamboo decor, baskets & accessories',            rating: '4.6', products: 18 }],
  'Rizal':      [{ avatar: '🍬', name: "Rizal Sweet Delights",       tagline: 'Meringue, lanzones & local sweets',              rating: '4.7', products: 9  }],
  'Victoria':   [{ avatar: '🦆', name: "Victoria Duck Farm",         tagline: 'Balut, itlog na pula & kinulob na itik',         rating: '4.8', products: 6  }],
  'Siniloan':   [{ avatar: '🍮', name: "Siniloan Native Kitchen",    tagline: 'Ginataang bayuko & native delicacies',           rating: '4.5', products: 12 }],
  'Alaminos':   [{ avatar: '🍡', name: "Alaminos Kakanin House",     tagline: 'Espasol, rice cakes & kakanin',                  rating: '4.6', products: 15 }],
  'Cabuyao':    [{ avatar: '🏭', name: "Cabuyao Food Products",      tagline: 'Processed foods & local delicacies',             rating: '4.4', products: 21 }],
  'San Pablo':  [{ avatar: '🪑', name: "San Pablo Furniture Hub",    tagline: 'Quality furniture · San Pablo, Laguna',          rating: '4.5', products: 33 }],
  'San Pedro':  [{ avatar: '☕', name: "San Pedro Coffee Co.",        tagline: 'Coffee & agri products · San Pedro, Laguna',    rating: '4.6', products: 10 }],
  'Santa Rosa': [{ avatar: '👞', name: "Santa Rosa Footwear",        tagline: 'Footwear & furniture · Santa Rosa, Laguna',     rating: '4.5', products: 42 }],
  'Biñan':      [{ avatar: '🛋', name: "Biñan Furniture Craft",      tagline: 'Furniture & handicrafts · Biñan, Laguna',        rating: '4.6', products: 29 }],
};

(function () {
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get('name') || '';

  // Find the matching municipality (case-insensitive)
  const muni = LAGUNA_MUNICIPALITIES.find(
    m => m.name.toLowerCase() === rawName.toLowerCase()
  );

  if (!muni) {
    // Municipality not found — redirect home
    window.location.replace('../index.html#municipalities');
    return;
  }

  // Sorted index to get the correct gradient
  const sorted = [...LAGUNA_MUNICIPALITIES].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  );
  const idx = sorted.findIndex(m => m.name === muni.name);
  const gradient = MUNI_GRADIENTS[idx % MUNI_GRADIENTS.length];

  // ---- Page title ----
  document.title = `${muni.name} — LagunaFinds`;

  // ---- Hero ----
  const heroVisual = document.getElementById('muniHeroVisual');
  if (heroVisual) heroVisual.style.background = gradient;

  const heroInitial = document.getElementById('muniHeroInitial');
  if (heroInitial) heroInitial.textContent = muni.name.charAt(0).toUpperCase();

  const heroName = document.getElementById('muniHeroName');
  if (heroName) heroName.textContent = muni.name;

  const heroProduct = document.getElementById('muniHeroProduct');
  if (heroProduct) heroProduct.textContent = muni.product;

  // ---- History ----
  const articleTitle = document.getElementById('muniArticleTitle');
  if (articleTitle) articleTitle.textContent = muni.name;

  const historyEl = document.getElementById('muniHistory');
  if (historyEl) historyEl.textContent = muni.history || '';

  // ---- Local Sellers ----
  const sellersName = document.getElementById('muniSellersName');
  if (sellersName) sellersName.textContent = muni.name;

  const sellersGrid = document.getElementById('muniSellersGrid');
  if (sellersGrid) {
    const sellers = MUNI_SELLERS[muni.name] || [];
    if (sellers.length === 0) {
      sellersGrid.innerHTML = `<p class="muni-sellers__empty">No registered sellers yet for this municipality.</p>`;
    } else {
      sellersGrid.innerHTML = sellers.map(s => `
        <div class="muni-seller-card">
          <div class="muni-seller-card__avatar">${s.avatar}</div>
          <div class="muni-seller-card__info">
            <div class="muni-seller-card__name">${escapeHtml(s.name)}</div>
            <div class="muni-seller-card__tagline">${escapeHtml(s.tagline)}</div>
            <div class="muni-seller-card__meta">
              <span class="muni-seller-card__rating">★ ${s.rating}</span>
              <span class="muni-seller-card__products">${s.products} products</span>
            </div>
          </div>
          <a href="sellers/shop.html?municipality=${encodeURIComponent(muni.name)}" class="muni-seller-card__btn">View Shop →</a>
        </div>
      `).join('');
    }
  }

  // ---- Other municipalities (excludes current) ----
  const othersGrid = document.getElementById('muniOthersGrid');
  if (othersGrid) {
    const others = sorted.filter(m => m.name !== muni.name);
    othersGrid.innerHTML = others.map((m, i) => {
      const oIdx = sorted.findIndex(s => s.name === m.name);
      const oGrad = MUNI_GRADIENTS[oIdx % MUNI_GRADIENTS.length];
      return `
        <a class="muni-card"
           href="municipality.html?name=${encodeURIComponent(m.name)}"
           style="background: ${oGrad};"
           title="${escapeHtml(m.name)}">
          <div class="muni-card__overlay"></div>
          <div class="muni-card__info">
            <div class="muni-card__name">${escapeHtml(m.name)}</div>
            <div class="muni-card__product">${escapeHtml(m.product)}</div>
          </div>
        </a>
      `;
    }).join('');
  }
})();
