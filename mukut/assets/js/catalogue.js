// MUKUT catalogue. These 8 hats are identical to the seed rows in
// research_notes/mukut/supabase-schema.sql. The storefront uses this bundled
// copy so every page renders before Supabase is wired; when Supabase IS
// configured, supabase.js fetches the live products table and this copy is
// only a fallback.
window.MUKUT_PRODUCTS = [
  { slug: "jaipur-dust", name: "Jaipur Dust", shape: "Trucker", colourway: "Sand", hex: "#D9A441", price: 1999, mrp: 2499, stock: 12, depth: 16.5, visor: 7.3, visorStyle: "curved", featured: true, rotate: true, desc: "A trucker in sun-baked sand. Breathable mesh back, pre-curved visor." },
  { slug: "marwar-night", name: "Marwar Night", shape: "Trucker", colourway: "Black", hex: "#141413", price: 1999, mrp: 2499, stock: 12, depth: 16.5, visor: 7.3, visorStyle: "curved", featured: false, rotate: false, desc: "A trucker in deep marwar black. Same fit, after dark." },
  { slug: "monsoon", name: "Monsoon", shape: "Deep flat", colourway: "Forest", hex: "#1E3D2F", price: 2199, mrp: 2699, stock: 10, depth: 17.7, visor: 8.0, visorStyle: "flat", featured: true, rotate: false, desc: "A deep flat crown in forest green. Structured, water-repellent." },
  { slug: "chai-break", name: "Chai Break", shape: "Deep flat", colourway: "Rust", hex: "#C14A24", price: 2199, mrp: 2699, stock: 10, depth: 17.7, visor: 8.0, visorStyle: "flat", featured: false, rotate: false, desc: "A deep flat crown in chai rust. Warm, structured, everyday." },
  { slug: "gully", name: "Gully", shape: "Dad cap", colourway: "Washed navy", hex: "#2E4A6B", price: 1499, mrp: 1999, stock: 15, depth: 15.9, visor: 6.8, visorStyle: "curved", featured: true, rotate: false, desc: "A soft washed-navy dad cap. Low crown, curved visor, broken-in feel." },
  { slug: "nazar", name: "Nazar", shape: "Dad cap", colourway: "Off-white", hex: "#F2EDE3", price: 1499, mrp: 1999, stock: 15, depth: 15.9, visor: 6.8, visorStyle: "curved", featured: false, rotate: false, desc: "An off-white dad cap. Clean, light, goes with everything." },
  { slug: "rope-runner", name: "Rope Runner", shape: "Rope hat", colourway: "Olive", hex: "#5B6B3A", price: 2499, mrp: 2999, stock: 8, depth: 16.7, visor: 6.8, visorStyle: "curved", featured: true, rotate: false, desc: "A rope hat in olive with a braided cord across the visor." },
  { slug: "summit", name: "Summit", shape: "5-panel camp", colourway: "Charcoal", hex: "#3A3A3A", price: 1799, mrp: 2299, stock: 10, depth: 15.9, visor: 6.8, visorStyle: "flat", featured: false, rotate: false, desc: "A 5-panel camp cap in charcoal. Light, packable, low profile." }
];

// Size by head circumference (cm), same bands as the fit guide.
window.MUKUT_SIZES = [
  { size: "S", min: 54, max: 58.5, label: "S · 56 to 58.5 cm" },
  { size: "M", min: 59, max: 61.5, label: "M · 59 to 61.5 cm" },
  { size: "L", min: 61, max: 63.5, label: "L · 61 to 63 cm" }
];

window.MUKUT_PACK = { count: 3, saving: 500 };
window.MUKUT_DEFAULTS = { deliveryCharge: 99, freeShippingThreshold: 2999, announcement: "Free shipping over Rs. 2,999 · COD available" };

window.MukutCatalogue = {
  all: function () { return window.MUKUT_PRODUCTS.slice(); },
  bySlug: function (slug) {
    return window.MUKUT_PRODUCTS.find(function (p) { return p.slug === slug; }) || null;
  },
  // Image set for a product. Jaipur Dust has 8 rotate frames; the rest have 3 angles.
  images: function (p) {
    if (p.rotate) {
      return [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
        return "assets/img/jd-0" + n + ".jpg";
      });
    }
    return ["assets/img/" + p.slug + "-front.jpg", "assets/img/" + p.slug + "-side.jpg", "assets/img/" + p.slug + "-back.jpg"];
  },
  frontImage: function (p) { return this.images(p)[0]; },
  sizeForCm: function (cm) {
    if (cm < 59) return "S";
    if (cm <= 61.5) return "M";
    return "L";
  },
  depthBand: function (depth) {
    if (depth <= 16.2) return "shallow";
    if (depth <= 17.0) return "mid";
    return "deep";
  }
};
