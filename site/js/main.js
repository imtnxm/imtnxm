/* Slate Kitchen Renovations: homepage behaviour. No dependencies. */
(function () {
  "use strict";
  var cfg = window.SLATE_CONFIG || {};
  var dl = (window.dataLayer = window.dataLayer || []);

  function track(event, data) {
    var payload = { event: event };
    for (var k in data) payload[k] = data[k];
    dl.push(payload);
  }
  window.slateTrack = track;

  function has(key) {
    var v = cfg[key];
    return Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim());
  }

  /* Optional Google Tag Manager, only when an ID is configured. */
  if (cfg.gtmId) {
    dl.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(cfg.gtmId);
    document.head.appendChild(g);
  }

  /* Inject configured business details. Everything unset stays hidden. */
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var key = el.getAttribute("data-cfg");
    if (has(key)) el.textContent = cfg[key];
  });
  document.querySelectorAll("[data-if]").forEach(function (el) {
    var keys = el.getAttribute("data-if").split(",");
    if (keys.some(function (k) { return has(k.trim()); })) el.hidden = false;
  });
  document.querySelectorAll("[data-tel]").forEach(function (el) {
    if (has("phone")) el.setAttribute("href", "tel:" + String(cfg.phone).replace(/[^\d+]/g, ""));
  });
  document.querySelectorAll("[data-mail]").forEach(function (el) {
    if (has("email")) el.setAttribute("href", "mailto:" + cfg.email);
  });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Rating line above the hero headline. */
  var rt = document.querySelector("[data-rating-text]");
  if (rt && has("rating")) {
    rt.textContent = has("reviewCount")
      ? cfg.rating + " from " + cfg.reviewCount + " Google reviews"
      : cfg.rating + " on Google";
    var rl = document.querySelector("[data-reviews-link]");
    if (rl) {
      if (has("reviewsUrl")) { rl.setAttribute("href", cfg.reviewsUrl); rl.setAttribute("target", "_blank"); rl.setAttribute("rel", "noopener"); }
      else if (!has("reviews")) { rl.removeAttribute("href"); }
    }
  }
  var ru = document.querySelector("[data-reviews-url]");
  if (ru && has("reviewsUrl")) ru.setAttribute("href", cfg.reviewsUrl);

  /* Reviews, built with textContent so nothing in config can inject markup. */
  var grid = document.querySelector("[data-review-grid]");
  if (grid && has("reviews")) {
    cfg.reviews.forEach(function (r) {
      var fig = document.createElement("figure");
      fig.className = "review";
      var q = document.createElement("blockquote");
      q.textContent = "“" + r.quote + "”";
      var cap = document.createElement("figcaption");
      var b = document.createElement("b");
      b.textContent = r.name + (r.suburb ? ", " + r.suburb : "");
      cap.appendChild(b);
      if (r.project) cap.appendChild(document.createTextNode(r.project));
      fig.appendChild(q);
      fig.appendChild(cap);
      grid.appendChild(fig);
    });
  }

  /* Header: shrink on scroll, mobile menu (homepage only). */
  var header = document.querySelector(".header");
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (btn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* Conversion tracking: any element with data-track. */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (el && el.tagName !== "FORM") track(el.getAttribute("data-track"), { href: el.getAttribute("href") || "" });
  });
  document.querySelectorAll("form[data-track]").forEach(function (f) {
    f.addEventListener("submit", function () { track(f.getAttribute("data-track"), {}); });
  });
})();
