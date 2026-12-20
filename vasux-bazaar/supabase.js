// Zelora — Supabase layer (project zelora-store)
// Config comes from /api/config (Vercel serverless, reads NEXT_PUBLIC_SUPABASE_URL
// and NEXT_PUBLIC_SUPABASE_ANON_KEY from env). No keys are hardcoded anywhere.
// If Supabase is not configured, every function below falls back to the existing
// localStorage behaviour, so the store keeps working in demo mode.
(function () {
  var sb = null;
  var ready = false;
  var configPromise = null;

  function mapProduct(row) {
    if (!row) return null;
    return {
      id: String(row.id),
      name: row.name || "",
      brand: row.brand || "Zelora",
      category: row.category || "Smart Gadgets",
      price: Number(row.price) || 0,
      mrp: Number(row.mrp) || Math.round((Number(row.price) || 10) * 1.8),
      cost: Number(row.cost) || 0,
      supplier: row.supplier || "Zendrop",
      stock: row.stock || "In stock",
      rating: Number(row.rating) || 4.5,
      reviews: Number(row.reviews) || 0,
      sold: Number(row.sold) || 0,
      img: row.img || row.image_url || "",
      desc: row.description || row.desc || "",
      badge: row.badge || ""
    };
  }

  function toRow(p) {
    return {
      id: String(p.id), name: p.name, brand: p.brand || "Zelora",
      category: p.category, price: p.price, mrp: p.mrp, cost: p.cost || 0,
      supplier: p.supplier || "Zendrop", stock: p.stock || "In stock",
      rating: p.rating || 4.5, reviews: p.reviews || 0, sold: p.sold || 0,
      img: p.img || "", description: p.desc || "", badge: p.badge || ""
    };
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
    var r = await sb.from("products").select("*").order("id");
    if (r.error) { console.warn("Supabase products read failed:", r.error.message); return null; }
    return (r.data || []).map(mapProduct);
  }

  async function zlSbUpsertProduct(p) {
    if (!ready) return false;
    var r = await sb.from("products").upsert(toRow(p), { onConflict: "id" });
    if (r.error) { console.warn("Supabase product save failed:", r.error.message); return false; }
    return true;
  }

  async function zlSbDeleteProduct(id) {
    if (!ready) return false;
    var r = await sb.from("products").delete().eq("id", String(id));
    if (r.error) { console.warn("Supabase product delete failed:", r.error.message); return false; }
    return true;
  }

  // ---- Auth (Supabase Auth, email + password) ----
  async function zlSbSignUp(email, pass, name) {
    if (!ready) return { ok: false, error: "Supabase not configured" };
    var r = await sb.auth.signUp({ email: email, password: pass, options: { data: { name: name } } });
    if (r.error) return { ok: false, error: r.error.message };
    var user = r.data && r.data.user;
    if (user) {
      await sb.from("profiles").upsert({ id: user.id, email: email, name: name, role: "customer" }, { onConflict: "id" });
      await sb.from("customers").upsert({ email: email, name: name }, { onConflict: "email" }).catch(function () {});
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

  // Admin role comes from the profiles table (role = 'admin').
  async function zlSbIsAdmin(user) {
    if (!ready || !user) return false;
    var r = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (r.error || !r.data) return false;
    return r.data.role === "admin";
  }

  async function zlSbEnsureProfile(user, name) {
    if (!ready || !user) return;
    await sb.from("profiles").upsert({ id: user.id, email: user.email, name: name || user.email, role: "customer" }, { onConflict: "id" });
  }

  // ---- Orders ----
  // Writes orders + order_items, and upserts the customer. Returns true on success.
  // If the orders table schema differs, the insert fails and the caller falls back to localStorage.
  async function zlSbCreateOrder(order) {
    if (!ready) return false;
    var a = order.address || {};
    var orderRow = {
      id: order.id, total: order.total, status: order.status || "Pending",
      pay: order.pay || "", customer_email: a.email || "", customer_name: a.name || "",
      customer_phone: a.phone || "", address: a.addr || "", city: a.city || "",
      zip: a.pin || "", state: a.state || ""
    };
    var r = await sb.from("orders").insert(orderRow);
    if (r.error) { console.warn("Supabase order insert failed:", r.error.message); return false; }
    var items = (order.items || []).map(function (it) {
      return { order_id: order.id, product_id: String(it.id), name: it.name, price: it.price, cost: it.cost || 0, supplier: it.supplier || "Zendrop", qty: it.qty || 1, img: it.img || "" };
    });
    if (items.length) {
      var ri = await sb.from("order_items").insert(items);
      if (ri.error) console.warn("Supabase order_items insert failed:", ri.error.message);
    }
    if (a.email) await sb.from("customers").upsert({ email: a.email, name: a.name || "", phone: a.phone || "" }, { onConflict: "email" });
    return true;
  }

  async function zlSbFetchOrders() {
    if (!ready) return null;
    var r = await sb.from("orders").select("*").order("created_at", { ascending: false });
    if (r.error) { console.warn("Supabase orders read failed:", r.error.message); return null; }
    var orders = r.data || [];
    var ri = await sb.from("order_items").select("*");
    var itemsByOrder = {};
    (ri.data || []).forEach(function (it) { (itemsByOrder[it.order_id] = itemsByOrder[it.order_id] || []).push({ id: it.product_id, name: it.name, price: Number(it.price) || 0, cost: Number(it.cost) || 0, supplier: it.supplier || "Zendrop", qty: Number(it.qty) || 1, img: it.img || "" }); });
    return orders.map(function (o) {
      return {
        id: o.id, date: o.created_at || new Date().toISOString(), total: Number(o.total) || 0,
        pay: o.pay || "", status: o.status || "Pending",
        address: { name: o.customer_name || "", email: o.customer_email || "", phone: o.customer_phone || "", addr: o.address || "", city: o.city || "", pin: o.zip || "", state: o.state || "" },
        items: itemsByOrder[o.id] || []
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
