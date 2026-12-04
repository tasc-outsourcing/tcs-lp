/* GRO English page (/ksa-gro-services/): HubSpot form embed and scroll-to-form links. */
(function () {
  "use strict";

  // HubSpot form "TCS KSA GRO Health Check (English) - LP".
  var HUBSPOT = { region: "na1", portalId: "20309062", formId: "49a6d6f8-61cb-4d44-825f-9dd2d18328c6" };
  var SUBMIT_EVENT = "tcs_gro_en_form_submit"; // pushed on a successful submit only; mapped in Tag Manager
  var THANK_YOU = "/en/thank-you-request-for-proposal/";
  var TARGET_ID = "hubspot-form-gro";

  // ---------- Scroll to the form ----------
  function scrollToForm(event) {
    var form = document.getElementById("form");
    if (!form) return;
    event.preventDefault();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", "#form");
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
    var error = document.querySelector(".gro-form-error");
    if (error) error.hidden = false;
  }

  function createForm() {
    var target = document.getElementById(TARGET_ID);
    if (!target || !window.hbspt) { showLoadError(); return; }

    new MutationObserver(function () {
      var form = target.querySelector("form");
      if (form) defaultCountry(form);
    }).observe(target, { childList: true, subtree: true });

    window.hbspt.forms.create({
      region: HUBSPOT.region,
      portalId: HUBSPOT.portalId,
      formId: HUBSPOT.formId,
      target: "#" + TARGET_ID,
      css: "", // HubSpot styling off; bundle.css styles the fields
      onFormSubmitted: function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: SUBMIT_EVENT });
        window.setTimeout(function () { window.location.href = THANK_YOU; }, 400);
      }
    });
  }

  var script = document.createElement("script");
  script.src = "https://js.hsforms.net/forms/embed/v2.js";
  script.charset = "utf-8";
  script.async = true;
  script.onload = createForm;
  script.onerror = showLoadError;
  document.body.appendChild(script);
})();
