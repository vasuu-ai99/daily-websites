// Fit Finder: 3 questions, split screen with a live-filtering grid on the
// right. The result lands on the matching product WITH the size pre-selected
// (product.html?slug=...&size=...). That pre-fill is the whole point.
(function () {
  window.MukutStore.mount("fit");
  var list = [];
  var step = 1;
  var answers = { cm: null, depth: null, visor: null };

  var DEPTH_OPTS = [
    { v: "shallow", t: "Shallow", d: "Low crown. Sits close to the head, like a dad cap." },
    { v: "mid", t: "Mid", d: "The everyday middle. Truckers and rope hats live here." },
    { v: "deep", t: "Deep", d: "Tall crown with room to spare. A structured, bold fit." }
  ];
  var VISOR_OPTS = [
    { v: "curved", t: "Curved", d: "The classic bend. Shades your eyes, goes with everything." },
    { v: "flat", t: "Flat", d: "Straight out, street style. Deep crowns and camp caps." }
  ];

  function liveMatches() {
    return list.filter(function (p) {
      if (answers.depth && window.MukutCatalogue.depthBand(p.depth) !== answers.depth) return false;
      if (answers.visor && p.visorStyle !== answers.visor) return false;
      return true;
    });
  }

  function renderLive() {
    var grid = document.getElementById("ff-live");
    var matches = liveMatches();
    grid.innerHTML = list.map(function (p) {
      var on = matches.indexOf(p) >= 0;
      return '<a class="mini' + (on ? "" : " dim") + '" href="product.html?slug=' + p.slug + '">' +
        '<img src="' + window.MukutCatalogue.frontImage(p) + '" alt="' + p.name + '" loading="lazy">' +
        '<p>' + p.name + '</p></a>';
    }).join("");
  }

  function renderStep() {
    var el = document.getElementById("ff-step");
    var bar = document.getElementById("ff-progress");
    var next = document.getElementById("ff-next");
    var back = document.getElementById("ff-back");
    back.style.visibility = step === 1 ? "hidden" : "visible";
    if (step === 1) {
      bar.style.width = "33%";
      el.innerHTML =
        '<p class="ff-q">How big is your head?</p>' +
        '<p class="ff-sub">Measure in cm. No tape? Wrap a string around your head just above your eyebrows and ears, mark it, then measure the string against a ruler.</p>' +
        '<input class="ff-input" id="ff-cm" type="number" inputmode="decimal" min="50" max="70" step="0.5" placeholder="e.g. 60" value="' + (answers.cm || "") + '" aria-label="Head size in centimetres">' +
        '<p class="ff-measure">S fits 56 to 58.5 cm · M fits 59 to 61.5 cm · L fits 61 to 63 cm.</p>';
      next.textContent = "Continue";
      next.disabled = !answers.cm;
      var input = document.getElementById("ff-cm");
      input.addEventListener("input", function () {
        answers.cm = parseFloat(input.value) || null;
        next.disabled = !answers.cm || answers.cm < 50 || answers.cm > 70;
        renderLive();
      });
    } else if (step === 2) {
      bar.style.width = "66%";
      el.innerHTML =
        '<p class="ff-q">How deep do you like the crown?</p>' +
        '<p class="ff-sub">The crown is the tall part above the visor. Shallow sits low, deep stands tall.</p>' +
        '<div class="ff-opts">' + DEPTH_OPTS.map(function (o) {
          return '<button type="button" class="ff-opt' + (answers.depth === o.v ? " on" : "") + '" data-v="' + o.v + '">' + o.t + '<small>' + o.d + '</small></button>';
        }).join("") + '</div>';
      next.textContent = "Continue";
      next.disabled = !answers.depth;
      el.querySelectorAll(".ff-opt").forEach(function (b) {
        b.addEventListener("click", function () {
          answers.depth = b.getAttribute("data-v");
          el.querySelectorAll(".ff-opt").forEach(function (x) { x.classList.toggle("on", x === b); });
          next.disabled = false;
          renderLive();
        });
      });
    } else if (step === 3) {
      bar.style.width = "100%";
      el.innerHTML =
        '<p class="ff-q">Curved visor or flat visor?</p>' +
        '<p class="ff-sub">Curved is the classic bend. Flat is the street look.</p>' +
        '<div class="ff-opts">' + VISOR_OPTS.map(function (o) {
          return '<button type="button" class="ff-opt' + (answers.visor === o.v ? " on" : "") + '" data-v="' + o.v + '">' + o.t + '<small>' + o.d + '</small></button>';
        }).join("") + '</div>';
      next.textContent = "See my fit";
      next.disabled = !answers.visor;
      el.querySelectorAll(".ff-opt").forEach(function (b) {
        b.addEventListener("click", function () {
          answers.visor = b.getAttribute("data-v");
          el.querySelectorAll(".ff-opt").forEach(function (x) { x.classList.toggle("on", x === b); });
          next.disabled = false;
          renderLive();
        });
      });
    }
    renderLive();
  }

  function recommend() {
    var size = window.MukutCatalogue.sizeForCm(answers.cm);
    var scored = list.map(function (p) {
      var score = 0;
      if (window.MukutCatalogue.depthBand(p.depth) === answers.depth) score += 2;
      if (p.visorStyle === answers.visor) score += 2;
      if (p.featured) score += 0.5;
      return { p: p, score: score };
    });
    scored.sort(function (a, b) { return b.score - a.score || a.p.price - b.p.price; });
    return { product: scored[0].p, size: size };
  }

  function showResult() {
    var r = recommend();
    var band = window.MUKUT_SIZES.find(function (s) { return s.size === r.size; });
    var el = document.getElementById("ff-step");
    el.innerHTML =
      '<p class="ff-q">Your fit is ready.</p>' +
      '<p class="ff-sub">Based on ' + answers.cm + ' cm, a ' + answers.depth + ' crown and a ' + answers.visor + ' visor.</p>';
    document.getElementById("ff-next").style.display = "none";
    document.getElementById("ff-back").style.visibility = "hidden";
    document.getElementById("ff-result").innerHTML =
      '<div class="ff-result">' +
      '<p class="rec">We recommend</p>' +
      '<h3>' + r.product.name + '</h3>' +
      '<p class="rmeta">' + r.product.shape + ' · ' + r.product.colourway + ' · Size ' + r.size + ' (' + band.min + ' to ' + band.max + ' cm)</p>' +
      '<p class="rmeta">Crown depth ' + r.product.depth + ' cm · Visor ' + r.product.visor + ' cm (' + r.product.visorStyle + ')</p>' +
      '<p style="font-weight:700; font-size: 20px;">' + window.MukutStore.inr(r.product.price) + '</p>' +
      '<a class="btn accent big" href="product.html?slug=' + r.product.slug + '&size=' + r.size + '">See your fit, size ' + r.size + ' selected</a>' +
      '<p style="margin: 10px 0 0; font-size: 15px; color: var(--muted);">Your size is pre-selected on the product page.</p>' +
      '</div>';
    renderLive();
  }

  async function init() {
    list = await window.MukutStore.products();
    renderStep();
    document.getElementById("ff-next").addEventListener("click", function () {
      if (step === 1 && (!answers.cm || answers.cm < 50 || answers.cm > 70)) return;
      if (step === 2 && !answers.depth) return;
      if (step === 3) { showResult(); return; }
      step += 1;
      renderStep();
    });
    document.getElementById("ff-back").addEventListener("click", function () {
      if (step > 1) { step -= 1; renderStep(); }
    });
    document.getElementById("ff-restart").addEventListener("click", function () {
      step = 1; answers = { cm: null, depth: null, visor: null };
      document.getElementById("ff-next").style.display = "";
      document.getElementById("ff-result").innerHTML = "";
      renderStep();
    });
  }
  init();
})();
