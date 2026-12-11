// ===== LAGUNA MUNICIPALITIES DATA =====
// Shared dataset — keep in sync with database/schema.sql (municipalities table)
const LAGUNA_MUNICIPALITIES = [
  {
    name: 'Alaminos',
    product: 'Kakanin / Espasol',
    products: ['Espasol', 'Rice Cakes', 'Kakanin'],
    history: 'Traditional kakanin making and coconut processing are among the earliest culinary traditions of the people of Alaminos, Laguna. Generations of local families and food artisans have preserved the slow-cooked recipe for crafting espasol using the town\'s abundant coconut harvests. They used their culinary skills to toast glutinous rice flour and cook it patiently with fresh coconut milk and sweetened coconut strips, shaping the soft dough into cylinders dusted with toasted rice flour. These treats became a beloved staple in everyday Filipino life, particularly as a sought-after pasalubong for travelers passing along the Maharlika Highway. Over time, espasol craftsmanship became a defining part of Alaminos\'s cultural identity alongside its agricultural harvests. The town celebrates its rich farm-to-table heritage through local promotions and its annual CoRambLan Festival, which honors the bounty of local farms and the enduring skills of native food makers.'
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
    history: 'Traditional baking is one of the earliest culinary traditions of the people of Bay (pronounced Ba-i). Long before modern commercial bakeries, local residents were already kneading and baking distinct, dense, and rich loaves of bread. They used their baking skills to create the famous Monay Ba-i, known for its rich flavor, dense crumb, and signature crack down the middle. These breads became a beloved staple in everyday Filipino life, particularly as an accompaniment to morning coffee or local spreads. Over time, traditional baking became a defining part of Bay\'s cultural identity. The town celebrates this rich heritage through local food traditions and community bakeries, which recognize the importance of native baking and the intricate skills of local bakers.'
  },
  {
    name: 'Calamba',
    product: 'Coffee & Freshwater Fish',
    products: ['Coffee', 'Bangus', 'Local Delicacies'],
    history: 'Calamba is one of Laguna\'s oldest and largest cities, famously known as the birthplace of Philippine national hero Dr. José Rizal, who was born on June 19, 1861 at the historic Rizal ancestral house. Named after the "kalambá" (earthenware water jar) and framed by Mt. Makiling and Laguna de Bay, Calamba blends deep revolutionary heritage with thriving hot-spring resorts, coffee roasters, and lakeside delicacies.'
  },
  {
    name: 'Calauan',
    product: 'Pineapple Products',
    products: ['Piñatuyo', 'Piñachampoy', 'Piñapie', 'Piña Putoseko', 'Piñube', 'Piña Atchara'],
    history: 'Pineapple farming and processing are among the earliest agricultural and culinary traditions of the people of Calauan, famously recognized as the "Pineapple Capital of Laguna." Long before modern commercial food processing, local residents were already harvesting and transforming the region\'s abundant, exceptionally sweet pineapples. They used their farming and culinary skills to cultivate rich harvests and craft innovative local delicacies. These products became a beloved staple in everyday Filipino life, particularly as popular regional souvenirs and culinary specialties. Over time, pineapple craftsmanship became a defining part of Calauan\'s cultural identity. The town celebrates this rich heritage through its vibrant Pinya Festival, which recognizes the importance of the fruit and the ingenuity of local farmers and food artisans.'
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
    history: 'Sambalilo weaving is one of the earliest traditional industries of the people of Cavinti, famously recognized for crafting durable, wide-brimmed native headwear from indigenous pandan leaves. Long before modern commercial production, local residents were already harvesting and transforming the abundant pandan foliage flourishing across the municipality\'s lush terrain. They used their artisanal skills to create sturdy straw hats and functional woven goods. These products were important in everyday Filipino life, particularly in protecting farmers, fishers, and outdoor workers from the tropical sun and elements. Over time, sambalilo craftsmanship became a defining part of Cavinti\'s cultural identity. The town celebrates this rich heritage through its vibrant Sambalilo Festival, which recognizes the importance of the craft—even famously creating record-breaking giant hats—and the intricate skills of local weavers.'
  },
  {
    name: 'Famy',
    product: 'Bamboo Handicrafts',
    products: ['Salakot', 'Bilao', 'Baskets', 'Fans (Pamaypay)'],
    history: 'Bamboo weaving is one of the earliest livelihoods of the people of Famy. Before the town became an independent municipality in 1910, its residents were already making useful household products from locally available bamboo. They used their weaving skills to create bilao, salakot, fans, and baskets. These products were important in everyday Filipino life, particularly in farming and household activities. Over time, bamboo craftsmanship became part of Famy\'s cultural identity. The town celebrates this heritage through its Kawayan Festival, which recognizes the importance of bamboo and the skills of local artisans.'
  },
  {
    name: 'Kalayaan',
    product: 'Kamoteng Kahoy (Cassava)',
    products: ['Cassava Cake', 'Cassava Suman', 'Cassava Chips'],
    history: 'Kalayaan is a municipality whose local economy is connected to agriculture and the natural resources of its surrounding communities. Farming provides livelihood for residents, with agricultural products contributing to local trade and household income. Cassava has long been an important agricultural crop and food source in Kalayaan. It became so closely associated with the municipality that the town established the Kamoteng Kahoy Festival, first celebrated on March 23, 2012, alongside its Foundation Day. During the festival\'s launch, approximately 50 different ways of preparing cassava were introduced. The celebration highlights the creativity of residents in transforming an agricultural crop into different Filipino delicacies. Today, cassava represents not only a source of food but also the agricultural heritage and livelihood of the people of Kalayaan.'
  },
  {
    name: 'Liliw',
    product: 'Footwear / Tsinelas',
    products: ['Handmade Slippers', 'Sandals', 'Leather Shoes'],
    history: 'The footwear industry of Liliw began in 1931, when a resident named Casiano Pisueña became interested in making slippers. He developed his first pair using tistis, a material from the coconut tree, and rubber taken from old tire interiors. He initially experimented by taking apart his own slippers to understand how they were assembled. After successfully producing slippers, he established a footwear business called Dimasira Footwear. Its success encouraged other residents to start their own footwear businesses. During the 1950s, the industry expanded from slipper-making to shoemaking. More footwear shops opened, and in 1965, Gat Tayaw became an established footwear trading center. Today, Liliw is widely recognized as the Shoe Capital of Southern Luzon, attracting visitors who purchase locally manufactured slippers, sandals, and shoes.'
  },
  {
    name: 'Los Baños',
    product: 'Buko Pie',
    products: ['Buko Pie', 'Espasol', 'Fresh Tilapia'],
    history: 'Buko Pie became one of the most recognizable products of Los Baños during the early 1960s. Its development was influenced by the abundance of coconut trees in Laguna. Since young coconuts were readily available, local entrepreneurs found a way to turn this agricultural resource into a delicious pastry. The creation of the famous Original Buko Pie is credited to Nanette Pahud, also known as Apolonia Pahud Risano. Her family established a business that introduced the pastry to locals and travelers. As more visitors traveled to Los Baños, the demand for buko pie increased. Other local entrepreneurs eventually established their own buko pie businesses. Today, buko pie has become a popular pasalubong from Los Baños, purchased by tourists and visitors traveling through Laguna.'
  },
  {
    name: 'Luisiana',
    product: 'Pandan Handicrafts',
    products: ['Bayong', 'Banig', 'Pandan Hats', 'Handbags', 'Baskets'],
    history: 'Luisiana is widely known as the Home of Pandan Handicrafts. For generations, residents have practiced paglalala, the traditional art of weaving dried pandan leaves into useful and decorative products. This craft has become an important source of livelihood for local families and a symbol of the town\'s cultural heritage. Over time, pandan weaving has developed into a variety of handmade products used in everyday life. Local artisans continue to preserve this tradition while creating modern designs.'
  },
  {
    name: 'Lumban',
    product: 'Embroidery / Burdang Lumban',
    products: ['Barong Tagalog', 'Filipiniana Dresses', 'Terno', 'Wedding Gowns', 'Tablecloths'],
    history: 'Lumban is famously known as the Embroidery Capital of the Philippines. The town is recognized for its traditional hand-embroidery craftsmanship, locally known as Burdang Lumban. This art has been passed down from generation to generation, showcasing the creativity and patience of local artisans. The embroidery tradition plays an important role in Lumban\'s cultural identity and livelihood. Its products are especially popular for formal occasions, traditional Filipino clothing, and special celebrations.'
  },
  {
    name: 'Mabitac',
    product: 'Rattan & Natural Fiber Crafts',
    products: ['Bubo (Fish Traps)', 'Rattan Furniture', 'Abaca Products', 'Toothpicks', 'Chopsticks'],
    history: 'Mabitac, Laguna is associated with handicrafts made from natural materials such as rattan, abaca, and malapapaya. These materials are used by local craftspeople to create practical household items and other useful products. Traditional craftsmanship helps showcase the resourcefulness and creativity of the community. These locally made products also contribute to livelihood opportunities by transforming natural materials into functional household and everyday items.'
  },
  {
    name: 'Magdalena',
    product: 'Bamboo Handicrafts',
    products: ['Bamboo Baskets', 'Furniture', 'Decorations', 'Accessories', 'Household Items'],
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
    history: 'Nagcarlan is a municipality in eastern Laguna, famous for its centuries-old Underground Cemetery built in 1878. The town also produces rice and agricultural products from its fertile lands.'
  },
  {
    name: 'Paete',
    product: 'Woodcarving & Papier-Mâché',
    products: ['Wooden Figures', 'Religious Images', 'Souvenirs'],
    history: 'Paete is a municipality in eastern Laguna widely known as the "Woodcarving Capital of the Philippines." The town\'s artisans have mastered the craft of creating religious icons, wooden figures, and papier-mâché masks, with skills passed down through generations.'
  },
  {
    name: 'Pagsanjan',
    product: 'Banig Mats & Handicrafts',
    products: ['Banig Mats', 'Woven Products', 'Local Delicacies'],
    history: 'Pagsanjan is a municipality in eastern Laguna famous for its majestic waterfalls and the brave boatmen called bangkeros who navigate the Bumbungan River with tourists. The town is also known for its banig weaving and local delicacies.'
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
    history: 'Pangil is a fourth-class municipality in eastern Laguna, nestled between the foothills of the Sierra Madre mountain range and the eastern shore of Laguna de Bay. Founded on September 8, 1579, by Franciscan friars Juan de Plasencia and Diego de Oropesa (named after pre-colonial chieftain Gat Pangil), it is one of the oldest settlements in Laguna, with archaeological discoveries of 12th-century Ming and Sung Dynasty artifacts showing early trade before serving as a Spanish evangelization base in 1578. The town developed through agriculture, fishing, bamboo weaving, and highland ecotourism (home to Ambon-Ambon and Buntot Palos Falls). Known as "Tunay na Bayan ni Maria," it is famous for its centuries-old stone parish church housing the images of Nuestra Señora de la O and Santo Niño de la O, believed to be gifts from King Carlos III of Spain.'
  },
  {
    name: 'Pila',
    product: 'Salted Duck Eggs & Kesong Puti',
    products: ['Itlog na Maalat', 'Kesong Puti', 'Bibingka', 'Puto'],
    history: 'Pila is a third-class municipality in central-eastern Laguna, nestled along the southern shores of Laguna de Bay between Victoria and Santa Cruz. Founded on July 29, 1578, by Spanish Franciscan missionaries (originally mentioned in the 900 A.D. Laguna Copperplate Inscription as Pailah), it was granted the royal title La Noble Villa de Pila by the Spanish crown—one of only five towns in the Philippines to receive this distinction—and was declared a National Historical Landmark in 2000 for its well-preserved Spanish-colonial town plaza and 28 ancestral houses. The town developed through lowland rice farming, duck-raising, dairy production, and heritage tourism after relocating to its present town center in 1800 to avoid lakeshore flooding. It is home to the Diocesan Shrine and Parish of San Antonio de Padua, the first Antonine church in the Philippines, and played a historic role in early Philippine printing in 1613.'
  },
  {
    name: 'Rizal',
    product: 'Lanzones & Homemade Sweets',
    products: ['Lanzones', 'Rambutan', 'Meringue', 'Walis Tingting', 'Coconut Products'],
    history: 'Rizal is a fourth-class upland municipality in southern Laguna, nestled in a valley at the foothills of Mount Banahaw and Mount San Cristobal between Nagcarlan and San Pablo City. Founded on January 7, 1919 (via Executive Order No. 56 issued in December 1918, named in honor of national hero Dr. José Rizal), it was formerly Barrio Pauli of neighboring Nagcarlan, named after pauli-uli (coming back and forth) describing the meandering Mayton brook beside the early settlement. The town developed through upland agriculture—harvesting coconuts, lanzones, root crops, and vegetables—as well as freshwater fishing in Lake Calibato and highland spring ecotourism. Its town center is anchored by the Parroquia de San Miguel Arcangel, built using stones quarried by residents from Mayton Creek in 1916–1917.'
  },
  {
    name: 'San Pablo',
    product: 'Furniture',
    products: ['Furniture', 'Local Delicacies', 'Industrial Products'],
    history: 'San Pablo is a city in southern Laguna known as the "City of Seven Lakes" and a major producer of coconut-based furniture. The town has a rich agricultural heritage and thriving food processing industry.'
  },
  {
    name: 'San Pedro',
    product: 'Coffee & Agribusiness',
    products: ['Coffee', 'Agricultural Products', 'Local Delicacies'],
    history: 'San Pedro is a highly urbanized city in Laguna and the commercial and industrial hub of the province. It is known for its agribusiness, coffee production, and being the "Gateway to Metro Manila" due to its proximity to the National Capital Region.'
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
    history: 'Santa Rosa is a highly urbanized city in Laguna and the premier manufacturing and industrial hub of the province. It is known for its footwear industry, furniture manufacturing, and numerous automotive plants.'
  },
  {
    name: 'Siniloan',
    product: 'Ginataang Bayuko & Native Delicacies',
    products: ['Ginataang Bayuko', 'Yapyap Dishes', 'Kalamay', 'Puto', 'Latik'],
    history: 'Siniloan is a first-class municipality in eastern Laguna, known for its natural attractions, agricultural heritage, and role as a commercial and educational center. Historical name: Guiling-Guiling. Franciscan missionaries arrived in the settlement in 1583. Around 1604, local historical tradition associates the name Sinluluang with the equal division of land among three prominent inhabitants. The name eventually evolved into Siniloan. The municipality is known for its agricultural activities, rivers, mountains, and waterfalls, particularly Mt. Romelo and Buruwisan Falls. It also serves as a commercial and transportation center for neighboring communities in Laguna, Quezon, and Rizal.'
  },
  {
    name: 'Victoria',
    product: 'Duck Products',
    products: ['Kinulob na Itik', 'Itlog na Pula', 'Balut', 'Penoy'],
    history: 'Victoria is a municipality in the eastern part of Laguna, situated near the southern shores of Laguna de Bay. It is particularly known for its duck-raising industry and production of duck eggs. Established on November 15, 1949, it was created through Executive Order No. 282 issued by President Elpidio Quirino. Its name was derived from Victoria Quirino, the daughter of President Quirino. Victoria is popularly recognized as a major duck-raising center in the Philippines. Its agricultural identity is celebrated through the annual Itik Festival, highlighting duck farming and its related food products.'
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

// Render municipality cards into #municipalitiesGrid from MySQL `municipalities`
async function renderMunicipalities() {
  const grid = document.getElementById('municipalitiesGrid');
  if (!grid) return;

  if (!window.LFAPI || !LFAPI.available()) {
    grid.innerHTML = '<p style="color:var(--color-muted);padding:20px;">Open via XAMPP (http://localhost/LAGUNAFINDS-FRONTEND/) to load municipalities from the database.</p>';
    return;
  }

  grid.innerHTML = '<p style="color:var(--color-muted);padding:20px;">Loading municipalities…</p>';
  try {
    const res = await LFAPI.municipalities.list();
    const list = (res && res.ok && Array.isArray(res.municipalities)) ? res.municipalities : [];
    if (!list.length) {
      grid.innerHTML = '<p style="color:var(--color-muted);padding:20px;">No municipalities found in database.</p>';
      return;
    }

    const isRoot = !window.location.pathname.includes('/pages/');
    const muniPagePath = isRoot ? 'pages/municipality.html' : 'municipality.html';

    grid.innerHTML = list.map((m, i) => `
      <a class="muni-card" href="${muniPagePath}?name=${encodeURIComponent(m.name)}"
         style="background: ${MUNI_GRADIENTS[i % MUNI_GRADIENTS.length]}; text-decoration:none;">
        ${m.image_url ? `<img src="${LFAPI.esc(m.image_url)}" alt="${LFAPI.esc(m.name)}" class="muni-card__img" loading="lazy" />` : '<div class="muni-card__placeholder"></div>'}
        <div class="muni-card__overlay"></div>
        <div class="muni-card__info">
          <div class="muni-card__name">${LFAPI.esc(m.name)}</div>
          <div class="muni-card__product">${LFAPI.esc(m.signature_product || 'Laguna Heritage')}</div>
          ${m.product_count > 0 ? `<div style="font-size:0.7rem;opacity:0.85;margin-top:4px;">${m.product_count} product${m.product_count === 1 ? '' : 's'}</div>` : ''}
        </div>
        <span class="muni-card__arrow">→</span>
      </a>
    `).join('');
  } catch (err) {
    grid.innerHTML = `<p style="color:#a62626;padding:20px;">${LFAPI.esc(err.message || 'Unable to load municipalities.')}</p>`;
  }
}

document.addEventListener('DOMContentLoaded', renderMunicipalities);
