// ===== HOMEPAGE INTERACTIVE FEATURES =====
// Festival switcher, maker spotlights, pasalubong box builder.
// Depends on: municipalities.js (LAGUNA_MUNICIPALITIES), shop-data.js (SHOP_DATA), cart.js (addToCart)

const isRootPage = !window.location.pathname.includes('/pages/');
const pagePrefix = isRootPage ? '' : '../';

function peso(n) {
  return '₱ ' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}



// ============================================================
// 2. FAMOUS MAKER SPOTLIGHT CARDS
// ============================================================
const FEATURED_MAKERS = [
  {
    shop: 'Paete',
    title: 'Master Carvers of Paete',
    person: 'Mang Arturo',
    craft: 'Woodcarving & Religious Images',
    story: 'For three generations, Paete\'s carvers have transformed narra and molave into santos, figures, and folk art — the craft that earned the town its "Carving Capital" title.',
    highlight: 'UNESCO-recognized heritage craft'
  },
  {
    shop: 'Lumban',
    title: 'Burdang Lumban Weavers',
    person: 'Aling Nena',
    craft: 'Hand Embroidery — Calado & Sombrado',
    story: 'Lumban\'s embroidery capital status comes from artisans like Aling Nena, whose workshop of 15 local women keeps the fine hand-stitched barong and table linens alive.',
    highlight: 'Embroidery Capital of the Philippines'
  },
  {
    shop: 'Pakil',
    title: 'The Kayas Whittlers',
    person: 'Pakil Parol House',
    craft: 'Kayas Wood Shavings & Parols',
    story: 'From the same town that hosts the 9-day Turumba Festival, Pakil\'s whittlers turn narra scraps into feathery kayas curls — a uniquely Lagunan delicacy — and star parols.',
    highlight: 'Home of the Turumba Festival'
  },
  {
    shop: 'Los Baños',
    title: 'Buko Pie Bakers',
    person: 'Nanay Caring',
    craft: 'Buko Pie & Native Delicacies',
    story: 'Baking since 1992 beside the hot springs that named the town, Nanay Caring\'s buko pie — young coconut baked into buttery crust — is a Laguna icon and a pasalubong staple.',
    highlight: 'Baked fresh every morning'
  }
];

function renderMakers() {
  const grid = document.getElementById('makersGrid');
  if (!grid) return;

  grid.innerHTML = FEATURED_MAKERS.map(mk => {
    const shop = SHOP_DATA[mk.shop];
    return `
      <article class="maker-card">
        <div class="maker-card__avatar">${shop ? shop.avatar : '🧑‍🎨'}</div>
        <div class="maker-card__town">${mk.shop}, Laguna</div>
        <h3 class="maker-card__title">${mk.title}</h3>
        <div class="maker-card__person">by ${mk.person} · ${mk.craft}</div>
        <p class="maker-card__story">${mk.story}</p>
        <div class="maker-card__highlight">✦ ${mk.highlight}</div>
        ${shop ? `<a class="maker-card__btn" href="${pagePrefix}pages/sellers/shop.html?municipality=${encodeURIComponent(mk.shop)}">Shop This Maker →</a>` : ''}
        <div class="maker-card__meta">★ ${shop ? shop.rating : '4.8'} · ${shop ? shop.orders : '300+'} orders · ${shop ? shop.response : '2 hours'} response</div>
      </article>`;
  }).join('');
}


// ============================================================
// 3. BUILD YOUR PASALUBONG BOX (multi-step modal)
// ============================================================
const BOX_FEE = 50;
const FULFILLMENT = [
  { id: 'pickup',  label: '🏪 Store Pickup',      fee: 0 },
  { id: 'rider',   label: '🛵 Local Rider',        fee: 80 },
  { id: 'courier', label: '📦 Standard Courier',   fee: 150 }
];
const PAYMENTS = [
  { id: 'cod',  label: 'Cash on Delivery (COD)' },
  { id: 'gcash',label: 'GCash (upload proof at checkout)' }
];

// Curated picks across municipalities — 12 items
const BOX_ITEMS = [
  { name: 'Mini Buko Pie (4-inch)',      town: 'Los Baños', price: 85,  bg: 'linear-gradient(135deg,#e8c87a,#f5e4a8)' },
  { name: 'Classic Buko Pie (9-inch)',   town: 'Los Baños', price: 220, bg: 'linear-gradient(135deg,#e8c87a,#f5e4a8)' },
  { name: 'Espasol (12 pcs)',            town: 'Pakil',     price: 160, bg: 'linear-gradient(135deg,#d8c8a0,#f0e4c0)' },
  { name: 'Kayas Wood Shavings (Bundle)',town: 'Pakil',     price: 120, bg: 'linear-gradient(135deg,#c8b898,#e8d8b8)' },
  { name: 'Monay Ba-i (6 pcs)',          town: 'Bay',       price: 120, bg: 'linear-gradient(135deg,#d4b880,#f0d4a0)' },
  { name: 'Piña Atchara (350g)',         town: 'Calauan',   price: 120, bg: 'linear-gradient(135deg,#c8c040,#e8e060)' },
  { name: 'Fresh Pineapple (3 pcs)',     town: 'Calauan',   price: 150, bg: 'linear-gradient(135deg,#e8c030,#f8e050)' },
  { name: 'Itlog na Maalat (12 pcs)',    town: 'Pila',      price: 180, bg: 'linear-gradient(135deg,#c85050,#e87070)' },
  { name: 'Kesong Puti (250g)',          town: 'Santa Cruz',price: 120, bg: 'linear-gradient(135deg,#f0e8d0,#faf4e8)' },
  { name: 'Arabica Coffee Beans (200g)', town: 'Majayjay',  price: 320, bg: 'linear-gradient(135deg,#7a5240,#c8a090)' },
  { name: 'Handmade Leather Tsinelas',   town: 'Liliw',     price: 350, bg: 'linear-gradient(135deg,#d4b896,#f0d8bc)' },
  { name: 'Embroidered Table Runner',    town: 'Lumban',    price: 680, bg: 'linear-gradient(135deg,#c8a0c0,#e8d0e4)' }
];

function buildBoxModal() {
  const modal = document.createElement('div');
  modal.className = 'boxmodal';
  modal.innerHTML = `
    <div class="boxmodal__card" role="dialog" aria-modal="true" aria-label="Pasalubong box builder">
      <button class="boxmodal__close" aria-label="Close">&times;</button>
      <div class="boxmodal__steps" id="boxSteps">
        <span class="boxmodal__step is-active" data-step="1">1 · Pick Items</span>
        <span class="boxmodal__step" data-step="2">2 · Review Box</span>
        <span class="boxmodal__step" data-step="3">3 · Done</span>
      </div>
      <div class="boxmodal__body" id="boxBody"></div>
    </div>`;
  document.body.appendChild(modal);

  const state = { picked: new Map(), fulfillment: 'pickup', payment: 'cod', step: 1 };
  const body = modal.querySelector('#boxBody');
  const MIN_PICK = 3, MAX_PICK = 5, MAX_QTY = 3;

  function open() {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderStep1();
  }
  function close() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
  modal.querySelector('.boxmodal__close').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

  function setStep(n) {
    state.step = n;
    modal.querySelectorAll('.boxmodal__step').forEach(s =>
      s.classList.toggle('is-active', +s.dataset.step === n));
  }

  // ---------- Step 1: pick items ----------
  function renderStep1() {
    setStep(1);
    body.innerHTML = `
      <h3 class="boxmodal__title">Pick 3–5 items for your box</h3>
      <p class="boxmodal__hint">Selected: <strong id="boxCount">0</strong> / ${MAX_PICK} — minimum ${MIN_PICK} to continue.
        Mix towns for the ultimate pasalubong box!</p>
      <div class="box-pick__grid">
        ${BOX_ITEMS.map((it, i) => `
          <button class="box-pick" data-i="${i}" ${state.picked.has(i) ? 'disabled' : ''}>
            <span class="box-pick__swatch" style="background:${it.bg}"></span>
            <span class="box-pick__name">${it.name}</span>
            <span class="box-pick__town">${it.town}</span>
            <span class="box-pick__price">${peso(it.price)}</span>
            <span class="box-pick__add">+ Add</span>
          </button>`).join('')}
      </div>
      <div class="boxmodal__footer">
        <span class="boxmodal__total-label">Est. items total: <strong id="boxItemsTotal">₱ 0.00</strong></span>
        <button class="boxmodal__btn boxmodal__btn--solid" id="boxNext" disabled>Review My Box →</button>
      </div>`;

    body.querySelectorAll('.box-pick').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.i;
        if (state.picked.has(i) || state.picked.size >= MAX_PICK) return;
        state.picked.set(i, 1);
        btn.classList.add('is-picked');
        btn.querySelector('.box-pick__add').textContent = '✓ Added';
        btn.disabled = true;
        refreshStep1();
      });
    });
    refreshStep1();
    body.querySelector('#boxNext').addEventListener('click', renderStep2);
  }

  function refreshStep1() {
    const n = state.picked.size;
    const total = [...state.picked.keys()].reduce((s, i) => s + BOX_ITEMS[i].price, 0);
    body.querySelector('#boxCount').textContent = n;
    body.querySelector('#boxItemsTotal').textContent = peso(total);
    body.querySelector('#boxNext').disabled = n < MIN_PICK;
    // re-enable unpicked buttons if under max
    body.querySelectorAll('.box-pick').forEach(btn => {
      const i = +btn.dataset.i;
      btn.disabled = state.picked.has(i) || n >= MAX_PICK;
    });
  }

  // ---------- Step 2: review ----------
  function renderStep2() {
    setStep(2);
    const itemsTotal = [...state.picked.entries()].reduce((s, [i, q]) => s + BOX_ITEMS[i].price * q, 0);
    const fFee = FULFILLMENT.find(f => f.id === state.fulfillment).fee;
    const grand = itemsTotal + BOX_FEE + fFee;

    body.innerHTML = `
      <h3 class="boxmodal__title">Your Pasalubong Box 🎁</h3>
      <div class="box-review__list">
        ${[...state.picked.entries()].map(([i, q]) => {
          const it = BOX_ITEMS[i];
          return `
          <div class="box-review__item">
            <span class="box-review__swatch" style="background:${it.bg}"></span>
            <div class="box-review__info">
              <strong>${it.name}</strong>
              <span>${it.town} · ${peso(it.price)} each</span>
            </div>
            <div class="box-review__qty">
              <button data-i="${i}" data-d="-1" ${q <= 1 ? 'disabled' : ''}>−</button>
              <span>${q}</span>
              <button data-i="${i}" data-d="1" ${q >= MAX_QTY ? 'disabled' : ''}>+</button>
            </div>
            <span class="box-review__line">${peso(it.price * q)}</span>
            <button class="box-review__remove" data-i="${i}" title="Remove">&times;</button>
          </div>`;
        }).join('')}
      </div>

      <div class="box-review__options">
        <div class="box-review__group">
          <div class="box-review__label">Fulfillment</div>
          ${FULFILLMENT.map(f => `
            <label class="box-review__radio ${state.fulfillment === f.id ? 'is-active' : ''}" data-group="fulfillment" data-id="${f.id}">
              <input type="radio" name="fulfillment" ${state.fulfillment === f.id ? 'checked' : ''}>
              ${f.label} ${f.fee ? `(+${peso(f.fee)})` : '(Free)'}
            </label>`).join('')}
        </div>
        <div class="box-review__group">
          <div class="box-review__label">Payment</div>
          ${PAYMENTS.map(p => `
            <label class="box-review__radio ${state.payment === p.id ? 'is-active' : ''}" data-group="payment" data-id="${p.id}">
              <input type="radio" name="payment" ${state.payment === p.id ? 'checked' : ''}>
              ${p.label}
            </label>`).join('')}
        </div>
      </div>

      <div class="boxmodal__footer">
        <div class="boxmodal__summary">
          <div><span>Items</span><span id="sumItems">${peso(itemsTotal)}</span></div>
          <div><span>Box fee</span><span>${peso(BOX_FEE)}</span></div>
          <div><span>Delivery</span><span id="sumDel">${peso(fFee)}</span></div>
          <div class="boxmodal__grand"><span>Total</span><span id="sumTotal">${peso(grand)}</span></div>
        </div>
        <div class="boxmodal__actions">
          <button class="boxmodal__btn boxmodal__btn--ghost" id="boxBack">← Back</button>
          <button class="boxmodal__btn boxmodal__btn--solid" id="boxPlace">Place Order 🎉</button>
        </div>
      </div>`;

    // qty steppers
    body.querySelectorAll('.box-review__qty button').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.i, d = +btn.dataset.d;
        const q = state.picked.get(i) + d;
        if (q < 1) { state.picked.delete(i); }
        else state.picked.set(i, Math.min(q, MAX_QTY));
        if (state.picked.size < MIN_PICK) { renderStep1(); return; }
        renderStep2();
      });
    });
    body.querySelectorAll('.box-review__remove').forEach(btn => {
      btn.addEventListener('click', () => {
        state.picked.delete(+btn.dataset.i);
        if (state.picked.size < MIN_PICK) renderStep1(); else renderStep2();
      });
    });

    // radio groups
    body.querySelectorAll('.box-review__radio').forEach(label => {
      label.addEventListener('click', () => {
        const group = label.dataset.group, id = label.dataset.id;
        state[group] = id;
        body.querySelectorAll(`.box-review__radio[data-group="${group}"]`).forEach(l =>
          l.classList.toggle('is-active', l.dataset.id === id));
        const fee = group === 'fulfillment'
          ? FULFILLMENT.find(f => f.id === id).fee : 0;
        const items = [...state.picked.entries()].reduce((s, [i, q]) => s + BOX_ITEMS[i].price * q, 0);
        const curFee = FULFILLMENT.find(f => f.id === state.fulfillment).fee;
        body.querySelector('#sumDel').textContent = peso(group === 'fulfillment' ? fee : curFee);
        body.querySelector('#sumTotal').textContent = peso(items + BOX_FEE + (group === 'fulfillment' ? fee : curFee));
      });
    });

    body.querySelector('#boxBack').addEventListener('click', renderStep1);
    body.querySelector('#boxPlace').addEventListener('click', renderStep3);
  }

  // ---------- Step 3: confirmation ----------
  function renderStep3() {
    setStep(3);
    const orderNo = 'LF-BOX-' + Math.floor(1000 + Math.random() * 9000);
    const towns = [...new Set([...state.picked.keys()].map(i => BOX_ITEMS[i].town))];
    const itemsTotal = [...state.picked.entries()].reduce((s, [i, q]) => s + BOX_ITEMS[i].price * q, 0);
    const f = FULFILLMENT.find(x => x.id === state.fulfillment);
    const total = itemsTotal + BOX_FEE + f.fee;

    body.innerHTML = `
      <div class="box-success">
        <div class="box-success__emoji">🎉</div>
        <h3 class="boxmodal__title">Order placed!</h3>
        <p class="box-success__order">Order <strong>${orderNo}</strong> — ${towns.length} town${towns.length > 1 ? 's' : ''} in one box.</p>
        <div class="box-success__summary">
          ${[...state.picked.entries()].map(([i, q]) => `
            <div class="box-success__row"><span>${BOX_ITEMS[i].name} × ${q}</span><span>${peso(BOX_ITEMS[i].price * q)}</span></div>`).join('')}
          <div class="box-success__row"><span>Box fee + ${f.label}</span><span>${peso(BOX_FEE + f.fee)}</span></div>
          <div class="box-success__row box-success__row--total"><span>Total</span><span>${peso(total)}</span></div>
        </div>
        <p class="box-success__note">${state.payment === 'cod'
          ? '💵 Pay in cash upon delivery or pickup.'
          : '📱 GCash payment — you\'ll upload your proof at checkout.'}</p>
        <div class="boxmodal__actions">
          <button class="boxmodal__btn boxmodal__btn--ghost" id="boxDone">Done</button>
          <button class="boxmodal__btn boxmodal__btn--solid" id="boxAgain">Build Another</button>
        </div>
      </div>`;

    body.querySelector('#boxDone').addEventListener('click', close);
    body.querySelector('#boxAgain').addEventListener('click', () => {
      state.picked.clear();
      renderStep1();
    });
  }

  document.getElementById('openBoxBuilder')?.addEventListener('click', open);
  return { open };
}


// ============================================================
// INIT
// ============================================================
renderMakers();
buildBoxModal();
