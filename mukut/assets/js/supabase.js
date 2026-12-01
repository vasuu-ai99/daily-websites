// MUKUT Supabase access, plain fetch() only. No supabase-js, no CDN.
// Endpoints used:
//   REST (PostgREST):  {SUPABASE_URL}/rest/v1/<table>?select=...
//   Auth:              {SUPABASE_URL}/auth/v1/token?grant_type=password
//   RPC:               {SUPABASE_URL}/rest/v1/rpc/get_order_status
// Headers on every call: apikey: <anon key>, Authorization: Bearer <anon key>
// (or the user access_token for admin calls), Content-Type: application/json.
// RLS (see supabase-schema.sql): public reads visible products + settings and
// inserts orders/items; order status lookup goes only through the RPC, which
// needs the order number AND the phone, so no one can list orders.
window.MukutDB = (function () {
  function cfg() { return window.MUKUT_CONFIG || {}; }
  function configured() { return !!(cfg().SUPABASE_URL && cfg().SUPABASE_ANON_KEY); }

  function baseHeaders(token) {
    var h = {
      "apikey": cfg().SUPABASE_ANON_KEY,
      "Authorization": "Bearer " + (token || cfg().SUPABASE_ANON_KEY),
      "Content-Type": "application/json"
    };
    return h;
  }

  async function rest(path, opts) {
    opts = opts || {};
    var res = await fetch(cfg().SUPABASE_URL + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: baseHeaders(opts.token),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) {
      var msg = (data && (data.message || data.msg)) || ("Request failed (" + res.status + ")");
      throw new Error(msg);
    }
    return data;
  }

  // --- Storefront reads (fall back to bundled catalogue when not configured) ---
  async function getProducts() {
    if (!configured()) return window.MukutCatalogue.all();
    try {
      var rows = await rest("products?select=*&visible=eq.true&order=created_at");
      if (!rows || !rows.length) return window.MukutCatalogue.all();
      return rows.map(function (r) {
        return {
          slug: r.slug, name: r.name, shape: r.shape, colourway: r.colourway,
          hex: r.colour_hex || "#E4572E", price: r.price, mrp: r.mrp,
          stock: r.stock, desc: r.description || "", depth: Number(r.crown_depth_cm),
          visor: Number(r.visor_width_cm),
          visorStyle: r.shape === "Deep flat" || r.shape === "5-panel camp" ? "flat" : "curved",
          featured: !!r.featured, rotate: r.slug === "jaipur-dust",
          id: r.id
        };
      });
    } catch (e) { return window.MukutCatalogue.all(); }
  }

  async function getSettings() {
    if (!configured()) return Object.assign({}, window.MUKUT_DEFAULTS, { storeName: "MUKUT", whatsappNumber: "", upiId: "" });
    try {
      var rows = await rest("settings?select=*&id=eq.1");
      var s = rows && rows[0];
      if (!s) return Object.assign({}, window.MUKUT_DEFAULTS, { storeName: "MUKUT", whatsappNumber: "", upiId: "" });
      return {
        storeName: s.store_name || "MUKUT",
        whatsappNumber: s.whatsapp_number || "",
        upiId: s.upi_id || "",
        deliveryCharge: s.delivery_charge != null ? s.delivery_charge : 99,
        freeShippingThreshold: s.free_shipping_threshold != null ? s.free_shipping_threshold : 2999,
        announcement: s.announcement || window.MUKUT_DEFAULTS.announcement
      };
    } catch (e) { return Object.assign({}, window.MUKUT_DEFAULTS, { storeName: "MUKUT", whatsappNumber: "", upiId: "" }); }
  }

  // --- Orders ---
  function makeOrderNumber() {
    var d = new Date();
    var ymd = "" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return "MUK-" + ymd + "-" + rand;
  }

  // createOrder with Prefer: return=representation so we get the new row id back.
  async function placeOrder(order, items) {
    if (!configured()) throw new Error("Supabase is not configured yet, so the order was not placed.");
    var res = await fetch(cfg().SUPABASE_URL + "/rest/v1/orders", {
      method: "POST",
      headers: Object.assign(baseHeaders(), { "Prefer": "return=representation" }),
      body: JSON.stringify(order)
    });
    var data = await res.json().catch(function () { return null; });
    if (!res.ok) throw new Error((data && data.message) || ("Order failed (" + res.status + ")"));
    var row = Array.isArray(data) ? data[0] : data;
    var withOrder = items.map(function (it) {
      return { order_id: row.id, product_id: it.product_id || null, name: it.name, size: it.size, qty: it.qty, price: it.price };
    });
    var res2 = await fetch(cfg().SUPABASE_URL + "/rest/v1/order_items", {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(withOrder)
    });
    if (!res2.ok) throw new Error("Order was saved but the items failed to save. Contact the store with order number " + order.order_number + ".");
    return row;
  }

  async function trackOrder(orderNumber, phone) {
    if (!configured()) throw new Error("Supabase is not configured yet.");
    var rows = await rest("rpc/get_order_status", {
      method: "POST",
      body: { p_order_number: orderNumber, p_phone: phone }
    });
    return rows && rows[0] ? rows[0] : null;
  }

  // --- Auth + admin ---
  async function signIn(email, password) {
    var res = await fetch(cfg().SUPABASE_URL + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { "apikey": cfg().SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password })
    });
    var data = await res.json().catch(function () { return null; });
    if (!res.ok) throw new Error((data && (data.error_description || data.msg)) || "Login failed. Check the email and password.");
    return data;
  }

  async function getProfile(userId, token) {
    var rows = await rest("profiles?select=*&id=eq." + userId, { token: token });
    return rows && rows[0] ? rows[0] : null;
  }

  async function createProfile(userId, email, token) {
    var res = await fetch(cfg().SUPABASE_URL + "/rest/v1/profiles", {
      method: "POST",
      headers: Object.assign(baseHeaders(token), { "Prefer": "return=representation" }),
      body: JSON.stringify({ id: userId, email: email })
    });
    var data = await res.json().catch(function () { return null; });
    if (!res.ok) throw new Error((data && data.message) || "Could not create profile.");
    return Array.isArray(data) ? data[0] : data;
  }

  return {
    configured: configured,
    getProducts: getProducts,
    getSettings: getSettings,
    makeOrderNumber: makeOrderNumber,
    placeOrder: placeOrder,
    trackOrder: trackOrder,
    signIn: signIn,
    getProfile: getProfile,
    createProfile: createProfile,
    rest: rest
  };
})();
