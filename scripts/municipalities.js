// ===== LAGUNA MUNICIPALITIES DATA =====
// Shared dataset — keep in sync with database/schema.sql (municipalities table)
const LAGUNA_MUNICIPALITIES = [
  {
    name: 'Alaminos',
    product: 'Kakanin / Espasol',
    products: ['Espasol', 'Rice Cakes', 'Kakanin', 'Coconut Products'],
    history: 'Traditional kakanin making and coconut processing are among the earliest culinary traditions of the people of Alaminos, Laguna. Generations of local families and food artisans have preserved the slow-cooked recipe for crafting espasol using the town\'s abundant coconut harvests. They used their culinary skills to toast glutinous rice flour and cook it patiently with fresh coconut milk and sweetened coconut strips, shaping the soft dough into cylinders dusted with toasted rice flour. These treats became a beloved staple in everyday Filipino life, particularly as a sought-after pasalubong for travelers passing along the Maharlika Highway.'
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
    products: ['Monay Ba-i Bread', 'Buko Pie', 'Local Baked Goods', 'Kakanin'],
    history: 'Traditional baking is one of the earliest culinary traditions of the people of Bay (pronounced Ba-i). Long before modern commercial bakeries, local residents were already kneading and baking distinct, dense, and rich loaves of bread. They used their baking skills to create the famous Monay Ba-i, known for its rich flavor, dense crumb, and signature crack down the middle. These breads became a beloved staple in everyday Filipino life, particularly as an accompaniment to morning coffee or local spreads.'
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
    history: 'Pineapple farming and processing are among the earliest agricultural and culinary traditions of the people of Calauan, famously recognized as the "Pineapple Capital of Laguna." Long before modern commercial food processing, local residents were already harvesting and transforming the region\'s abundant, exceptionally sweet pineapples. They used their farming and culinary skills to cultivate rich harvests and craft innovative local delicacies. These products became a beloved staple in everyday Filipino life, particularly as popular regional souvenirs and culinary specialties.'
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
    history: 'Sambalilo weaving is one of the earliest traditional industries of the people of Cavinti, famously recognized for crafting durable, wide-brimmed native headwear from indigenous pandan leaves. Long before modern commercial production, local residents were already harvesting and transforming the abundant pandan foliage flourishing across the municipality\'s lush terrain. They used their artisanal skills to create sturdy straw hats and functional woven goods. These products were important in everyday Filipino life, particularly in protecting farmers, fishers, and outdoor workers from the tropical sun and elements.'
  },
  {
    name: 'Famy',
    product: 'Bamboo Handicrafts',
    products: ['Salakot', 'Bilao', 'Baskets', 'Fans (Pamaypay)'],
    history: 'Bamboo weaving is one of the earliest livelihoods of the people of Famy. Before the town became an independent municipality in 1910, its residents were already making useful household products from locally available bamboo. They used their weaving skills to create bilao, salakot, fans, and baskets. These products were important in everyday Filipino life, particularly in farming and household activities. Over time, bamboo craftsmanship became part of Famy\'s cultural identity.'
  },
  {
    name: 'Kalayaan',
    product: 'Kamoteng Kahoy (Cassava)',
    products: ['Cassava Cake', 'Cassava Suman', 'Cassava Chips'],
    history: 'Kalayaan is a municipality whose local economy is connected to agriculture and the natural resources of its surrounding communities. Farming provides livelihood for residents, with agricultural products contributing to local trade and household income. Cassava has long been an important agricultural crop and food source in Kalayaan. It became so closely associated with the municipality that the town established the Kamoteng Kahoy Festival, first celebrated on March 23, 2012, alongside its Foundation Day. During the festival\'s launch, approximately 50 different ways of preparing cassava were introduced.'
  },
  {
    name: 'Liliw',
    product: 'Footwear / Tsinelas',
    products: ['Handmade Slippers', 'Sandals', 'Leather Shoes'],
    history: 'The footwear industry of Liliw began in 1931, when a resident named Casiano Pisueña became interested in making slippers. He developed his first pair using tistis, a material from the coconut tree, and rubber taken from old tire interiors. He initially experimented by taking apart his own slippers to understand how they were assembled. After successfully producing slippers, he established a footwear business called Dimasira Footwear. Its success encouraged other residents to start their own footwear businesses. During the 1950s, the industry expanded from slipper-making to shoemaking. More footwear shops opened, and in 1965, Gat Tayaw became an established footwear trading center.'
  },
  {
    name: 'Los Baños',
    product: 'Buko Pie',
    products: ['Buko Pie', 'Espasol', 'Fresh Tilapia'],
    history: 'Buko Pie became one of the most recognizable products of Los Baños during the early 1960s. Its development was influenced by the abundance of coconut trees in Laguna. Since young coconuts were readily available, local entrepreneurs found a way to turn this agricultural resource into a delicious pastry. The creation of the famous Original Buko Pie is credited to Nanette Pahud, also known as Apolonia Pahud Risano. Her family established a business that introduced the pastry to locals and travelers. As more visitors traveled to Los Baños, the demand for buko pie increased.'
  },
  {
    name: 'Luisiana',
    product: 'Pandan Handicrafts',
    products: ['Bayong', 'Banig', 'Pandan Hats', 'Handbags', 'Baskets'],
    history: 'Luisiana, Laguna is widely known as the Home of Pandan Handicrafts. For generations, residents have practiced paglalala, the traditional art of weaving dried pandan leaves into useful and decorative products. This craft has become an important source of livelihood for local families and a symbol of the town\'s cultural heritage. Over time, pandan weaving has developed into a variety of handmade products used in everyday life. Local artisans continue to preserve this tradition while creating modern designs.'
  },
  {
    name: 'Lumban',
    product: 'Embroidery / Burdang Lumban',
    products: ['Barong Tagalog', 'Filipiniana Dresses', 'Terno', 'Wedding Gowns', 'Tablecloths'],
    history: 'Lumban, Laguna is famously known as the Embroidery Capital of the Philippines. The town is recognized for its traditional hand-embroidery craftsmanship, locally known as Burdang Lumban. This art has been passed down from generation to generation, showcasing the creativity and patience of local artisans. The embroidery tradition plays an important role in Lumban\'s cultural identity and livelihood. Its products are especially popular for formal occasions, traditional Filipino clothing, and special celebrations.'
  },
  {
    name: 'Mabitac',
    product: 'Rattan & Natural Fiber Crafts',
    products: ['Bubo (Fish Traps)', 'Rattan Furniture', 'Abaca Products', 'Toothpicks'],
    history: 'Mabitac, Laguna is associated with handicrafts made from natural materials such as rattan, abaca, and malapapaya. These materials are used by local craftspeople to create practical household items and other useful products. Traditional craftsmanship helps showcase the resourcefulness and creativity of the community. These locally made products also contribute to livelihood opportunities by transforming natural materials into functional household and everyday items.'
  },
  {
    name: 'Magdalena',
    product: 'Bamboo Handicrafts',
    products: ['Bamboo Baskets', 'Furniture', 'Decorations', 'Accessories'],
    history: 'Magdalena, Laguna is associated with bamboo craftsmanship and the production of handmade bamboo items. Bamboo is a versatile natural material that can be shaped and crafted into useful household products and decorative accessories. This traditional craft reflects the creativity of local artisans and the importance of utilizing locally available natural resources. Bamboo craftsmanship also contributes to the growing handicraft industry in Laguna.'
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
    history: 'Pakil is a fifth-class municipality in the eastern part of Laguna, nestled between the Sierra Madre mountain range and Laguna de Bay. Founded on May 12, 1676 (originally spelled Paquil after its pre-colonial chieftain, Gat Paquil), it was formerly a visita under the jurisdiction of neighboring Paete before gaining status as an independent town. The town developed through agriculture, fishing, and folk craftsmanship because of its unique geography spanning both sides of Laguna de Bay. It is widely recognized for its traditional kayas wood-shaving art and the centuries-old Turumba Festival, the longest religious festival in the Philippines.'
  },
  {
    name: 'Pangil',
    product: 'Tinuto & Woven Crafts',
    products: ['Tinuto', 'Yema Cakes', 'Cassava Cakes', 'Sawali', 'Bamboo Crafts'],
    history: 'Pangil is a fourth-class municipality in eastern Laguna, nestled between the foothills of the Sierra Madre mountain range and the eastern shore of Laguna de Bay. Founded on September 8, 1579, by Franciscan friars Juan de Plasencia and Diego de Oropesa (named after pre-colonial chieftain Gat Pangil), it is one of the oldest settlements in Laguna, with archaeological discoveries of 12th-century Ming and Sung Dynasty artifacts showing early trade before serving as a Spanish evangelization base in 1578. The town developed through agriculture, fishing, bamboo weaving, and highland ecotourism. Known as "Tunay na Bayan ni Maria," it is famous for its centuries-old stone parish church housing the images of Nuestra Señora de la O and Santo Niño de la O.'
  },
  {
    name: 'Pila',
    product: 'Salted Duck Eggs & Kesong Puti',
    products: ['Itlog na Maalat', 'Kesong Puti', 'Bibingka', 'Puto'],
    history: 'Pila is a third-class municipality in central-eastern Laguna, nestled along the southern shores of Laguna de Bay between Victoria and Santa Cruz. Founded on July 29, 1578, by Spanish Franciscan missionaries (originally mentioned in the 900 A.D. Laguna Copperplate Inscription as Pailah), it was granted the royal title La Noble Villa de Pila by the Spanish crown—one of only five towns in the Philippines to receive this distinction—and was declared a National Historical Landmark in 2000 for its well-preserved Spanish-colonial town plaza and 28 ancestral houses. The town developed through lowland rice farming, duck-raising, dairy production, and heritage tourism after relocating to its present town center in 1800 to avoid lakeshore flooding.'
  },
  {
    name: 'Rizal',
    product: 'Lanzones & Homemade Sweets',
    products: ['Lanzones', 'Rambutan', 'Meringue', 'Walis Tingting', 'Coconut Products'],
    history: 'Rizal is a fourth-class upland municipality in southern Laguna, nestled in a valley at the foothills of Mount Banahaw and Mount San Cristobal between Nagcarlan and San Pablo City. Founded on January 7, 1919 (via Executive Order No. 56 issued in December 1918, named in honor of national hero Dr. José Rizal), it was formerly Barrio Pauli of neighboring Nagcarlan, named after pauli-uli (coming back and forth) describing the meandering Mayton brook beside the early settlement. The town developed through upland agriculture—harvesting coconuts, lanzones, root crops, and vegetables—as well as freshwater fishing in Lake Calibato and highland spring ecotourism.'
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
    name: 'Santa Maria',
    product: 'Rice & Coffee',
    products: ['Marilag Rice', 'Native Suman', 'Local Coffee'],
    history: 'Santa Maria is a municipality in the northeastern part of Laguna, situated near the boundaries of Rizal and Quezon provinces. Known historically as Caboan and established in 1602 with its early settlement also known as San Miguel, the community was renamed Santa Maria in 1613. The municipality is known as the Rice Granary of Laguna because of its agricultural production. Aside from rice, it is recognized for coffee farming and its agricultural and cultural celebration, the Marilag Festival.'
  },
  {
    name: 'Santa Cruz',
    product: 'Kesong Puti',
    products: ['Kesong Puti', 'Bibingka de Macapuno', 'Uraro'],
    history: 'Santa Cruz is the provincial capital of Laguna and serves as an important administrative, commercial, and transportation center in the eastern part of the province. Founded on September 6, 1602, it was formerly a settlement under the jurisdiction of Lumban before becoming an independent pueblo. The town developed through agriculture, fishing, and trade because of its proximity to Laguna de Bay and Santa Cruz River. It is particularly recognized for its traditional dairy industry and its famous Kesong Puti Festival.'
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
    history: 'Siniloan is a first-class municipality in eastern Laguna, known for its natural attractions, agricultural heritage, and role as a commercial and educational center. Formerly known as Guiling-Guiling, Franciscan missionaries arrived in the settlement in 1583. Around 1604, local historical tradition associates the name Sinluluang with the equal division of land among three prominent inhabitants. The name eventually evolved into Siniloan. The municipality is known for its agricultural activities, rivers, mountains, and waterfalls, particularly Mt. Romelo and Buruwisan Falls. It also serves as a commercial and transportation center for neighboring communities in Laguna, Quezon, and Rizal.'
  },
  {
    name: 'Victoria',
    product: 'Duck Products',
    products: ['Kinulob na Itik', 'Itlog na Pula', 'Balut', 'Penoy'],
    history: 'Victoria is a municipality in the eastern part of Laguna, situated near the southern shores of Laguna de Bay. It is particularly known for its duck-raising industry and production of duck eggs. Established on November 15, 1949 through Executive Order No. 282 issued by President Elpidio Quirino, its name was derived from Victoria Quirino, the daughter of President Quirino. Victoria is popularly recognized as a major duck-raising center in the Philippines. Its agricultural identity is celebrated through the annual Itik Festival, highlighting duck farming and its related food products.'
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
