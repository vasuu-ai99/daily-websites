// Home page: renders The Wall and the colour-world lineup from the catalogue
// (live Supabase products when configured, bundled copy otherwise).
(function () {
  window.MukutStore.mount("home");

  function cardHTML(p) {
    var tag = p.featured ? '<span class="tag">Featured</span>' : "";
    return '<a class="pcard" href="product.html?slug=' + p.slug + '">' +
      '<div class="ph">' + tag + '<img src="' + window.MukutCatalogue.frontImage(p) + '" alt="' + p.name + ' cap, ' + p.colourway + '" loading="lazy"></div>' +
      '<p class="pname">' + p.name + '</p>' +
      '<p class="pmeta"><span class="dot" style="background:' + p.hex + '"></span>' + p.shape + ' · ' + p.colourway + '</p>' +
      '<p class="pprice">' + window.MukutStore.inr(p.price) + '<s>' + window.MukutStore.inr(p.mrp) + '</s></p>' +
      '</a>';
  }

  async function init() {
    var list = await window.MukutStore.products();
    var wall = document.getElementById("wall-grid");
    if (wall) wall.innerHTML = list.map(cardHTML).join("");
    var worlds = document.getElementById("worlds");
    if (worlds) {
      worlds.innerHTML = list.map(function (p) {
        return '<a class="world" href="product.html?slug=' + p.slug + '">' +
          '<div class="swatch" style="background:' + p.hex + '"></div>' +
          '<div class="wbody"><p class="wname">' + p.name + '</p>' +
          '<p class="wmeta">' + p.colourway + ' · ' + window.MukutStore.inr(p.price) + '</p></div></a>';
      }).join("");
    }
  }
  init();
})();
