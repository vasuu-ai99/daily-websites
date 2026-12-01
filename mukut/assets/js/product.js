// Product page: drag-to-rotate view, colour dots that re-skin the page,
// size pills with fit data, pre-selected size from ?size= (Fit Finder),
// quantity, add to cart, 3-pack upsell.
(function () {
  window.MukutStore.mount("shop");
  var params = new URLSearchParams(window.location.search);
  var slug = params.get("slug") || "jaipur-dust";
  var preSize = params.get("size");
  var product = null, list = [];
  var frames = [], frameIdx = 0, size = "M", qty = 1;

  function setAccent(hex) {
    document.documentElement.style.setProperty("--hat", hex);
  }

  function renderBuyBox() {
    var box = document.getElementById("buy-box");
    var saving = product.mrp - product.price;
    box.innerHTML =
      '<p class="eyebrow">' + product.shape + ' · ' + product.colourway + '</p>' +
      '<h1>' + product.name + '</h1>' +
      '<p class="pmeta">' + product.desc + '</p>' +
      '<p class="buy-price">' + window.MukutStore.inr(product.price) +
      '<s>' + window.MukutStore.inr(product.mrp) + '</s>' +
      '<span class="save-tag">Save ' + window.MukutStore.inr(saving) + '</span></p>' +
      '<div class="swatches" id="swatches">' +
      list.map(function (p) {
        return '<button type="button" class="swatch' + (p.slug === product.slug ? " on" : "") + '" data-slug="' + p.slug + '" style="background:' + p.hex + '" aria-label="' + p.name + ', ' + p.colourway + '" title="' + p.name + '"></button>';
      }).join("") + '</div>' +
      '<p style="font-size:15px; color: var(--muted); margin: 0 0 4px;">Colour: <strong style="color: var(--ink);">' + product.colourway + '</strong></p>' +
      '<p style="font-weight:700; margin: 14px 0 0;">Choose your size</p>' +
      '<div class="size-row" id="size-row">' +
      ["S", "M", "L"].map(function (s) {
        return '<button type="button" class="size-pill' + (s === size ? " on" : "") + '" data-size="' + s + '">' + s + '</button>';
      }).join("") +
      '<button type="button" class="fit-link" id="fit-guide-link">Fit guide</button></div>' +
      '<p class="fit-data" id="fit-data"></p>' +
      '<div class="qty-row">' +
      '<div class="qty-step"><button type="button" id="qty-dec" aria-label="Decrease quantity">-</button><span id="qty-val">1</span><button type="button" id="qty-inc" aria-label="Increase quantity">+</button></div>' +
      '<button class="btn accent" id="add-btn" type="button">Add to cart</button></div>' +
      '<div class="upsell"><h3>Build your own 3-pack</h3><p>Add any 3 caps to your cart and save Rs. 500 automatically. No code needed.</p><a href="shop.html">Pick 2 more</a></div>' +
      '<div class="trust-strip">' +
      '<p>COD available. Pay at your door.</p>' +
      '<p>7-day easy size exchange, no questions.</p>' +
      '<p>' + (product.stock > 0 ? "In stock, ready to ship." : "Out of stock right now.") + '</p>' +
      '</div>';

    updateFitData();
    box.querySelectorAll(".swatch").forEach(function (sw) {
      sw.addEventListener("click", function () {
        var target = sw.getAttribute("data-slug");
        window.location.href = "product.html?slug=" + target + (size ? "&size=" + size : "");
      });
    });
    box.querySelectorAll(".size-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        size = pill.getAttribute("data-size");
        box.querySelectorAll(".size-pill").forEach(function (x) { x.classList.toggle("on", x === pill); });
        updateFitData();
      });
    });
    document.getElementById("fit-guide-link").addEventListener("click", function () {
      document.getElementById("fit-modal").classList.add("open");
    });
    document.getElementById("qty-dec").addEventListener("click", function () {
      qty = Math.max(1, qty - 1);
      document.getElementById("qty-val").textContent = qty;
    });
    document.getElementById("qty-inc").addEventListener("click", function () {
      qty = Math.min(9, qty + 1);
      document.getElementById("qty-val").textContent = qty;
    });
    document.getElementById("add-btn").addEventListener("click", function () {
      window.MukutStore.addToCart(product.slug, size, qty);
      window.MukutStore.toast(product.name + " (Size " + size + ") added to cart.");
    });
  }

  function updateFitData() {
    var el = document.getElementById("fit-data");
    if (!el) return;
    var band = window.MUKUT_SIZES.find(function (s) { return s.size === size; });
    el.textContent = "Size " + size + " fits " + band.min + " to " + band.max + " cm · Crown depth " + product.depth + " cm · Visor " + product.visor + " cm (" + product.visorStyle + ")";
  }

  function showFrame(i) {
    frameIdx = ((i % frames.length) + frames.length) % frames.length;
    var img = document.getElementById("rotate-img");
    img.src = frames[frameIdx];
    var dots = document.getElementById("rotate-dots");
    dots.innerHTML = frames.map(function (_, n) {
      return '<i class="' + (n === frameIdx ? "on" : "") + '"></i>';
    }).join("");
  }

  function initRotate() {
    var img = document.getElementById("rotate-img");
    var hint = document.getElementById("rotate-hint");
    hint.textContent = product.rotate ? "Drag to rotate" : "Drag to view angles";
    var dragging = false, startX = 0, startFrame = 0;
    img.addEventListener("pointerdown", function (e) {
      dragging = true; startX = e.clientX; startFrame = frameIdx;
      img.setPointerCapture(e.pointerId);
    });
    img.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var step = Math.floor(dx / 45);
      showFrame(startFrame + step);
    });
    ["pointerup", "pointercancel"].forEach(function (ev) {
      img.addEventListener(ev, function () { dragging = false; });
    });
    // Keyboard: arrow keys rotate too.
    img.tabIndex = 0;
    img.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") showFrame(frameIdx + 1);
      if (e.key === "ArrowLeft") showFrame(frameIdx - 1);
    });
    document.getElementById("rotate-dots").addEventListener("click", function (e) {
      var idx = Array.prototype.indexOf.call(e.currentTarget.children, e.target);
      if (idx >= 0) showFrame(idx);
    });
  }

  function renderWall() {
    var wall = document.getElementById("pd-wall");
    var angles = window.MukutCatalogue.images(product);
    var labels = product.rotate ? ["Front", "Side", "Back"] : ["Front", "Side", "Back"];
    var picks = product.rotate ? [angles[0], angles[2], angles[4]] : angles;
    wall.innerHTML = picks.map(function (src, i) {
      return '<figure><img src="' + src + '" alt="' + product.name + ', ' + labels[i] + ' view" loading="lazy"></figure>';
    }).join("");
  }

  function renderSpecs() {
    var band = window.MUKUT_SIZES;
    document.getElementById("spec-table").innerHTML =
      "<tr><th>Shape</th><td>" + product.shape + "</td></tr>" +
      "<tr><th>Colourway</th><td>" + product.colourway + "</td></tr>" +
      "<tr><th>Crown depth</th><td>" + product.depth + " cm</td></tr>" +
      "<tr><th>Visor width</th><td>" + product.visor + " cm (" + product.visorStyle + ")</td></tr>" +
      "<tr><th>Sizes</th><td>" + band.map(function (s) { return s.label; }).join(" · ") + "</td></tr>" +
      "<tr><th>Strap</th><td>Adjustable, one size range</td></tr>";
    document.getElementById("spec-details").innerHTML =
      "<p><strong>Material.</strong> 100% cotton twill, water-repellent finish.</p>" +
      "<p><strong>Visor.</strong> Pre-curved, holds its shape.</p>" +
      "<p><strong>Care.</strong> Spot clean with a damp cloth. Do not machine wash.</p>" +
      "<p><strong>Made in.</strong> Jaipur, India.</p>";
  }

  function renderAlsoLike() {
    var others = list.filter(function (p) { return p.slug !== product.slug; });
    others.sort(function (a, b) {
      return ((b.shape === product.shape) ? 1 : 0) - ((a.shape === product.shape) ? 1 : 0);
    });
    var grid = document.getElementById("also-like");
    grid.innerHTML = others.slice(0, 4).map(function (p) {
      return '<a class="pcard" href="product.html?slug=' + p.slug + '">' +
        '<div class="ph"><img src="' + window.MukutCatalogue.frontImage(p) + '" alt="' + p.name + '" loading="lazy"></div>' +
        '<p class="pname">' + p.name + '</p>' +
        '<p class="pmeta"><span class="dot" style="background:' + p.hex + '"></span>' + p.shape + ' · ' + p.colourway + '</p>' +
        '<p class="pprice">' + window.MukutStore.inr(p.price) + '</p></a>';
    }).join("");
  }

  async function init() {
    list = await window.MukutStore.products();
    product = window.MukutStore.productBySlug(list, slug) || list[0];
    document.title = product.name + " — MUKUT";
    if (preSize && ["S", "M", "L"].indexOf(preSize) >= 0) size = preSize;
    setAccent(product.hex);
    frames = window.MukutCatalogue.images(product);
    showFrame(0);
    initRotate();
    renderWall();
    renderBuyBox();
    renderSpecs();
    renderAlsoLike();
    document.getElementById("fit-modal-close").addEventListener("click", function () {
      document.getElementById("fit-modal").classList.remove("open");
    });
    document.getElementById("fit-modal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove("open");
    });
    if (preSize) {
      window.MukutStore.toast("Fit Finder pick: Size " + preSize + " pre-selected.");
    }
  }
  init();
})();
