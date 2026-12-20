// Vasux Bazaar — storefront logic
let products = vbLoadProducts();
let state = { q: "", cat: "All", maxPrice: 100000, minRating: 0, sort: "popular" };
let detailId = null, detailQty = 1;

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

function stars(r) { return "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r)); }

function cardHTML(p) {
  return `<article class="card" onclick="openDetail('${p.id}')">
    <div class="thumb"><img src="${p.img}" data-seed="${p.id}" onerror="vbImgFallback(this)" alt="${p.name}" loading="lazy">
    ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}</div>
    <div class="cardbody">
      <div class="brand">${p.brand}</div>
      <h3>${p.name}</h3>
      <div class="stars">${stars(p.rating)} <span>${p.rating} (${p.reviews.toLocaleString("en-IN")})</span></div>
      <div class="priceRow"><span class="price">${vbInr(p.price)}</span><span class="mrp">${vbInr(p.mrp)}</span><span class="off">${vbDiscount(p)}% off</span></div>
      <button class="btn block" onclick="event.stopPropagation(); addToCart('${p.id}', 1)">Add to Cart</button>
    </div>
  </article>`;
}

function filtered() {
  let list = products.filter((p) => {
    if (state.cat !== "All" && p.category !== state.cat) return false;
    if (p.price > state.maxPrice) return false;
    if (p.rating < state.minRating) return false;
    if (state.q) {
      const q = state.q.toLowerCase();
      if (!(p.name + " " + p.brand + " " + p.category).toLowerCase().includes(q)) return false;
    }
    return true;
  });
  if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  else if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  else if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
  else if (state.sort === "discount") list.sort((a, b) => vbDiscount(b) - vbDiscount(a));
  else list.sort((a, b) => b.reviews - a.reviews);
  return list;
}

function renderGrid() {
  const list = filtered();
  $("#grid").innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">No products match your filters. Try clearing the search or raising the price limit.</p>`;
  $("#resultCount").textContent = list.length + " products";
}

function renderDeals() {
  const deals = products.filter((p) => vbDiscount(p) >= 40).slice(0, 3);
  $("#dealStrip").innerHTML = deals.map((p) => `<div class="dealcard" onclick="openDetail('${p.id}')">
    <img src="${p.img}" data-seed="${p.id}" onerror="vbImgFallback(this)" alt="${p.name}">
    <div><div class="offbig">${vbDiscount(p)}% OFF</div><h3>${p.name}</h3>
    <div class="priceRow"><span class="price">${vbInr(p.price)}</span><span class="mrp">${vbInr(p.mrp)}</span></div></div>
  </div>`).join("");
}

function renderCats() {
  const pics = { Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=800&auto=format&fit=crop", Fashion: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=800&auto=format&fit=crop", Home: "https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=800&auto=format&fit=crop" };
  $("#catGrid").innerHTML = ["Electronics", "Fashion", "Home"].map((c) => {
    const n = products.filter((p) => p.category === c).length;
    return `<button class="catcard" onclick="setCat('${c}')"><img src="${pics[c]}" data-seed="${c}" onerror="vbImgFallback(this)" alt="${c}"><h3>${c}</h3><p>${n} products, up to ${Math.max(...products.filter((p) => p.category === c).map(vbDiscount))}% off</p></button>`;
  }).join("");
  $$(".chiprow .chip").forEach((ch) => ch.classList.toggle("active", ch.dataset.cat === state.cat));
}

function setCat(c) {
  state.cat = c;
  renderCats(); renderGrid();
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
}

// Product detail modal
function openDetail(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  detailId = id; detailQty = 1;
  $("#detailBody").innerHTML = `<div class="detailgrid">
    <img src="${p.img}" data-seed="${p.id}" onerror="vbImgFallback(this)" alt="${p.name}">
    <div>
      <div class="brand" style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)">${p.brand} | ${p.category}</div>
      <h2>${p.name}</h2>
      <div class="stars">${stars(p.rating)} <span>${p.rating} | ${p.reviews.toLocaleString("en-IN")} ratings</span></div>
      <div class="priceRow" style="margin-top:10px"><span class="price" style="font-size:28px">${vbInr(p.price)}</span><span class="mrp">${vbInr(p.mrp)}</span><span class="off">${vbDiscount(p)}% off</span></div>
      <p class="desc">${p.desc}</p>
      <div class="qtyrow"><button onclick="chgQty(-1)">-</button><b id="qtyVal">1</b><button onclick="chgQty(1)">+</button>
      <button class="btn" onclick="addToCart('${p.id}', detailQty); closeDetail()">Add to Cart</button></div>
      <button class="btn dark block" onclick="addToCart('${p.id}', detailQty); closeDetail(); openCart()">Buy Now</button>
      <div class="meta"><b>Delivery:</b> Free, 2 to 4 days across India<br><b>Returns:</b> 7 day easy returns<br><b>Payment:</b> UPI, Cards, Cash on Delivery<br><b>Sold by:</b> Vasux Bazaar Retail</div>
    </div>
  </div>`;
  $("#detailModal").classList.add("open");
}
function chgQty(d) { detailQty = Math.max(1, Math.min(10, detailQty + d)); const el = $("#qtyVal"); if (el) el.textContent = detailQty; }
function closeDetail() { $("#detailModal").classList.remove("open"); }

// Cart
function addToCart(id, qty) {
  const cart = vbGetCart();
  const line = cart.find((c) => c.id === id);
  if (line) line.qty = Math.min(10, line.qty + qty); else cart.push({ id, qty });
  vbSaveCart(cart); renderCartCount();
  toast("Added to cart");
}
function setQty(id, qty) {
  let cart = vbGetCart();
  if (qty <= 0) cart = cart.filter((c) => c.id !== id);
  else cart.find((c) => c.id === id).qty = qty;
  vbSaveCart(cart); renderCart(); renderCartCount();
}
function cartTotal() {
  return vbGetCart().reduce((s, c) => { const p = products.find((x) => x.id === c.id); return s + (p ? p.price * c.qty : 0); }, 0);
}
function renderCartCount() {
  const n = vbGetCart().reduce((s, c) => s + c.qty, 0);
  $$(".cartcount").forEach((el) => el.textContent = n);
}
function renderCart() {
  const cart = vbGetCart();
  const body = $("#cartBody");
  if (!cart.length) { body.innerHTML = `<p style="color:var(--muted);text-align:center;padding:40px 0">Your cart is empty.<br>Browse the deals and add something you like.</p>`; $("#cartFoot").style.display = "none"; return; }
  $("#cartFoot").style.display = "block";
  body.innerHTML = cart.map((c) => {
    const p = products.find((x) => x.id === c.id); if (!p) return "";
    return `<div class="cartitem"><img src="${p.img}" data-seed="${p.id}" onerror="vbImgFallback(this)" alt="${p.name}">
      <div style="flex:1"><h4>${p.name}</h4><div class="priceRow"><span class="price" style="font-size:16px">${vbInr(p.price)}</span><span class="mrp">${vbInr(p.mrp)}</span></div>
      <div class="qtyrow"><button onclick="setQty('${p.id}', ${c.qty - 1})">-</button><b>${c.qty}</b><button onclick="setQty('${p.id}', ${c.qty + 1})">+</button>
      <button class="remove" onclick="setQty('${p.id}', 0)">Remove</button></div></div>
      <b>${vbInr(p.price * c.qty)}</b></div>`;
  }).join("");
  const total = cartTotal();
  const mrpTotal = cart.reduce((s, c) => { const p = products.find((x) => x.id === c.id); return s + (p ? p.mrp * c.qty : 0); }, 0);
  $("#cartTotals").innerHTML = `<div class="totalrow"><span>Subtotal</span><span>${vbInr(total)}</span></div>
    <div class="totalrow"><span>You save</span><span style="color:var(--green)">${vbInr(mrpTotal - total)}</span></div>
    <div class="totalrow"><span>Delivery</span><span style="color:var(--green)">FREE</span></div>
    <div class="totalrow big"><span>Total</span><span>${vbInr(total)}</span></div>`;
}
function openCart() { renderCart(); $("#cartDrawer").classList.add("open"); $("#overlay").classList.add("show"); }
function closeCart() { $("#cartDrawer").classList.remove("open"); $("#overlay").classList.remove("show"); }

// Auth
let authMode = "login";
function openAuth(mode) {
  authMode = mode || "login";
  $("#authTitle").textContent = authMode === "login" ? "Welcome back" : "Create your account";
  $("#authSub").textContent = authMode === "login" ? "Login to track orders and checkout faster." : "One account for shopping, orders and tracking.";
  $("#nameField").style.display = authMode === "signup" ? "block" : "none";
  $("#authSwitch").innerHTML = authMode === "login"
    ? `New to Vasux Bazaar? <button class="linklike" type="button" onclick="openAuth('signup')">Create account</button>`
    : `Already have an account? <button class="linklike" type="button" onclick="openAuth('login')">Login</button>`;
  $("#authModal").classList.add("open");
}
function closeAuth() { $("#authModal").classList.remove("open"); }
function submitAuth(e) {
  e.preventDefault();
  const name = $("#authName").value.trim();
  const email = $("#authEmail").value.trim();
  const pass = $("#authPass").value;
  if (authMode === "signup") {
    if (!name || pass.length < 4) { toast("Enter your name and a password of 4 plus characters"); return; }
    const users = JSON.parse(localStorage.getItem("vb_users") || "[]");
    if (users.find((u) => u.email === email)) { toast("Account already exists. Please login."); return; }
    users.push({ name, email, pass }); localStorage.setItem("vb_users", JSON.stringify(users));
    vbSetUser({ name, email }); toast("Account created. Welcome, " + name);
  } else {
    const users = JSON.parse(localStorage.getItem("vb_users") || "[]");
    const u = users.find((x) => x.email === email && x.pass === pass);
    if (!u) { toast("Wrong email or password. Try signup if you are new."); return; }
    vbSetUser({ name: u.name, email: u.email }); toast("Welcome back, " + u.name);
  }
  closeAuth(); renderUser();
}
function logout() { vbSetUser(null); renderUser(); toast("Logged out"); }
function renderUser() {
  const u = vbGetUser();
  $("#userArea").innerHTML = u
    ? `<span class="userchip">Hi, ${u.name.split(" ")[0]}</span><a href="orders.html">My Orders</a><button class="linklike" onclick="logout()">Logout</button>`
    : `<button class="linklike" onclick="openAuth('login')">Login / Signup</button>`;
}
function toast(msg) {
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:#fff;padding:12px 20px;border-radius:999px;font-weight:600;z-index:300;box-shadow:0 6px 24px rgba(0,0,0,.25)";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

// Wire up
document.addEventListener("DOMContentLoaded", () => {
  renderCats(); renderDeals(); renderGrid(); renderCartCount(); renderUser();
  $("#searchInput").addEventListener("input", (e) => { state.q = e.target.value.trim(); renderGrid(); });
  $("#sortSel").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });
  $("#priceSel").addEventListener("change", (e) => { state.maxPrice = Number(e.target.value); renderGrid(); });
  $("#ratingSel").addEventListener("change", (e) => { state.minRating = Number(e.target.value); renderGrid(); });
  $$(".chiprow .chip").forEach((ch) => ch.addEventListener("click", () => setCat(ch.dataset.cat)));
  $("#authForm").addEventListener("submit", submitAuth);
  $("#detailModal").addEventListener("click", (e) => { if (e.target.id === "detailModal") closeDetail(); });
  $("#authModal").addEventListener("click", (e) => { if (e.target.id === "authModal") closeAuth(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDetail(); closeAuth(); closeCart(); } });
});
