/* Aarav Mehta portfolio — data, routing, toggles, hero animation. */

var PROJECTS = [
  { n: 26, name: "Aamra", slug: "aamra", type: "Studio website", year: 2026, designer: "Studio Anar", platform: "Custom", url: "aamra.studio", color: "#C96F2E", img: "p26-aamra.jpg" },
  { n: 25, name: "Baagh", slug: "baagh", type: "Website", year: 2026, designer: "Atelier Bahaar", platform: "WordPress", url: "baagh.in", color: "#2E5E3A", img: "p25-baagh.jpg" },
  { n: 24, name: "Chandni", slug: "chandni", type: "Digital product", year: 2026, designer: "Form & Fable", platform: "Custom", url: "chandni.app", color: "#E8DCC8", img: "p24-chandni.jpg" },
  { n: 23, name: "Dhun", slug: "dhun", type: "Theme", year: 2025, designer: "Studio Peeli", platform: "WordPress", url: "dhun.theme", color: "#D94F30", img: "p23-dhun.jpg" },
  { n: 22, name: "Ektara", slug: "ektara", type: "Portfolio", year: 2025, designer: "Aarav Mehta", platform: "Custom", url: "ektara.design", color: "#F2C200", img: "p22-ektara.jpg" },
  { n: 21, name: "Fursat", slug: "fursat", type: "Website", year: 2025, designer: "Designwallah", platform: "Custom", url: "fursat.co", color: "#7FB3A8", img: "p21-fursat.jpg" },
  { n: 20, name: "Gulmohar", slug: "gulmohar", type: "Studio website", year: 2025, designer: "Studio Anar", platform: "Webflow", url: "gulmohar.studio", color: "#E0311C", img: "p20-gulmohar.jpg" },
  { n: 19, name: "Hawa", slug: "hawa", type: "Type foundry", year: 2024, designer: "KalaKriti Studio", platform: "Custom", url: "hawa.type", color: "#8FA8C8", img: "p19-hawa.jpg" },
  { n: 18, name: "Imlie", slug: "imlie", type: "Website", year: 2024, designer: "Atelier Bahaar", platform: "Shopify", url: "imlie.in", color: "#5B7A3A", img: "p18-imlie.jpg" },
  { n: 17, name: "Jharna", slug: "jharna", type: "Digital product", year: 2024, designer: "Form & Fable", platform: "Custom", url: "jharna.app", color: "#4A90A4", img: "p17-jharna.jpg" },
  { n: 16, name: "Kagaz", slug: "kagaz", type: "Theme", year: 2024, designer: "Studio Peeli", platform: "WordPress", url: "kagaz.theme", color: "#E8E0D0", img: "p16-kagaz.jpg" },
  { n: 15, name: "Lahariya", slug: "lahariya", type: "Portfolio", year: 2023, designer: "Designwallah", platform: "Custom", url: "lahariya.design", color: "#E85D75", img: "p15-lahariya.jpg" },
  { n: 14, name: "Meenakari", slug: "meenakari", type: "Website", year: 2023, designer: "KalaKriti Studio", platform: "Custom", url: "meenakari.in", color: "#2E6E8E", img: "p14-meenakari.jpg" },
  { n: 13, name: "Ojas", slug: "ojas", type: "Studio website", year: 2023, designer: "Studio Anar", platform: "Webflow", url: "ojas.studio", color: "#F2A900", img: "p13-ojas.jpg" },
  { n: 12, name: "Pehchaan", slug: "pehchaan", type: "Website", year: 2023, designer: "Atelier Bahaar", platform: "Custom", url: "pehchaan.in", color: "#6B4F8E", img: "p12-pehchaan.jpg" },
  { n: 11, name: "Qissa", slug: "qissa", type: "Digital product", year: 2022, designer: "Form & Fable", platform: "Custom", url: "qissa.app", color: "#B85C38", img: "p11-qissa.jpg" },
  { n: 10, name: "Rangrez", slug: "rangrez", type: "Theme", year: 2022, designer: "Studio Peeli", platform: "Shopify", url: "rangrez.theme", color: "#D94F70", img: "p10-rangrez.jpg" },
  { n: 9, name: "Saanjh", slug: "saanjh", type: "Portfolio", year: 2022, designer: "Designwallah", platform: "Custom", url: "saanjh.design", color: "#E86A33", img: "p09-saanjh.jpg" },
  { n: 8, name: "Taanka", slug: "taanka", type: "Website", year: 2022, designer: "KalaKriti Studio", platform: "WordPress", url: "taanka.in", color: "#4A6B8A", img: "p08-taanka.jpg" },
  { n: 7, name: "Udaan", slug: "udaan", type: "Studio website", year: 2021, designer: "Studio Anar", platform: "Custom", url: "udaan.studio", color: "#3A7D5D", img: "p07-udaan.jpg" },
  { n: 6, name: "Virasat", slug: "virasat", type: "Type foundry", year: 2021, designer: "Atelier Bahaar", platform: "Custom", url: "virasat.type", color: "#8A6D3B", img: "p06-virasat.jpg" },
  { n: 5, name: "Wadi", slug: "wadi", type: "Website", year: 2021, designer: "Form & Fable", platform: "Custom", url: "wadi.in", color: "#5D8A66", img: "p05-wadi.jpg" },
  { n: 4, name: "Yatra", slug: "yatra", type: "Digital product", year: 2021, designer: "Studio Peeli", platform: "Custom", url: "yatra.app", color: "#C96A2E", img: "p04-yatra.jpg" },
  { n: 3, name: "Zariya", slug: "zariya", type: "Theme", year: 2021, designer: "Designwallah", platform: "WordPress", url: "zariya.theme", color: "#7A5C9E", img: "p03-zariya.jpg" },
  { n: 2, name: "Mitti", slug: "mitti", type: "Portfolio", year: 2021, designer: "KalaKriti Studio", platform: "Custom", url: "mitti.design", color: "#A67C52", img: "p02-mitti.jpg" },
  { n: 1, name: "Tarang", slug: "tarang", type: "Website", year: 2021, designer: "Studio Anar", platform: "Custom", url: "tarang.in", color: "#2E7FA8", img: "p01-tarang.jpg" }
];

var AWARDS = [
  { name: "Awwwards", cat: "Site of the Day" },
  { name: "CSS Design Awards", cat: "Website of the Day" },
  { name: "FWA", cat: "FWA of the Day" },
  { name: "The Webby Awards", cat: "Honoree, Websites" },
  { name: "Behance", cat: "Featured in Web Design" }
];

var CLIENTS_LINKED = [
  { name: "Studio Anar", count: 4 },
  { name: "Atelier Bahaar", count: 4 },
  { name: "Form & Fable", count: 4 },
  { name: "Studio Peeli", count: 4 },
  { name: "Designwallah", count: 4 },
  { name: "KalaKriti Studio", count: 4 },
  { name: "Aamra Collective", count: 1 }
];

var CLIENTS_PLAIN = [
  "Baagh Foundation",
  "Imlie Foods",
  "Jharna Treks",
  "Mitti Ceramics",
  "Tarang Surf School"
];

function pad(n) {
  return (n < 10 ? "0" : "") + n;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ---------- Render: grid ---------- */

function renderGrid() {
  var grid = document.getElementById("grid");
  var html = "";
  PROJECTS.forEach(function (p) {
    html += '<a class="card" href="#/project/' + p.slug + '">' +
      '<span class="card-title"><span>' + esc(p.name) + '</span><span class="num">' + pad(p.n) + '</span></span>' +
      '<span class="card-type">' + esc(p.type) + '</span>' +
      '<span class="card-img">' +
      '<img src="assets/img/' + p.img + '" alt="' + esc(p.name) + ' homepage" loading="lazy">' +
      '<span class="block" style="background:' + p.color + '"></span>' +
      '</span></a>';
  });
  grid.innerHTML = html;
}

/* ---------- Render: project page ---------- */

function servicesFor(p) {
  var list = ["HTML", "CSS", "JavaScript", "CMS setup/admin creation"];
  if (p.type === "Theme") list.push("Theme creation");
  return list;
}

function renderProject(slug) {
  var p = null;
  PROJECTS.forEach(function (x) { if (x.slug === slug) p = x; });
  if (!p) return false;
  var services = servicesFor(p).map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("");
  var html =
    '<div class="project">' +
    '<div class="project-shot">' +
    '<img src="assets/img/' + p.img + '" alt="' + esc(p.name) + ' homepage">' +
    '<div class="block" style="background:' + p.color + '"></div>' +
    '</div>' +
    '<div class="project-meta">' +
    '<button class="close-btn" id="close-project" aria-label="Close project">&ndash;</button>' +
    '<h1>' + esc(p.name) + '</h1>' +
    '<p class="project-type">' + esc(p.type) + '</p>' +
    '<div class="meta-rows">' +
    '<div class="meta-row"><span class="k">ID</span><span class="v">' + pad(p.n) + '</span></div>' +
    '<div class="meta-row"><span class="k">Year</span><span class="v">' + p.year + '</span></div>' +
    '<div class="meta-row"><span class="k">Design</span><span class="v">' + esc(p.designer) + '</span></div>' +
    '<div class="meta-row"><span class="k">Role</span><span class="v">Developer</span></div>' +
    '<div class="meta-row"><span class="k">Services</span><span class="v stacked">' + services + '</span></div>' +
    '<div class="meta-row"><span class="k">Platform</span><span class="v">' + esc(p.platform) + '</span></div>' +
    '<div class="meta-row"><span class="k">URL</span><span class="v"><a href="https://' + p.url + '" target="_blank" rel="noopener">' + esc(p.url) + '</a></span></div>' +
    '</div></div></div>';
  document.getElementById("project-view").innerHTML = html;
  document.getElementById("close-project").addEventListener("click", function () {
    go("#/");
  });
  return true;
}

/* ---------- Render: information page ---------- */

function renderInfo() {
  var rec = "";
  AWARDS.forEach(function (a) {
    rec += '<div class="rec-row"><span class="rec-name">' + esc(a.name) + '</span><span class="rec-cat">' + esc(a.cat) + '</span></div>';
  });
  document.getElementById("recognition-rows").innerHTML = rec;

  var clients = "";
  CLIENTS_LINKED.forEach(function (c) {
    clients += '<div class="client-row"><a class="client-link" href="#/project/aamra"><span class="cname">' + esc(c.name) + '</span><span class="ccount">(' + c.count + ')</span><span class="carrow">&rarr;</span></a></div>';
  });
  CLIENTS_PLAIN.forEach(function (name) {
    clients += '<div class="client-row"><div class="client-plain"><span class="cname">' + esc(name) + '</span><span></span><span></span></div></div>';
  });
  document.getElementById("client-list").innerHTML = clients;
}

/* ---------- Routing with fades ---------- */

var currentView = "grid";
var lastRoute = null;
var transitioning = false;
var FADE_OUT_MS = 700;
var FADE_TOTAL_MS = 3200;
var FADE_IN_MS = 800;

function routeFromHash() {
  var h = window.location.hash || "#/";
  if (h === "#/" || h === "" || h === "#") return { view: "grid" };
  if (h === "#/information") return { view: "info" };
  var m = h.match(/^#\/project\/([a-z0-9-]+)$/);
  if (m) return { view: "project", slug: m[1] };
  return { view: "grid" };
}

function showView(route, instant) {
  var gridEl = document.getElementById("grid-view");
  var projectEl = document.getElementById("project-view");
  var infoEl = document.getElementById("info-view");
  [gridEl, projectEl, infoEl].forEach(function (el) { el.classList.remove("active", "fading", "entering", "shown"); });
  var target = route.view === "project" ? projectEl : (route.view === "info" ? infoEl : gridEl);
  if (route.view === "project") {
    if (!renderProject(route.slug)) {
      target = gridEl;
      route = { view: "grid" };
    }
  }
  target.classList.add("active");
  if (instant) {
    target.classList.add("shown");
  } else {
    target.classList.add("entering");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { target.classList.add("shown"); });
    });
  }
  currentView = route.view;
  lastRoute = route;
  window.scrollTo(0, 0);
  updateMiniHeader();
}

function go(hash) {
  var from = lastRoute || routeFromHash();
  var target = hash === "#/" ? { view: "grid" } : (hash === "#/information" ? { view: "info" } : (function () {
    var m = hash.match(/^#\/project\/([a-z0-9-]+)$/);
    return m ? { view: "project", slug: m[1] } : { view: "grid" };
  })());
  if (transitioning) return;
  if (from.view === target.view && (from.view !== "project" || from.slug === target.slug)) return;
  transitioning = true;
  var current = document.querySelector(".view.active");
  var started = Date.now();
  if (window.location.hash !== hash) {
    history.pushState(null, "", hash);
  }
  if (current) {
    current.classList.add("fading");
  }
  setTimeout(function () {
    if (current) current.classList.remove("active", "fading");
    var remaining = FADE_TOTAL_MS - (Date.now() - started);
    setTimeout(function () {
      showView(target, false);
      setTimeout(function () { transitioning = false; }, FADE_IN_MS);
    }, Math.max(0, remaining));
  }, FADE_OUT_MS);
}

window.addEventListener("hashchange", function () {
  var route = routeFromHash();
  if (transitioning) return;
  if (route.view === currentView && route.view !== "project") return;
  go(window.location.hash || "#/");
});

/* ---------- Hero ---------- */

function fitHero() {
  var wm = document.querySelector(".wordmark");
  if (!wm) return;
  var wa = document.querySelector(".word-a");
  var wb = document.querySelector(".word-b");
  var avail;
  if (window.innerWidth <= 768) {
    avail = (wm.clientWidth - 12) / 2;
  } else {
    avail = (wm.clientWidth - 3 * 35) / 2 + 35;
  }
  var size = 290;
  wm.style.fontSize = size + "px";
  var guard = 0;
  while (guard < 40 && (wa.scrollWidth > avail || wb.scrollWidth > avail) && size > 30) {
    size -= 6;
    wm.style.fontSize = size + "px";
    guard++;
  }
}

function initHero() {
  fitHero();
  setTimeout(function () {
    document.querySelector(".wordmark").classList.add("initials");
  }, 2000);
}

var resizeTimer = null;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function () {
    fitHero();
    updateViewport();
  }, 120);
});

/* ---------- Mini header ---------- */

function updateMiniHeader() {
  var hero = document.querySelector(".hero");
  var mh = document.getElementById("mini-header");
  var threshold = Math.max(80, hero.offsetTop + hero.offsetHeight - 60);
  if (window.scrollY > threshold) {
    mh.classList.add("visible");
  } else {
    mh.classList.remove("visible");
  }
}

window.addEventListener("scroll", updateMiniHeader, { passive: true });

/* ---------- Toggles ---------- */

var TOGGLES = [
  { key: "am-text", cls: "text-mode", id: "toggle-text" },
  { key: "am-dark", cls: "dark-mode", id: "toggle-dark" },
  { key: "am-mono", cls: "mono-mode", id: "toggle-mono" }
];

function applyToggle(t) {
  var on = false;
  try { on = localStorage.getItem(t.key) === "Y"; } catch (e) {}
  document.body.classList.toggle(t.cls, on);
  var btn = document.getElementById(t.id);
  if (btn) {
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    var state = btn.querySelector(".state");
    if (state) state.textContent = on ? "(Y)" : "(N)";
  }
}

function initToggles() {
  TOGGLES.forEach(function (t) {
    applyToggle(t);
    var btn = document.getElementById(t.id);
    if (btn) {
      btn.addEventListener("click", function () {
        var on = !document.body.classList.contains(t.cls);
        try { localStorage.setItem(t.key, on ? "Y" : "N"); } catch (e) {}
        applyToggle(t);
      });
    }
  });
}

/* ---------- Viewport readout ---------- */

function detectOS() {
  var p = "";
  try {
    if (navigator.userAgentData && navigator.userAgentData.platform) p = navigator.userAgentData.platform;
  } catch (e) {}
  if (!p) p = navigator.platform || "";
  if (/Win/i.test(p)) return "Windows";
  if (/Mac/i.test(p)) return "macOS";
  if (/Linux/i.test(p)) return "Linux";
  if (/iPhone|iPad|iPod/i.test(p)) return "iOS";
  if (/Android/i.test(p)) return "Android";
  return p || "Unknown";
}

function updateViewport() {
  var el = document.getElementById("viewport-readout");
  if (el) el.textContent = window.innerWidth + "x" + window.innerHeight;
  var os = document.getElementById("os-readout");
  if (os) os.textContent = detectOS();
}

/* ---------- Boot ---------- */

document.addEventListener("DOMContentLoaded", function () {
  renderGrid();
  renderInfo();
  initToggles();
  updateViewport();
  initHero();
  var route = routeFromHash();
  showView(route, true);
  updateMiniHeader();
});
