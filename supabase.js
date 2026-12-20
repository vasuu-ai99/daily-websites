// Zelora — Supabase layer (project zelora-store)
// REAL schema, verified live via the PostgREST API 2026-12-20:
//   products: id uuid, name, slug, description, price, compare_at_price,
//             image_url, images text[], category, stock int, is_active,
//             is_featured, created_at, updated_at
//   orders:   id uuid, user_id uuid, customer_id uuid, total, status,
//             payment_method, shipping_address jsonb, currency,
//             created_at, updated_at
//   order_items: id uuid, order_id uuid, product_id uuid, quantity,
//             unit_price, created_at
//   customers: id uuid, user_id uuid, email, full_name, phone, address,
//             created_at, updated_at
//   profiles:  id uuid, email, full_name, avatar_url, created_at, updated_at
//             (profiles has NO role column — admin is the store-owner email
//             allowlist below, checked against the signed-in Supabase user.)
// Admin-only metadata (brand, supplier, supplier cost, rating, reviews,
// sold, badge) has NO columns, so it is LOCAL-ONLY: kept in the browser's
// localStorage copy and in the admin UI, and NEVER written to Supabase.
// Supabase writes use ONLY the real products columns listed above.
// Config comes from /api/config (Vercel env vars). No keys are hardcoded.
// If Supabase is not configured, every function falls back to the existing
// localStorage behaviour, so the store keeps working in demo mode.
(function () {
  var sb = null;
  var ready = false;
  var configPromise = null;

  // Store-owner emails — the only accounts that may use the admin dashboard.
  var ZL_ADMIN_EMAILS = ["webbloggerrs@gmail.com", "j93413404@gmail.com"];

  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function isUuid(v) { return typeof v === "string" && UUID_RE.test(v); }
  function slugify(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "product";
  }
  function stockLabel(qty) {
    qty = Number(qty) || 0;
    return qty <= 0 ? "Out of stock" : qty <= 10 ? "Low stock" : "In stock";
  }
  function stockQty(p) {
    if (p.stockQty != null) return Number(p.stockQty) || 0;
    if (typeof p.stock === "number") return p.stock;
    return p.stock === "Out of stock" ? 0 : p.stock === "Low stock" ? 5 : 100;
  }
  // Plain description only — no hidden metadata is ever written to Supabase.
  function mapProduct(row) {
    if (!row) return null;
    var qty = Number(row.stock) || 0;
    return {
      id: String(row.id),
      slug: row.slug || slugify(row.name),
      name: row.name || "",
      brand: "Zelora",
      category: row.category || "Smart Gadgets",
      price: Number(row.price) || 0,
      mrp: Number(row.compare_at_price) || Math.round((Number(row.price) || 10) * 1.8),
      cost: 0, // local-only note, not stored in Supabase
      supplier: "", // local-only note, not stored in Supabase
      stock: stockLabel(qty),
      stockQty: qty,
      rating: 4.5,
      reviews: 0,
      sold: 0,
      img: row.image_url || (row.images && row.images[0]) || "",
      images: row.images || [],
      desc: String(row.description || "").trim(),
      badge: row.is_featured ? "Featured" : "",
      is_active: row.is_active !== false,
      is_featured: !!row.is_featured
    };
  }

  // Writes ONLY real products columns: name, slug, description, price,
  // compare_at_price, image_url, images, category, stock, is_active,
  // is_featured. Brand / supplier / cost / rating / reviews / sold / badge
  // are local-only notes and are deliberately NOT sent.
  function toRow(p) {
    var row = {
      name: p.name, slug: p.slug || slugify(p.name),
      description: String(p.desc || "").trim(),
      price: Number(p.price) || 0,
      compare_at_price: Number(p.mrp) || Math.round((Number(p.price) || 10) * 1.8),
      image_url: p.img || "",
      images: p.img ? [p.img] : [],
      category: p.category || "Smart Gadgets",
      stock: stockQty(p),
      is_active: true,
      is_featured: !!p.is_featured
    };
    if (isUuid(p.id)) row.id = p.id; // existing row: upsert by uuid, else DB generates one
    return row;
  }

  async function zlInitSupabase() {
    if (configPromise) return configPromise;
    configPromise = (async function () {
      try {
        var res = await fetch("/api/config");
        if (!res.ok) return false;
        var cfg = await res.json();
        if (!cfg.url || !cfg.anonKey || !window.supabase) return false;
        sb = window.supabase.createClient(cfg.url, cfg.anonKey);
        ready = true;
        return true;
      } catch (e) { return false; }
    })();
    return configPromise;
  }

  async function zlSbFetchProducts() {
    if (!ready) return null;
    var r = await sb.from("products").select("*").eq("is_active", true).order("created_at");
    if (r.error) { console.warn("Supabase products read failed:", r.error.message); return null; }
    return (r.data || []).map(mapProduct);
  }

  // Returns the saved (mapped) product, or false on failure.
  async function zlSbUpsertProduct(p) {
    if (!ready) return false;
    var row = toRow(p);
    var r;
    if (row.id) r = await sb.from("products").upsert(row, { onConflict: "id" }).select().single();
    else r = await sb.from("products").insert(row).select().single();
    if (r.error) { console.warn("Supabase product save failed:", r.error.message); return false; }
    return mapProduct(r.data);
  }

  async function zlSbDeleteProduct(id) {
    if (!ready || !isUuid(id)) return false;
    var r = await sb.from("products").delete().eq("id", id);
    if (r.error) { console.warn("Supabase product delete failed:", r.error.message); return false; }
    return true;
  }

  // ---- Customers helper: find by email, update or insert ----
  async function zlSbUpsertCustomer(cust) {
    if (!ready || !cust.email) return null;
    var sel = await sb.from("customers").select("id").eq("email", cust.email).maybeSingle();
    var row = { email: cust.email, full_name: cust.full_name || cust.name || "", phone: cust.phone || "", address: cust.address || "" };
    if (sel.data) {
      var up = await sb.from("customers").update(row).eq("id", sel.data.id).select("id").single();
      return up.data ? up.data.id : sel.data.id;
    }
    var ins = await sb.from("customers").insert(row).select("id").single();
    if (ins.error) { console.warn("Supabase customer save failed:", ins.error.message); return null; }
    return ins.data.id;
  }

  // ---- Auth (Supabase Auth, email + password) ----
  async function zlSbSignUp(email, pass, name) {
    if (!ready) return { ok: false, error: "Supabase not configured" };
    var r = await sb.auth.signUp({ email: email, password: pass, options: { data: { name: name } } });
    if (r.error) return { ok: false, error: r.error.message };
    var user = r.data && r.data.user;
    if (user) {
      await sb.from("profiles").upsert({ id: user.id, email: email, full_name: name }, { onConflict: "id" });
      await zlSbUpsertCustomer({ email: email, full_name: name });
    }
    return { ok: true, user: user, needsConfirm: !!(r.data && !r.data.session) };
  }

  async function zlSbSignIn(email, pass) {
    if (!ready) return { ok: false, error: "Supabase not configured" };
    var r = await sb.auth.signInWithPassword({ email: email, password: pass });
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true, user: r.data.user };
  }

  async function zlSbSignOut() { if (ready) await sb.auth.signOut(); }

  async function zlSbCurrentUser() {
    if (!ready) return null;
    var r = await sb.auth.getUser();
    return (r.data && r.data.user) || null;
  }

  // Admin = signed-in user whose email is in the store-owner allowlist
  // (profiles has no role column in the real schema).
  async function zlSbIsAdmin(user) {
    if (!ready || !user || !user.email) return false;
    return ZL_ADMIN_EMAILS.indexOf(String(user.email).toLowerCase()) !== -1;
  }

  async function zlSbEnsureProfile(user, name) {
    if (!ready || !user) return;
    await sb.from("profiles").upsert({ id: user.id, email: user.email, full_name: name || user.email }, { onConflict: "id" });
  }

  // ---- Orders ----
  // Writes customers + orders + order_items. Returns {ok, id} (id = new uuid).
  async function zlSbCreateOrder(order) {
    if (!ready) return { ok: false };
    var a = order.address || {};
    var user = await zlSbCurrentUser();
    var customerId = null;
    if (a.email) {
      customerId = await zlSbUpsertCustomer({
        email: a.email, full_name: a.name || "",
        phone: a.phone || "",
        address: [a.addr, a.city, a.state, a.pin].filter(Boolean).join(", ")
      });
    }
    var orderRow = {
      user_id: user ? user.id : null,
      customer_id: customerId,
      total: Number(order.total) || 0,
      status: order.status || "Pending",
      payment_method: order.pay || "",
      currency: "USD",
      shipping_address: {
        name: a.name || "", email: a.email || "", phone: a.phone || "",
        address: a.addr || "", city: a.city || "", state: a.state || "", zip: a.pin || ""
      }
    };
    var r = await sb.from("orders").insert(orderRow).select("id").single();
    if (r.error) { console.warn("Supabase order insert failed:", r.error.message); return { ok: false, error: r.error.message }; }
    var orderId = r.data.id;
    var items = (order.items || []).filter(function (it) { return isUuid(it.id); }).map(function (it) {
      return { order_id: orderId, product_id: String(it.id), quantity: Number(it.qty) || 1, unit_price: Number(it.price) || 0 };
    });
    if (items.length) {
      var ri = await sb.from("order_items").insert(items);
      if (ri.error) console.warn("Supabase order_items insert failed:", ri.error.message);
    }
    return { ok: true, id: orderId };
  }

  async function zlSbFetchOrders() {
    if (!ready) return null;
    var r = await sb.from("orders").select("*").order("created_at", { ascending: false });
    if (r.error) { console.warn("Supabase orders read failed:", r.error.message); return null; }
    var orders = r.data || [];
    var rc = await sb.from("customers").select("*");
    var custById = {};
    (rc.data || []).forEach(function (c) { custById[c.id] = c; });
    var ri = await sb.from("order_items").select("*");
    var itemsByOrder = {};
    (ri.data || []).forEach(function (it) { (itemsByOrder[it.order_id] = itemsByOrder[it.order_id] || []).push(it); });
    var rp = await sb.from("products").select("*");
    var prodById = {};
    (rp.data || []).forEach(function (p) { prodById[p.id] = mapProduct(p); });
    return orders.map(function (o) {
      var ship = o.shipping_address || {};
      var cust = custById[o.customer_id] || {};
      var items = (itemsByOrder[o.id] || []).map(function (it) {
        var p = prodById[it.product_id] || {};
        return { id: it.product_id, name: p.name || "Product", price: Number(it.unit_price) || 0, cost: 0, supplier: "", qty: Number(it.quantity) || 1, img: p.img || "" };
      });
      return {
        id: o.id, date: o.created_at || new Date().toISOString(), total: Number(o.total) || 0,
        pay: o.payment_method || "", status: o.status || "Pending",
        address: {
          name: ship.name || cust.full_name || "", email: ship.email || cust.email || "",
          phone: ship.phone || cust.phone || "", addr: ship.address || cust.address || "",
          city: ship.city || "", pin: ship.zip || "", state: ship.state || ""
        },
        items: items
      };
    });
  }

  async function zlSbUpdateOrderStatus(id, status) {
    if (!ready) return false;
    var r = await sb.from("orders").update({ status: status }).eq("id", String(id));
    if (r.error) { console.warn("Supabase order update failed:", r.error.message); return false; }
    return true;
  }

  window.zlInitSupabase = zlInitSupabase;
  window.zlSbClient = function () { return sb; };
  window.zlSbResetPassword = async function (email) {
    if (!ready) return { ok: false, error: "Supabase not configured" };
    var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password.html" });
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true };
  };
  window.zlSbReady = function () { return ready; };
  window.zlSbFetchProducts = zlSbFetchProducts;
  window.zlSbUpsertProduct = zlSbUpsertProduct;
  window.zlSbDeleteProduct = zlSbDeleteProduct;
  window.zlSbSignUp = zlSbSignUp;
  window.zlSbSignIn = zlSbSignIn;
  window.zlSbSignOut = zlSbSignOut;
  window.zlSbCurrentUser = zlSbCurrentUser;
  window.zlSbIsAdmin = zlSbIsAdmin;
  window.zlSbEnsureProfile = zlSbEnsureProfile;
  window.zlSbCreateOrder = zlSbCreateOrder;
  window.zlSbFetchOrders = zlSbFetchOrders;
  window.zlSbUpdateOrderStatus = zlSbUpdateOrderStatus;
})();
