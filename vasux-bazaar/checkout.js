// Zelora — checkout
let products = zlLoadProducts();
let payMethod = "Card";

function pickPay(el) {
  document.querySelectorAll(".payopt").forEach((o) => o.classList.remove("sel"));
  el.classList.add("sel");
  el.querySelector("input").checked = true;
  payMethod = el.dataset.pay;
  document.getElementById("cardFields").style.display = payMethod === "Card" ? "grid" : "none";
  document.getElementById("upiFields").style.display = payMethod === "UPI" ? "grid" : "none";
}

function renderSummary() {
  const cart = zlGetCart();
  const box = document.getElementById("summaryItems");
  if (!cart.length) {
    box.innerHTML = `<p style="color:var(--muted)">Your cart is empty. <a href="index.html" style="color:var(--accent);font-weight:700">Go shopping first.</a></p>`;
    document.getElementById("summaryTotals").innerHTML = "";
    return;
  }
  box.innerHTML = cart.map((c) => {
    const p = products.find((x) => x.id === c.id); if (!p) return "";
    return `<div class="cartitem"><img src="${p.img}" data-seed="${p.id}" onerror="zlImgFallback(this)" alt="${p.name}">
      <div style="flex:1"><h4>${p.name}</h4><span style="color:var(--muted);font-size:14px">Qty ${c.qty}</span></div>
      <b>${zlUsd(p.price * c.qty)}</b></div>`;
  }).join("");
  const total = cart.reduce((s, c) => { const p = products.find((x) => x.id === c.id); return s + (p ? p.price * c.qty : 0); }, 0);
  const mrp = cart.reduce((s, c) => { const p = products.find((x) => x.id === c.id); return s + (p ? p.mrp * c.qty : 0); }, 0);
  document.getElementById("summaryTotals").innerHTML =
    `<div class="totalrow"><span>Subtotal</span><span>${zlUsd(total)}</span></div>
     <div class="totalrow"><span>You save</span><span style="color:var(--green)">${zlUsd(mrp - total)}</span></div>
     <div class="totalrow"><span>Delivery</span><span style="color:var(--green)">FREE</span></div>
     <div class="totalrow big"><span>To pay</span><span>${zlUsd(total)}</span></div>`;
}

async function placeOrder() {
  const cart = zlGetCart();
  if (!cart.length) { alert("Your cart is empty."); return; }
  const form = document.getElementById("checkoutForm");
  if (!form.reportValidity()) return;
  const total = cart.reduce((s, c) => { const p = products.find((x) => x.id === c.id); return s + (p ? p.price * c.qty : 0); }, 0);
  const order = {
    id: "ZL" + Date.now().toString().slice(-8),
    date: new Date().toISOString(),
    items: cart.map((c) => { const p = products.find((x) => x.id === c.id); return { id: c.id, name: p ? p.name : c.id, price: p ? p.price : 0, cost: p ? (p.cost || 0) : 0, supplier: p ? (p.supplier || "Zendrop") : "Zendrop", qty: c.qty, img: p ? p.img : "" }; }),
    total,
    pay: payMethod,
    status: "Pending",
    address: {
      name: document.getElementById("fName").value.trim(),
      email: document.getElementById("fEmail").value.trim(),
      phone: document.getElementById("fPhone").value.trim(),
      addr: document.getElementById("fAddr").value.trim(),
      city: document.getElementById("fCity").value.trim(),
      pin: document.getElementById("fPin").value.trim(),
      state: document.getElementById("fState").value.trim()
    }
  };
  // Real order first: Supabase orders + order_items + customers. Falls back to localStorage.
  try {
    const ok = await zlInitSupabase();
    if (ok) await zlSbCreateOrder(order);
  } catch (e) { /* local fallback below */ }
  const orders = zlGetOrders();
  if (!orders.find((o) => o.id === order.id)) orders.unshift(order);
  zlSaveOrders(orders);
  zlSaveCart([]);
  document.getElementById("checkoutPage").style.display = "none";
  document.getElementById("successPage").style.display = "block";
  document.getElementById("successText").textContent = "Thank you, " + order.address.name + ". Your order is confirmed and ships in 24 hours. Fast US delivery in 2 to 4 days.";
  document.getElementById("successMeta").innerHTML = `Order ID: <b>${order.id}</b> &nbsp;|&nbsp; Total: <b>${zlUsd(order.total)}</b> &nbsp;|&nbsp; Payment: <b>${order.pay}</b>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", async () => {
  renderSummary();
  try {
    const ok = await zlInitSupabase();
    if (ok) {
      const remote = await zlSbFetchProducts();
      if (remote && remote.length) { products = remote; zlSaveProducts(products); renderSummary(); }
    }
  } catch (e) {}
  const u = zlGetUser();
  if (u) { document.getElementById("fName").value = u.name; document.getElementById("fEmail").value = u.email; }
});
