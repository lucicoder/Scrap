/* ============================================================
   GreenKabadi — Doorstep Scrap Pickup Service
   Vanilla JS app: rate list, calculator, booking (WhatsApp),
   and a client-side admin rate manager backed by localStorage.
   ============================================================ */

/* ============================================================
   CONFIGURATION — edit these to match your business
   ============================================================ */
const CONFIG = {
  // WhatsApp number in international format WITHOUT '+' or spaces
  whatsappNumber: '919876543210',
  businessName: 'GreenKabadi',
  minimumPickupKg: 10,
  // ⚠️ ADMIN PIN — change this before going live. Default: 1234
  adminPin: '1234',
  localStorageRatesKey: 'greenkabadi.rates.v1',
  localStorageUpdatedKey: 'greenkabadi.rates.updated.v1',
};

/* ============================================================
   DEFAULT SCRAP RATE DATA
   Category keys map to the pill filters and admin dropdown.
   ============================================================ */
const CATEGORIES = {
  paper:   { label: 'Paper & Cardboard',          icon: 'fa-solid fa-newspaper' },
  metal:   { label: 'Metals (Iron, Copper, Brass)', icon: 'fa-solid fa-magnet' },
  plastic: { label: 'Plastics',                   icon: 'fa-solid fa-bottle-water' },
  ewaste:  { label: 'E-Waste & Appliances',       icon: 'fa-solid fa-plug' },
};

const DEFAULT_RATES = [
  { id: 'newspaper',   name: 'Newspaper',        category: 'paper',   rate: 14,   unit: 'kg',    note: 'Clean & dry',        available: true },
  { id: 'books',       name: 'Books / Office Paper', category: 'paper', rate: 12, unit: 'kg',   note: 'Loose or bundled',   available: true },
  { id: 'cardboard',   name: 'Cardboard Boxes',  category: 'paper',   rate: 8,    unit: 'kg',    note: 'Flattened preferred', available: true },
  { id: 'magazines',   name: 'Magazines / Glossy Paper', category: 'paper', rate: 10, unit: 'kg', note: 'Clean & dry',       available: true },
  { id: 'iron',        name: 'Iron (Loose / Scrap)', category: 'metal', rate: 26, unit: 'kg',    note: 'Rust-free earns more', available: true },
  { id: 'steel',       name: 'Steel Utensils',   category: 'metal',   rate: 35,   unit: 'kg',    note: 'Old pots, plates',   available: true },
  { id: 'copper',      name: 'Copper Wire / Scrap', category: 'metal', rate: 480, unit: 'kg',    note: 'Higher rate if insulation removed', available: true },
  { id: 'brass',       name: 'Brass Items',      category: 'metal',    rate: 340,  unit: 'kg',    note: 'Tap fittings, decor', available: true },
  { id: 'aluminium',   name: 'Aluminium (Foil / Cans / Scrap)', category: 'metal', rate: 110, unit: 'kg', note: 'Clean cans fetch top rate', available: true },
  { id: 'hardplastic', name: 'Hard Plastic (Buckets, Toys)', category: 'plastic', rate: 12, unit: 'kg', note: 'Rigid plastic only', available: true },
  { id: 'pet',         name: 'PET Bottles / Soft Plastic', category: 'plastic', rate: 8, unit: 'kg', note: 'Crushed & dry',     available: true },
  { id: 'mixplastic',  name: 'Mixed Plastic Containers', category: 'plastic', rate: 6, unit: 'kg', note: 'Labels removed preferred', available: true },
  { id: 'laptop',      name: 'Old Laptop',       category: 'ewaste',  rate: 250,  unit: 'piece', note: 'Working or for parts', available: true },
  { id: 'desktop',     name: 'Old Desktop CPU',  category: 'ewaste',  rate: 300,  unit: 'piece', note: 'With or without monitor', available: true },
  { id: 'monitor',     name: 'Old Monitor (LCD/LED)', category: 'ewaste', rate: 120, unit: 'piece', note: 'Intact screen',     available: true },
  { id: 'washing',     name: 'Washing Machine', category: 'ewaste',   rate: 400,  unit: 'piece', note: 'Top or front load',  available: true },
  { id: 'fridge',      name: 'Refrigerator',     category: 'ewaste',   rate: 500,  unit: 'piece', note: 'Single/double door differs', available: true },
  { id: 'ac',          name: 'Split AC (Old)',   category: 'ewaste',   rate: 3500, unit: 'piece', note: 'With outdoor unit',   available: true },
  { id: 'tv',          name: 'Old TV (CRT/LCD)', category: 'ewaste',    rate: 200,  unit: 'piece', note: 'Any size considered', available: true },
  { id: 'ups',         name: 'UPS / Inverter Battery', category: 'ewaste', rate: 150, unit: 'piece', note: 'Lead-acid battery', available: true },
];

/* ============================================================
   SERVICES AREA + FAQ DATA
   ============================================================ */
const SERVICE_AREAS = [
  'Sector 21 & 22', 'Model Town', 'Civil Lines', 'Green Park', 'Rajendra Nagar',
  'Shastri Nagar', 'Civil Lines Extension', 'Vikas Colony', 'Gandhi Nagar', 'Ring Road',
  'Old City / Chowk Bazaar', 'Industrial Area Phase 1', 'Sector 14 & 15', 'Riverside Colony', 'Metro City Center',
];

const FAQS = [
  { q: 'Are your weighing scales accurate?',
    a: 'Yes. Every pickup executive carries a certified digital weighing scale, and all items are weighed in front of you. You see the exact reading and the calculated amount before payment is made.' },
  { q: 'Which items do you accept?',
    a: 'We accept newspaper, books, cardboard, magazines, iron, steel, copper, brass, aluminium, hard and soft plastics, PET bottles, plus e-waste such as laptops, desktops, monitors, TVs, washing machines, refrigerators, ACs and inverter batteries. Heavy construction debris, glass shards and hazardous chemicals are not accepted.' },
  { q: 'Is there a minimum pickup quantity?',
    a: 'Yes — a minimum load of about 10 kg of scrap (or an equivalent value, e.g. a single appliance) is required for a free doorstep pickup. Smaller loads can be clubbed with your next monthly pickup.' },
  { q: 'How and when do I get paid?',
    a: 'Immediately after weighing, on the spot — via UPI to any Indian UPI ID, or in cash, whichever you prefer. There are no deductions or hidden charges.' },
  { q: 'Do I need to be home during pickup?',
    a: 'Yes, or an authorised family member should be present, since items are weighed and paid at the doorstep. You can reschedule free of charge over WhatsApp.' },
  { q: 'How often do rates change?',
    a: 'Scrap rates follow the wholesale commodity market, so they are reviewed regularly. The “Rates last updated” badge on this page always shows the date our listed prices were last verified.' },
];

/* ============================================================
   STATE
   ============================================================ */
let rates = [];                       // current material list (source of truth)
let activeCategory = 'all';            // pill filter
let searchTerm = '';                  // rate search box
let estimate = {};                     // { materialId: qty } — qty is kg or pieces
let adminAuthenticated = false;
let adminDraft = [];                  // admin edits held here until "Save Changes"

/* ============================================================
   SMALL HELPERS
   ============================================================ */
const $ = (sel) => document.querySelector(sel);
const rupee = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(message, type = 'success') {
  const el = $('#toast');
  el.textContent = message;
  el.className = 'toast show ' + type;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.className = 'toast ' + type; }, 2600);
}

function openModal(id) { $('#' + id).hidden = false; document.body.style.overflow = 'hidden'; }
function closeModal(id) { $('#' + id).hidden = true; document.body.style.overflow = ''; }

/* ============================================================
   PERSISTENCE — rates + "last updated" timestamp
   ============================================================ */
function loadRates() {
  try {
    const stored = JSON.parse(localStorage.getItem(CONFIG.localStorageRatesKey) || 'null');
    rates = Array.isArray(stored) && stored.length ? stored : structuredClone(DEFAULT_RATES);
  } catch { rates = structuredClone(DEFAULT_RATES); }

  if (!localStorage.getItem(CONFIG.localStorageUpdatedKey)) {
    localStorage.setItem(CONFIG.localStorageUpdatedKey, new Date().toISOString());
  }
}

function persistRates(list) {
  rates = list;
  localStorage.setItem(CONFIG.localStorageRatesKey, JSON.stringify(list));
  localStorage.setItem(CONFIG.localStorageUpdatedKey, new Date().toISOString());
}

function lastUpdatedLabel() {
  const iso = localStorage.getItem(CONFIG.localStorageUpdatedKey);
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ============================================================
   NAVBAR — mobile menu toggle
   ============================================================ */
function initNavbar() {
  const toggle = $('#menuToggle');
  const links = $('#navLinks');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  // Close mobile menu after choosing a link
  links.addEventListener('click', (e) => {
    if (e.target.closest('a') && links.classList.contains('open')) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }
  });
}

/* ============================================================
   RATE LIST RENDERING (search + category pills + cards)
   ============================================================ */
function renderCategoryPills() {
  const wrap = $('#categoryPills');
  const pills = [{ key: 'all', label: 'All' }]
    .concat(Object.entries(CATEGORIES).map(([key, c]) => ({ key, label: c.label })));

  wrap.innerHTML = pills.map((p) =>
    `<button class="pill ${p.key === activeCategory ? 'active' : ''}" data-cat="${p.key}" role="tab"
       aria-selected="${p.key === activeCategory}">${esc(p.label)}</button>`
  ).join('');

  wrap.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCategoryPills();
      renderRateGrid();
    });
  });
}

function visibleRates() {
  const term = searchTerm.trim().toLowerCase();
  return rates.filter((m) => {
    const catOk = activeCategory === 'all' || m.category === activeCategory;
    const termOk = !term || m.name.toLowerCase().includes(term) || (CATEGORIES[m.category]?.label || '').toLowerCase().includes(term);
    return catOk && termOk;
  });
}

function renderRateGrid() {
  const grid = $('#rateGrid');
  const list = visibleRates();
  $('#rateEmpty').hidden = list.length > 0;

  grid.innerHTML = list.map((m) => {
    const cat = CATEGORIES[m.category] || { icon: 'fa-solid fa-box', label: m.category };
    const qty = estimate[m.id];
    const inEstimate = qty != null;
    return `
      <article class="material-card ${m.available ? '' : 'paused'}" data-id="${esc(m.id)}">
        <div class="mc-top">
          <span class="mc-icon"><i class="${cat.icon}"></i></span>
          <span class="mc-cat">${esc(cat.label)}</span>
        </div>
        <h3 class="mc-name">${esc(m.name)}</h3>
        <div class="mc-price">${rupee(m.rate)} <small>/ ${m.unit === 'piece' ? 'piece' : 'kg'}</small></div>
        <p class="mc-note"><i class="fa-solid fa-circle-check"></i> ${esc(m.note || '—')}</p>
        ${m.available
          ? `<button class="mc-add ${inEstimate ? 'added' : ''}" data-add="${esc(m.id)}">
               <i class="fa-solid ${inEstimate ? 'fa-check' : 'fa-plus'}"></i>
               ${inEstimate ? `In estimate (${qty} ${m.unit === 'piece' ? 'pcs' : 'kg'})` : '+ Add to Estimate'}
             </button>`
          : `<span class="mc-paused-tag"><i class="fa-solid fa-pause"></i> Temporarily paused</span>`}
      </article>`;
  }).join('');

  // Bind add buttons
  grid.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.add;
      const mat = rates.find((r) => r.id === id);
      if (!estimate[id]) estimate[id] = mat.unit === 'piece' ? 1 : 5; // sensible default qty
      renderRateGrid();
      renderEstimate();
      toast(`${mat.name} added to your estimate`);
    });
  });
}

function initRateSearch() {
  $('#rateSearch').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderRateGrid();
  });
}

/* ============================================================
   CALCULATOR / ESTIMATE
   ============================================================ */
function estimateRows() {
  return Object.keys(estimate)
    .map((id) => ({ mat: rates.find((r) => r.id === id), qty: estimate[id] }))
    .filter((row) => row.mat); // drop rows whose material was deleted
}

function renderEstimate() {
  const listEl = $('#estimateList');
  const rows = estimateRows();

  if (!rows.length) {
    listEl.innerHTML = `<p class="estimate-empty" id="estimateEmpty"><i class="fa-solid fa-basket-shopping"></i> Nothing added yet. Pick items from the rate list above to get an instant estimate.</p>`;
  } else {
    listEl.innerHTML = rows.map(({ mat, qty }) => {
      const unitLabel = mat.unit === 'piece' ? 'pieces' : 'kg';
      return `
        <div class="est-row" data-row="${esc(mat.id)}">
          <div class="est-info">
            <strong>${esc(mat.name)}</strong>
            <small>${rupee(mat.rate)} / ${unitLabel === 'pieces' ? 'piece' : 'kg'}</small>
          </div>
          <button class="est-remove" data-remove="${esc(mat.id)}" aria-label="Remove ${esc(mat.name)}"><i class="fa-solid fa-xmark"></i></button>
          <div class="est-qty">
            <label for="qty-${esc(mat.id)}">${unitLabel}</label>
            <input type="number" id="qty-${esc(mat.id)}" min="0" step="${mat.unit === 'piece' ? 1 : 0.5}" value="${qty}" data-qty="${esc(mat.id)}" inputmode="decimal" />
          </div>
          <span class="est-amount">${rupee(mat.rate * (Number(qty) || 0))}</span>
        </div>`;
    }).join('');

    listEl.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        delete estimate[btn.dataset.remove];
        renderEstimate();
        renderRateGrid();
        updateEstimateBar();
      });
    });
    listEl.querySelectorAll('[data-qty]').forEach((input) => {
      input.addEventListener('input', (e) => {
        const id = e.target.dataset.qty;
        const v = Math.max(0, Number(e.target.value) || 0);
        estimate[id] = v;
        // Update the row amount + totals without a full re-render (keeps focus).
        const row = e.target.closest('.est-row');
        const mat = rates.find((r) => r.id === id);
        row.querySelector('.est-amount').textContent = rupee(mat.rate * v);
        updateTotals();
        updateEstimateBar();
      });
    });
  }

  updateTotals();
  updateEstimateBar();
}

function estimateTotalValue() {
  return estimateRows().reduce((sum, { mat, qty }) => sum + mat.rate * (Number(qty) || 0), 0);
}

function updateTotals() {
  $('#estimateTotal').textContent = rupee(estimateTotalValue());
}

/* Sticky bottom bar summarizing the estimate on mobile & desktop */
function updateEstimateBar() {
  const bar = $('#estimateBar');
  const count = estimateRows().length;
  bar.hidden = count === 0;
  $('#ebCount').textContent = count;
  $('#ebTotal').textContent = rupee(estimateTotalValue());
  $('#whatsappFloat').classList.toggle('shifted', count > 0);
}

/* Build a human-readable item list used in the booking form & WhatsApp text */
function estimateItemsText() {
  return estimateRows().map(({ mat, qty }) => {
    const unit = mat.unit === 'piece' ? 'pc' : 'kg';
    return `• ${mat.name} — approx ${qty} ${unit} @ ${rupee(mat.rate)}/${unit} ≈ ${rupee(mat.rate * qty)}`;
  }).join('\n');
}

function initCalculatorActions() {
  $('#clearEstimate').addEventListener('click', () => {
    estimate = {};
    renderEstimate();
    renderRateGrid();
    toast('Estimate cleared');
  });

  // "Book Pickup with This Estimate" → auto-fill booking form + scroll
  $('#estimateToBooking').addEventListener('click', () => {
    const rows = estimateRows();
    if (!rows.length) { toast('Add at least one material to your estimate first.', 'error'); return; }
    fillBookingFromEstimate();
    $('#book').scrollIntoView({ behavior: 'smooth' });
    toast('Estimate copied into the booking form');
  });
}

function fillBookingFromEstimate() {
  const items = estimateItemsText();
  const total = estimateTotalValue();
  const existing = $('#bkItems').value.trim();
  const suffix = existing ? '\n' + existing : '';
  $('#bkItems').value = items + suffix;
  $('#formEstimateValue').textContent = rupee(total);
  $('#formEstimateBadge').hidden = false;
}

/* ============================================================
   BOOKING FORM — validation + WhatsApp deep link
   ============================================================ */
function setErr(inputId, message) {
  const field = $('#' + inputId).closest('.form-field');
  field.classList.toggle('invalid', Boolean(message));
  field.querySelector('.err').textContent = message || '';
}

function initBookingForm() {
  const form = $('#bookingForm');
  const dateInput = $('#bkDate');
  // Allow today onward only
  dateInput.min = new Date().toISOString().split('T')[0];

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // --- Validation ---
    const name = $('#bkName').value.trim();
    const phone = $('#bkPhone').value.trim();
    const area = $('#bkArea').value.trim();
    const date = dateInput.value;
    const slot = $('#bkSlot').value;

    let ok = true;
    if (name.length < 2) { setErr('bkName', 'Please enter your full name.'); ok = false; } else setErr('bkName');
    if (!/^[6-9]\d{9}$/.test(phone)) { setErr('bkPhone', 'Enter a valid 10-digit Indian mobile number.'); ok = false; } else setErr('bkPhone');
    if (area.length < 3) { setErr('bkArea', 'Please enter your locality or colony.'); ok = false; } else setErr('bkArea');
    if (!date) { setErr('bkDate', 'Choose a preferred date.'); ok = false; } else setErr('bkDate');
    if (!slot) { setErr('bkSlot', 'Choose a time slot.'); ok = false; } else setErr('bkSlot');
    if (!ok) { toast('Please fix the highlighted fields.', 'error'); return; }

    // --- Compose WhatsApp message ---
    const itemsText = $('#bkItems').value.trim() || 'To be confirmed at pickup';
    const rows = estimateRows();
    const estTotal = estimateTotalValue();
    const prettyDate = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

    const lines = [
      `Hello ${CONFIG.businessName}! I'd like to book a doorstep scrap pickup.`,
      ``,
      `*Booking Details*`,
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Locality: ${area}`,
      `Preferred Date: ${prettyDate}`,
      `Time Slot: ${slot}`,
      ``,
      `*Estimated Items / Notes*`,
      itemsText,
    ];
    if (rows.length) {
      lines.push('', `*Estimated Value: ${rupee(estTotal)}* (to be confirmed after digital weighing)`);
    }
    lines.push('', `Please confirm my pickup. Thank you!`);

    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    toast('Opening WhatsApp with your booking details…');
  });
}

/* ============================================================
   SERVICE AREAS + FAQ RENDERING
   ============================================================ */
function renderAreas() {
  $('#areasGrid').innerHTML = SERVICE_AREAS.map(
    (a) => `<span class="area-chip"><i class="fa-solid fa-location-dot"></i> ${esc(a)}</span>`
  ).join('');
}

function renderFaqs() {
  $('#faqList').innerHTML = FAQS.map(
    (f) => `
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false">${esc(f.q)} <i class="fa-solid fa-chevron-down"></i></button>
        <div class="faq-a"><p>${esc(f.a)}</p></div>
      </div>`
  ).join('');

  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((i) => {
        i.classList.remove('open');
        i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
}

/* ============================================================
   ADMIN PANEL — PIN login, table editor, add/delete,
   save to localStorage, reset, export/import JSON.
   ============================================================ */
function initAdmin() {
  const loginBtn = $('#adminLoginBtn');
  const loginModal = $('#adminLoginModal');
  const panelModal = $('#adminPanelModal');

  // Footer trigger → login modal (or panel if already authenticated)
  loginBtn.addEventListener('click', () => {
    if (adminAuthenticated) { startAdminSession(); openModal('adminPanelModal'); }
    else { $('#adminPin').value = ''; setAdminPinErr(''); openModal('adminLoginModal'); setTimeout(() => $('#adminPin').focus(), 60); }
  });

  // Close buttons on both modals
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  // Click outside to close
  [loginModal, panelModal].forEach((ov) => {
    ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(ov.id); });
  });
  // Escape closes topmost modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!panelModal.hidden) closeModal('adminPanelModal');
      else if (!loginModal.hidden) closeModal('adminLoginModal');
    }
  });

  // --- PIN submit ---
  $('#adminLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const pin = $('#adminPin').value;
    if (pin === CONFIG.adminPin) {
      adminAuthenticated = true;
      closeModal('adminLoginModal');
      startAdminSession();
      openModal('adminPanelModal');
      toast('Welcome! Admin panel unlocked.');
    } else {
      setAdminPinErr('Incorrect PIN. Try again.');
    }
  });

  // --- Table interactions (event delegation) ---
  $('#adminTableBody').addEventListener('input', (e) => {
    const td = e.target.closest('td[data-field]');
    if (!td) return;
    const id = td.closest('tr').dataset.id;
    const field = td.dataset.field;
    const mat = adminDraft.find((m) => m.id === id);
    if (!mat) return;

    if (field === 'rate') mat.rate = Math.max(0, Number(e.target.value) || 0);
    else if (field === 'available') mat.available = e.target.checked || e.target.value === 'true';
    else mat[field] = e.target.value; // name, note, category, unit
  });

  // Availability toggle & delete buttons
  $('#adminTableBody').addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-toggle]');
    if (toggle) {
      const mat = adminDraft.find((m) => m.id === toggle.dataset.toggle);
      mat.available = !mat.available;
      toggle.className = 'status-pill ' + (mat.available ? 'on' : 'off');
      toggle.innerHTML = mat.available ? '<i class="fa-solid fa-check"></i> In Stock' : '<i class="fa-solid fa-pause"></i> Paused';
      return;
    }
    const del = e.target.closest('[data-delete]');
    if (del && confirm('Delete this material from the rate list?')) {
      adminDraft = adminDraft.filter((m) => m.id !== del.dataset.delete);
      delete estimate[del.dataset.delete];
      renderAdminTable();
      renderEstimate();
    }
  });

  // --- Add new material ---
  $('#adminAddForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#newName').value.trim();
    const rate = Number($('#newRate').value);
    if (name.length < 2 || !(rate > 0)) {
      setAddErr('Enter a material name and a rate greater than zero.');
      return;
    }
    adminDraft.push({
      id: 'custom-' + Date.now().toString(36),
      name,
      category: $('#newCategory').value,
      rate,
      unit: $('#newUnit').value,
      note: $('#newNote').value.trim() || 'As per condition',
      available: true,
    });
    setAddErr('');
    e.target.reset();
    renderAdminTable();
    toast(`"${name}" added — remember to press Save Changes.`);
  });

  // --- Save changes ---
  $('#adminSave').addEventListener('click', () => {
    persistRates(structuredClone(adminDraft));
    // Drop estimate rows that reference removed materials, keep prices fresh
    Object.keys(estimate).forEach((id) => { if (!rates.some((r) => r.id === id)) delete estimate[id]; });
    refreshPublicViews();
    toast('Rates saved and published to the website.');
  });

  // --- Reset to defaults ---
  $('#adminReset').addEventListener('click', () => {
    if (!confirm('Reset ALL rates to the default list? Your custom items and edits will be lost.')) return;
    adminDraft = structuredClone(DEFAULT_RATES);
    persistRates(structuredClone(DEFAULT_RATES));
    estimate = {};
    refreshPublicViews();
    renderAdminTable();
    toast('Rates reset to defaults.');
  });

  // --- Export JSON backup ---
  $('#adminExport').addEventListener('click', () => {
    const payload = { exportedAt: new Date().toISOString(), business: CONFIG.businessName, rates: adminDraft };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `greenkabadi-rates-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Rate backup exported.');
  });

  // --- Import JSON backup ---
  $('#adminImportTrigger').addEventListener('click', () => $('#adminImportFile').click());
  $('#adminImportFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : parsed.rates;
      if (!Array.isArray(list) || !list.every((m) => m.name && m.rate)) throw new Error('bad shape');
      const sanitized = list.map((m, i) => ({
        id: m.id || 'imp-' + i + '-' + Date.now().toString(36),
        name: String(m.name),
        category: CATEGORIES[m.category] ? m.category : 'paper',
        rate: Number(m.rate) || 0,
        unit: m.unit === 'piece' ? 'piece' : 'kg',
        note: String(m.note || ''),
        available: m.available !== false,
      }));
      adminDraft = sanitized;
      renderAdminTable();
      toast(`Loaded ${sanitized.length} materials — press Save Changes to publish.`);
    } catch {
      toast('Could not read that file. Expected a GreenKabadi rates JSON backup.', 'error');
    } finally {
      e.target.value = '';
    }
  });

  // --- Logout ---
  $('#adminLogout').addEventListener('click', () => {
    adminAuthenticated = false;
    closeModal('adminPanelModal');
    toast('Logged out of admin panel.');
  });
}

function setAdminPinErr(msg) {
  const field = $('#adminPin').closest('.form-field');
  field.classList.toggle('invalid', Boolean(msg));
  field.querySelector('.err').textContent = msg;
}
function setAddErr(msg) {
  $('[data-err-for="adminAddForm"]').textContent = msg;
}

/* Begin an admin session with a fresh editable draft copy */
function startAdminSession() {
  adminDraft = structuredClone(rates);
  renderAdminTable();
}

/* Editable table: one row per material */
function renderAdminTable() {
  $('#adminTableBody').innerHTML = adminDraft.map((m) => `
    <tr data-id="${esc(m.id)}">
      <td><input class="cell-name" type="text" value="${esc(m.name)}" data-field="name" aria-label="Material name"></td>
      <td>
        <select data-field="category" aria-label="Category">
          ${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}" ${m.category === k ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
      </td>
      <td><input class="cell-rate" type="number" min="0" step="0.5" value="${m.rate}" data-field="rate" aria-label="Rate in rupees"></td>
      <td>
        <select data-field="unit" aria-label="Unit">
          <option value="kg" ${m.unit === 'kg' ? 'selected' : ''}>per kg</option>
          <option value="piece" ${m.unit === 'piece' ? 'selected' : ''}>per piece</option>
        </select>
      </td>
      <td><input class="cell-note" type="text" value="${esc(m.note || '')}" data-field="note" aria-label="Condition note"></td>
      <td>
        <button class="status-pill ${m.available ? 'on' : 'off'}" data-toggle="${esc(m.id)}">
          ${m.available ? '<i class="fa-solid fa-check"></i> In Stock' : '<i class="fa-solid fa-pause"></i> Paused'}
        </button>
      </td>
      <td><button class="row-delete" data-delete="${esc(m.id)}" aria-label="Delete ${esc(m.name)}"><i class="fa-solid fa-trash"></i></button></td>
    </tr>`).join('');
}

/* Re-render every public view that depends on rates (used after admin save/reset) */
function refreshPublicViews() {
  $('#lastUpdatedDate').textContent = lastUpdatedLabel();
  renderRateGrid();
  renderEstimate();
  $('#formEstimateValue').textContent = rupee(estimateTotalValue());
  $('#formEstimateBadge').hidden = estimateRows().length === 0;
}

/* ============================================================
   BOOT
   ============================================================ */
function init() {
  $('#footerYear').textContent = new Date().getFullYear();
  loadRates();
  $('#lastUpdatedDate').textContent = lastUpdatedLabel();

  initNavbar();
  renderCategoryPills();
  initRateSearch();
  renderRateGrid();
  renderEstimate();
  initCalculatorActions();
  initBookingForm();
  renderAreas();
  renderFaqs();
  initAdmin();
}

document.addEventListener('DOMContentLoaded', init);
