// MUKUT shared storefront logic: header/footer chrome, cart drawer, pricing.
// Cart lives in localStorage (per visitor, like any shop). Orders do NOT live
// here: checkout writes orders to Supabase only.
window.MukutStore = (function () {
  var CART_KEY = "mukut-cart-v1";
  var settingsCache = null;
  var productsCache = null;

  function inr(n) { return "Rs. " + Number(n).toLocaleString("en-IN"); }

  // ---------- settings / products (cached, Supabase when configured) ----------
  async function settings() {
    if (!settingsCache) settingsCache = await window.MukutDB.getSettings();
    return settingsCache;
  }
  async function products() {
    if (!productsCache) productsCache = await window.MukutDB.getProducts();
    return productsCache;
  }
  function productBySlug(list, slug) {
    return list.find(function (p) { return p.slug === slug; }) || null;
  }

  // ---------- cart ----------
  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { return []; }
  }
  function writeCart(items) { localStorage.setItem(CART_KEY, JSON.stringify(items)); }
  function cartCount() {
    return readCart().reduce(function (n, it) { return n + it.qty; }, 0);
  }
  function addToCart(slug, size, qty) {
    var items = readCart();
    var found = items.find(function (it) { return it.slug === slug && it.size === size; });
    if (found) found.qty += qty; else items.push({ slug: slug, size: size, qty: qty });
    writeCart(items);
    renderCart();
    openCart();
  }
  function setQty(slug, size, qty) {
    var items = readCart().map(function (it) {
      if (it.slug === slug && it.size === size) it.qty = qty;
      return it;
    }).filter(function (it) { return it.qty > 0; });
    writeCart(items);
    renderCart();
  }
  function removeItem(slug, size) {
    writeCart(readCart().filter(function (it) { return !(it.slug === slug && it.size === size); }));
    renderCart();
  }
  function clearCart() { writeCart([]); renderCart(); }

  // ---------- pricing ----------
  // 3-pack: every set of 3 caps saves Rs. 500. Free shipping over threshold.
  function totals(items, list, st) {
    var subtotal = 0, count = 0;
    items.forEach(function (it) {
      var p = productBySlug(list, it.slug);
      if (!p) return;
      subtotal += p.price * it.qty;
      count += it.qty;
    });
    var sets = Math.floor(count / window.MUKUT_PACK.count);
    var discount = Math.min(sets * window.MUKUT_PACK.saving, subtotal);
    var after = subtotal - discount;
    var shipping = after === 0 ? 0 : (after >= st.freeShippingThreshold ? 0 : st.deliveryCharge);
    return { subtotal: subtotal, count: count, sets: sets, discount: discount, shipping: shipping, total: after + shipping };
  }

  // ---------- chrome ----------
  function headerHTML(active) {
    return '' +
      '<div class="marquee" aria-hidden="true"><div class="marquee-track">' +
      '<span>Free shipping over Rs. 2,999</span><span>COD available</span><span>7-day easy size exchange</span><span>Build your own 3-pack, save Rs. 500</span>' +
      '<span>Free shipping over Rs. 2,999</span><span>COD available</span><span>7-day easy size exchange</span><span>Build your own 3-pack, save Rs. 500</span>' +
      '</div></div>' +
      '<header class="site-header"><div class="wrap head-in">' +
      '<a class="wordmark" href="index.html">MUKUT</a>' +
      '<nav class="main-nav">' +
      '<a href="shop.html" class="' + (active === "shop" ? "on" : "") + '">Shop</a>' +
      '<a href="fit-finder.html" class="' + (active === "fit" ? "on" : "") + '">Fit Finder</a>' +
      '<a href="story.html" class="' + (active === "story" ? "on" : "") + '">Story</a>' +
      '</nav>' +
      '<button class="cart-btn" id="cart-open-btn" type="button" aria-label="Open cart">Cart <span class="cart-count" id="cart-count">0</span></button>' +
      '</div></header>';
  }

  function footerHTML() {
    return '' +
      '<footer class="site-footer"><div class="wrap foot-in">' +
      '<div><p class="foot-word">MUKUT</p><p>Premium headwear, made in Jaipur.</p></div>' +
      '<div><p class="foot-h">Shop</p><p><a href="shop.html">The Wall</a></p><p><a href="fit-finder.html">Fit Finder</a></p><p><a href="checkout.html">Checkout</a></p></div>' +
      '<div><p class="foot-h">Help</p><p><a href="story.html">Our story</a></p><p><a href="product.html?slug=jaipur-dust">Fit guide</a></p><p><a href="checkout.html">Track order</a></p></div>' +
      '<div><p class="foot-h">The fine print</p><p>COD available. 7-day easy size exchange.</p><p>Free shipping over Rs. 2,999.</p></div>' +
      '</div><div class="wrap foot-base"><span>©2026 Vasux.in</span><span>MUKUT · Jaipur</span></div></footer>' +
      '<a class="vasux-badge" href="https://vasux.in" target="_blank" rel="noopener">Crafted by vasux.in</a>';
  }

  function cartDrawerHTML() {
    return '' +
      '<div class="drawer-veil" id="drawer-veil"></div>' +
      '<aside class="cart-drawer" id="cart-drawer" aria-label="Shopping cart">' +
      '<div class="drawer-head"><h2>Your cart</h2><button class="drawer-close" id="cart-close-btn" type="button" aria-label="Close cart">Close</button></div>' +
      '<div class="ship-bar" id="ship-bar"></div>' +
      '<div class="drawer-items" id="drawer-items"></div>' +
      '<div class="drawer-foot" id="drawer-foot"></div>' +
      '</aside>';
  }

  function mount(active) {
    var h = document.getElementById("site-header");
    if (h) h.innerHTML = headerHTML(active || "");
    var f = document.getElementById("site-footer");
    if (f) f.innerHTML = footerHTML();
    var d = document.getElementById("cart-root");
    if (d) d.innerHTML = cartDrawerHTML();
    var openBtn = document.getElementById("cart-open-btn");
    if (openBtn) openBtn.addEventListener("click", openCart);
    var closeBtn = document.getElementById("cart-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeCart);
    var veil = document.getElementById("drawer-veil");
    if (veil) veil.addEventListener("click", closeCart);
    renderCart();
  }

  function openCart() {
    var dr = document.getElementById("cart-drawer");
    var veil = document.getElementById("drawer-veil");
    if (dr) dr.classList.add("open");
    if (veil) veil.classList.add("open");
  }
  function closeCart() {
    var dr = document.getElementById("cart-drawer");
    var veil = document.getElementById("drawer-veil");
    if (dr) dr.classList.remove("open");
    if (veil) veil.classList.remove("open");
  }

  async function renderCart() {
    var countEl = document.getElementById("cart-count");
    if (countEl) countEl.textContent = cartCount();
    var itemsEl = document.getElementById("drawer-items");
    if (!itemsEl) return;
    var list = await products();
    var st = await settings();
    var items = readCart();
    var t = totals(items, list, st);
    var bar = document.getElementById("ship-bar");
    if (bar) {
      var remaining = Math.max(0, st.freeShippingThreshold - (t.subtotal - t.discount));
      var pct = Math.min(100, Math.round((t.subtotal - t.discount) / st.freeShippingThreshold * 100));
      bar.innerHTML = remaining > 0
        ? '<p>Add ' + inr(remaining) + ' more for free shipping.</p><div class="bar"><i style="width:' + pct + '%"></i></div>'
        : '<p class="free">Free shipping unlocked.</p><div class="bar"><i style="width:100%"></i></div>';
    }
    if (!items.length) {
      itemsEl.innerHTML = '<p class="empty">Your cart is empty. <a href="shop.html">Go to The Wall</a>.</p>';
      var foot0 = document.getElementById("drawer-foot");
      if (foot0) foot0.innerHTML = "";
      return;
    }
    itemsEl.innerHTML = items.map(function (it) {
      var p = productBySlug(list, it.slug);
      if (!p) return "";
      return '<div class="cart-line">' +
        '<img src="' + window.MukutCatalogue.frontImage(p) + '" alt="' + p.name + '">' +
        '<div class="cl-main"><p class="cl-name">' + p.name + '</p><p class="cl-meta">' + p.shape + ' · ' + p.colourway + ' · Size ' + it.size + '</p>' +
        '<div class="qty"><button type="button" data-act="dec" data-slug="' + it.slug + '" data-size="' + it.size + '" aria-label="Decrease quantity">-</button>' +
        '<span>' + it.qty + '</span>' +
        '<button type="button" data-act="inc" data-slug="' + it.slug + '" data-size="' + it.size + '" aria-label="Increase quantity">+</button></div></div>' +
        '<div class="cl-right"><p>' + inr(p.price * it.qty) + '</p>' +
        '<button type="button" class="cl-remove" data-act="rm" data-slug="' + it.slug + '" data-size="' + it.size + '">Remove</button></div>' +
        '</div>';
    }).join("");
    itemsEl.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var slug = btn.getAttribute("data-slug"), size = btn.getAttribute("data-size");
        var cur = readCart().find(function (it) { return it.slug === slug && it.size === size; });
        if (!cur) return;
        if (btn.getAttribute("data-act") === "inc") setQty(slug, size, cur.qty + 1);
        if (btn.getAttribute("data-act") === "dec") setQty(slug, size, cur.qty - 1);
        if (btn.getAttribute("data-act") === "rm") removeItem(slug, size);
      });
    });
    var foot = document.getElementById("drawer-foot");
    if (foot) {
      foot.innerHTML =
        '<div class="trow"><span>Subtotal</span><span>' + inr(t.subtotal) + '</span></div>' +
        (t.discount > 0 ? '<div class="trow save"><span>3-pack saving (' + t.sets + ' set' + (t.sets > 1 ? "s" : "") + ')</span><span>- ' + inr(t.discount) + '</span></div>' : "") +
        '<div class="trow"><span>Shipping</span><span>' + (t.shipping === 0 ? "Free" : inr(t.shipping)) + '</span></div>' +
        '<div class="trow total"><span>Total</span><span>' + inr(t.total) + '</span></div>' +
        (t.sets === 0 && t.count > 0 && t.count < 3 ? '<p class="pack-hint">Add ' + (3 - t.count) + ' more cap' + (3 - t.count > 1 ? "s" : "") + ' to save Rs. 500 on a 3-pack.</p>' : "") +
        '<a class="btn primary big" href="checkout.html">Checkout</a>' +
        '<button class="btn ghost big" type="button" id="continue-shopping">Continue shopping</button>';
      var cs = document.getElementById("continue-shopping");
      if (cs) cs.addEventListener("click", closeCart);
    }
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("show"); }, 10);
    setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 300); }, 2600);
  }

  return {
    inr: inr, mount: mount, openCart: openCart, closeCart: closeCart,
    renderCart: renderCart, addToCart: addToCart, setQty: setQty,
    removeItem: removeItem, clearCart: clearCart, readCart: readCart,
    cartCount: cartCount, totals: totals, settings: settings,
    products: products, productBySlug: productBySlug, toast: toast
  };
})();
