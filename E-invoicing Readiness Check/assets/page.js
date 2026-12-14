/* E-invoicing readiness check page (/e-invoicing-readiness-check/): HubSpot form embed, UTM capture and scroll-to-form links.
   Follows the GRO English page's page.js. */
(function () {
  "use strict";

  // HubSpot form. Default: the KSA bookkeeping page's form (same fields and hidden UTM fields as that page).
  // Swap formId for a dedicated "TCS KSA ZATCA E-invoicing Readiness Check - LP" form once it exists in HubSpot.
  var HUBSPOT = { region: "na1", portalId: "20309062", formId: "945fea17-ad0c-457b-86a4-14da4df8c12f" };
  var SUBMIT_EVENT = "tcs_zatca_check_form_submit"; // pushed on a successful submit only; map it in Tag Manager
  var THANK_YOU = "/e-invoicing-readiness-check/thank-you/";
  var TARGET_ID = "hubspot-form-check";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"];
  var STORE_KEY = "tcs_zatca_check_utm";

  // ---------- UTMs ----------
  // Read from the query string. LinkedIn adds its own tags after a "#", so the hash is read too.
  // Kept for the session, so a visitor who reloads or comes back to the page still carries them.
  function readParams() {
    var found = {};
    var sources = [window.location.search, window.location.hash.replace(/^#[^?&]*[?&]?/, "")];
    sources.forEach(function (raw) {
      if (!raw) return;
      var params = new URLSearchParams(raw.charAt(0) === "?" ? raw.slice(1) : raw);
      UTM_KEYS.forEach(function (key) {
        var value = params.get(key);
        if (value && !found[key]) found[key] = value.slice(0, 200);
      });
    });
    return found;
  }

  function storedParams() {
    try { return JSON.parse(window.sessionStorage.getItem(STORE_KEY) || "{}") || {}; } catch (e) { return {}; }
  }

  var utm = readParams();
  if (Object.keys(utm).length) {
    try { window.sessionStorage.setItem(STORE_KEY, JSON.stringify(utm)); } catch (e) { /* private mode */ }
  } else {
    utm = storedParams();
  }

  // Fill any hidden UTM field the HubSpot form has (HubSpot fills them from the query string itself;
  // this also covers tags after a "#" and a return visit in the same session).
  function fillHidden(form) {
    UTM_KEYS.forEach(function (key) {
      if (!utm[key]) return;
      var input = form.querySelector('input[name="' + key + '"]');
      if (input && !input.value) {
        input.value = utm[key];
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }

  // ---------- Scroll to the form ----------
  function scrollToForm(event) {
    var form = document.getElementById("form");
    if (!form) return;
    event.preventDefault();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(function () {
      var first = form.querySelector("input:not([type=hidden])");
      if (first) first.focus({ preventScroll: true });
    }, 600);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-form-link]"), function (link) {
    link.addEventListener("click", scrollToForm);
  });

  // Saudi Arabia (+966) as the default country code, set once so a visitor's choice is kept.
  function defaultCountry(form) {
    var country = form.querySelector('select[id^="phone_ext"]');
    if (!country || country.dataset.defaulted) return;
    country.dataset.defaulted = "true";
    if (country.value !== "SA") {
      country.value = "SA";
      country.dispatchEvent(new Event("input", { bubbles: true }));
      country.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  // ---------- Embed ----------
  function showLoadError() {
    var error = document.querySelector(".rc-form-error");
    if (error) error.hidden = false;
  }

  function createForm() {
    var target = document.getElementById(TARGET_ID);
    if (!target || !window.hbspt) { showLoadError(); return; }

    new MutationObserver(function () {
      var form = target.querySelector("form");
      if (form) { defaultCountry(form); fillHidden(form); }
    }).observe(target, { childList: true, subtree: true });

    window.hbspt.forms.create({
      region: HUBSPOT.region,
      portalId: HUBSPOT.portalId,
      formId: HUBSPOT.formId,
      target: "#" + TARGET_ID,
      css: "", // HubSpot styling off; bundle.css and page.css style the fields
      onFormReady: function ($form) {
        var form = $form && $form[0] ? $form[0] : $form;
        if (form && form.querySelector) fillHidden(form);
      },
      onFormSubmitted: function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: SUBMIT_EVENT, utm_source: utm.utm_source || "", utm_content: utm.utm_content || "" });
        window.setTimeout(function () { window.location.href = THANK_YOU; }, 400);
      }
    });
  }

  if (document.getElementById(TARGET_ID)) {
    var script = document.createElement("script");
    script.src = "https://js.hsforms.net/forms/embed/v2.js";
    script.charset = "utf-8";
    script.async = true;
    script.onload = createForm;
    script.onerror = showLoadError;
    document.body.appendChild(script);
  }
})();
