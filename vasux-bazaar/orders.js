// Vasux Bazaar — order tracking
const STEPS = ["Placed", "Packed", "Shipped", "Out for delivery", "Delivered"];

function renderOrders() {
  const orders = vbGetOrders();
  const box = document.getElementById("ordersList");
  if (!orders.length) {
    box.innerHTML = `<div class="panel" style="text-align:center;padding:50px 20px"><h2>No orders yet</h2><p style="color:var(--muted);margin:8px 0 18px">Your orders will show up here with live tracking.</p><a class="btn" href="index.html">Start shopping</a></div>`;
    return;
  }
  box.innerHTML = orders.map((o) => {
    const idx = STEPS.indexOf(o.status);
    const d = new Date(o.date);
    const items = o.items.map((i) => `<div class="cartitem"><img src="${i.img}" data-seed="${i.id}" onerror="vbImgFallback(this)" alt="${i.name}">
      <div style="flex:1"><h4>${i.name}</h4><span style="color:var(--muted);font-size:14px">Qty ${i.qty} | ${vbInr(i.price)} each</span></div>
      <b>${vbInr(i.price * i.qty)}</b></div>`).join("");
    return `<div class="ordercard">
      <div class="orderhead"><div><b>Order ${o.id}</b><br><span style="color:var(--muted);font-size:14px">Placed ${d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} | Payment: ${o.pay} | Deliver to ${o.address.name}, ${o.address.city} ${o.address.pin}</span></div>
      <span class="statuspill ${o.status === "Delivered" ? "delivered" : ""}">${o.status}</span></div>
      ${items}
      <div class="totalrow big"><span>Total paid</span><span>${vbInr(o.total)}</span></div>
      <div class="track">${STEPS.map((s, i) => `<div class="trackstep ${i <= idx ? "done" : ""}">${s}</div>`).join("")}</div>
    </div>`;
  }).join("");
}
document.addEventListener("DOMContentLoaded", renderOrders);
