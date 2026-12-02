/* ============================================================
   ZUNSPORTS storefront — app.js
   Data: Firebase RTDB /zunsports_v1 (live), SEED fallback.
   ============================================================ */
const firebaseConfig = {
  apiKey: "AIzaSyAYqGyOkZFZIIU7GeIBvchcCxVlSVieYbY",
  authDomain: "mrxchat-9e6df.firebaseapp.com",
  databaseURL: "https://mrxchat-9e6df-default-rtdb.firebaseio.com",
  projectId: "mrxchat-9e6df",
  storageBucket: "mrxchat-9e6df.firebasestorage.app",
  messagingSenderId: "459711698326",
  appId: "1:459711698326:web:1d40ffcec438a9e417b9b7"
};

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Convert a local PK number (0304...) to wa.me international format. */
function waNumber(num){
  let d = String(num || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0"))  d = "92" + d.slice(1);
  return d;
}
function waLink(num, text){
  return "https://wa.me/" + waNumber(num) + (text ? "?text=" + encodeURIComponent(text) : "");
}

/* ---------- State ---------- */
let DATA = { settings: SEED.settings, categories: SEED.categories, banners: SEED.banners, products: SEED.products };
let state = { q: "", cat: "all", sort: "featured" };
let basket = [];
try { basket = JSON.parse(localStorage.getItem("zunsports_basket") || "[]"); } catch(e){ basket = []; }
if (!Array.isArray(basket)) basket = [];

/* ---------- Helpers ---------- */
/* Category line icons (inline SVG, maroon stroke) — no emoji artwork. */
const CAT_ICONS = {
  hoodies: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.6 5.2C9.4 3.9 10.6 3.2 12 3.2s2.6.7 3.4 2"/><path d="M8.6 5.2 4.5 8l1.7 3.4L8 10.2V20h8v-9.8l1.8 1.2L19.5 8l-4.1-2.8"/><path d="M10 20v-4.2h4V20"/></svg>',
  kits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 4 6.8 5.8 10 8 9v11h8V9l2 1L20 6.8 15 4c-.6 1-1.7 1.6-3 1.6S9.6 5 9 4Z"/><circle cx="12" cy="13.5" r="2.4"/></svg>',
  tracksuits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3.5 5 6v15h14V6l-4.5-2.5c-.5 1.2-1.4 2-2.5 2s-2-.8-2.5-2Z"/><path d="M12 5.5V21"/><path d="M5 13h4.5M14.5 13H19"/></svg>',
  training: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 4 6.8 5.8 10 8 9v11h8V9l2 1L20 6.8 15 4c-.6 1-1.7 1.6-3 1.6S9.6 5 9 4Z"/></svg>',
  _def: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 3.5H11L20.5 13a2 2 0 0 1 0 2.8l-4.7 4.7a2 2 0 0 1-2.8 0L3.5 11Z"/><circle cx="8" cy="8" r="1.6"/></svg>'
};

function catName(id){
  const c = DATA.categories.find(x => x.id === id);
  return c ? c.name : (id || "General");
}
function initials(name){
  return String(name || "?").split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
}
function thumbHTML(p, cls){
  if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.outerHTML=window.__fb('${esc(initials(p.name))}')">`;
  return `<div class="thumb-fallback">${esc(initials(p.name))}</div>`;
}
window.__fb = ini => `<div class="thumb-fallback">${ini}</div>`;

function saveBasket(){ localStorage.setItem("zunsports_basket", JSON.stringify(basket)); }
function basketCount(){ return basket.reduce((a, b) => a + (parseInt(b.qty, 10) || 0), 0); }
function updateBasketBadge(){
  const el = $("#basketCount");
  el.textContent = basketCount();
  el.style.display = basketCount() ? "grid" : "none";
}
function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- Rendering ---------- */
function applySettings(){
  const s = DATA.settings || {};
  document.title = (s.siteTitle || "Zunsports") + " | Sportswear Manufacturer & Exporter — Sialkot, Pakistan";
  $("#announceText").textContent = s.announcement || "";
  $("#logoName").textContent = s.siteTitle || "Zunsports";
  $("#logoTag").textContent = s.tagline || "";
  $("#aboutText").textContent = s.aboutText || "";
  $("#founderName").textContent = s.founder || "Muhammad Umer";
  $("#founderInit").textContent = initials(s.founder || "Muhammad Umer");
  $("#cEmail").textContent = s.email || "";
  $("#cEmail").href = "mailto:" + (s.email || "");
  $("#cWa").textContent = s.whatsapp || "";
  $("#cWa").href = waLink(s.whatsapp, "Hello Zunsports, I have an inquiry.");
  $("#cAddr").textContent = s.address || "";
  $("#footAbout").textContent = (s.siteTitle || "Zunsports") + " — " + (s.tagline || "") + ". " + (s.address || "");
  $("#footEmail").textContent = s.email || "";
  $("#footEmail").href = "mailto:" + (s.email || "");
  $("#footWa").textContent = "WhatsApp: " + (s.whatsapp || "");
  $("#footWa").href = waLink(s.whatsapp);
  $("#waFloat").href = waLink(s.whatsapp, "Hello Zunsports, I have an inquiry about your sportswear.");
  $("#year").textContent = new Date().getFullYear();
  $("#statCats").dataset.count = DATA.categories.length;
  $("#statProds").dataset.count = DATA.products.filter(p => p.active !== false).length;
}

/* Slider */
let slideIdx = 0, slideTimer = null;
function renderSlider(){
  const track = $("#slides"), dots = $("#sliderDots");
  let banners = (DATA.banners || []).filter(b => b.active !== false);
  if (!banners.length){
    banners = [{ title: DATA.settings.heroTitle, subtitle: DATA.settings.heroSubtitle,
                 ctaText: "Shop Products", ctaTarget: "#products",
                 bg: "linear-gradient(120deg,#FDF9F7,#F5E3E3)" }];
  }
  track.innerHTML = banners.map(b => {
    const inner = `<h1>${esc(b.title)}</h1><p>${esc(b.subtitle || "")}</p>
      ${b.ctaText ? `<a class="btn btn-primary" href="${esc(b.ctaTarget || "#products")}">${esc(b.ctaText)}</a>` : ""}`;
    if (b.image) return `<div class="slide has-img" style="background-image:url('${esc(b.image)}')"><div class="slide-panel">${inner}</div></div>`;
    return `<div class="slide" style="background:${esc(b.bg || "linear-gradient(120deg,#FDF9F7,#F5E3E3)")}">${inner}</div>`;
  }).join("");
  dots.innerHTML = banners.map((_, i) => `<button aria-label="Slide ${i+1}" data-i="${i}"></button>`).join("");
  dots.querySelectorAll("button").forEach(d => d.onclick = () => goSlide(parseInt(d.dataset.i, 10)));
  slideIdx = 0; goSlide(0); startAutoplay(banners.length);
}
function goSlide(i){
  const n = $("#slides").children.length; if (!n) return;
  slideIdx = (i + n) % n;
  $("#slides").style.transform = `translateX(-${slideIdx * 100}%)`;
  $$("#sliderDots button").forEach((d, j) => d.classList.toggle("on", j === slideIdx));
}
function startAutoplay(n){
  clearInterval(slideTimer);
  if (n > 1) slideTimer = setInterval(() => goSlide(slideIdx + 1), 5000);
}

/* Categories */
function renderCategories(){
  $("#catGrid").innerHTML = DATA.categories.map(c => `
    <div class="cat-tile reveal ${state.cat === c.id ? "sel" : ""}" data-cat="${esc(c.id)}" tabindex="0" role="button" aria-label="Filter by ${esc(c.name)}">
      <div class="ic">${CAT_ICONS[c.id] || CAT_ICONS._def}</div>
      <h3>${esc(c.name)}</h3><p>${esc(c.blurb || "")}</p>
    </div>`).join("");
  $$("#catGrid .cat-tile").forEach(t => {
    const go = () => { setCategory(t.dataset.cat); document.getElementById("products").scrollIntoView({behavior:"smooth"}); };
    t.onclick = go;
    t.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  });
  const chips = [{ id: "all", name: "All Products" }].concat(DATA.categories);
  $("#chips").innerHTML = chips.map(c =>
    `<button class="chip ${state.cat === c.id ? "on" : ""}" data-cat="${esc(c.id)}">${esc(c.name)}</button>`).join("");
  $$("#chips .chip").forEach(ch => ch.onclick = () => setCategory(ch.dataset.cat));
  const nav = $("#catNav");
  nav.innerHTML = chips.map(c => `<a href="#products" data-cat="${esc(c.id)}" class="${state.cat === c.id ? "active" : ""}">${esc(c.name)}</a>`).join("");
  nav.querySelectorAll("a").forEach(a => a.onclick = () => setCategory(a.dataset.cat));
}
function setCategory(id){ state.cat = id; renderCategories(); renderProducts(); observeReveals(); }

/* Products */
function visibleProducts(){
  let list = DATA.products.filter(p => p.active !== false);
  if (state.cat !== "all") list = list.filter(p => p.category === state.cat);
  if (state.q){
    const q = state.q.toLowerCase();
    list = list.filter(p => (p.name + " " + (p.description || "") + " " + catName(p.category)).toLowerCase().includes(q));
  }
  if (state.sort === "name")  list.sort((a, b) => a.name.localeCompare(b.name));
  if (state.sort === "name2") list.sort((a, b) => b.name.localeCompare(a.name));
  if (state.sort === "featured") list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  return list;
}
function cardHTML(p){
  return `
  <article class="card reveal">
    <div class="thumb">${p.featured ? `<span class="feat-badge">FEATURED</span>` : ""}${thumbHTML(p)}</div>
    <div class="body">
      <span class="cat">${esc(catName(p.category))}</span>
      <h3>${esc(p.name)}</h3>
      <p class="desc">${esc(p.description || "")}</p>
      <div class="meta"><span class="price-note">${esc(p.priceNote || "Price on request")}</span></div>
      <div class="actions">
        <button class="btn btn-ghost" data-view="${esc(p.id)}">Quick View</button>
        <button class="btn btn-primary" data-add="${esc(p.id)}">+ Inquiry</button>
      </div>
    </div>
  </article>`;
}
function bindCardButtons(scope){
  scope.querySelectorAll("[data-add]").forEach(b => b.onclick = () => addToBasket(b.dataset.add, 1));
  scope.querySelectorAll("[data-view]").forEach(b => b.onclick = () => openQuickView(b.dataset.view));
}
function renderProducts(){
  const list = visibleProducts();
  $("#productGrid").innerHTML = list.length ? list.map(cardHTML).join("")
    : `<div class="empty-msg">No products found. Try another search or category.</div>`;
  bindCardButtons($("#productGrid"));
  const feat = DATA.products.filter(p => p.active !== false && p.featured);
  $("#featuredGrid").innerHTML = feat.length ? feat.map(cardHTML).join("")
    : `<div class="empty-msg">Featured products will appear here soon.</div>`;
  bindCardButtons($("#featuredGrid"));
}

/* Quick view */
let qvId = null;
function openQuickView(id){
  const p = DATA.products.find(x => x.id === id); if (!p) return;
  qvId = id;
  $("#qvThumb").innerHTML = thumbHTML(p);
  $("#qvCat").textContent = catName(p.category);
  $("#qvName").textContent = p.name;
  $("#qvDesc").textContent = p.description || "";
  $("#qvPrice").textContent = p.priceNote || "Price on request";
  $("#qvQty").value = 50;
  $("#quickModal").classList.add("show"); $("#overlay").classList.add("show");
}
function closeAll(){
  $$(".modal").forEach(m => m.classList.remove("show"));
  $("#basketDrawer").classList.remove("show");
  $("#overlay").classList.remove("show");
}

/* Basket */
function addToBasket(id, qty){
  const ex = basket.find(b => b.id === id);
  if (ex) ex.qty = (parseInt(ex.qty, 10) || 0) + qty; else basket.push({ id, qty });
  saveBasket(); updateBasketBadge(); renderBasket();
  const p = DATA.products.find(x => x.id === id);
  toast((p ? p.name : "Product") + " added to inquiry basket");
}
function renderBasket(){
  const box = $("#basketItems");
  if (!basket.length){
    box.innerHTML = `<div class="empty-msg">Your inquiry basket is empty.<br>Add products you want a quote for.</div>`;
    return;
  }
  box.innerHTML = basket.map(b => {
    const p = DATA.products.find(x => x.id === b.id);
    const name = p ? p.name : b.id;
    return `<div class="bitem">
      <div class="mini">${esc(initials(name))}</div>
      <div class="info"><b>${esc(name)}</b><span>${p ? esc(p.priceNote || "Price on request") : ""}</span></div>
      <div class="qty">
        <button data-dec="${esc(b.id)}" aria-label="Decrease">−</button>
        <input type="number" min="1" value="${parseInt(b.qty, 10) || 1}" data-qty="${esc(b.id)}" aria-label="Quantity">
        <button data-inc="${esc(b.id)}" aria-label="Increase">+</button>
      </div>
      <button class="rm" data-rm="${esc(b.id)}" aria-label="Remove">×</button>
    </div>`;
  }).join("");
  box.querySelectorAll("[data-inc]").forEach(x => x.onclick = () => { const it = basket.find(b => b.id === x.dataset.inc); it.qty = (parseInt(it.qty,10)||0) + 10; saveBasket(); updateBasketBadge(); renderBasket(); });
  box.querySelectorAll("[data-dec]").forEach(x => x.onclick = () => { const it = basket.find(b => b.id === x.dataset.dec); it.qty = Math.max(1, (parseInt(it.qty,10)||1) - 10); saveBasket(); updateBasketBadge(); renderBasket(); });
  box.querySelectorAll("[data-rm]").forEach(x => x.onclick = () => { basket = basket.filter(b => b.id !== x.dataset.rm); saveBasket(); updateBasketBadge(); renderBasket(); });
  box.querySelectorAll("[data-qty]").forEach(x => x.onchange = () => { const it = basket.find(b => b.id === x.dataset.qty); it.qty = Math.max(1, parseInt(x.value, 10) || 1); saveBasket(); updateBasketBadge(); });
}
function openBasket(){ renderBasket(); $("#basketDrawer").classList.add("show"); $("#overlay").classList.add("show"); }

/* FAQ */
function renderFaq(){
  $("#faqList").innerHTML = FAQS.map(f => `
    <div class="faq-item"><button class="q" type="button">${esc(f.q)}<span>▾</span></button>
    <div class="a"><p>${esc(f.a)}</p></div></div>`).join("");
  $$("#faqList .faq-item .q").forEach(b => b.onclick = () => b.parentElement.classList.toggle("open"));
}

/* Reveal + counters */
let revealObs = null, countObs = null;
function observeReveals(){
  if (!revealObs){
    revealObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); revealObs.unobserve(e.target); } }), { threshold: .12 });
  }
  $$(".reveal,.reveal-l,.reveal-r").forEach(el => revealObs.observe(el));
}
function observeCounters(){
  if (!countObs){
    countObs = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = parseInt(el.dataset.count, 10) || 0, t0 = performance.now();
      (function tick(t){ const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(target * k); if (k < 1) requestAnimationFrame(tick); })(t0);
      countObs.unobserve(el);
    }), { threshold: .4 });
  }
  $$("[data-count]").forEach(el => countObs.observe(el));
}

/* ---------- Full render ---------- */
function renderAll(){
  applySettings(); renderSlider(); renderCategories(); renderProducts();
  renderFaq(); renderBasket(); updateBasketBadge(); observeReveals(); observeCounters();
}

/* ---------- Events ---------- */
document.addEventListener("DOMContentLoaded", () => {
  /* Skeletons first, then seed render so the page is never blank. */
  renderAll();

  $("#searchInput").addEventListener("input", e => { state.q = e.target.value.trim(); renderProducts(); observeReveals(); });
  $("#sortSel").addEventListener("change", e => { state.sort = e.target.value; renderProducts(); observeReveals(); });
  $("#slidePrev").onclick = () => { goSlide(slideIdx - 1); startAutoplay(99); };
  $("#slideNext").onclick = () => { goSlide(slideIdx + 1); startAutoplay(99); };
  $("#basketBtn").onclick = openBasket;
  $("#closeBasket").onclick = closeAll;
  $("#overlay").onclick = closeAll;
  $("#qvClose").onclick = closeAll;
  $("#qvAdd").onclick = () => { addToBasket(qvId, Math.max(1, parseInt($("#qvQty").value, 10) || 50)); closeAll(); openBasket(); };
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });

  /* Checkout */
  $("#checkoutForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!basket.length){ toast("Your basket is empty — add a product first."); return; }
    const name = $("#coName").value.trim(), country = $("#coCountry").value.trim(),
          contact = $("#coContact").value.trim(), msg = $("#coMsg").value.trim();
    if (!name || !country || !contact){ toast("Please fill your name, country and email/WhatsApp."); return; }
    const items = basket.map(b => {
      const p = DATA.products.find(x => x.id === b.id);
      return { id: b.id, name: p ? p.name : b.id, qty: parseInt(b.qty, 10) || 1 };
    });
    const inquiry = { name, country, contact, message: msg, items, ts: Date.now(), done: false };

    const lines = ["Hello Zunsports, I would like a price quote:", ""]
      .concat(items.map(i => `• ${i.name} — Qty: ${i.qty}`))
      .concat(["", `Name: ${name}`, `Country: ${country}`, `Contact: ${contact}`, msg ? `Message: ${msg}` : ""]);
    const waUrl = waLink(DATA.settings.whatsapp, lines.join("\n"));

    const finish = () => {
      $("#coOk").style.display = "block";
      basket = []; saveBasket(); updateBasketBadge(); renderBasket();
      window.open(waUrl, "_blank");
      setTimeout(() => { $("#coOk").style.display = "none"; e.target.reset(); closeAll(); }, 600);
    };
    if (window.__db){
      window.__db.ref("zunsports_v1/inquiries").push(inquiry).then(finish).catch(finish);
    } else finish();
  });

  /* ---------- Firebase live data ---------- */
  try {
    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();
    window.__db = db;
    let gotData = false;
    setTimeout(() => { if (!gotData) console.info("Zunsports: using built-in seed data (DB not loaded yet)."); }, 4000);
    db.ref("zunsports_v1").on("value", snap => {
      gotData = true;
      const v = snap.val();
      if (!v) return; /* empty DB -> keep seed */
      const toArr = obj => obj ? Object.keys(obj).map(k => Object.assign({ id: k }, obj[k])) : null;
      const next = {
        settings:   v.settings   || SEED.settings,
        categories: toArr(v.categories) || SEED.categories,
        banners:    toArr(v.banners)    || SEED.banners,
        products:   toArr(v.products)   || SEED.products
      };
      if (next.products.length) DATA = next;
      renderAll();
    }, err => console.warn("Zunsports DB read failed, seed data in use:", err && err.message));
  } catch (err) {
    console.warn("Firebase unavailable, seed data in use:", err && err.message);
  }
});
