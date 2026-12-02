/* ============================================================
   ZUNSPORTS admin — admin.js
   Hidden CMS. Firebase Auth login; all data under /zunsports_v1.
   Writes here update the public storefront live.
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
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
const ROOT = "zunsports_v1";

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toArr = obj => obj ? Object.keys(obj).map(k => Object.assign({ id: k }, obj[k])) : [];
const stripId = o => { const c = Object.assign({}, o); delete c.id; return c; };

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}
function slug(s){ return String(s || "item").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item"; }

/* ---------- State ---------- */
let D = { settings: null, categories: [], banners: [], products: [], inquiries: [] };

/* ---------- Auth ---------- */
auth.onAuthStateChanged(user => {
  $("#loginView").classList.toggle("hidden", !!user);
  $("#adminView").classList.toggle("hidden", !user);
  if (user){
    $("#whoAmI").textContent = user.email;
    startData();
  }
});
$("#loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const err = $("#loginErr"); err.style.display = "none";
  auth.signInWithEmailAndPassword($("#liEmail").value.trim(), $("#liPass").value)
    .catch(x => { err.textContent = "Sign-in failed: " + x.message; err.style.display = "block"; });
});
$("#logoutBtn").onclick = () => auth.signOut();

/* ---------- Tabs ---------- */
$$("#tabs .tab").forEach(t => t.onclick = () => {
  $$("#tabs .tab").forEach(x => x.classList.toggle("on", x === t));
  $$(".panel").forEach(p => p.classList.toggle("show", p.id === "panel-" + t.dataset.tab));
});

/* ---------- Data ---------- */
let started = false;
function startData(){
  if (started) return; started = true;
  db.ref(ROOT).on("value", snap => {
    const v = snap.val() || {};
    D = {
      settings:   v.settings || null,
      categories: toArr(v.categories),
      banners:    toArr(v.banners),
      products:   toArr(v.products),
      inquiries:  toArr(v.inquiries).sort((a, b) => (b.ts || 0) - (a.ts || 0))
    };
    renderAllAdmin();
  }, err => toast("Database read error: " + err.message));
}

function renderAllAdmin(){
  /* Dashboard */
  $("#dProducts").textContent = D.products.filter(p => p.active !== false).length + " / " + D.products.length;
  $("#dCats").textContent = D.categories.length;
  $("#dBanners").textContent = D.banners.filter(b => b.active !== false).length;
  $("#dInqNew").textContent = D.inquiries.filter(i => !i.done).length;
  $("#dInqAll").textContent = D.inquiries.length;

  /* Settings (only fill when not being edited) */
  if (document.activeElement && document.activeElement.closest && !document.activeElement.closest("#settingsForm")){
    fillSettings();
  } else if (!$("#s_siteTitle").value) fillSettings();

  renderBanners(); renderCategories(); renderProducts(); renderInquiries();
  fillCategorySelect();
}

/* ---------- Settings ---------- */
const SETTING_FIELDS = ["siteTitle","tagline","announcement","heroTitle","heroSubtitle","whatsapp","email","address","founder","aboutText"];
function fillSettings(){
  const s = D.settings || SEED.settings;
  SETTING_FIELDS.forEach(f => { const el = $("#s_" + f); if (el) el.value = s[f] || ""; });
}
$("#settingsForm").addEventListener("submit", e => {
  e.preventDefault();
  const s = {};
  SETTING_FIELDS.forEach(f => s[f] = $("#s_" + f).value.trim());
  db.ref(ROOT + "/settings").set(s).then(() => toast("Settings saved — website updated."))
    .catch(x => toast("Save failed: " + x.message));
});
$("#seedBtn").onclick = () => {
  const btn = $("#seedBtn");
  if (btn.dataset.armed !== "1"){
    btn.dataset.armed = "1";
    btn.textContent = "Click again to confirm — this overwrites current data";
    setTimeout(() => { btn.dataset.armed = ""; btn.textContent = "Load Seed Data into Database"; }, 4000);
    return;
  }
  btn.dataset.armed = ""; btn.textContent = "Load Seed Data into Database";
  const byId = arr => { const o = {}; arr.forEach(x => o[x.id] = stripId(x)); return o; };
  db.ref(ROOT).update({
    settings: SEED.settings,
    categories: byId(SEED.categories),
    banners: byId(SEED.banners),
    products: byId(SEED.products)
  }).then(() => toast("Seed data loaded into the database."))
    .catch(x => toast("Seed failed: " + x.message));
};

/* ---------- Banners ---------- */
function renderBanners(){
  $("#bannerList").innerHTML = D.banners.length ? D.banners.map(b => `
    <div class="row-item">
      <div class="grow"><b>${esc(b.title)}</b><small>${esc(b.subtitle || "")}</small></div>
      <span class="tag ${b.active === false ? "off" : "on"}">${b.active === false ? "Hidden" : "Active"}</span>
      <button class="btn btn-ghost btn-sm" data-bed="${esc(b.id)}" type="button">Edit</button>
      <button class="danger" data-bdel="${esc(b.id)}" type="button">Delete</button>
    </div>`).join("") : `<p style="color:var(--muted)">No banners in the database yet. Add one above, or load the seed data from Settings.</p>`;
  $$("#bannerList [data-bed]").forEach(x => x.onclick = () => editBanner(x.dataset.bed));
  $$("#bannerList [data-bdel]").forEach(x => x.onclick = () => {
    if (confirm("Delete this banner?")) db.ref(ROOT + "/banners/" + x.dataset.bdel).remove().then(() => toast("Banner deleted."));
  });
}
function editBanner(id){
  const b = D.banners.find(x => x.id === id); if (!b) return;
  $("#bannerFormTitle").textContent = "Edit Banner";
  $("#b_id").value = b.id; $("#b_title").value = b.title || ""; $("#b_subtitle").value = b.subtitle || "";
  $("#b_ctaText").value = b.ctaText || ""; $("#b_ctaTarget").value = b.ctaTarget || "";
  $("#b_bg").value = b.bg || ""; $("#b_active").checked = b.active !== false;
  $("#panel-banners").scrollIntoView({ behavior: "smooth" });
}
$("#bannerCancel").onclick = () => { $("#bannerForm").reset(); $("#b_id").value = ""; $("#b_active").checked = true; $("#bannerFormTitle").textContent = "Add Banner"; };
$("#bannerForm").addEventListener("submit", e => {
  e.preventDefault();
  const obj = { title: $("#b_title").value.trim(), subtitle: $("#b_subtitle").value.trim(),
    ctaText: $("#b_ctaText").value.trim(), ctaTarget: $("#b_ctaTarget").value.trim(),
    bg: $("#b_bg").value.trim(), active: $("#b_active").checked };
  const id = $("#b_id").value;
  const ref = id ? db.ref(ROOT + "/banners/" + id) : db.ref(ROOT + "/banners").push();
  ref.set(obj).then(() => { toast("Banner saved."); $("#bannerCancel").click(); })
    .catch(x => toast("Save failed: " + x.message));
});

/* ---------- Categories ---------- */
function renderCategories(){
  $("#catList").innerHTML = D.categories.length ? D.categories.map(c => `
    <div class="row-item">
      <div class="grow"><b>${esc(c.icon || "")} ${esc(c.name)}</b><small>${esc(c.blurb || "")} · id: ${esc(c.id)}</small></div>
      <button class="btn btn-ghost btn-sm" data-ced="${esc(c.id)}" type="button">Edit</button>
      <button class="danger" data-cdel="${esc(c.id)}" type="button">Delete</button>
    </div>`).join("") : `<p style="color:var(--muted)">No categories in the database yet.</p>`;
  $$("#catList [data-ced]").forEach(x => x.onclick = () => editCategory(x.dataset.ced));
  $$("#catList [data-cdel]").forEach(x => x.onclick = () => {
    if (confirm("Delete this category? Products in it will show as uncategorised.")) db.ref(ROOT + "/categories/" + x.dataset.cdel).remove().then(() => toast("Category deleted."));
  });
}
function editCategory(id){
  const c = D.categories.find(x => x.id === id); if (!c) return;
  $("#catFormTitle").textContent = "Edit Category";
  $("#c_id").value = c.id; $("#c_name").value = c.name || ""; $("#c_icon").value = c.icon || ""; $("#c_blurb").value = c.blurb || "";
  $("#panel-categories").scrollIntoView({ behavior: "smooth" });
}
$("#catCancel").onclick = () => { $("#catForm").reset(); $("#c_id").value = ""; $("#catFormTitle").textContent = "Add Category"; };
$("#catForm").addEventListener("submit", e => {
  e.preventDefault();
  const obj = { name: $("#c_name").value.trim(), icon: $("#c_icon").value.trim(), blurb: $("#c_blurb").value.trim() };
  let id = $("#c_id").value;
  if (!id){
    id = slug(obj.name);
    if (D.categories.some(c => c.id === id)) id = id + "-" + Date.now().toString(36);
  }
  db.ref(ROOT + "/categories/" + id).set(obj).then(() => { toast("Category saved."); $("#catCancel").click(); })
    .catch(x => toast("Save failed: " + x.message));
});
function fillCategorySelect(){
  const sel = $("#p_category"), cur = sel.value;
  const cats = D.categories.length ? D.categories : SEED.categories;
  sel.innerHTML = cats.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
  if (cur) sel.value = cur;
}

/* ---------- Products ---------- */
function catNameA(id){
  const c = (D.categories.length ? D.categories : SEED.categories).find(x => x.id === id);
  return c ? c.name : (id || "General");
}
function renderProducts(){
  $("#prodList").innerHTML = D.products.length ? D.products.map(p => `
    <div class="row-item">
      <div class="grow"><b>${esc(p.name)}</b>
        <small>${esc(catNameA(p.category))} · ${esc(p.priceNote || "Price on request")} ${p.moq ? " · MOQ " + esc(p.moq) : ""}</small></div>
      ${p.featured ? `<span class="tag">Featured</span>` : ""}
      <span class="tag ${p.active === false ? "off" : "on"}">${p.active === false ? "Hidden" : "Active"}</span>
      <button class="btn btn-ghost btn-sm" data-ped="${esc(p.id)}" type="button">Edit</button>
      <button class="danger" data-pdel="${esc(p.id)}" type="button">Delete</button>
    </div>`).join("") : `<p style="color:var(--muted)">No products in the database yet. Add one above, or load the seed data from Settings.</p>`;
  $$("#prodList [data-ped]").forEach(x => x.onclick = () => editProduct(x.dataset.ped));
  $$("#prodList [data-pdel]").forEach(x => x.onclick = () => {
    if (confirm("Delete this product?")) db.ref(ROOT + "/products/" + x.dataset.pdel).remove().then(() => toast("Product deleted."));
  });
}
function editProduct(id){
  const p = D.products.find(x => x.id === id); if (!p) return;
  fillCategorySelect();
  $("#prodFormTitle").textContent = "Edit Product";
  $("#p_id").value = p.id; $("#p_name").value = p.name || ""; $("#p_category").value = p.category || "";
  $("#p_priceNote").value = p.priceNote || "Price on request"; $("#p_moq").value = p.moq || "";
  $("#p_description").value = p.description || ""; $("#p_image").value = p.image || "";
  $("#p_featured").checked = !!p.featured; $("#p_active").checked = p.active !== false;
  $("#panel-products").scrollIntoView({ behavior: "smooth" });
}
$("#prodCancel").onclick = () => {
  $("#prodForm").reset(); $("#p_id").value = "";
  $("#p_priceNote").value = "Price on request"; $("#p_moq").value = ""; $("#p_active").checked = true;
  $("#prodFormTitle").textContent = "Add Product";
};
$("#prodForm").addEventListener("submit", e => {
  e.preventDefault();
  const obj = { name: $("#p_name").value.trim(), category: $("#p_category").value,
    priceNote: $("#p_priceNote").value.trim() || "Price on request", moq: $("#p_moq").value.trim(),
    description: $("#p_description").value.trim(), image: $("#p_image").value.trim(),
    featured: $("#p_featured").checked, active: $("#p_active").checked };
  const id = $("#p_id").value;
  const ref = id ? db.ref(ROOT + "/products/" + id) : db.ref(ROOT + "/products").push();
  ref.set(obj).then(() => { toast("Product saved — live on the website."); $("#prodCancel").click(); })
    .catch(x => toast("Save failed: " + x.message));
});

/* ---------- Inquiries ---------- */
function fmtDate(ts){
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleDateString("en-GB") + " " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function renderInquiries(){
  $("#inqList").innerHTML = D.inquiries.length ? D.inquiries.map(i => `
    <div class="inq ${i.done ? "done" : ""}">
      <h4>${esc(i.name || "Unknown")} — ${esc(i.country || "")}</h4>
      <div class="meta">${esc(fmtDate(i.ts))} · ${esc(i.contact || "")} · ${i.done ? "Done" : "New"}</div>
      <ul>${(i.items || []).map(it => `<li>${esc(it.name || it.id)} — Qty: ${esc(it.qty)}</li>`).join("")}</ul>
      ${i.message ? `<p style="color:var(--muted)">“${esc(i.message)}”</p>` : ""}
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" data-idone="${esc(i.id)}" type="button">${i.done ? "Mark as New" : "Mark Done"}</button>
        <button class="danger" data-idel="${esc(i.id)}" type="button">Delete</button>
      </div>
    </div>`).join("") : `<p style="color:var(--muted)">No inquiries yet. They appear here when a buyer sends the inquiry basket from the website.</p>`;
  $$("#inqList [data-idone]").forEach(x => x.onclick = () => {
    const cur = D.inquiries.find(i => i.id === x.dataset.idone);
    db.ref(ROOT + "/inquiries/" + x.dataset.idone + "/done").set(!(cur && cur.done)).then(() => toast("Inquiry updated."));
  });
  $$("#inqList [data-idel]").forEach(x => x.onclick = () => {
    if (confirm("Delete this inquiry?")) db.ref(ROOT + "/inquiries/" + x.dataset.idel).remove().then(() => toast("Inquiry deleted."));
  });
}
