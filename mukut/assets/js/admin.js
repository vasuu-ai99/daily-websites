// MUKUT admin. Supabase Auth email/password. The FIRST profile ever created
// becomes admin (set_first_admin trigger); every later account is refused
// here and signed out. All data calls use the admin's access token, so RLS
// enforces admin-only access server-side too.
(function () {
  var TOKEN_KEY = "mukut-admin-token";
  var EMAIL_KEY = "mukut-admin-email";
  var token = sessionStorage.getItem(TOKEN_KEY) || "";
  var email = sessionStorage.getItem(EMAIL_KEY) || "";

  // Escape every stored field before it goes into innerHTML. Customer order
  // data is written by storefront visitors, so it must never be parsed as HTML.
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function inr(n) { return "Rs. " + Number(n || 0).toLocaleString("en-IN"); }
  function show(id) { document.getElementById(id).style.display = ""; }
  function hide(id) { document.getElementById(id).style.display = "none"; }
  function err(el, msg) {
    var e = document.getElementById(el);
    e.textContent = msg || "";
    e.classList.toggle("show", !!msg);
  }

  async function api(path, opts) {
    return window.MukutDB.rest(path, Object.assign({}, opts || {}, { token: token }));
  }

  // ---------- session ----------
  async function boot() {
    if (!window.MukutDB.configured()) { show("admin-setup"); return; }
    if (!token) { show("admin-login"); return; }
    try {
      var me = await api("profiles?select=*&id=eq." + sessionStorage.getItem("mukut-admin-uid"));
      if (me && me[0] && me[0].is_admin) { enterApp(); return; }
    } catch (e) { /* fall through to login */ }
    logout();
    show("admin-login");
  }

  function logout() {
    token = ""; email = "";
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EMAIL_KEY);
    sessionStorage.removeItem("mukut-admin-uid");
  }

  function enterApp() {
    hide("admin-login");
    show("admin-app");
    document.getElementById("admin-who").textContent = email;
    loadDashboard();
    loadProducts();
    loadOrders();
    loadSettings();
  }

  document.getElementById("login-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var em = document.getElementById("ad-email").value.trim();
    var pw = document.getElementById("ad-pass").value;
    var btn = document.getElementById("login-btn");
    btn.disabled = true;
    btn.textContent = "Signing in…";
    err("login-err", "");
    try {
      var data = await window.MukutDB.signIn(em, pw);
      var user = data.user;
      token = data.access_token;
      var profile = await window.MukutDB.getProfile(user.id, token);
      if (!profile) {
        profile = await window.MukutDB.createProfile(user.id, em, token);
        profile = await window.MukutDB.getProfile(user.id, token);
      }
      if (!profile || !profile.is_admin) {
        logout();
        err("login-err", "This account is not an admin. Only the admin account can open this panel.");
        return;
      }
      email = em;
      sessionStorage.setItem(TOKEN_KEY, token);
      sessionStorage.setItem(EMAIL_KEY, em);
      sessionStorage.setItem("mukut-admin-uid", user.id);
      enterApp();
    } catch (ex) {
      err("login-err", ex.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign in";
    }
  });

  document.getElementById("logout-btn").addEventListener("click", function () {
    logout();
    window.location.reload();
  });

  // ---------- tabs ----------
  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
      document.querySelectorAll(".panel").forEach(function (p) { p.hidden = true; });
      document.getElementById("tab-" + b.getAttribute("data-tab")).hidden = false;
    });
  });

  // ---------- dashboard ----------
  function todayStartISO() {
    var now = new Date();
    var ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    ist.setUTCHours(0, 0, 0, 0);
    return new Date(ist.getTime() - 5.5 * 60 * 60 * 1000).toISOString();
  }

  async function loadDashboard() {
    try {
      var start = todayStartISO();
      var today = await api("orders?select=*&created_at=gte." + encodeURIComponent(start));
      var revenue = today.filter(function (o) { return o.status !== "Cancelled"; })
        .reduce(function (n, o) { return n + o.total; }, 0);
      document.getElementById("st-revenue").textContent = inr(revenue);
      document.getElementById("st-orders").textContent = today.length;
      var all = await api("orders?select=id,status&status=eq.New");
      document.getElementById("st-pending").textContent = all.length;
      var low = await api("products?select=id&stock=lt.5");
      document.getElementById("st-low").textContent = low.length;
      document.getElementById("st-low-card").classList.toggle("warn", low.length > 0);
      var recent = await api("orders?select=*&order=created_at.desc&limit=5");
      document.getElementById("dash-orders").innerHTML = recent.length
        ? '<table><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>' +
          recent.map(function (o) {
            return "<tr><td>" + esc(o.order_number) + "</td><td>" + esc(o.customer_name) + "</td><td>" + inr(o.total) + '</td><td><span class="pill ' + esc(o.status) + '">' + esc(o.status) + "</span></td></tr>";
          }).join("") + "</table>"
        : '<p class="muted">No orders yet. Orders start at zero and only real checkouts create rows.</p>';
    } catch (e) {
      document.getElementById("dash-orders").innerHTML = '<p class="err show">' + e.message + "</p>";
    }
  }

  // ---------- products ----------
  var productRows = [];
  async function loadProducts() {
    try {
      productRows = await api("products?select=*&order=created_at");
      document.getElementById("prod-list").innerHTML =
        '<table><tr><th>Name</th><th>Shape</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr>' +
        productRows.map(function (p) {
          return "<tr><td><strong>" + esc(p.name) + "</strong><br><span class=\"muted\">" + esc(p.slug) + " · " + esc(p.colourway) + "</span></td>" +
            "<td>" + esc(p.shape) + "</td><td>" + inr(p.price) + " <span class=\"muted\">(MRP " + inr(p.mrp || p.price) + ")</span></td>" +
            '<td class="' + (p.stock < 5 ? "low" : "") + '">' + p.stock + "</td>" +
            "<td>" + (p.visible ? "Yes" : "No") + "</td>" +
            '<td><button type="button" class="btn ghost small" data-edit="' + p.id + '">Edit</button></td></tr>';
        }).join("") + "</table>";
      document.querySelectorAll("[data-edit]").forEach(function (b) {
        b.addEventListener("click", function () {
          var p = productRows.find(function (x) { return x.id === b.getAttribute("data-edit"); });
          if (p) fillProductForm(p);
        });
      });
    } catch (e) {
      document.getElementById("prod-list").innerHTML = '<p class="err show">' + e.message + "</p>";
    }
  }

  function fillProductForm(p) {
    document.getElementById("prod-form-title").textContent = "Edit: " + p.name;
    document.getElementById("pf-id").value = p.id;
    document.getElementById("pf-name").value = p.name || "";
    document.getElementById("pf-slug").value = p.slug || "";
    document.getElementById("pf-shape").value = p.shape || "";
    document.getElementById("pf-colourway").value = p.colourway || "";
    document.getElementById("pf-hex").value = p.colour_hex || "#E4572E";
    document.getElementById("pf-image").value = p.image || "";
    document.getElementById("pf-price").value = p.price;
    document.getElementById("pf-mrp").value = p.mrp || "";
    document.getElementById("pf-stock").value = p.stock;
    document.getElementById("pf-depth").value = p.crown_depth_cm || "";
    document.getElementById("pf-visor").value = p.visor_width_cm || "";
    document.getElementById("pf-desc").value = p.description || "";
    document.getElementById("pf-featured").checked = !!p.featured;
    document.getElementById("pf-visible").checked = p.visible !== false;
    document.getElementById("prod-form").scrollIntoView({ behavior: "smooth" });
  }

  function clearProductForm() {
    document.getElementById("prod-form-title").textContent = "Add a product";
    document.getElementById("prod-form").reset();
    document.getElementById("pf-id").value = "";
    document.getElementById("pf-visible").checked = true;
  }
  document.getElementById("pf-cancel").addEventListener("click", clearProductForm);

  document.getElementById("prod-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("pf-id").value;
    var body = {
      name: document.getElementById("pf-name").value.trim(),
      slug: document.getElementById("pf-slug").value.trim().toLowerCase(),
      shape: document.getElementById("pf-shape").value.trim(),
      colourway: document.getElementById("pf-colourway").value.trim(),
      colour_hex: document.getElementById("pf-hex").value.trim() || "#E4572E",
      image: document.getElementById("pf-image").value.trim(),
      price: parseInt(document.getElementById("pf-price").value, 10),
      mrp: parseInt(document.getElementById("pf-mrp").value, 10) || null,
      stock: parseInt(document.getElementById("pf-stock").value, 10) || 0,
      crown_depth_cm: parseFloat(document.getElementById("pf-depth").value) || null,
      visor_width_cm: parseFloat(document.getElementById("pf-visor").value) || null,
      description: document.getElementById("pf-desc").value.trim(),
      featured: document.getElementById("pf-featured").checked,
      visible: document.getElementById("pf-visible").checked
    };
    var btn = document.getElementById("pf-save");
    btn.disabled = true;
    err("pf-err", "");
    try {
      if (id) {
        await api("products?id=eq." + id, { method: "PATCH", body: body });
      } else {
        await api("products", { method: "POST", body: body });
      }
      clearProductForm();
      loadProducts();
      loadDashboard();
    } catch (ex) {
      err("pf-err", ex.message);
    } finally {
      btn.disabled = false;
    }
  });

  // ---------- orders ----------
  var STATUSES = ["New", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];
  async function loadOrders() {
    try {
      var orders = await api("orders?select=*&order=created_at.desc&limit=50");
      if (!orders.length) {
        document.getElementById("order-list").innerHTML = '<p class="muted">No orders yet.</p>';
        return;
      }
      var html = "";
      for (var i = 0; i < orders.length; i++) {
        var o = orders[i];
        var items = await api("order_items?select=*&order_id=eq." + o.id);
        var wa = "https://wa.me/" + (o.phone || "").replace(/\D/g, "") +
          "?text=" + encodeURIComponent("Hi " + o.customer_name + ", your MUKUT order " + o.order_number + " is " + o.status + ".");
        html += '<div class="card"><p><strong>' + esc(o.order_number) + '</strong> · <span class="pill ' + esc(o.status) + '">' + esc(o.status) + "</span> · " +
          new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + "</p>" +
          "<p><strong>" + esc(o.customer_name) + "</strong> · " + esc(o.phone) + "<br>" + esc(o.address) + ", " + esc(o.pincode) + "</p>" +
          '<p class="order-items">' + items.map(function (it) { return esc(it.name) + " · Size " + esc(it.size) + " × " + it.qty; }).join("<br>") + "</p>" +
          "<p>Subtotal " + inr(o.subtotal) + (o.discount ? " · Discount -" + inr(o.discount) : "") + " · Shipping " + inr(o.shipping) + " · <strong>Total " + inr(o.total) + "</strong><br>" +
          "Payment: " + esc(o.payment_mode) + (o.utr_note ? " · Ref: " + esc(o.utr_note) : "") + "</p>" +
          '<p><label style="font-weight:700; font-size:14px;">Status </label><select data-order="' + o.id + '">' +
          STATUSES.map(function (s) { return '<option' + (s === o.status ? " selected" : "") + ">" + s + "</option>"; }).join("") +
          '</select> <a class="btn ghost small" href="' + wa + '" target="_blank" rel="noopener">WhatsApp customer</a></p></div>';
      }
      document.getElementById("order-list").innerHTML = html;
      document.querySelectorAll("[data-order]").forEach(function (sel) {
        sel.addEventListener("change", async function () {
          try {
            await api("orders?id=eq." + sel.getAttribute("data-order"), { method: "PATCH", body: { status: sel.value } });
            loadDashboard();
          } catch (ex) {
            alert("Status update failed: " + ex.message);
            loadOrders();
          }
        });
      });
    } catch (e) {
      document.getElementById("order-list").innerHTML = '<p class="err show">' + e.message + "</p>";
    }
  }

  // ---------- settings ----------
  async function loadSettings() {
    try {
      var rows = await api("settings?select=*&id=eq.1");
      var s = rows && rows[0];
      if (!s) return;
      document.getElementById("sf-name").value = s.store_name || "";
      document.getElementById("sf-wa").value = s.whatsapp_number || "";
      document.getElementById("sf-upi").value = s.upi_id || "";
      document.getElementById("sf-delivery").value = s.delivery_charge;
      document.getElementById("sf-threshold").value = s.free_shipping_threshold;
      document.getElementById("sf-ann").value = s.announcement || "";
    } catch (e) { /* leave the form blank */ }
  }

  document.getElementById("settings-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var btn = document.getElementById("sf-save");
    btn.disabled = true;
    err("sf-err", "");
    try {
      await api("settings?id=eq.1", {
        method: "PATCH",
        body: {
          store_name: document.getElementById("sf-name").value.trim() || "MUKUT",
          whatsapp_number: document.getElementById("sf-wa").value.trim(),
          upi_id: document.getElementById("sf-upi").value.trim(),
          delivery_charge: parseInt(document.getElementById("sf-delivery").value, 10) || 0,
          free_shipping_threshold: parseInt(document.getElementById("sf-threshold").value, 10) || 0,
          announcement: document.getElementById("sf-ann").value.trim()
        }
      });
      btn.textContent = "Saved";
      setTimeout(function () { btn.textContent = "Save settings"; }, 2000);
    } catch (ex) {
      err("sf-err", ex.message);
    } finally {
      btn.disabled = false;
    }
  });

  boot();
})();
