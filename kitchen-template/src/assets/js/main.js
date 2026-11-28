/* Template: page behaviour (menu, header, tracking, optional GTM). No dependencies. */
(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var dl = (window.dataLayer = window.dataLayer || []);

  function track(event, data) {
    var payload = { event: event };
    for (var k in data) payload[k] = data[k];
    dl.push(payload);
  }
  window.slateTrack = track;

  /* Optional Google Tag Manager, only when an ID is configured. */
  if (cfg.gtmId) {
    dl.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(cfg.gtmId);
    document.head.appendChild(g);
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
