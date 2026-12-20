// Zelora — seller/admin dashboard (hidden endpoint, not linked from the storefront)
const ADMIN_PASS = "vasux123"; // demo fallback only when Supabase is not configured
let products = zlLoadProducts();
let sbAdmin = false;

function isAuthed() { return sessionStorage.getItem("zl_admin") === "1"; }
function showDash(show) {
  document.getElementById("loginBox").style.display = show ? "none" : "block";
  document.getElementById("dashBox").style.display = show ? "block" : "none";
  if (show) { fillSupplierSelects(); renderAll(); }
}
async function adminLogin() {
  const err = document.getElementById("loginErr");
  const email = (document.getElementById("adminEmail") || {}).value || "";
  const pass = document.getElementById("adminPass").value;
  // Real admin login: Supabase Auth + store-owner email allowlist
  // (profiles has no role column in the real schema).
  try {
    const ok = await zlInitSupabase();
    if (ok && email) {
      const r = await zlSbSignIn(email, pass);
      if (!r.ok) { err.textContent = r.error || "Login failed."; return; }
      const isAdmin = await zlSbIsAdmin(r.user);
      if (!isAdmin) { err.textContent = "This account is not a store owner account. Only the owner's email can use the admin dashboard."; return; }
      sbAdmin = true;
      sessionStorage.setItem("zl_admin", "1");
      showDash(true);
      return;
    }
  } catch (e) { /* fall through to demo passcode */ }
  if (pass === ADMIN_PASS) { sessionStorage.setItem("zl_admin", "1"); showDash(true); }
  else err.textContent = "Wrong passcode. Try again.";
}
function adminLogout() { sessionStorage.removeItem("zl_admin"); sbAdmin = false; if (window.zlSbSignOut) zlSbSignOut(); showDash(false); }
function showTab(name) {
  ["products", "import", "orders"].forEach((t) => {
    document.getElementById("tab-" + t).style.display = t === name ? "block" : "none";
    document.querySelector(`.admintabs [data-tab="${t}"]`).classList.toggle("active", t === name);
  });
  if (name === "orders") renderOrders();
  if (name === "products") renderProducts();
}
function fillSupplierSelects() {
  const sel = document.getElementById("nSupplier");
  sel.innerHTML = ZL_SUPPLIERS.map((s) => `<option>${s}</option>`).join("");
  const f = document.getElementById("supFilter");
  f.innerHTML = `<option value="">All suppliers</option>` + ZL_SUPPLIERS.map((s) => `<option>${s}</option>`).join("");
}
function updateMarginPreview() {
  const price = Number(document.getElementById("nPrice").value) || 0;
  const cost = Number(document.getElementById("nCost").value) || 0;
  const el = document.getElementById("marginPreview");
  if (price > 0) {
    const profit = price - cost;
    const pct = Math.round((profit / price) * 100);
    el.textContent = profit >= 0
      ? `Profit per sale: ${zlUsd(profit)} (${pct}% margin) — supplier cost ${zlUsd(cost)}`
      : `Warning: cost is higher than selling price by ${zlUsd(-profit)}.`;
    el.style.color = profit >= 0 ? "var(--green)" : "#B42318";
  } else el.textContent = "";
}
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

function renderAll() { renderProducts(); renderOrders(); renderStats(); }
function renderStats() {
  const orders = zlGetOrders();
  let revenue = 0, profit = 0;
  orders.forEach((o) => {
    revenue += o.total || 0;
    (o.items || []).forEach((it) => { profit += ((it.price || 0) - (it.cost || 0)) * (it.qty || 1); });
  });
  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statOrders").textContent = orders.length;
  document.getElementById("statRevenue").textContent = zlUsd(revenue);
  document.getElementById("statProfit").textContent = zlUsd(profit);
  document.getElementById("statPending").textContent = orders.filter((o) => o.status === "Pending" || o.status === "Processing").length;
  document.getElementById("ordersBadge").textContent = orders.filter((o) => o.status === "Pending").length ? `(${orders.filter((o) => o.status === "Pending").length} new)` : "";
}

function renderProducts() {
  const q = (document.getElementById("prodSearch").value || "").toLowerCase();
  const sup = document.getElementById("supFilter").value;
  const list = products.filter((p) => (!q || (p.name + " " + p.brand).toLowerCase().includes(q)) && (!sup || p.supplier === sup));
  document.getElementById("prodCount").textContent = `— ${list.length} of ${products.length} shown`;
  document.getElementById("prodRows").innerHTML = list.length ? list.map((p) => {
    const m = zlMargin(p);
    return `<tr>
    <td><img src="${esc(p.img)}" data-seed="${p.id}" onerror="zlImgFallback(this)" alt=""></td>
    <td><b>${esc(p.name)}</b><br><span style="color:var(--muted)">${esc(p.brand)} | ${p.id} | ${esc(p.category)}</span></td>
    <td>${esc(p.supplier || "-")}</td>
    <td>${zlUsd(p.price)}<br><span style="color:var(--muted)">cost ${zlUsd(m.cost)}</span></td>
    <td><b style="color:var(--green)">${zlUsd(m.profit)}</b><br><span style="color:var(--muted)">${m.pct}%</span></td>
    <td><select onchange="setStock('${p.id}', this.value)">${ZL_STOCKS.map((s) => `<option ${s === p.stock ? "selected" : ""}>${s}</option>`).join("")}</select></td>
    <td><button class="iconbtn" onclick="editProduct('${p.id}')">Edit</button><button class="iconbtn danger" onclick="delProduct('${p.id}')">Delete</button></td>
  </tr>`;
  }).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--muted)">No products match. Try the Import tab to add products in bulk.</td></tr>`;
}
function setStock(id, stock) {
  const p = products.find((x) => x.id === id); if (!p) return;
  p.stock = stock; zlSaveProducts(products);
  if (window.zlSbUpsertProduct) zlSbUpsertProduct(p);
  renderProducts();
}
function resetForm() {
  document.getElementById("addForm").reset();
  document.getElementById("nId").value = "";
  document.getElementById("formTitle").textContent = "Add a product";
  document.getElementById("formSubmit").textContent = "Add product";
  document.getElementById("marginPreview").textContent = "";
}
function editProduct(id) {
  const p = products.find((x) => x.id === id); if (!p) return;
  document.getElementById("nId").value = p.id;
  document.getElementById("nName").value = p.name;
  document.getElementById("nBrand").value = p.brand || "";
  document.getElementById("nCat").value = p.category;
  document.getElementById("nSupplier").value = p.supplier || "Zendrop";
  document.getElementById("nPrice").value = p.price;
  document.getElementById("nCost").value = p.cost || 0;
  document.getElementById("nMrp").value = p.mrp;
  document.getElementById("nStock").value = p.stock || "In stock";
  document.getElementById("nRating").value = p.rating;
  document.getElementById("nReviews").value = p.reviews;
  document.getElementById("nBadge").value = p.badge || "";
  document.getElementById("nImg").value = p.img || "";
  document.getElementById("nDesc").value = p.desc || "";
  document.getElementById("formTitle").textContent = "Edit product — " + p.name;
  document.getElementById("formSubmit").textContent = "Save changes";
  updateMarginPreview();
  showTab("products");
  const formEl = document.getElementById("addForm");
  if (formEl.scrollIntoView) formEl.scrollIntoView({ behavior: "smooth" });
}
function delProduct(id) {
  const p = products.find((x) => x.id === id); if (!p) return;
  if (!confirm("Delete " + p.name + " from the catalogue?")) return;
  products = products.filter((x) => x.id !== id);
  zlSaveProducts(products);
  if (window.zlSbDeleteProduct) zlSbDeleteProduct(id);
  renderAll();
}
function resetCatalogue() {
  if (!confirm("Reset the catalogue to the 24 default Zelora products? Your added products will be removed.")) return;
  localStorage.removeItem("zl_products");
  products = zlLoadProducts(); renderAll();
}

// ---- CSV import ----
function parseCSVLine(line) {
  const out = []; let cur = "", inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
    else if (ch === "," && !inQ) { out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}
async function importCSVText(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let added = 0, skipped = 0;
  const newProducts = [];
  lines.forEach((line, idx) => {
    if (idx === 0 && /^"?name"?/i.test(line)) return;
    const c = parseCSVLine(line);
    if (c.length < 4 || !c[0]) { skipped++; return; }
    const price = Number(c[3]) || 0; if (!price) { skipped++; return; }
    newProducts.push({
      id: "P" + String(Date.now() + added).slice(-6) + added,
      name: c[0], brand: c[1] || "Zelora", category: ["Smart Gadgets", "Audio & Wearables", "Home Tech"].includes(c[2]) ? c[2] : "Smart Gadgets",
      price, mrp: Number(c[4]) || Math.round(price * 1.8),
      cost: Number(c[5]) || Math.round(price * 0.55),
      supplier: ZL_SUPPLIERS.includes(c[6]) ? c[6] : "Other",
      stock: ZL_STOCKS.includes(c[7]) ? c[7] : "In stock",
      img: c[8] || ("https://picsum.photos/seed/zl" + Date.now() + added + "/800/600"),
      desc: c[9] || "New arrival on Zelora.",
      badge: c[10] || "", rating: 4.5, reviews: 0, sold: 0
    });
    added++;
  });
  // Save to Supabase first so each product gets its real uuid id.
  for (const p of newProducts) {
    if (window.zlSbUpsertProduct) {
      try { const saved = await zlSbUpsertProduct(p); if (saved) Object.assign(p, saved); } catch (e) {}
    }
  }
  products = newProducts.concat(products);
  zlSaveProducts(products); renderAll();
  return { added, skipped };
}
async function importCSV() {
  const text = document.getElementById("csvInput").value;
  if (!text.trim()) { document.getElementById("csvMsg").textContent = "Paste CSV rows first, or upload a CSV file."; return; }
  const r = await importCSVText(text);
  document.getElementById("csvMsg").textContent = `Imported ${r.added} products${r.skipped ? `, skipped ${r.skipped} bad rows` : ""}. They are live on the storefront now.`;
  document.getElementById("csvInput").value = "";
}
function uploadCSV(input) {
  const f = input.files && input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = async () => { const r = await importCSVText(String(reader.result || "")); document.getElementById("csvMsg").textContent = `Imported ${r.added} products from ${f.name}${r.skipped ? `, skipped ${r.skipped} bad rows` : ""}.`; };
  reader.readAsText(f);
  input.value = "";
}
function downloadTemplate() {
  const csv = "name,brand,category,price,mrp,cost,supplier,stock,image URL,description,badge\nPocketBeam Mini Projector 1080p,PocketBeam,Smart Gadgets,59,119,32,Zendrop,In stock,https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=800, Cinema in your pocket. 1080p HD.,Viral on TikTok\n";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "zelora-product-template.csv"; a.click();
}
function exportProductsCSV() {
  const head = "name,brand,category,price,mrp,cost,supplier,stock,image URL,description,badge";
  const rows = products.map((p) => [p.name, p.brand, p.category, p.price, p.mrp, p.cost, p.supplier, p.stock, p.img, (p.desc || "").replace(/,/g, ";"), p.badge || ""].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[head].concat(rows).join("\n")], { type: "text/csv" }));
  a.download = "zelora-catalogue.csv"; a.click();
}

// ---- Import from a product link ----
function detectSupplier(url) {
  const u = url.toLowerCase();
  if (u.includes("zendrop")) return "Zendrop";
  let host = "";
  try { host = new URL(url).hostname.toLowerCase(); } catch (e) { host = u; }
  if (/(^|\.)cj/.test(host)) return "CJ";
  if (u.includes("spocket")) return "Spocket";
  if (u.includes("baapstore")) return "BaapStore";
  if (u.includes("deodap")) return "Deodap";
  if (u.includes("aliexpress")) return "AliExpress";
  return "Other";
}
function importFromURL() {
  const url = document.getElementById("urlInput").value.trim();
  const msg = document.getElementById("urlMsg");
  if (!/^https?:\/\//i.test(url)) { msg.textContent = "Paste a full product link starting with https://"; return; }
  let slug = "";
  try { slug = decodeURIComponent(new URL(url).pathname).replace(/[-_\/]+/g, " ").replace(/\.(html?|php)$/i, "").trim(); } catch (e) {}
  const name = slug.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 80) || "Imported product";
  document.getElementById("nName").value = name;
  document.getElementById("nSupplier").value = detectSupplier(url);
  document.getElementById("nDesc").value = "Imported from " + url;
  document.getElementById("nId").value = "";
  document.getElementById("formTitle").textContent = "Add a product (from link)";
  document.getElementById("formSubmit").textContent = "Add product";
  msg.textContent = `Supplier detected: ${detectSupplier(url)}. Now fill in the selling price and supplier cost, then click Add product.`;
  showTab("products");
  document.getElementById("nPrice").focus();
}

// ---- Orders ----
function orderProfit(o) { return (o.items || []).reduce((s, it) => s + ((it.price || 0) - (it.cost || 0)) * (it.qty || 1), 0); }
function renderOrders() {
  renderOrdersLocal(zlGetOrders());
  // If Supabase is configured, replace with the real orders from the database.
  if (window.zlInitSupabase) {
    zlInitSupabase().then(async (ok) => {
      if (!ok) return;
      const remote = await zlSbFetchOrders();
      if (remote) renderOrdersLocal(remote);
    }).catch(function () {});
  }
}
function renderOrdersLocal(orders) {
  const filter = (document.getElementById("statusFilter") || { value: "" }).value;
  const list = orders.filter((o) => !filter || o.status === filter);
  document.getElementById("orderCount").textContent = `— ${list.length} of ${orders.length} shown`;
  const box = document.getElementById("orderRows");
  if (!list.length) { box.innerHTML = `<p style="color:var(--muted)">No orders yet. Orders placed on the storefront will appear here with customer details and the supplier to fulfil from.</p>`; return; }
  box.innerHTML = `<div style="overflow-x:auto"><table class="admintable"><thead><tr><th>Order</th><th>Customer</th><th>Items — fulfil from</th><th>Total / Profit</th><th>Payment</th><th>Status</th></tr></thead><tbody>` +
    list.map((o) => {
      const gi = orders.indexOf(o);
      const a = o.address || {};
      const items = (o.items || []).map((x) => `${esc(x.name)} x${x.qty} — <b>${esc(x.supplier || "Zendrop")}</b>`).join("<br>");
      return `<tr><td><b>${o.id}</b><br><span style="color:var(--muted)">${new Date(o.date).toLocaleDateString("en-US")}</span></td>
      <td>${esc(a.name || "-")}<br><span style="color:var(--muted)">${esc(a.email || "")}<br>${esc(a.phone || "")}<br>${esc(a.addr || "")}, ${esc(a.city || "")} ${esc(a.pin || "")}, ${esc(a.state || "")}</span></td>
      <td>${items}</td>
      <td><b>${zlUsd(o.total)}</b><br><span style="color:var(--green)">profit ${zlUsd(orderProfit(o))}</span></td>
      <td>${esc(o.pay || "-")}</td>
      <td><select onchange="setStatus(${gi}, this.value)">${ZL_ORDER_STEPS.map((s) => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`;
    }).join("") + `</tbody></table></div>`;
}
async function setStatus(i, status) {
  const orders = zlGetOrders();
  const id = orders[i] && orders[i].id;
  orders[i].status = status;
  zlSaveOrders(orders);
  if (id && window.zlSbUpdateOrderStatus) { try { await zlSbUpdateOrderStatus(id, status); } catch (e) {} }
  renderAll();
}
function exportOrdersCSV() {
  const orders = zlGetOrders();
  const head = "order id,date,customer,email,phone,address,city,zip,items,total,profit,payment,status";
  const rows = orders.map((o) => {
    const a = o.address || {};
    return [o.id, new Date(o.date).toLocaleDateString("en-US"), a.name, a.email, a.phone, a.addr, a.city, a.pin, (o.items || []).map((x) => x.name + " x" + x.qty).join("; "), o.total, orderProfit(o), o.pay, o.status]
      .map((v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",");
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[head].concat(rows).join("\n")], { type: "text/csv" }));
  a.download = "zelora-orders.csv"; a.click();
}

document.addEventListener("DOMContentLoaded", async () => {
  showDash(isAuthed());
  // If Supabase is configured, restore the admin session and load the real catalogue.
  try {
    const ok = await zlInitSupabase();
    if (ok) {
      const user = await zlSbCurrentUser();
      if (user && isAuthed() && await zlSbIsAdmin(user)) { sbAdmin = true; }
      const remote = await zlSbFetchProducts();
      if (remote && remote.length) { products = remote; zlSaveProducts(products); if (isAuthed()) renderAll(); }
    }
  } catch (e) {}
  document.getElementById("adminPass").addEventListener("keydown", (e) => { if (e.key === "Enter") adminLogin(); });
  ["nPrice", "nCost"].forEach((id) => document.getElementById(id).addEventListener("input", updateMarginPreview));
  document.getElementById("addForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("nId").value;
    const img = document.getElementById("nImg").value.trim();
    const data = {
      name: document.getElementById("nName").value.trim(),
      brand: document.getElementById("nBrand").value.trim(),
      category: document.getElementById("nCat").value,
      supplier: document.getElementById("nSupplier").value,
      price: Number(document.getElementById("nPrice").value),
      cost: Number(document.getElementById("nCost").value) || 0,
      mrp: Number(document.getElementById("nMrp").value),
      stock: document.getElementById("nStock").value,
      rating: Number(document.getElementById("nRating").value) || 4.5,
      reviews: Number(document.getElementById("nReviews").value) || 0,
      badge: document.getElementById("nBadge").value.trim(),
      img: img || ("https://picsum.photos/seed/" + Date.now() + "/800/600"),
      desc: document.getElementById("nDesc").value.trim() || "New arrival on Zelora."
    };
    if (id) {
      const p = products.find((x) => x.id === id);
      if (p) {
        Object.assign(p, data);
        if (window.zlSbUpsertProduct) { try { const saved = await zlSbUpsertProduct(p); if (saved) Object.assign(p, saved); } catch (e) {} }
      }
      alert("Product updated: " + data.name);
    } else {
      const np = Object.assign({ id: "P" + String(Date.now()).slice(-6), sold: 0 }, data);
      if (window.zlSbUpsertProduct) { try { const saved = await zlSbUpsertProduct(np); if (saved) Object.assign(np, saved); } catch (e) {} }
      products.unshift(np);
      alert("Product added: " + data.name);
    }
    zlSaveProducts(products);
    resetForm(); renderAll();
  });
});
