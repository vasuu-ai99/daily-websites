// Checkout: validates, then writes the order to Supabase (orders + items).
// No localStorage fallback for orders: if Supabase is not configured, the
// form says so plainly and no order is placed. No fake payment gateway.
(function () {
  window.MukutStore.mount("shop");
  var settings = null, list = [];

  // Escape stored/visitor data before it goes into innerHTML.
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function cleanPhone(raw) {
    var d = (raw || "").replace(/\D/g, "");
    if (d.length > 10) d = d.slice(-10);
    return d;
  }

  async function renderSummary() {
    var el = document.getElementById("order-summary");
    var items = window.MukutStore.readCart();
    if (!items.length) {
      el.innerHTML = '<p style="color: var(--muted);">Your cart is empty. <a href="shop.html">Go to The Wall</a>.</p>';
      return;
    }
    var t = window.MukutStore.totals(items, list, settings);
    el.innerHTML = items.map(function (it) {
      var p = window.MukutStore.productBySlug(list, it.slug);
      if (!p) return "";
      return '<div class="trow"><span>' + p.name + ' · Size ' + it.size + ' × ' + it.qty + '</span><span>' + window.MukutStore.inr(p.price * it.qty) + '</span></div>';
    }).join("") +
      '<div class="trow" style="border-top:1px solid var(--line); margin-top:10px; padding-top:10px;"><span>Subtotal</span><span>' + window.MukutStore.inr(t.subtotal) + '</span></div>' +
      (t.discount > 0 ? '<div class="trow save"><span>3-pack saving</span><span>- ' + window.MukutStore.inr(t.discount) + '</span></div>' : "") +
      '<div class="trow"><span>Shipping</span><span>' + (t.shipping === 0 ? "Free" : window.MukutStore.inr(t.shipping)) + '</span></div>' +
      '<div class="trow total"><span>Total</span><span>' + window.MukutStore.inr(t.total) + '</span></div>';
  }

  function markInvalid(id, bad) {
    document.getElementById(id).classList.toggle("invalid", bad);
    return !bad;
  }

  function showSuccess(order, items, mode) {
    document.getElementById("checkout-grid").style.display = "none";
    var sv = document.getElementById("success-view");
    sv.style.display = "block";
    var wa = "";
    if (settings.whatsappNumber) {
      var msg = encodeURIComponent("Hi MUKUT, I just placed order " + order.order_number + " (" + window.MukutStore.inr(order.total) + ", " + mode + "). Please confirm.");
      wa = '<a class="btn primary" style="margin-right:10px;" href="https://wa.me/' + settings.whatsappNumber.replace(/\D/g, "") + '?text=' + msg + '" target="_blank" rel="noopener">Confirm on WhatsApp</a>';
    }
    sv.innerHTML =
      '<div class="success">' +
      '<p class="eyebrow">Order placed</p>' +
      '<h2>Thank you, ' + esc(order.customer_name.split(" ")[0]) + '.</h2>' +
      '<p>Your order number is</p>' +
      '<p class="big-id">' + esc(order.order_number) + '</p>' +
      '<p>Payment: ' + esc(mode) + (order.utr_note ? ' · Ref: ' + esc(order.utr_note) : '') + ' · Total: ' + window.MukutStore.inr(order.total) + '</p>' +
      '<p style="color: var(--muted);">We will call or message you on ' + esc(order.phone) + ' to confirm. Keep your order number safe, you can track it below.</p>' +
      '<div style="margin-top: 20px;">' + wa + '<a class="btn" href="shop.html">Continue shopping</a></div>' +
      '<div class="track-box"><h2 style="font-size: 24px;">Track this order</h2>' +
      '<p style="color: var(--muted);">Status: <span class="status-pill">' + esc(order.status) + '</span></p></div>' +
      '</div>';
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function init() {
    settings = await window.MukutStore.settings();
    list = await window.MukutStore.products();
    await renderSummary();

    var notice = document.getElementById("checkout-notice");
    if (!window.MukutDB.configured()) {
      notice.innerHTML = '<div class="notice"><p><strong>Checkout is being connected.</strong> The store is not taking orders yet. Fill the form to check it, but your order will not be placed until the store backend is connected.</p></div>';
    }
    if (settings.upiId) {
      document.getElementById("upi-line").textContent = "Pay to UPI ID " + settings.upiId + ", then enter your UTR or note below.";
    } else {
      document.getElementById("upi-line").textContent = "The store UPI ID will appear here once the store sets it in admin settings.";
    }

    // Payment toggle.
    document.querySelectorAll(".pay-box").forEach(function (box) {
      box.addEventListener("click", function () {
        document.querySelectorAll(".pay-box").forEach(function (b) { b.classList.remove("on"); });
        box.classList.add("on");
        box.querySelector("input").checked = true;
        document.getElementById("f-utr").style.display = box.id === "pay-upi" ? "block" : "none";
      });
    });

    // Track order.
    document.getElementById("track-btn").addEventListener("click", async function () {
      var num = document.getElementById("track-number").value.trim();
      var phone = cleanPhone(document.getElementById("track-phone").value);
      var out = document.getElementById("track-result");
      if (!num || phone.length !== 10) {
        out.innerHTML = '<p style="color:#b3261e;">Enter the order number and your 10-digit phone.</p>';
        return;
      }
      out.innerHTML = '<p style="color: var(--muted);">Checking…</p>';
      try {
        var row = await window.MukutDB.trackOrder(num, phone);
        if (!row) {
          out.innerHTML = '<p style="color:#b3261e;">No order found with that number and phone. Check both and try again.</p>';
          return;
        }
        out.innerHTML = '<p>Order <strong>' + esc(row.order_number) + '</strong><br>Status: <span class="status-pill">' + esc(row.status) + '</span><br>Total: ' + window.MukutStore.inr(row.total) + '<br>Placed: ' + new Date(row.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + '</p>';
      } catch (e) {
        out.innerHTML = '<p style="color:#b3261e;">' + e.message + '</p>';
      }
    });

    // Place order.
    document.getElementById("checkout-form").addEventListener("submit", async function (e) {
      e.preventDefault();
      var name = document.getElementById("in-name").value.trim();
      var phone = cleanPhone(document.getElementById("in-phone").value);
      var address = document.getElementById("in-address").value.trim();
      var pincode = document.getElementById("in-pincode").value.trim();
      var mode = document.querySelector('input[name="pay"]:checked').value;
      var utr = document.getElementById("in-utr").value.trim();
      var ok = true;
      ok = markInvalid("f-name", name.length < 2) && ok;
      ok = markInvalid("f-phone", phone.length !== 10) && ok;
      ok = markInvalid("f-address", address.length < 10) && ok;
      ok = markInvalid("f-pincode", !/^\d{6}$/.test(pincode)) && ok;
      if (!ok) return;
      var items = window.MukutStore.readCart();
      if (!items.length) {
        window.MukutStore.toast("Your cart is empty.");
        return;
      }
      if (!window.MukutDB.configured()) {
        notice.innerHTML = '<div class="notice"><p><strong>Not placed.</strong> The store backend is not connected yet, so this order was not saved anywhere. No charge, no order number. Try again once the store is connected.</p></div>';
        return;
      }
      var t = window.MukutStore.totals(items, list, settings);
      var btn = document.getElementById("place-btn");
      btn.disabled = true;
      btn.textContent = "Placing order…";
      var order = {
        order_number: window.MukutDB.makeOrderNumber(),
        customer_name: name, phone: phone, address: address, pincode: pincode,
        payment_mode: mode, utr_note: mode === "UPI" ? utr : null,
        subtotal: t.subtotal, discount: t.discount, shipping: t.shipping,
        total: t.total, status: "New"
      };
      var orderItems = items.map(function (it) {
        var p = window.MukutStore.productBySlug(list, it.slug);
        return { product_id: p.id || null, name: p.name, size: it.size, qty: it.qty, price: p.price };
      });
      try {
        var row = await window.MukutDB.placeOrder(order, orderItems);
        window.MukutStore.clearCart();
        showSuccess(Object.assign({}, order, { status: row.status || "New" }), orderItems, mode);
      } catch (err) {
        notice.innerHTML = '<div class="notice"><p><strong>Order failed.</strong> ' + err.message + '</p></div>';
        btn.disabled = false;
        btn.textContent = "Place order";
      }
    });
  }
  init();
})();
