// Vasux Bazaar — seller/admin dashboard (hidden endpoint, not linked from the storefront)
const ADMIN_PASS = "vasux123";
const STEPS = ["Placed", "Packed", "Shipped", "Out for delivery", "Delivered"];
let products = vbLoadProducts();

function isAuthed() { return sessionStorage.getItem("vb_admin") === "1"; }
function showDash(show) {
  document.getElementById("loginBox").style.display = show ? "none" : "block";
  document.getElementById("dashBox").style.display = show ? "block" : "none";
  if (show) renderAll();
}
function adminLogin() {
  const v = document.getElementById("adminPass").value;
  if (v === ADMIN_PASS) { sessionStorage.setItem("vb_admin", "1"); showDash(true); }
  else document.getElementById("loginErr").textContent = "Wrong passcode. Try again.";
}
function adminLogout() { sessionStorage.removeItem("vb_admin"); showDash(false); }

function renderAll() {
  const orders = vbGetOrders();
  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statOrders").textContent = orders.length;
  document.getElementById("statRevenue").textContent = vbInr(orders.reduce((s, o) => s + o.total, 0));
  document.getElementById("statPending").textContent = orders.filter((o) => o.status !== "Delivered").length;

  document.getElementById("prodRows").innerHTML = products.map((p) => `<tr>
    <td><img src="${p.img}" data-seed="${p.id}" onerror="vbImgFallback(this)" alt=""></td>
    <td><b>${p.name}</b><br><span style="color:var(--muted)">${p.brand} | ${p.id}</span></td>
    <td>${p.category}</td><td>${vbInr(p.price)}<br><span style="color:var(--muted);text-decoration:line-through">${vbInr(p.mrp)}</span></td>
    <td>${p.rating} ★<br><span style="color:var(--muted)">${p.reviews} reviews</span></td>
    <td><button class="iconbtn" onclick="editPrice('${p.id}')">Edit price</button><button class="iconbtn danger" onclick="delProduct('${p.id}')">Delete</button></td>
  </tr>`).join("");

  const box = document.getElementById("orderRows");
  if (!orders.length) { box.innerHTML = `<p style="color:var(--muted)">No orders yet. Orders placed on the storefront will appear here.</p>`; return; }
  box.innerHTML = `<div style="overflow-x:auto"><table class="admintable"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>` +
    orders.map((o, i) => `<tr><td><b>${o.id}</b><br><span style="color:var(--muted)">${new Date(o.date).toLocaleDateString("en-IN")}</span></td>
    <td>${o.address.name}<br><span style="color:var(--muted)">${o.address.city}, ${o.address.pin}</span></td>
    <td>${o.items.map((x) => x.name + " x" + x.qty).join("<br>")}</td>
    <td><b>${vbInr(o.total)}</b></td><td>${o.pay}</td>
    <td><select onchange="setStatus(${i}, this.value)">${STEPS.map((s) => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") +
    `</tbody></table></div>`;
}

function editPrice(id) {
  const p = products.find((x) => x.id === id); if (!p) return;
  const v = prompt("New selling price for " + p.name + " (current " + vbInr(p.price) + "):", p.price);
  if (v === null) return;
  const n = Number(v);
  if (!n || n <= 0) { alert("Enter a valid price."); return; }
  p.price = n; vbSaveProducts(products); renderAll();
}
function delProduct(id) {
  const p = products.find((x) => x.id === id); if (!p) return;
  if (!confirm("Delete " + p.name + " from the catalogue?")) return;
  products = products.filter((x) => x.id !== id);
  vbSaveProducts(products); renderAll();
}
function setStatus(i, status) {
  const orders = vbGetOrders();
  orders[i].status = status;
  vbSaveOrders(orders); renderAll();
}

document.addEventListener("DOMContentLoaded", () => {
  showDash(isAuthed());
  document.getElementById("adminPass").addEventListener("keydown", (e) => { if (e.key === "Enter") adminLogin(); });
  document.getElementById("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const img = document.getElementById("nImg").value.trim();
    const p = {
      id: "P" + String(Date.now()).slice(-6),
      name: document.getElementById("nName").value.trim(),
      brand: document.getElementById("nBrand").value.trim(),
      category: document.getElementById("nCat").value,
      price: Number(document.getElementById("nPrice").value),
      mrp: Number(document.getElementById("nMrp").value),
      rating: Number(document.getElementById("nRating").value) || 4.5,
      reviews: Number(document.getElementById("nReviews").value) || 0,
      img: img || ("https://picsum.photos/seed/" + Date.now() + "/800/600"),
      desc: document.getElementById("nDesc").value.trim() || "New arrival on Vasux Bazaar.",
      badge: document.getElementById("nBadge").value.trim()
    };
    products.unshift(p);
    vbSaveProducts(products);
    e.target.reset();
    renderAll();
    alert("Product added: " + p.name);
  });
});
