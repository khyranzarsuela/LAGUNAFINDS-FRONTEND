// ===== SELLER SHOP DATA =====
// Each entry maps to a municipality. In production this comes from the database.

const SHOP_DATA = {
  'Paete': {
    avatar: '🛖', name: "Mang Arturo's Woodcraft", municipality: 'Paete, Laguna',
    tagline: 'Hand-carved wooden figures, religious images & decor — crafted with generations of Paete tradition.',
    about: 'Mang Arturo has been carving wood since he was 12, learning the craft from his father in Paete. Every piece is hand-finished using traditional tools passed down for three generations.',
    rating: '4.9', orders: '320+', joined: '2024', response: '1 hour', shipping: '2–3 days',
    categories: ['All', 'Woodcarving', 'Religious', 'Home Decor', 'Souvenirs'],
    products: [
      { name: 'Hand-Carved Wooden Figure', cat: 'woodcarving', price: 450,  badge: 'Best Seller', bg: 'linear-gradient(135deg,#c8a87a,#e8d5b0)' },
      { name: 'Carved Paete Cross',        cat: 'religious',   price: 280,  badge: '',            bg: 'linear-gradient(135deg,#8b6240,#c8a87a)' },
      { name: 'Santo Niño Figurine (12")', cat: 'religious',   price: 1800, badge: 'New',         bg: 'linear-gradient(135deg,#a07850,#d4b896)' },
      { name: 'Miniature Paete Diorama',   cat: 'decor',       price: 1200, badge: '',            bg: 'linear-gradient(135deg,#d8c0a0,#f0e0c8)' },
      { name: 'Carved Wooden Eagle',       cat: 'woodcarving', price: 950,  badge: '',            bg: 'linear-gradient(135deg,#b89060,#e0c090)' },
      { name: 'Paete Keychain Set (3 pcs)',cat: 'souvenir',    price: 150,  badge: 'Popular',     bg: 'linear-gradient(135deg,#c8b080,#e8d8a8)' },
      { name: 'Wall-Mounted Fish Carving', cat: 'decor',       price: 680,  badge: '',            bg: 'linear-gradient(135deg,#9a8060,#c8a880)' },
      { name: 'Mini Carved Boat Replica',  cat: 'souvenir',    price: 320,  badge: '',            bg: 'linear-gradient(135deg,#d4a870,#f0c890)' },
    ]
  },
  'Lumban': {
    avatar: '🧵', name: "Aling Nena's Embroidery", municipality: 'Lumban, Laguna',
    tagline: 'Finest hand-embroidered barong Tagalog, table linens & Filipiniana — Burdang Lumban since 1985.',
    about: 'Aling Nena learned calado and sombrado embroidery from her mother at age 10. Her workshop employs 15 local women, keeping the UNESCO-recognized Burdang Lumban tradition alive.',
    rating: '5.0', orders: '210+', joined: '2024', response: '2 hours', shipping: '3–5 days',
    categories: ['All', 'Barong', 'Table Linens', 'Filipiniana', 'Accessories'],
    products: [
      { name: 'Barong Tagalog (Hand-embroidered)', cat: 'barong',      price: 2800, badge: 'Best Seller', bg: 'linear-gradient(135deg,#9a7a9a,#c8a8c8)' },
      { name: 'Embroidered Table Runner',          cat: 'table-linens',price: 680,  badge: '',            bg: 'linear-gradient(135deg,#c8a0c0,#e8d0e4)' },
      { name: 'Filipiniana Dress (Custom)',        cat: 'filipiniana', price: 4500, badge: 'New',         bg: 'linear-gradient(135deg,#b88ab8,#d8b8d8)' },
      { name: 'Terno Dress (Butterfly Sleeves)',   cat: 'filipiniana', price: 3800, badge: '',            bg: 'linear-gradient(135deg,#a080a0,#c8a8c8)' },
      { name: 'Embroidered Handkerchief Set',      cat: 'accessories', price: 320,  badge: 'Popular',     bg: 'linear-gradient(135deg,#d8c0d8,#f0e0f0)' },
      { name: 'Wedding Gown (Burdang Lumban)',     cat: 'filipiniana', price: 12000,badge: '',            bg: 'linear-gradient(135deg,#e0d0e0,#f8f0f8)' },
      { name: 'Embroidered Pillowcase Pair',       cat: 'table-linens',price: 850,  badge: '',            bg: 'linear-gradient(135deg,#c0a8c8,#e0c8e0)' },
    ]
  },
  'Liliw': {
    avatar: '👟', name: "Liliw Footwear Co.", municipality: 'Liliw, Laguna',
    tagline: 'Handmade tsinelas, sandals & leather shoes — the Shoe Capital of Southern Luzon since 1931.',
    about: 'Operating from the heart of Liliw since 2001, we produce handcrafted footwear using traditional methods and locally-sourced materials. Every pair is made to order.',
    rating: '4.6', orders: '580+', joined: '2023', response: '30 mins', shipping: '2–4 days',
    categories: ['All', 'Tsinelas', 'Sandals', 'Leather Shoes', 'Kids'],
    products: [
      { name: 'Handmade Leather Tsinelas',   cat: 'tsinelas',      price: 350,  badge: 'Best Seller', bg: 'linear-gradient(135deg,#d4b896,#f0d8bc)' },
      { name: 'Woven Sandals (Pandan)',       cat: 'sandals',       price: 480,  badge: '',            bg: 'linear-gradient(135deg,#c8a870,#e8c890)' },
      { name: 'Classic Leather Loafers',      cat: 'leather-shoes', price: 1200, badge: 'New',         bg: 'linear-gradient(135deg,#5a3e28,#8b6240)' },
      { name: 'Kids Tsinelas (Pairs)',        cat: 'kids',          price: 220,  badge: 'Popular',     bg: 'linear-gradient(135deg,#e8c880,#f8e0a0)' },
      { name: 'Embroidered Flip-Flops',       cat: 'tsinelas',      price: 420,  badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Platform Wooden Sandals',      cat: 'sandals',       price: 650,  badge: '',            bg: 'linear-gradient(135deg,#9a7050,#c8a070)' },
    ]
  },
  'Los Baños': {
    avatar: '🥧', name: "Nanay's Buko Pie", municipality: 'Los Baños, Laguna',
    tagline: 'Fresh-baked buko pie, espasol & local delicacies — baked daily in Los Baños.',
    about: 'Nanay Caring has been baking buko pie since 1992 using young coconuts harvested from their farm. No preservatives, baked fresh every morning.',
    rating: '4.9', orders: '1.2k+', joined: '2023', response: '1 hour', shipping: '1–2 days',
    categories: ['All', 'Buko Pie', 'Espasol', 'Kakanin', 'Drinks'],
    products: [
      { name: 'Classic Buko Pie (9-inch)',  cat: 'buko-pie', price: 220,  badge: 'Best Seller', bg: 'linear-gradient(135deg,#e8c87a,#f5e4a8)' },
      { name: 'Mini Buko Pie (4-inch)',     cat: 'buko-pie', price: 85,   badge: 'Popular',     bg: 'linear-gradient(135deg,#f0d890,#f8ecb8)' },
      { name: 'Espasol (12 pcs)',           cat: 'espasol',  price: 180,  badge: '',            bg: 'linear-gradient(135deg,#e0d0a0,#f4eccc)' },
      { name: 'Buko Pandan (1 liter)',      cat: 'drinks',   price: 150,  badge: 'New',         bg: 'linear-gradient(135deg,#7a9e7e,#b8d4ba)' },
      { name: 'Bibingka (6 pcs)',           cat: 'kakanin',  price: 160,  badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
      { name: 'Cassava Cake (8-inch)',      cat: 'kakanin',  price: 195,  badge: '',            bg: 'linear-gradient(135deg,#d4c080,#ece0a0)' },
    ]
  },
  'Bay': {
    avatar: '🍞', name: "Ba-i Bakery", municipality: 'Bay, Laguna',
    tagline: 'Traditional Monay Ba-i, local baked goods & kakanin — from the shores of Laguna de Bay.',
    about: 'The Ba-i Bakery has been a fixture on the Bay town plaza since 1978, known for the iconic Monay Ba-i bread and freshly-made kakanin.',
    rating: '4.7', orders: '430+', joined: '2024', response: '2 hours', shipping: '1–2 days',
    categories: ['All', 'Monay', 'Kakanin', 'Baked Goods', 'Pastries'],
    products: [
      { name: 'Monay Ba-i (6 pcs)',         cat: 'monay',       price: 120, badge: 'Best Seller', bg: 'linear-gradient(135deg,#d4b880,#f0d4a0)' },
      { name: 'Puto (12 pcs)',              cat: 'kakanin',     price: 90,  badge: 'Popular',     bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Kutsinta (12 pcs)',          cat: 'kakanin',     price: 90,  badge: '',            bg: 'linear-gradient(135deg,#c89060,#e8b080)' },
      { name: 'Pandesal (12 pcs)',          cat: 'baked-goods', price: 60,  badge: '',            bg: 'linear-gradient(135deg,#e0c090,#f4deb0)' },
      { name: 'Ube Cheese Pandesal (6 pcs)',cat: 'baked-goods', price: 110, badge: 'New',         bg: 'linear-gradient(135deg,#9a70b0,#c8a0d0)' },
      { name: 'Sapin-Sapin (8-inch)',       cat: 'kakanin',     price: 185, badge: '',            bg: 'linear-gradient(135deg,#b880a0,#d8a8c0)' },
    ]
  },
  'Majayjay': {
    avatar: '☕', name: "Mt. Banahaw Coffee Farm", municipality: 'Majayjay, Laguna',
    tagline: 'Sun-dried highland arabica & robusta — grown on the volcanic slopes of Mt. Banahaw.',
    about: 'Our family farm sits at 800 meters above sea level on the foothills of Mt. Banahaw. We hand-pick, sun-dry, and traditionally roast every batch.',
    rating: '4.8', orders: '290+', joined: '2024', response: '3 hours', shipping: '2–3 days',
    categories: ['All', 'Arabica', 'Robusta', 'Blends', 'Merchandise'],
    products: [
      { name: 'Arabica Coffee Beans (200g)',  cat: 'arabica',    price: 320, badge: 'Best Seller', bg: 'linear-gradient(135deg,#7a5240,#c8a090)' },
      { name: 'Robusta Ground Coffee (200g)', cat: 'robusta',    price: 240, badge: '',            bg: 'linear-gradient(135deg,#5a3828,#9a6848)' },
      { name: 'Banahaw Blend (250g)',         cat: 'blends',     price: 360, badge: 'New',         bg: 'linear-gradient(135deg,#8a6050,#b08070)' },
      { name: 'Drip Coffee Sachets (10 pcs)', cat: 'blends',     price: 180, badge: 'Popular',     bg: 'linear-gradient(135deg,#c0a080,#e0c0a0)' },
      { name: 'Coffee Tote Bag',             cat: 'merchandise', price: 250, badge: '',            bg: 'linear-gradient(135deg,#4a3828,#8a6848)' },
      { name: 'Arabica Whole Bean (500g)',    cat: 'arabica',    price: 580, badge: '',            bg: 'linear-gradient(135deg,#6a4838,#a07858)' },
    ]
  },
  'Pakil': {
    avatar: '🎄', name: "Pakil Parol House", municipality: 'Pakil, Laguna',
    tagline: 'Handmade Christmas parols, kayas wood shavings & native delicacies — home of the Turumba Festival.',
    about: 'The Pakil Parol House has been crafting traditional star lanterns and kayas (wood shavings) since the 1980s, keeping alive the craft heritage of this historic town.',
    rating: '4.6', orders: '180+', joined: '2024', response: '2 hours', shipping: '3–5 days',
    categories: ['All', 'Parols', 'Kayas', 'Kakanin', 'Decor'],
    products: [
      { name: 'Handmade Christmas Parol',    cat: 'parols',  price: 380, badge: 'Best Seller', bg: 'linear-gradient(135deg,#5a8e68,#a0c8a8)' },
      { name: 'Giant Star Parol (3ft)',       cat: 'parols',  price: 850, badge: '',            bg: 'linear-gradient(135deg,#c8a830,#e8c850)' },
      { name: 'Kayas Wood Shavings (Bundle)',cat: 'kayas',   price: 120, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#c8b898,#e8d8b8)' },
      { name: 'Birhen-Birhenan Cookies',     cat: 'kakanin', price: 95,  badge: 'Popular',     bg: 'linear-gradient(135deg,#e0d0b0,#f4ead0)' },
      { name: 'Espasol (12 pcs)',            cat: 'kakanin', price: 160, badge: '',            bg: 'linear-gradient(135deg,#d8c8a0,#f0e4c0)' },
      { name: 'Parol Decor Set (3 mini)',    cat: 'decor',   price: 220, badge: 'New',         bg: 'linear-gradient(135deg,#c83030,#e85050)' },
    ]
  },
  'Pangil': {
    avatar: '🧺', name: "Pangil Weavers Coop", municipality: 'Pangil, Laguna',
    tagline: 'Handwoven bamboo crafts, sawali & tinuto — crafted by the cooperative of Pangil artisans.',
    about: 'Founded in 2010, the Pangil Weavers Cooperative brings together 40 local artisans to produce high-quality woven bamboo products using traditional techniques.',
    rating: '4.5', orders: '260+', joined: '2024', response: '4 hours', shipping: '2–4 days',
    categories: ['All', 'Baskets', 'Sawali', 'Food', 'Decor'],
    products: [
      { name: 'Woven Bayong Basket',       cat: 'baskets', price: 290, badge: 'Best Seller', bg: 'linear-gradient(135deg,#c8c080,#e8e0a8)' },
      { name: 'Tinuto (500g)',             cat: 'food',    price: 140, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#c0b070,#e0d090)' },
      { name: 'Sawali Wall Panel',         cat: 'sawali',  price: 350, badge: '',            bg: 'linear-gradient(135deg,#b0a060,#d0c080)' },
      { name: 'Bamboo Fruit Basket',       cat: 'baskets', price: 180, badge: 'Popular',     bg: 'linear-gradient(135deg,#c8c888,#e8e8a8)' },
      { name: 'Yema Cake (8-inch)',        cat: 'food',    price: 220, badge: 'New',         bg: 'linear-gradient(135deg,#e8d070,#f8e890)' },
      { name: 'Cassava Cake (8-inch)',     cat: 'food',    price: 195, badge: '',            bg: 'linear-gradient(135deg,#d4c080,#ece0a0)' },
    ]
  },
  'Pila': {
    avatar: '🥚', name: "Pila Salted Eggs & Delicacies", municipality: 'Pila, Laguna',
    tagline: 'Itlog na maalat, kesong puti, bibingka & puto — from the Royal Town of Pila.',
    about: 'Pila is one of the Philippines\' oldest towns with royal Spanish heritage. Our family has been producing salted eggs and kesong puti using traditional clay-pot methods for over 50 years.',
    rating: '4.8', orders: '390+', joined: '2023', response: '1 hour', shipping: '1–2 days',
    categories: ['All', 'Salted Eggs', 'Kesong Puti', 'Kakanin', 'Pasalubong'],
    products: [
      { name: 'Itlog na Maalat (12 pcs)',  cat: 'salted-eggs',  price: 180, badge: 'Best Seller', bg: 'linear-gradient(135deg,#c85050,#e87070)' },
      { name: 'Kesong Puti (250g)',         cat: 'kesong-puti',  price: 120, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Bibingka (6 pcs)',           cat: 'kakanin',      price: 160, badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
      { name: 'Puto (12 pcs)',             cat: 'kakanin',      price: 90,  badge: 'Popular',     bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Pasalubong Box (Assorted)', cat: 'pasalubong',   price: 350, badge: 'New',         bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Salted Duck Egg (6 pcs)',   cat: 'salted-eggs',  price: 95,  badge: '',            bg: 'linear-gradient(135deg,#c86060,#e88080)' },
    ]
  },
  'Calamba': {
    avatar: '🐟', name: "Calamba Fresh Catch", municipality: 'Calamba, Laguna',
    tagline: 'Fresh bangus, tilapia & local delicacies — straight from the fishponds of Calamba.',
    about: 'Located beside Laguna de Bay, our fishponds have been producing premium bangus and tilapia for over 30 years. We also offer processed and marinated fish products.',
    rating: '4.6', orders: '310+', joined: '2024', response: '2 hours', shipping: '1–2 days',
    categories: ['All', 'Fresh Fish', 'Processed', 'Smoked', 'Delicacies'],
    products: [
      { name: 'Fresh Bangus (1 kg)',         cat: 'fresh-fish', price: 220, badge: 'Best Seller', bg: 'linear-gradient(135deg,#4a7a8a,#8ab8c8)' },
      { name: 'Fresh Tilapia (1 kg)',        cat: 'fresh-fish', price: 180, badge: '',            bg: 'linear-gradient(135deg,#5a8a9a,#9ac8d8)' },
      { name: 'Boneless Bangus (500g)',      cat: 'processed',  price: 280, badge: 'Popular',     bg: 'linear-gradient(135deg,#6a9aaa,#aad8e8)' },
      { name: 'Smoked Bangus (500g)',        cat: 'smoked',     price: 320, badge: 'New',         bg: 'linear-gradient(135deg,#5a7080,#8aa0b0)' },
      { name: 'Marinated Bangus (500g)',     cat: 'processed',  price: 260, badge: '',            bg: 'linear-gradient(135deg,#608090,#90b0c0)' },
      { name: 'Dried Dilis (200g)',          cat: 'delicacies', price: 95,  badge: 'Local Fave',  bg: 'linear-gradient(135deg,#b0a080,#d0c0a0)' },
    ]
  },
  'Calauan': {
    avatar: '🍍', name: "Calauan Pinya Farm", municipality: 'Calauan, Laguna',
    tagline: 'Sweet pineapple products, atchara & piña delicacies — the Pineapple Capital of Laguna.',
    about: 'Our farm in Calauan has been growing the sweetest pineapples in Laguna for over 40 years. We process our harvest into a wide range of piña products celebrated every Pinya Festival.',
    rating: '4.7', orders: '240+', joined: '2024', response: '3 hours', shipping: '2–3 days',
    categories: ['All', 'Fresh', 'Atchara', 'Sweets', 'Drinks'],
    products: [
      { name: 'Fresh Pineapple (3 pcs)',    cat: 'fresh',   price: 150, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#e8c030,#f8e050)' },
      { name: 'Piña Atchara (350g)',        cat: 'atchara', price: 120, badge: 'Best Seller', bg: 'linear-gradient(135deg,#c8c040,#e8e060)' },
      { name: 'Piñachampoy (200g)',         cat: 'sweets',  price: 95,  badge: 'Popular',     bg: 'linear-gradient(135deg,#d0a830,#e8c850)' },
      { name: 'Piñapie (8-inch)',           cat: 'sweets',  price: 220, badge: 'New',         bg: 'linear-gradient(135deg,#e0b830,#f8d850)' },
      { name: 'Pineapple Juice (1 liter)',  cat: 'drinks',  price: 85,  badge: '',            bg: 'linear-gradient(135deg,#f0d040,#f8e860)' },
      { name: 'Piña Putoseko (12 pcs)',     cat: 'sweets',  price: 110, badge: '',            bg: 'linear-gradient(135deg,#c8c850,#e8e870)' },
    ]
  },
  'Santa Cruz': {
    avatar: '🧀', name: "Sta. Cruz Kesong Puti & Delicacies", municipality: 'Santa Cruz, Laguna',
    tagline: 'Fresh kesong puti, bibingka de macapuno & uraro — from the provincial capital of Laguna.',
    about: 'As the capital of Laguna, Sta. Cruz is home to some of the province\'s most beloved delicacies. Our shop specializes in fresh dairy products and traditional kakanin.',
    rating: '4.8', orders: '350+', joined: '2023', response: '1 hour', shipping: '1–2 days',
    categories: ['All', 'Kesong Puti', 'Kakanin', 'Pasalubong', 'Bibingka'],
    products: [
      { name: 'Kesong Puti (250g)',              cat: 'kesong-puti', price: 120, badge: 'Best Seller', bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Bibingka de Macapuno (8-inch)',   cat: 'bibingka',    price: 250, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
      { name: 'Uraro Cookies (12 pcs)',          cat: 'kakanin',     price: 130, badge: 'Popular',     bg: 'linear-gradient(135deg,#e8e0d0,#f8f4e8)' },
      { name: 'Sta. Cruz Longganisa (500g)',     cat: 'pasalubong',  price: 150, badge: 'New',         bg: 'linear-gradient(135deg,#a0b8e8,#d0ddf5)' },
      { name: 'Puto Cheese (12 pcs)',            cat: 'kakanin',     price: 110, badge: '',            bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Pasalubong Box (Assorted)',       cat: 'pasalubong',  price: 380, badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
    ]
  },
  'Nagcarlan': {
    avatar: '🍚', name: "Nagcarlan Kakanin Haus", municipality: 'Nagcarlan, Laguna',
    tagline: 'Local kakanin, rice products & native delicacies — near the historic Underground Cemetery.',
    about: 'Nagcarlan Kakanin Haus has been supplying local kakanin to the community for over 20 years, using recipes passed down from the original families of this historic town.',
    rating: '4.5', orders: '190+', joined: '2024', response: '3 hours', shipping: '2–3 days',
    categories: ['All', 'Kakanin', 'Rice', 'Pasalubong', 'Sweets'],
    products: [
      { name: 'Espasol (12 pcs)',          cat: 'kakanin',    price: 120, badge: 'Best Seller', bg: 'linear-gradient(135deg,#8e7a5a,#c8b090)' },
      { name: 'Puto Bumbong (6 pcs)',      cat: 'kakanin',    price: 90,  badge: 'Local Fave',  bg: 'linear-gradient(135deg,#6a4870,#9a7898)' },
      { name: 'Bibingka (6 pcs)',          cat: 'kakanin',    price: 160, badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
      { name: 'Palitaw (12 pcs)',          cat: 'kakanin',    price: 100, badge: 'Popular',     bg: 'linear-gradient(135deg,#e0d8c0,#f8f0e0)' },
      { name: 'Kalamay (350g)',            cat: 'sweets',     price: 110, badge: 'New',         bg: 'linear-gradient(135deg,#c0a858,#e0c878)' },
      { name: 'Pasalubong Box (Assorted)', cat: 'pasalubong', price: 320, badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
    ]
  },
  'Luisiana': {
    avatar: '👜', name: "Luisiana Pandan Crafts", municipality: 'Luisiana, Laguna',
    tagline: 'Handwoven pandan bayong, banig, hats & bags — the paglalala tradition of Luisiana.',
    about: 'Our cooperative of 25 weavers practices the ancient art of paglalala — weaving dried pandan leaves into beautiful, durable products that support local families.',
    rating: '4.7', orders: '280+', joined: '2024', response: '2 hours', shipping: '3–4 days',
    categories: ['All', 'Bayong', 'Banig', 'Hats', 'Bags'],
    products: [
      { name: 'Pandan Bayong Bag',         cat: 'bayong', price: 320, badge: 'Best Seller', bg: 'linear-gradient(135deg,#6a9a60,#a0c890)' },
      { name: 'Pandan Banig (Single)',      cat: 'banig',  price: 580, badge: '',            bg: 'linear-gradient(135deg,#5a8a50,#90b880)' },
      { name: 'Pandan Sun Hat',            cat: 'hats',   price: 240, badge: 'Popular',     bg: 'linear-gradient(135deg,#7aaa68,#b0d898)' },
      { name: 'Pandan Handbag (Small)',    cat: 'bags',   price: 450, badge: 'New',         bg: 'linear-gradient(135deg,#60906a,#90c0a0)' },
      { name: 'Pandan Coin Purse',         cat: 'bags',   price: 120, badge: '',            bg: 'linear-gradient(135deg,#8aba78,#b8e0a8)' },
      { name: 'Pandan Banig (Double)',     cat: 'banig',  price: 980, badge: '',            bg: 'linear-gradient(135deg,#4a7848,#80a878)' },
    ]
  },
  'Cavinti': {
    avatar: '🎩', name: "Cavinti Sambalilo Weavers", municipality: 'Cavinti, Laguna',
    tagline: 'Handwoven sambalilo hats, pandan mats & woven baskets — home of the Sambalilo Festival.',
    about: 'Named after the iconic sambalilo hat, our cooperative produces traditional woven goods inspired by the annual Sambalilo Festival of Cavinti.',
    rating: '4.6', orders: '160+', joined: '2024', response: '4 hours', shipping: '3–5 days',
    categories: ['All', 'Hats', 'Mats', 'Baskets', 'Decor'],
    products: [
      { name: 'Sambalilo Hat (Traditional)', cat: 'hats',    price: 280, badge: 'Best Seller', bg: 'linear-gradient(135deg,#c8a858,#e8c878)' },
      { name: 'Pandan Mat (Single)',          cat: 'mats',    price: 520, badge: '',            bg: 'linear-gradient(135deg,#6a9a60,#a0c890)' },
      { name: 'Woven Market Basket',          cat: 'baskets', price: 240, badge: 'Popular',     bg: 'linear-gradient(135deg,#b0a860,#d0c880)' },
      { name: 'Decorative Woven Tray',        cat: 'decor',   price: 180, badge: 'New',         bg: 'linear-gradient(135deg,#c0b060,#e0d080)' },
      { name: 'Mini Sambalilo (Souvenir)',    cat: 'hats',    price: 95,  badge: '',            bg: 'linear-gradient(135deg,#d0b868,#e8d088)' },
      { name: 'Pandan Storage Basket',        cat: 'baskets', price: 320, badge: '',            bg: 'linear-gradient(135deg,#a89858,#c8b878)' },
    ]
  },
  'Famy': {
    avatar: '🎋', name: "Famy Kawayan Crafts", municipality: 'Famy, Laguna',
    tagline: 'Handmade bamboo baskets, salakot, bilao & pamaypay — celebrating the Kawayan Festival.',
    about: 'Famy\'s bamboo weaving tradition predates the town\'s formal establishment in 1910. Our craftspeople use locally-harvested kawayan to produce functional and decorative items.',
    rating: '4.5', orders: '170+', joined: '2024', response: '3 hours', shipping: '3–4 days',
    categories: ['All', 'Baskets', 'Salakot', 'Bilao', 'Fans'],
    products: [
      { name: 'Salakot (Traditional)',   cat: 'salakot', price: 350, badge: 'Best Seller', bg: 'linear-gradient(135deg,#b8a058,#d8c078)' },
      { name: 'Bamboo Bilao (12-inch)',  cat: 'bilao',   price: 120, badge: 'Popular',     bg: 'linear-gradient(135deg,#c0a860,#e0c880)' },
      { name: 'Pamaypay / Hand Fan',    cat: 'fans',    price: 80,  badge: '',            bg: 'linear-gradient(135deg,#c8b870,#e8d890)' },
      { name: 'Bamboo Storage Basket',  cat: 'baskets', price: 220, badge: 'New',         bg: 'linear-gradient(135deg,#a89858,#c8b878)' },
      { name: 'Bamboo Fruit Tray',      cat: 'bilao',   price: 160, badge: '',            bg: 'linear-gradient(135deg,#b0a060,#d0c080)' },
      { name: 'Decorative Bamboo Vase', cat: 'baskets', price: 280, badge: '',            bg: 'linear-gradient(135deg,#8a7848,#b0a068)' },
    ]
  },
  'Kalayaan': {
    avatar: '🍰', name: "Kalayaan Cassava Sweets", municipality: 'Kalayaan, Laguna',
    tagline: 'Cassava cake, cassava suman, chips & 50+ kamoteng kahoy creations — Kamoteng Kahoy Festival.',
    about: 'Kalayaan introduced the Kamoteng Kahoy Festival in 2012, showcasing 50 ways to prepare cassava. Our shop brings the festival\'s best creations to your doorstep year-round.',
    rating: '4.6', orders: '140+', joined: '2024', response: '3 hours', shipping: '2–3 days',
    categories: ['All', 'Cakes', 'Chips', 'Suman', 'Sweets'],
    products: [
      { name: 'Cassava Cake (8-inch)',    cat: 'cakes',  price: 195, badge: 'Best Seller', bg: 'linear-gradient(135deg,#d4c080,#ece0a0)' },
      { name: 'Cassava Chips (150g)',     cat: 'chips',  price: 85,  badge: 'Popular',     bg: 'linear-gradient(135deg,#e8d888,#f8f0a8)' },
      { name: 'Cassava Suman (6 pcs)',    cat: 'suman',  price: 120, badge: '',            bg: 'linear-gradient(135deg,#c8c070,#e8e090)' },
      { name: 'Cassava Puto (12 pcs)',    cat: 'cakes',  price: 110, badge: 'New',         bg: 'linear-gradient(135deg,#d8d080,#f0e8a0)' },
      { name: 'Cassava Polvoron (12 pcs)',cat: 'sweets', price: 130, badge: '',            bg: 'linear-gradient(135deg,#e0d890,#f4f0b0)' },
      { name: 'Cassava Leche Flan',       cat: 'sweets', price: 160, badge: '',            bg: 'linear-gradient(135deg,#c8b870,#e0d090)' },
    ]
  },
  'Pagsanjan': {
    avatar: '🛶', name: "Pagsanjan Banig Weavers", municipality: 'Pagsanjan, Laguna',
    tagline: 'Handwoven banig mats & local delicacies — from the town of the famous Pagsanjan Falls.',
    about: 'Located beside the iconic Pagsanjan Falls, our weavers produce beautiful banig mats from indigenous fibers while visitors explore the stunning gorge nearby.',
    rating: '4.7', orders: '130+', joined: '2024', response: '2 hours', shipping: '3–4 days',
    categories: ['All', 'Banig', 'Baskets', 'Decor', 'Delicacies'],
    products: [
      { name: 'Handwoven Banig Mat (Single)', cat: 'banig',      price: 540, badge: 'Best Seller', bg: 'linear-gradient(135deg,#4a7a8a,#8ab8c8)' },
      { name: 'Banig Table Runner',           cat: 'banig',      price: 280, badge: 'Popular',     bg: 'linear-gradient(135deg,#5a8a9a,#9ac8d8)' },
      { name: 'Woven Storage Basket',         cat: 'baskets',    price: 220, badge: '',            bg: 'linear-gradient(135deg,#6a9aaa,#aad8e8)' },
      { name: 'Decorative Woven Bowl',        cat: 'decor',      price: 180, badge: 'New',         bg: 'linear-gradient(135deg,#4a6878,#80a8b8)' },
      { name: 'Local Espasol (12 pcs)',       cat: 'delicacies', price: 120, badge: '',            bg: 'linear-gradient(135deg,#c8c090,#e8e0b0)' },
      { name: 'Banig Clutch Bag',             cat: 'baskets',    price: 350, badge: '',            bg: 'linear-gradient(135deg,#608090,#90b0c0)' },
    ]
  },
  'Mabitac': {
    avatar: '🪑', name: "Mabitac Rattan Works", municipality: 'Mabitac, Laguna',
    tagline: 'Rattan furniture, bubo fish traps, abaca products & toothpicks — natural fiber crafts of Mabitac.',
    about: 'Mabitac artisans have worked with rattan and abaca for generations. Our workshop produces durable, eco-friendly furniture and crafts that showcase the natural fibers of eastern Laguna.',
    rating: '4.5', orders: '110+', joined: '2024', response: '4 hours', shipping: '3–5 days',
    categories: ['All', 'Furniture', 'Baskets', 'Abaca', 'Fishing'],
    products: [
      { name: 'Rattan Accent Chair',       cat: 'furniture', price: 2800, badge: 'Best Seller', bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Rattan Storage Basket',     cat: 'baskets',   price: 380,  badge: '',            bg: 'linear-gradient(135deg,#c8a870,#e8c890)' },
      { name: 'Abaca Doormat',             cat: 'abaca',     price: 220,  badge: 'Popular',     bg: 'linear-gradient(135deg,#9a8060,#c0a080)' },
      { name: 'Bubo Fish Trap (Small)',    cat: 'fishing',   price: 160,  badge: 'Local Fave',  bg: 'linear-gradient(135deg,#8a9060,#b0b880)' },
      { name: 'Rattan Side Table',        cat: 'furniture', price: 1800, badge: 'New',         bg: 'linear-gradient(135deg,#a07840,#c8a060)' },
      { name: 'Abaca Woven Placemat Set', cat: 'abaca',     price: 280,  badge: '',            bg: 'linear-gradient(135deg,#b0a870,#d0c890)' },
    ]
  },
  'Magdalena': {
    avatar: '🎍', name: "Magdalena Bamboo Studio", municipality: 'Magdalena, Laguna',
    tagline: 'Bamboo baskets, furniture, decorations & accessories — highland bamboo craftsmanship.',
    about: 'Nestled in Laguna\'s agricultural highlands, Magdalena Bamboo Studio crafts high-quality bamboo goods that blend traditional techniques with modern design sensibilities.',
    rating: '4.6', orders: '150+', joined: '2024', response: '3 hours', shipping: '3–4 days',
    categories: ['All', 'Furniture', 'Baskets', 'Decor', 'Accessories'],
    products: [
      { name: 'Bamboo Bookshelf',         cat: 'furniture',    price: 2400, badge: 'Best Seller', bg: 'linear-gradient(135deg,#6a8a50,#9ab878)' },
      { name: 'Bamboo Fruit Basket',      cat: 'baskets',      price: 180,  badge: 'Popular',     bg: 'linear-gradient(135deg,#c0b878,#e0d898)' },
      { name: 'Bamboo Wind Chimes',       cat: 'decor',        price: 220,  badge: '',            bg: 'linear-gradient(135deg,#b0a868,#d0c888)' },
      { name: 'Bamboo Jewelry Holder',   cat: 'accessories',  price: 160,  badge: 'New',         bg: 'linear-gradient(135deg,#c8c080,#e8e0a0)' },
      { name: 'Bamboo Stool',             cat: 'furniture',    price: 850,  badge: '',            bg: 'linear-gradient(135deg,#8aaa68,#b8d898)' },
      { name: 'Bamboo Photo Frame',       cat: 'decor',        price: 140,  badge: '',            bg: 'linear-gradient(135deg,#a0b860,#c8d880)' },
    ]
  },
  'Rizal': {
    avatar: '🍬', name: "Rizal Sweet Delights", municipality: 'Rizal, Laguna',
    tagline: 'Meringue, lanzones, rambutan & homemade sweets — from the valley of Mt. Banahaw.',
    about: 'Named after the national hero, Rizal municipality is known for its highland fruits and meringue. Our family has been producing hand-crafted sweets from local produce for over 25 years.',
    rating: '4.7', orders: '200+', joined: '2024', response: '2 hours', shipping: '2–3 days',
    categories: ['All', 'Meringue', 'Fruits', 'Coconut', 'Sweets'],
    products: [
      { name: 'Meringue Cookies (12 pcs)', cat: 'meringue', price: 150, badge: 'Best Seller', bg: 'linear-gradient(135deg,#f0e8e0,#faf4f0)' },
      { name: 'Fresh Lanzones (1 kg)',     cat: 'fruits',   price: 120, badge: 'Seasonal',    bg: 'linear-gradient(135deg,#e8d888,#f8f0a8)' },
      { name: 'Fresh Rambutan (500g)',     cat: 'fruits',   price: 95,  badge: 'Seasonal',    bg: 'linear-gradient(135deg,#c83040,#e85060)' },
      { name: 'Meringue Gift Box (24 pcs)',cat: 'meringue', price: 280, badge: 'Popular',     bg: 'linear-gradient(135deg,#f4f0e8,#faf8f4)' },
      { name: 'Walis Tingting (Bundle)',   cat: 'coconut',  price: 80,  badge: '',            bg: 'linear-gradient(135deg,#8a7050,#b09870)' },
      { name: 'Coconut Oil (250ml)',       cat: 'coconut',  price: 110, badge: 'New',         bg: 'linear-gradient(135deg,#f0e0c0,#f8f0e0)' },
    ]
  },
  'Victoria': {
    avatar: '🦆', name: "Victoria Duck Farm", municipality: 'Victoria, Laguna',
    tagline: 'Fresh balut, itlog na pula, penoy & kinulob na itik — the duck capital of Laguna.',
    about: 'Victoria is Laguna\'s premier duck-raising municipality, celebrated through the annual Itik Festival. Our farm raises free-range ducks and processes them into the finest itik products.',
    rating: '4.8', orders: '460+', joined: '2023', response: '1 hour', shipping: '1–2 days',
    categories: ['All', 'Balut', 'Salted Eggs', 'Itik', 'Pasalubong'],
    products: [
      { name: 'Balut (6 pcs)',              cat: 'balut',       price: 90,  badge: 'Best Seller', bg: 'linear-gradient(135deg,#c8b060,#e8d080)' },
      { name: 'Itlog na Pula (12 pcs)',     cat: 'salted-eggs', price: 180, badge: 'Popular',     bg: 'linear-gradient(135deg,#c85050,#e87070)' },
      { name: 'Penoy (6 pcs)',              cat: 'balut',       price: 72,  badge: '',            bg: 'linear-gradient(135deg,#d8c880,#f0e8a0)' },
      { name: 'Kinulob na Itik (Whole)',    cat: 'itik',        price: 380, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#5a3828,#9a6848)' },
      { name: 'Duck Adobo (500g)',          cat: 'itik',        price: 220, badge: 'New',         bg: 'linear-gradient(135deg,#4a3020,#8a6040)' },
      { name: 'Pasalubong Box (Assorted)', cat: 'pasalubong',  price: 350, badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
    ]
  },
  'Siniloan': {
    avatar: '🍮', name: "Siniloan Native Kitchen", municipality: 'Siniloan, Laguna',
    tagline: 'Ginataang bayuko, yapyap dishes, kalamay, puto & latik — native flavors of Siniloan.',
    about: 'Siniloan\'s cuisine is rooted in traditional ginataan cooking. Our kitchen prepares authentic native dishes and kakanin using time-honored recipes from the community.',
    rating: '4.5', orders: '130+', joined: '2024', response: '3 hours', shipping: '2–3 days',
    categories: ['All', 'Ginataan', 'Kakanin', 'Pasalubong', 'Sweets'],
    products: [
      { name: 'Ginataang Bayuko (500g)',   cat: 'ginataan',   price: 160, badge: 'Best Seller', bg: 'linear-gradient(135deg,#8a7050,#c8a870)' },
      { name: 'Kalamay (350g)',            cat: 'kakanin',    price: 110, badge: 'Local Fave',  bg: 'linear-gradient(135deg,#c0a858,#e0c878)' },
      { name: 'Latik (Small Jar)',         cat: 'sweets',     price: 90,  badge: '',            bg: 'linear-gradient(135deg,#b89050,#d8b070)' },
      { name: 'Puto (12 pcs)',            cat: 'kakanin',    price: 90,  badge: 'Popular',     bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Pasalubong Box (Assorted)',cat: 'pasalubong', price: 300, badge: 'New',         bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Yapyap Dish (500g)',        cat: 'ginataan',   price: 180, badge: '',            bg: 'linear-gradient(135deg,#9a8060,#c8a880)' },
    ]
  },
  'Alaminos': {
    avatar: '🍡', name: "Alaminos Kakanin House", municipality: 'Alaminos, Laguna',
    tagline: 'Fresh espasol, rice cakes & kakanin — from the coconut groves of northern Laguna.',
    about: 'Alaminos is known for its agricultural lands and coconut processing traditions. Our kakanin house has been producing fresh espasol and rice-based sweets for over 30 years.',
    rating: '4.6', orders: '220+', joined: '2024', response: '2 hours', shipping: '2–3 days',
    categories: ['All', 'Espasol', 'Kakanin', 'Coconut', 'Pasalubong'],
    products: [
      { name: 'Espasol (12 pcs)',          cat: 'espasol',    price: 120, badge: 'Best Seller', bg: 'linear-gradient(135deg,#e0d8b0,#f4f0d0)' },
      { name: 'Buko Pandan (1 liter)',     cat: 'coconut',    price: 150, badge: 'Popular',     bg: 'linear-gradient(135deg,#7a9e7e,#b8d4ba)' },
      { name: 'Bibingka (6 pcs)',          cat: 'kakanin',    price: 160, badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
      { name: 'Puto (12 pcs)',            cat: 'kakanin',    price: 90,  badge: '',            bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Coconut Jam (350g)',        cat: 'coconut',    price: 120, badge: 'New',         bg: 'linear-gradient(135deg,#e8d8a0,#f8f0c0)' },
      { name: 'Pasalubong Box (Assorted)',cat: 'pasalubong', price: 300, badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
    ]
  },
  'Cabuyao': {
    avatar: '🏭', name: "Cabuyao Food Products", municipality: 'Cabuyao, Laguna',
    tagline: 'Processed foods, local delicacies & fresh produce — from one of Laguna\'s major cities.',
    about: 'Cabuyao is a highly urbanized city in Laguna. Our shop offers a curated selection of local food products and delicacies from Cabuyao\'s thriving food processing community.',
    rating: '4.4', orders: '310+', joined: '2023', response: '1 hour', shipping: '1–2 days',
    categories: ['All', 'Processed', 'Fresh', 'Pasalubong', 'Drinks'],
    products: [
      { name: 'Fresh Bangus (1 kg)',         cat: 'fresh',      price: 220, badge: 'Best Seller', bg: 'linear-gradient(135deg,#4a7a8a,#8ab8c8)' },
      { name: 'Boneless Bangus (500g)',      cat: 'processed',  price: 280, badge: 'Popular',     bg: 'linear-gradient(135deg,#6a9aaa,#aad8e8)' },
      { name: 'Local Pastillas (12 pcs)',    cat: 'pasalubong', price: 110, badge: '',            bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Buko Juice (1 liter)',        cat: 'drinks',     price: 80,  badge: 'New',         bg: 'linear-gradient(135deg,#c8e0a0,#e8f8c0)' },
      { name: 'Pasalubong Box (Assorted)',  cat: 'pasalubong', price: 320, badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Smoked Fish (500g)',          cat: 'processed',  price: 260, badge: '',            bg: 'linear-gradient(135deg,#5a7080,#8aa0b0)' },
    ]
  },
  'San Pablo': {
    avatar: '🪑', name: "San Pablo Furniture Hub", municipality: 'San Pablo, Laguna',
    tagline: 'Quality wooden furniture & local delicacies — from the City of Seven Lakes.',
    about: 'San Pablo is known for its stunning seven crater lakes and its thriving furniture industry. Our hub connects buyers with the finest local furniture makers and food producers.',
    rating: '4.5', orders: '280+', joined: '2023', response: '2 hours', shipping: '3–5 days',
    categories: ['All', 'Furniture', 'Decor', 'Delicacies', 'Pasalubong'],
    products: [
      { name: 'Wooden Dining Chair',      cat: 'furniture',   price: 1800, badge: 'Best Seller', bg: 'linear-gradient(135deg,#8b6240,#c8a87a)' },
      { name: 'Wooden Side Table',        cat: 'furniture',   price: 2400, badge: '',            bg: 'linear-gradient(135deg,#7a5230,#b08860)' },
      { name: 'Wooden Picture Frame',     cat: 'decor',       price: 280,  badge: 'Popular',     bg: 'linear-gradient(135deg,#c8a870,#e8c890)' },
      { name: 'Local Pastillas (12 pcs)', cat: 'delicacies',  price: 110,  badge: 'New',         bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Wooden Serving Tray',      cat: 'decor',       price: 380,  badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Pasalubong Box (Assorted)',cat: 'pasalubong',  price: 300,  badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
    ]
  },
  'San Pedro': {
    avatar: '☕', name: "San Pedro Coffee Co.", municipality: 'San Pedro, Laguna',
    tagline: 'Coffee, agri products & local delicacies — from the gateway city of Laguna.',
    about: 'San Pedro borders Metro Manila and is known for its coffee farms and agricultural products. Our shop brings the best of San Pedro\'s local produce to your doorstep.',
    rating: '4.6', orders: '190+', joined: '2024', response: '1 hour', shipping: '1–2 days',
    categories: ['All', 'Coffee', 'Agri', 'Pasalubong', 'Drinks'],
    products: [
      { name: 'Arabica Coffee (200g)',     cat: 'coffee',     price: 280, badge: 'Best Seller', bg: 'linear-gradient(135deg,#7a5240,#c8a090)' },
      { name: 'Fresh Vegetables (Bundle)',  cat: 'agri',       price: 120, badge: '',            bg: 'linear-gradient(135deg,#5a8a50,#90b878)' },
      { name: 'Coffee Gift Box',           cat: 'coffee',     price: 480, badge: 'Popular',     bg: 'linear-gradient(135deg,#5a3828,#9a6848)' },
      { name: 'Local Pastillas (12 pcs)', cat: 'pasalubong', price: 110, badge: 'New',         bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
      { name: 'Fresh Fruits (Seasonal)',   cat: 'agri',       price: 150, badge: '',            bg: 'linear-gradient(135deg,#e8c030,#f8e050)' },
      { name: 'Iced Coffee Sachets (10)', cat: 'drinks',     price: 180, badge: '',            bg: 'linear-gradient(135deg,#c0a080,#e0c0a0)' },
    ]
  },
  'Santa Rosa': {
    avatar: '👞', name: "Santa Rosa Footwear & Furniture", municipality: 'Santa Rosa, Laguna',
    tagline: 'Quality footwear, furniture & industrial products — from the fastest-growing city in Laguna.',
    about: 'Santa Rosa transformed from an agricultural town into a major industrial center. Our shop showcases the best of local footwear and furniture craftsmanship from this dynamic city.',
    rating: '4.5', orders: '350+', joined: '2023', response: '1 hour', shipping: '2–3 days',
    categories: ['All', 'Footwear', 'Furniture', 'Decor', 'Pasalubong'],
    products: [
      { name: 'Handmade Leather Shoes',   cat: 'footwear',   price: 1500, badge: 'Best Seller', bg: 'linear-gradient(135deg,#5a3e28,#8b6240)' },
      { name: 'Casual Sandals',           cat: 'footwear',   price: 580,  badge: '',            bg: 'linear-gradient(135deg,#c8a870,#e8c890)' },
      { name: 'Wooden Coffee Table',      cat: 'furniture',  price: 3200, badge: 'Popular',     bg: 'linear-gradient(135deg,#8b6240,#c8a87a)' },
      { name: 'Wooden Shelf Unit',        cat: 'furniture',  price: 2800, badge: 'New',         bg: 'linear-gradient(135deg,#7a5230,#b08860)' },
      { name: 'Decorative Wooden Bowl',   cat: 'decor',      price: 280,  badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Pasalubong Box (Assorted)',cat: 'pasalubong', price: 300,  badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
    ]
  },
  'Biñan': {
    avatar: '🛋', name: "Biñan Furniture Craft", municipality: 'Biñan, Laguna',
    tagline: 'Quality furniture & handicrafts — from the Home of Heroes, Biñan, Laguna.',
    about: 'Biñan is historically known as the "Home of Heroes" and has grown into a major furniture and handicraft center. Our craft shop brings together the finest local makers.',
    rating: '4.6', orders: '310+', joined: '2023', response: '2 hours', shipping: '2–4 days',
    categories: ['All', 'Furniture', 'Handicrafts', 'Decor', 'Pasalubong'],
    products: [
      { name: 'Hardwood Dining Set (4-seater)',cat: 'furniture',   price: 8500, badge: 'Best Seller', bg: 'linear-gradient(135deg,#7a5230,#b08860)' },
      { name: 'Accent Chair (Rattan)',         cat: 'furniture',   price: 2200, badge: '',            bg: 'linear-gradient(135deg,#b89060,#d8b080)' },
      { name: 'Handmade Wooden Tray',          cat: 'handicrafts', price: 320,  badge: 'Popular',     bg: 'linear-gradient(135deg,#c8a870,#e8c890)' },
      { name: 'Woven Wall Decor',              cat: 'decor',       price: 480,  badge: 'New',         bg: 'linear-gradient(135deg,#c8c080,#e8e0a0)' },
      { name: 'Wooden Jewelry Box',            cat: 'handicrafts', price: 580,  badge: '',            bg: 'linear-gradient(135deg,#9a7050,#c8a070)' },
      { name: 'Pasalubong Box (Assorted)',     cat: 'pasalubong',  price: 300,  badge: '',            bg: 'linear-gradient(135deg,#c8a060,#e8c080)' },
    ]
  },
};
