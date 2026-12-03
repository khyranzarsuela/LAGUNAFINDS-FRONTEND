// ===== LAGUNA MUNICIPALITIES DATA =====
// Shared dataset — keep in sync with database/schema.sql (municipalities table)
const LAGUNA_MUNICIPALITIES = [
  {
    name: 'Alaminos',
    product: 'Kakanin / Espasol',
    products: ['Espasol', 'Rice Cakes', 'Kakanin'],
    history: 'Alaminos is a municipality in northern Laguna along the Maharlika Highway corridor, known for its agricultural lands and coconut groves. The town grew around farming and food processing traditions passed down through generations of local families.'
  },
  {
    name: 'Biñan',
    product: 'Furniture & Handicrafts',
    products: ['Furniture', 'Handicrafts', 'Local Delicacies'],
    history: 'Biñan is one of Laguna\'s thriving urban centers, historically known as the "Home of Heroes" for revolutionary hero Elias Marcelo. The town has grown from a rural community into a major residential and commercial area with a large furniture and handicraft industry.'
  },
  {
    name: 'Bay',
    product: 'Monay Ba-i',
    products: ['Monay Ba-i Bread', 'Buko Pie', 'Local Baked Goods'],
    history: 'Bay, pronounced "Ba-i," is a municipality on the shores of Laguna de Bay. Its community has long supported traditional baking traditions and lakeside agriculture, with local bakeries preserving recipes passed down through generations.'
  },
  {
    name: 'Calamba',
    product: 'Coffee & Freshwater Fish',
    products: ['Coffee', 'Bangus', 'Local Delicacies'],
    history: 'Calamba is one of Laguna\'s oldest and largest cities, named after the kalambá (swamp laurel) trees that once covered the area. It is the birthplace of national hero Apolinario Mabini and a center of education and commerce.'
  },
  {
    name: 'Calauan',
    product: 'Pineapple Products',
    products: ['Piñatuyo', 'Piñachampoy', 'Piñapie', 'Piña Putoseko', 'Piñube', 'Piña Atchara'],
    history: 'Calauan is a lakeside municipality in southern Laguna, recognized as the "Pineapple Capital of Laguna" for its sweet pineapple farms. The town celebrates its agricultural heritage through the vibrant Pinya Festival.'
  },
  {
    name: 'Cabuyao',
    product: 'Fish & Food Products',
    products: ['Fresh Fish', 'Local Delicacies', 'Processed Foods'],
    history: 'Cabuyao is a highly urbanized city in Laguna and one of the province\'s major industrial and commercial centers, situated along the South Luzon Expressway corridor.'
  },
  {
    name: 'Cavinti',
    product: 'Sambalilo & Pandan Handicrafts',
    products: ['Sambalilo Hats', 'Pandan Mats', 'Woven Baskets'],
    history: 'Cavinti is a municipality in eastern Laguna nestled between the Sierra Madre foothills and Laguna de Bay, home to the Caliraya and Sampaloc lake resorts. The town is known for its pandan weaving tradition and the Sambalilo Festival.'
  },
  {
    name: 'Famy',
    product: 'Bamboo Handicrafts',
    products: ['Salakot', 'Bilao', 'Baskets', 'Fans (Pamaypay)'],
    history: 'Famy became an independent municipality in 1910. Its residents had long practiced bamboo weaving for household products before the town\'s formal establishment, and today it celebrates this craft heritage through the Kawayan Festival.'
  },
  {
    name: 'Kalayaan',
    product: 'Kamoteng Kahoy (Cassava)',
    products: ['Cassava Cake', 'Cassava Suman', 'Cassava Chips'],
    history: 'Kalayaan is a municipality in eastern Laguna whose economy is closely tied to cassava farming. The town established the Kamoteng Kahoy Festival in 2012, introducing around 50 different ways of preparing cassava, to celebrate its signature crop and agricultural heritage.'
  },
  {
    name: 'Liliw',
    product: 'Footwear / Tsinelas',
    products: ['Handmade Slippers', 'Sandals', 'Leather Shoes'],
    history: 'Liliw is a municipality in southern Laguna whose footwear industry began in 1931 when Casiano Pisueña crafted slippers from tistis and tire rubber. By 1965, Gat Tayaw had become an established footwear trading center, earning Liliw the title "Shoe Capital of Southern Luzon."'
  },
  {
    name: 'Los Baños',
    product: 'Buko Pie',
    products: ['Buko Pie', 'Espasol', 'Fresh Tilapia'],
    history: 'Los Baños is a municipality famous for its hot springs, which gave the town its name ("bath" in Spanish). It hosts the University of the Philippines Los Baños and serves as a major ecotourism and research center.'
  },
  {
    name: 'Luisiana',
    product: 'Pandan Handicrafts',
    products: ['Bayong', 'Banig', 'Pandan Hats', 'Handbags', 'Baskets'],
    history: 'Luisiana is a municipality in eastern Laguna, widely known for its pandan weaving communities. For generations, residents have practiced paglalala — the traditional art of weaving dried pandan leaves — supporting many local families and preserving the town\'s cultural heritage.'
  },
  {
    name: 'Lumban',
    product: 'Embroidery / Burdang Lumban',
    products: ['Barong Tagalog', 'Filipiniana Dresses', 'Terno', 'Wedding Gowns', 'Tablecloths'],
    history: 'Lumban is one of Laguna\'s oldest towns, founded during the early Spanish colonial period. It became famous for Burdang Lumban hand embroidery, earning the title "Embroidery Capital of the Philippines."'
  },
  {
    name: 'Mabitac',
    product: 'Rattan & Natural Fiber Crafts',
    products: ['Bubo (Fish Traps)', 'Rattan Furniture', 'Abaca Products', 'Toothpicks'],
    history: 'Mabitac is a municipality in eastern Laguna whose craftspeople work with rattan, abaca, and other natural fibers, sustaining traditional handicraft livelihoods passed down through the community.'
  },
  {
    name: 'Magdalena',
    product: 'Bamboo Handicrafts',
    products: ['Bamboo Baskets', 'Furniture', 'Decorations', 'Accessories'],
    history: 'Magdalena is a municipality in Laguna\'s agricultural highlands where bamboo craftsmanship supports local livelihoods and preserves traditional crafting skills.'
  },
  {
    name: 'Majayjay',
    product: 'Mountain Coffee',
    products: ['Arabica Coffee', 'Citrus Fruits'],
    history: 'Majayjay is a municipality nestled in the foothills of Mt. Banahaw, known for its cool highland climate, waterfalls, and coffee farms. Its volcanic soil produces distinctive arabica coffee tended by small-scale farmers.'
  },
  {
    name: 'Nagcarlan',
    product: 'Underground Cemetery & Local Delicacies',
    products: ['Local Kakanin', 'Rice', 'Agricultural Products'],
    history: 'Nagcarlan is a municipality in southern Laguna home to the Underground Cemetery, a Spanish-era burial site built into a hillside. The town\'s quiet agricultural communities surround this historic landmark.'
  },
  {
    name: 'Paete',
    product: 'Woodcarving & Papier-Mâché',
    products: ['Wooden Figures', 'Religious Images', 'Souvenirs'],
    history: 'Paete is one of Laguna\'s oldest towns, located along the shore of Laguna de Bay. Its woodcarving tradition began during the Spanish colonial era and earned the town the title "Carving Capital of the Philippines."'
  },
  {
    name: 'Pagsanjan',
    product: 'Banig Mats & Handicrafts',
    products: ['Banig Mats', 'Woven Products', 'Local Delicacies'],
    history: 'Pagsanjan is a municipality in Laguna famous for Pagsanjan Falls, where visitors ride bamboo rafts through a scenic gorge. The town\'s weavers also produce banig mats from indigenous fibers.'
  },
  {
    name: 'Pakil',
    product: 'Kayas Wood Shavings',
    products: ['Kayas', 'Birhen-Birhenan Cookies', 'Kakanin (Espasol, Bibingka, Puto Bumbong)'],
    history: 'Pakil was founded on May 12, 1676, originally a visita of Paete. Tucked between the Sierra Madre and Laguna de Bay, it is home to the kayas wood-shaving craft and the centuries-old Turumba Festival — the longest religious festival in the Philippines.'
  },
  {
    name: 'Pangil',
    product: 'Tinuto & Woven Crafts',
    products: ['Tinuto', 'Yema Cakes', 'Cassava Cakes', 'Sawali', 'Bamboo Crafts'],
    history: 'Pangil is one of the oldest settlements in Laguna, founded on September 8, 1579 by Franciscan missionaries. Known as "Tunay na Bayan ni Maria," it houses a centuries-old stone church and produces woven bamboo crafts.'
  },
  {
    name: 'Pila',
    product: 'Salted Duck Eggs & Kesong Puti',
    products: ['Itlog na Maalat', 'Kesong Puti', 'Bibingka', 'Puto'],
    history: 'Pila, founded in 1578, is one of only five Philippine towns to receive the royal title La Noble Villa de Pila from the Spanish crown. Its colonial plaza and ancestral houses earned it National Historical Landmark status in 2000.'
  },
  {
    name: 'Rizal',
    product: 'Lanzones & Homemade Sweets',
    products: ['Lanzones', 'Rambutan', 'Meringue', 'Walis Tingting', 'Coconut Products'],
    history: 'Rizal was created as a municipality on January 7, 1919 through Executive Order No. 56, named in honor of national hero Dr. José Rizal. It lies in a valley between Mt. Banahaw and Mt. San Cristobal.'
  },
  {
    name: 'San Pablo',
    product: 'Furniture',
    products: ['Furniture', 'Local Delicacies'],
    history: 'San Pablo is one of Laguna\'s oldest cities, founded during the Spanish colonial period. It is known for its furniture industry and its location on the shore of Sampaloc Lake.'
  },
  {
    name: 'San Pedro',
    product: 'Coffee & Agribusiness',
    products: ['Coffee', 'Agricultural Products', 'Local Delicacies'],
    history: 'San Pedro is a municipality bordering Metro Manila, known for its coffee farms and as a major commercial and residential center of Laguna.'
  },
  {
    name: 'Santa Cruz',
    product: 'Kesong Puti',
    products: ['Kesong Puti', 'Bibingka de Macapuno', 'Uraro'],
    history: 'Santa Cruz, founded on September 6, 1602, is the provincial capital of Laguna. Formerly under Lumban\'s jurisdiction, it grew into an important administrative and commercial center along Laguna de Bay.'
  },
  {
    name: 'Santa Rosa',
    product: 'Footwear & Furniture',
    products: ['Footwear', 'Furniture', 'Industrial Products'],
    history: 'Santa Rosa is a component city in Laguna that transformed from an agricultural town into a major industrial center, now known for its footwear and furniture manufacturing.'
  },
  {
    name: 'Siniloan',
    product: 'Ginataang Bayuko & Native Delicacies',
    products: ['Ginataang Bayuko', 'Yapyap Dishes', 'Kalamay', 'Puto', 'Latik'],
    history: 'Siniloan, formerly known as Guiling-Guiling, was reached by Franciscan missionaries in 1583. The town\'s name evolved from the equal division of land among three prominent inhabitants. It is known for its rivers, mountains, and waterfalls like Buruwisan Falls.'
  },
  {
    name: 'Victoria',
    product: 'Duck Products',
    products: ['Kinulob na Itik', 'Itlog na Pula', 'Balut', 'Penoy'],
    history: 'Victoria was established on November 15, 1949 through Executive Order No. 282, named after Victoria Quirino, daughter of President Elpidio Quirino. It is a major duck-raising center celebrated through the annual Itik Festival.'
  }
];

// Cycling gradient palette — shared by cards and the modal visual panel
const MUNI_GRADIENTS = [
  'linear-gradient(135deg, #5a3e28 0%, #8b6240 100%)',
  'linear-gradient(135deg, #2d5c38 0%, #4a8f5e 100%)',
  'linear-gradient(135deg, #c8873a 0%, #e0a85c 100%)',
  'linear-gradient(135deg, #6b3a5a 0%, #9c5e88 100%)',
  'linear-gradient(135deg, #3a4a6b 0%, #5e72a0 100%)',
  'linear-gradient(135deg, #3d2b1f 0%, #7a5240 100%)',
  'linear-gradient(135deg, #1a4a5e 0%, #2d6b4a 100%)',
  'linear-gradient(135deg, #7a3a3a 0%, #a85c5c 100%)'
];

// Render municipality cards into #municipalitiesGrid
function renderMunicipalities() {
  const grid = document.getElementById('municipalitiesGrid');
  if (!grid) return;

  const sorted = [...LAGUNA_MUNICIPALITIES].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  );

  grid.innerHTML = sorted.map((m, i) => `
    <div class="muni-card" data-index="${i}" title="${escapeHtml(m.history)}"
         style="background: ${MUNI_GRADIENTS[i % MUNI_GRADIENTS.length]};">
      <div class="muni-card__overlay"></div>
      <div class="muni-card__info">
        <div class="muni-card__name">${escapeHtml(m.name)}</div>
        <div class="muni-card__product">${escapeHtml(m.product)}</div>
      </div>
    </div>
  `).join('');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ===== MUNICIPALITY DETAIL MODAL =====
const muniModal = document.createElement('div');
muniModal.className = 'muni-modal';
muniModal.setAttribute('role', 'dialog');
muniModal.setAttribute('aria-modal', 'true');
muniModal.innerHTML = `
  <div class="muni-modal__card">
    <button class="muni-modal__close" aria-label="Close">&times;</button>
    <div class="muni-modal__visual" id="muniModalVisual">
      <span class="muni-modal__initial" id="muniModalInitial"></span>
    </div>
    <div class="muni-modal__body">
      <div class="muni-modal__name" id="muniModalName"></div>
      <div class="muni-modal__product" id="muniModalProduct"></div>
      <div class="muni-modal__section-label">Products &amp; Crafts</div>
      <div class="muni-modal__products" id="muniModalProducts"></div>
      <div class="muni-modal__section-label">History &amp; Heritage</div>
      <p class="muni-modal__history" id="muniModalHistory"></p>
    </div>
  </div>`;
document.body.appendChild(muniModal);

function openMuniModal(m, index) {
  document.getElementById('muniModalName').textContent = m.name;
  document.getElementById('muniModalProduct').textContent = m.product;
  document.getElementById('muniModalProducts').innerHTML = (m.products || [])
    .map(p => `<span class="muni-modal__chip">${escapeHtml(p)}</span>`).join('');
  document.getElementById('muniModalHistory').textContent = m.history || '';

  // Left visual panel — gradient matching the card + big initial letter
  const visual = document.getElementById('muniModalVisual');
  const gradient = MUNI_GRADIENTS[(index ?? 0) % MUNI_GRADIENTS.length];
  visual.style.background = gradient;
  document.getElementById('muniModalInitial').textContent = m.name.charAt(0).toUpperCase();

  muniModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeMuniModal() {
  muniModal.classList.remove('open');
  document.body.style.overflow = '';
}

muniModal.querySelector('.muni-modal__close').addEventListener('click', closeMuniModal);
muniModal.addEventListener('click', (e) => {
  if (e.target === muniModal) closeMuniModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMuniModal();
});

// Card click → navigate to municipality detail page
const sortedMunicipalities = [...LAGUNA_MUNICIPALITIES].sort((a, b) =>
  a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
);

// Detect whether we're on the root index or inside /pages/
const isRoot = !window.location.pathname.includes('/pages/');
const muniPagePath = isRoot ? 'pages/municipality.html' : 'municipality.html';

const grid = document.getElementById('municipalitiesGrid');
if (grid) {
  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.muni-card');
    if (!card) return;
    const idx = parseInt(card.dataset.index, 10);
    if (!isNaN(idx) && sortedMunicipalities[idx]) {
      const name = sortedMunicipalities[idx].name;
      window.location.href = `${muniPagePath}?name=${encodeURIComponent(name)}`;
    }
  });
}

renderMunicipalities();
