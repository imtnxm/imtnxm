/* Slate Kitchen Renovations: six-step quote funnel. No dependencies. */
(function () {
  "use strict";
  var cfg = window.SLATE_CONFIG || {};
  var root = document.getElementById("stepRoot");
  var fill = document.getElementById("progressFill");
  var label = document.getElementById("progressLabel");
  var progress = document.getElementById("progress");
  var STORE = "slate_quote_v1";
  var TOTAL = 6;

  function track(ev, data) { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev }, data || {})); }

  /* ---------- state ---------- */
  var state = { step: 1, a: {} };
  try {
    var saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
    if (saved && saved.a) state = saved;
  } catch (e) { /* storage unavailable: carry on in memory */ }
  function persist() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  /* Prefill from links on the homepage: ?type= ?suburb= ?style= */
  var qs = new URLSearchParams(location.search);
  var TYPES = { full: "Full kitchen renovation", cabinetry: "New cabinetry", benchtops: "New benchtops", unsure: "Not sure yet" };
  if (qs.get("type") && TYPES[qs.get("type")] && !state.a.projectType) {
    state.a.projectType = TYPES[qs.get("type")];
    state.step = Math.max(state.step, 2);
  }
  if (qs.get("suburb") && !state.a.suburb) state.a.suburb = qs.get("suburb").slice(0, 80);
  if (qs.get("style")) state.a.styleInterest = qs.get("style").slice(0, 40);

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === "text") el.textContent = attrs[k];
      else if (k === "html") el.innerHTML = attrs[k]; // only used with static, trusted SVG strings below
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] === true) el.setAttribute(k, "");
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }

  /* Plan-view icons for the kitchen layout step. */
  function svg(inner) {
    return '<svg viewBox="0 0 52 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }
  var ICONS = {
    galley: svg('<rect x="3" y="5" width="46" height="7"/><rect x="3" y="24" width="46" height="7"/>'),
    lshape: svg('<path d="M3 5h46v7H10v19H3z"/>'),
    ushape: svg('<path d="M3 5h46v26h-7V12H10v19H3z"/>'),
    island: svg('<path d="M3 5h46v7H3z"/><rect x="14" y="21" width="24" height="9"/>'),
    unsure: svg('<circle cx="26" cy="18" r="12"/><path d="M22 15a4 4 0 118 0c0 3-4 3-4 6M26 25.5v.5" stroke-linecap="round"/>')
  };

  var STEPS = [
    { key: "projectType", title: "What are you planning?", hint: "Pick the closest match. You can add detail later.",
      opts: [["Full kitchen renovation", "New layout, cabinetry and benchtops"], ["New cabinetry", "Custom-built storage"], ["New benchtops", "Stone, marble or timber"], ["Not sure yet", "We will help you decide"]] },
    { key: "layout", title: "What shape is your kitchen?", hint: "A rough idea is fine.",
      opts: [["Galley", "", "galley"], ["L-shape", "", "lshape"], ["U-shape", "", "ushape"], ["Island", "", "island"], ["Not sure", "", "unsure"]] },
    { key: "budget", title: "What is your rough budget?", hint: "This helps us suggest options that suit you. It is not a commitment.",
      opts: [["Under $20k"], ["$20k to $35k"], ["$35k to $60k"], ["$60k or more"], ["Not sure yet"]] },
    { key: "timing", title: "When would you like to start?",
      opts: [["As soon as possible"], ["In 1 to 3 months"], ["In 3 to 6 months"], ["Just researching"]] }
  ];

  /* ---------- rendering ---------- */
  function setProgress() {
    var n = Math.min(state.step, TOTAL);
    fill.style.width = (n / TOTAL) * 100 + "%";
    label.textContent = "Step " + n + " of " + TOTAL;
  }
  function mount(nodes) {
    root.replaceChildren.apply(root, nodes);
    var focusTarget = root.querySelector("h1, h2");
    if (focusTarget) { focusTarget.setAttribute("tabindex", "-1"); focusTarget.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function backLink() {
    return state.step > 1 ? h("button", { type: "button", class: "link-btn", text: "Back", onclick: function () { go(state.step - 1); } }) : h("span");
  }
  function go(n) { state.step = n; persist(); render(); }

  function renderChoice(def, idx) {
    var nodes = [h("h1", { text: def.title })];
    if (def.hint) nodes.push(h("p", { class: "hint", text: def.hint }));
    var wrap = h("div", { class: "opts", role: "group", "aria-label": def.title });
    def.opts.forEach(function (o) {
      var pressed = state.a[def.key] === o[0];
      var kids = [];
      if (o[2]) kids.push(h("span", { html: ICONS[o[2]] }));
      var txt = h("span", {}, [o[0]]);
      if (o[1]) txt.appendChild(h("small", { text: o[1] }));
      kids.push(txt);
      wrap.appendChild(h("button", {
        type: "button", class: "opt", "aria-pressed": String(pressed),
        onclick: function () {
          state.a[def.key] = o[0];
          track("funnel_step_" + (idx + 1), { answer: o[0] });
          go(idx + 2);
        }
      }, kids));
    });
    nodes.push(wrap);
    nodes.push(h("div", { class: "q-actions" }, [backLink()]));
    mount(nodes);
  }

  function field(id, labelText, opts) {
    var f = h("div", { class: "field", id: "f-" + id });
    f.appendChild(h("label", { for: id }, [labelText].concat(opts.optional ? [h("span", { text: " (optional)" })] : [])));
    var input = opts.textarea
      ? h("textarea", { id: id, name: id, rows: "4", placeholder: opts.placeholder || "" })
      : h("input", { id: id, name: id, type: opts.type || "text", autocomplete: opts.autocomplete || "off", inputmode: opts.inputmode || "text", placeholder: opts.placeholder || "" });
    input.value = state.a[id] || "";
    input.addEventListener("input", function () { state.a[id] = input.value; persist(); f.classList.remove("has-error"); var e = f.querySelector(".err"); if (e) e.remove(); });
    f.appendChild(input);
    return f;
  }
  function setError(id, msg) {
    var f = document.getElementById("f-" + id);
    f.classList.add("has-error");
    var old = f.querySelector(".err"); if (old) old.remove();
    f.appendChild(h("span", { class: "err", role: "alert", text: msg }));
    return f.querySelector("input, textarea");
  }

  function renderLocation() {
    var form = h("form", { novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      if (!(state.a.suburb || "").trim()) { setError("suburb", "Please enter your suburb or postcode.").focus(); return; }
      track("funnel_step_5", { suburb: state.a.suburb });
      go(6);
    } }, [
      h("div", { style: "display:grid;gap:1.2rem" }, [
        field("suburb", "Your suburb or postcode", { autocomplete: "postal-code", placeholder: "e.g. Paddington or 4064" }),
        field("details", "Anything else we should know?", { textarea: true, optional: true, placeholder: "Layout changes, appliances, style ideas, timing..." })
      ]),
      h("div", { class: "q-actions", style: "margin-top:1.5rem" }, [backLink(), h("button", { type: "submit", class: "btn", text: "Continue" })])
    ]);
    mount([h("h1", { text: "Where is the kitchen?" }), h("p", { class: "hint", text: "So we can confirm we service your area." }), form]);
  }

  function validPhone(v) { var d = v.replace(/\D/g, ""); return d.length >= 9 && d.length <= 12; }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  function renderContact() {
    var errBox = h("div", { class: "q-error", role: "alert", hidden: true });
    var submitBtn = h("button", { type: "submit", class: "btn", text: "Send my details" });
    var form = h("form", { novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      errBox.hidden = true;
      var a = state.a, first = null;
      // Show every error at once, then focus the first invalid field.
      if (!(a.name || "").trim()) { var n = setError("name", "Please enter your name."); first = first || n; }
      if (!validPhone(a.phone || "")) { var p = setError("phone", "Please enter a phone number we can reach you on."); first = first || p; }
      if (!validEmail((a.email || "").trim())) { var m = setError("email", "Please enter a valid email address."); first = first || m; }
      if (first) { first.focus(); return; }
      submit(submitBtn, errBox, form);
    } }, [
      h("div", { style: "display:grid;gap:1.2rem" }, [
        field("name", "First name", { autocomplete: "given-name" }),
        field("phone", "Mobile or phone", { type: "tel", autocomplete: "tel", inputmode: "tel" }),
        field("email", "Email", { type: "email", autocomplete: "email", inputmode: "email" }),
        h("div", { class: "hp", "aria-hidden": "true" }, [h("label", { for: "website", text: "Leave this empty" }), h("input", { id: "website", name: "website", type: "text", tabindex: "-1", autocomplete: "off" })])
      ]),
      errBox,
      h("div", { class: "q-actions", style: "margin-top:1.5rem" }, [backLink(), submitBtn]),
      h("p", { class: "q-note", style: "margin-top:1rem", text: "Free consultation. No obligation. We use your details only to respond to your enquiry and never sell them." })
    ]);
    mount([h("h1", { text: "Where should we send your design ideas?" }), h("p", { class: "hint", text: "Last step. We will contact you to arrange your free site visit." }), form]);
  }

  function renderDone() {
    progress.hidden = true;
    var first = (state.a.name || "").trim().split(/\s+/)[0] || "there";
    var nodes = [
      h("h1", { text: "Thanks, " + first + ". We have your details." }),
      h("p", { class: "lede", text: "Here is what happens next." }),
      h("ol", { class: "next-list" }, [
        h("li", {}, [h("span", {}, [h("b", { text: "We review your project." }), " We look at your layout, budget and timing before we call."])]),
        h("li", {}, [h("span", {}, [h("b", { text: "We contact you." }), " We will arrange a time for your free site visit and consultation."])]),
        h("li", {}, [h("span", {}, [h("b", { text: "You get a written quote." }), " After the visit you will have everything you need to decide, with no pressure."])])
      ])
    ];
    var actions = h("div", { class: "q-actions", style: "justify-content:flex-start" });
    if (cfg.bookingUrl) actions.appendChild(h("a", { class: "btn", href: cfg.bookingUrl, target: "_blank", rel: "noopener", text: "Pick a time for your consultation", onclick: function () { track("booking_click"); } }));
    if (cfg.phone) actions.appendChild(h("a", { class: "btn btn--ghost", href: "tel:" + String(cfg.phone).replace(/[^\d+]/g, ""), text: "Call " + (cfg.phoneDisplay || cfg.phone), onclick: function () { track("call_click"); } }));
    actions.appendChild(h("a", { class: "link-btn", href: "index.html", text: "Back to the website" }));
    nodes.push(actions);
    mount(nodes);
  }

  function render() {
    setProgress();
    if (state.done) return renderDone();
    var s = state.step;
    if (s >= 1 && s <= 4) return renderChoice(STEPS[s - 1], s - 1);
    if (s === 5) return renderLocation();
    return renderContact();
  }

  /* ---------- submit ---------- */
  function contactFallback() {
    var bits = [];
    if (cfg.phone) bits.push("call us on " + (cfg.phoneDisplay || cfg.phone));
    if (cfg.email) bits.push("email " + cfg.email);
    return bits.length ? "Please " + bits.join(" or ") + " instead." : "Please try again later.";
  }
  function showError(box, msg) { box.textContent = msg; box.hidden = false; box.scrollIntoView({ block: "nearest", behavior: "smooth" }); }

  function submit(btn, errBox) {
    var a = state.a;
    if ((document.getElementById("website") || {}).value) { state.done = true; return renderDone(); } // honeypot: bots only
    if (!cfg.formEndpoint) {
      console.error("Slate quote form: set formEndpoint in js/config.js. The enquiry was NOT sent.");
      showError(errBox, "This form is not connected to an inbox yet, so your details have not been sent. " + contactFallback());
      return;
    }
    var params = {}; ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach(function (k) { if (qs.get(k)) params[k] = qs.get(k); });
    var payload = Object.assign({
      projectType: a.projectType, layout: a.layout, budget: a.budget, timing: a.timing,
      suburb: a.suburb, details: a.details || "", styleInterest: a.styleInterest || "",
      name: a.name, phone: a.phone, email: (a.email || "").trim(),
      page: location.href, referrer: document.referrer, submittedAt: new Date().toISOString()
    }, params);
    btn.disabled = true; btn.textContent = "Sending...";
    fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); })
      .then(function () {
        track("lead_submit", { budget: a.budget, timing: a.timing, projectType: a.projectType });
        state.done = true; persist();
        try { sessionStorage.removeItem(STORE); } catch (e) {}
        renderDone();
      })
      .catch(function (err) {
        console.error("Slate quote form failed:", err);
        btn.disabled = false; btn.textContent = "Send my details";
        showError(errBox, "Sorry, something went wrong and your details were not sent. " + contactFallback());
      });
  }

  track("funnel_start", { step: state.step });
  render();
})();
