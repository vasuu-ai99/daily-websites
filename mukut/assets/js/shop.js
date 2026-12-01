// Shop page: filter by shape, filter by price, sort.
(function () {
  window.MukutStore.mount("shop");
  var all = [];
  var shape = "all";

  function cardHTML(p) {
    var tag = p.featured ? '<span class="tag">Featured</span>' : "";
    return '<a class="pcard" href="product.html?slug=' + p.slug + '">' +
      '<div class="ph">' + tag + '<img src="' + window.MukutCatalogue.frontImage(p) + '" alt="' + p.name + ' cap, ' + p.colourway + '" loading="lazy"></div>' +
      '<p class="pname">' + p.name + '</p>' +
      '<p class="pmeta"><span class="dot" style="background:' + p.hex + '"></span>' + p.shape + ' · ' + p.colourway + '</p>' +
      '<p class="pprice">' + window.MukutStore.inr(p.price) + '<s>' + window.MukutStore.inr(p.mrp) + '</s></p>' +
      '</a>';
  }

  function render() {
    var price = document.getElementById("price-filter").value;
    var sort = document.getElementById("sort").value;
    var list = all.filter(function (p) {
      if (shape !== "all" && p.shape !== shape) return false;
      if (price === "under-1800" && p.price >= 1800) return false;
      if (price === "1800-2200" && (p.price < 1800 || p.price > 2200)) return false;
      if (price === "over-2200" && p.price <= 2200) return false;
      return true;
    });
    if (sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    if (sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    if (sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (sort === "featured") list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    var grid = document.getElementById("shop-grid");
    grid.innerHTML = list.map(cardHTML).join("");
    document.getElementById("shop-empty").style.display = list.length ? "none" : "block";
  }

  async function init() {
    all = await window.MukutStore.products();
    var shapes = ["all"].concat(Array.from(new Set(all.map(function (p) { return p.shape; }))));
    var chips = document.getElementById("shape-chips");
    chips.innerHTML = shapes.map(function (s) {
      return '<button type="button" class="chip' + (s === "all" ? " on" : "") + '" data-shape="' + s + '">' + (s === "all" ? "All shapes" : s) + '</button>';
    }).join("");
    chips.querySelectorAll(".chip").forEach(function (c) {
      c.addEventListener("click", function () {
        shape = c.getAttribute("data-shape");
        chips.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("on", x === c); });
        render();
      });
    });
    document.getElementById("sort").addEventListener("change", render);
    document.getElementById("price-filter").addEventListener("change", render);
    render();
  }
  init();
})();
