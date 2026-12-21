/* Payroll outsourcing UAE page (/payroll-outsourcing-uae/): two-step form submitted to HubSpot, and scroll-to-form links. */
(function () {
  "use strict";

  // HubSpot form "TCS UAE Payroll Outsourcing (English) - LP".
  var PORTAL = "20309062";
  var FORM = "76ea3715-83bd-4a52-8dbf-6845214d1d59";
  var SUBMIT_EVENT = "tcs_payroll_uae_form_submit"; // pushed on a successful submit only; mapped in Tag Manager
  var THANK_YOU = "/en/thank-you-request-for-proposal/";
  // Hidden values the HubSpot form sets for this page.
  var HIDDEN = { how_can_we_help_: "Payroll Outsourcing (UAE)", country_list: "United Arab Emirates", hs_language: "en" };

  window.dataLayer = window.dataLayer || [];

  // ---------- Scroll to the form ----------
  function scrollToForm(event) {
    var box = document.getElementById("form");
    if (!box) return;
    event.preventDefault();
    box.scrollIntoView({ behavior: "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", "#form");
    window.setTimeout(function () {
      var first = box.querySelector(".gro-fstep:not([hidden]) input, .gro-fstep:not([hidden]) select");
      if (first) first.focus({ preventScroll: true });
    }, 600);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-form-link]"), function (link) {
    link.addEventListener("click", scrollToForm);
  });

  var form = document.getElementById("gro-form");
  if (!form) return;

  // Keep UTM and gclid from the landing URL for this visit.
  var track = {};
  var qs = new URLSearchParams(location.search);
  ["utm_campaign", "utm_source", "utm_medium", "gclid"].forEach(function (k) {
    var v = qs.get(k);
    try { if (v) sessionStorage.setItem("lp_" + k, v); else v = sessionStorage.getItem("lp_" + k); } catch (e) { /* storage blocked */ }
    if (v) track[k] = v;
  });

  var steps = form.querySelectorAll(".gro-fstep");
  var dots = document.querySelectorAll(".gro-steps i");
  var count = document.getElementById("gro-step-count");
  var LABELS = { 1: "Step 1 of 2 · About your company", 2: "Step 2 of 2 · Your contact details" };

  function show(n) {
    Array.prototype.forEach.call(steps, function (el) { el.hidden = Number(el.dataset.step) !== n; });
    Array.prototype.forEach.call(dots, function (d, i) { d.classList.toggle("is-on", i < n); });
    count.textContent = LABELS[n];
    var first = form.querySelector('.gro-fstep[data-step="' + n + '"] input, .gro-fstep[data-step="' + n + '"] select');
    if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
  }

  function check(n) {
    var stepEl = form.querySelector('.gro-fstep[data-step="' + n + '"]');
    var err = document.getElementById("gro-err-" + n);
    var ok = true, first = null;
    Array.prototype.forEach.call(stepEl.querySelectorAll("[required]"), function (el) {
      var v = el.value.trim(), bad = !v;
      if (!bad && el.type === "email") bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (!bad && el.type === "tel") bad = v.replace(/\D/g, "").length < 7;
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) { ok = false; first = first || el; }
    });
    err.textContent = ok ? "" : "Please complete the highlighted fields.";
    if (first) first.focus();
    return ok;
  }

  document.getElementById("gro-next").addEventListener("click", function () {
    if (check(1)) {
      window.dataLayer.push({ event: "tcs_payroll_uae_form_step2" });
      show(2);
    }
  });
  document.getElementById("gro-back").addEventListener("click", function () { show(1); });

  function cookie(name) {
    var m = document.cookie.match("(?:^|; )" + name + "=([^;]*)");
    return m ? decodeURIComponent(m[1]) : "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!check(1)) { show(1); return; }
    if (!check(2)) return;
    var err = document.getElementById("gro-err-2");
    var btn = document.getElementById("gro-submit");
    btn.disabled = true;
    btn.textContent = "Sending…";

    var data = new FormData(form);
    var code = document.getElementById("f-code").value;
    var phone = String(data.get("phone") || "").trim().replace(/^0+/, "");
    var values = {
      company: data.get("company"),
      business_sector: data.get("business_sector"),
      hiring_requirement_brief: data.get("hiring_requirement_brief"),
      firstname: data.get("firstname"),
      lastname: data.get("lastname"),
      email: data.get("email"),
      phone: phone.charAt(0) === "+" ? phone : code + " " + phone
    };
    Object.keys(HIDDEN).forEach(function (k) { values[k] = HIDDEN[k]; });
    Object.keys(track).forEach(function (k) { values[k] = track[k]; });
    var fields = Object.keys(values).map(function (k) {
      return { objectTypeId: "0-1", name: k, value: String(values[k] || "").trim() };
    });
    var context = { pageUri: location.href, pageName: document.title };
    var hutk = cookie("hubspotutk");
    if (hutk) context.hutk = hutk;

    fetch("https://api.hsforms.com/submissions/v3/integration/submit/" + PORTAL + "/" + FORM, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: fields, context: context })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      if (!res.ok) throw res.j;
      window.dataLayer.push({ event: SUBMIT_EVENT, form_id: FORM });
      window.setTimeout(function () { location.href = THANK_YOU; }, 400);
    }).catch(function (x) {
      var msg = "Something went wrong. Please try again.";
      if (x && x.errors && x.errors.some(function (e) { return /email/i.test(e.message || ""); })) msg = "Please check your email address and try again.";
      err.textContent = msg;
      btn.disabled = false;
      btn.textContent = "Request my proposal";
    });
  });
})();
