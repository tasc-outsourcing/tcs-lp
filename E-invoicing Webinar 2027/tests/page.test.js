"use strict";
// Unit tests for ../assets/page.js. Run from the repo root:
//   node --test "E-invoicing Webinar 2027/tests/*.test.js"
//
// The Zoho tracker IDs do not exist yet (plan WS1), so the tests that need them fill
// TRACKERS with obvious fake IDs ("test-<name>") through withTestIds(), and restore the empty
// IDs afterwards. These fakes never appear in the page.

const test = require("node:test");
const assert = require("node:assert/strict");
const page = require("../assets/page.js");

const TRACKER_ORDER = [
  "linkedin-paid", "meta-paid", "google-search", "hubspot-email", "smartlead",
  "account-manager-invite", "sales-invite", "website-popup", "heyreach", "linkedin-guide",
  "organic-linkedin", "organic-x"
];

function withTestIds(fn) {
  const all = page.TRACKERS.concat([page.DEFAULT_TRACKER]);
  const saved = all.map((t) => t.id);
  all.forEach((t) => { t.id = "test-" + t.name; });
  try { return fn(); } finally { all.forEach((t, i) => { t.id = saved[i]; }); }
}

const VALID = {
  first: "Noura",
  last: "Al Saud",
  email: "name@company.com",
  company: "Company",
  job: "Finance manager",
  phone: "+966 50 123 4567",
  business: "1",
  stage: "2"
};

// ---------- Fakes ----------

function fakeStorage(initial) {
  const data = Object.assign({}, initial);
  return {
    data,
    getItem: (key) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; }
  };
}

function makeEvent(type, extra) {
  return Object.assign({ type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }, extra);
}

function makeElement(doc, id, props, attrs, parent) {
  const classes = new Set();
  const listeners = {};
  const el = Object.assign({
    id,
    value: "",
    hidden: false,
    disabled: false,
    textContent: "",
    parent: parent || null,
    attrs: Object.assign({}, attrs),
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null; },
    setAttribute(name, value) { this.attrs[name] = String(value); },
    removeAttribute(name) { delete this.attrs[name]; },
    hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attrs, name); },
    classList: { add: (n) => classes.add(n), remove: (n) => classes.delete(n), contains: (n) => classes.has(n) },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    dispatch(type, extra) {
      const event = makeEvent(type, Object.assign({ target: el }, extra));
      (listeners[type] || []).slice().forEach((fn) => fn.call(el, event));
      return event;
    },
    closest(selector) {
      const cls = selector.replace(/^\./, "");
      for (let node = el; node; node = node.parent) if (node.classList.contains(cls)) return node;
      return null;
    },
    focus() { doc.activeElement = el; }
  }, props);
  if (id) doc.elements[id] = el;
  return el;
}

function makeOption(value, label) {
  const attrs = label ? { "data-label": label } : {};
  return { value, getAttribute: (n) => (Object.prototype.hasOwnProperty.call(attrs, n) ? attrs[n] : null) };
}

// A select whose value follows selectedIndex, like the real thing.
function makeSelect(doc, id, name, options, parent) {
  const el = makeElement(doc, id, { options, selectedIndex: 0 }, { name }, parent);
  Object.defineProperty(el, "value", {
    get() { return this.options[this.selectedIndex] ? this.options[this.selectedIndex].value : ""; },
    set(v) { const i = this.options.findIndex((o) => o.value === v); this.selectedIndex = i < 0 ? 0 : i; }
  });
  return el;
}

// The form contract in index.html. configured:false keeps the TODO placeholders the page ships with.
function buildDom(options) {
  const opts = Object.assign({ page: "", configured: true }, options);
  const v = (real, todo) => (opts.configured ? real : todo);
  const doc = {
    elements: {},
    activeElement: null,
    readyState: "complete",
    body: { dataset: opts.page ? { page: opts.page } : {} },
    getElementById(id) { return this.elements[id] || null; },
    addEventListener() {}
  };
  const form = makeElement(doc, "form");
  form.submitCount = 0;
  form.submit = () => { form.submitCount += 1; };
  form.controls = [];
  form.elements = form.controls;
  const add = (el) => { form.controls.push(el); return el; };

  [
    ["", "xnQsjsdp", v("token-a", "TODO-xnQsjsdp-from-zoho-form-source")],
    ["zc_gad", "zc_gad", ""],
    ["", "xmIwtLD", v("token-b", "TODO-xmIwtLD-from-zoho-form-source")],
    ["", "actionType", "UmVnaXN0cmF0aW9ucw=="],
    ["zoho-return-url", "returnURL", "https://webinar.zoho.com/postregister"],
    ["", "sysId", v("sys-1", "TODO-sysId-from-zoho-form-source")],
    ["", "isEmbedForm", "true"],
    ["sourcetrackingId", "sourcetrackingId", ""],
    ["campaign-reference", "REGISTRATIONCF16", "lp-direct"],
    ["zoho-timezone", "timezone", "Asia/Riyadh"]
  ].forEach(([id, name, value]) => add(makeElement(doc, id, { value }, { name, type: "hidden" })));

  const wrap = () => { const w = makeElement(doc, "", {}, {}); w.classList.add("lp-field"); return w; };
  const text = (id, name, required) => {
    const w = wrap();
    const control = add(makeElement(doc, id, {}, { name }, w));
    if (required) makeElement(doc, id + "-error", { hidden: true }, {}, w);
    return control;
  };
  text("f-first", "NAME", true);
  text("f-last", "REGISTRATIONCF1", true);
  text("f-email", "EMAIL", true);
  text("f-company", "REGISTRATIONCF8", true);
  text("f-job", "REGISTRATIONCF9", true);
  text("f-phone", "REGISTRATIONCF7", true);
  add(makeSelect(doc, "f-employees", "REGISTRATIONCF13", [makeOption(""), makeOption("5800854000000007816")], wrap()));
  add(makeSelect(doc, "f-country", "REGISTRATIONCF4", [makeOption(""), makeOption("5800854000000008320"), makeOption("other")], wrap()));
  const fullWrap = makeElement(doc, "country-full-field", { hidden: true }, {});
  fullWrap.classList.add("lp-field");
  const full = add(makeSelect(doc, "f-country-full", "REGISTRATIONCF4", [makeOption(""), makeOption("5800854000000008406")], fullWrap));
  full.disabled = true;

  const selectWithError = (id, name, labels) => {
    const w = wrap();
    const optionList = [makeOption("")].concat(labels.map((label, i) => makeOption(v(String(i + 1), "TODO-" + label), label)));
    const control = add(makeSelect(doc, id, name, optionList, w));
    makeElement(doc, id + "-error", { hidden: true }, {}, w);
    return control;
  };
  selectWithError("f-business", v("REGISTRATIONCF20", "TODO-business-type-field"),
    ["saudi-sme", "group-entity", "consumer", "existing-client", "adviser-vendor"]);
  selectWithError("f-stage", v("REGISTRATIONCF21", "TODO-einvoicing-stage-field"),
    ["not-sure-in-scope", "in-scope-not-started", "choosing-solution", "connected-books-vat", "keeping-up"]);

  makeElement(doc, "register-submit", {}, { type: "submit" });
  makeElement(doc, "form-status", {}, { "aria-live": "polite" });
  makeElement(doc, "form-notice", { hidden: true }, {});
  return { doc, form, el: (id) => doc.elements[id] };
}

function buildWin(options) {
  const opts = Object.assign({ search: "", timeZone: "Asia/Riyadh" }, options);
  const timers = [];
  const listeners = {};
  const win = {
    location: { search: opts.search },
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: opts.timeZone }) }) },
    timers,
    setTimeout(fn, ms) { timers.push({ fn, ms, cleared: false }); return timers.length; },
    clearTimeout(handle) { if (timers[handle - 1]) timers[handle - 1].cleared = true; },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    fire(type, extra) { (listeners[type] || []).forEach((fn) => fn(makeEvent(type, extra))); },
    runTimers() { timers.forEach((t) => { if (!t.cleared) { t.cleared = true; t.fn(); } }); }
  };
  if (opts.storage === "throws") {
    Object.defineProperty(win, "sessionStorage", { get() { throw new Error("SecurityError"); } });
  } else {
    win.sessionStorage = opts.storage || fakeStorage();
  }
  if (opts.dataLayer !== "missing") win.dataLayer = [];
  return win;
}

function fill(dom, values) {
  const ids = { first: "f-first", last: "f-last", email: "f-email", company: "f-company", job: "f-job", phone: "f-phone", business: "f-business", stage: "f-stage" };
  Object.keys(values).forEach((key) => { dom.el(ids[key]).value = values[key]; });
}

function registrationPushes(win) {
  return (win.dataLayer || []).filter((e) => e.event === "webinar_registration");
}

// ---------- Tracker config ----------

test("tracker config: order from the plan, account-manager-invite above sales-invite, lp-direct default", () => {
  assert.deepEqual(page.TRACKERS.map((t) => t.name), TRACKER_ORDER);
  assert.equal(page.DEFAULT_TRACKER.name, "lp-direct");
  const names = page.TRACKERS.map((t) => t.name);
  assert.ok(names.indexOf("account-manager-invite") < names.indexOf("sales-invite"));
  assert.ok(names.indexOf("linkedin-guide") < names.indexOf("organic-linkedin"));
});

test("no Zoho tracker ID is invented: every ID is empty or a real-looking Zoho number", () => {
  page.TRACKERS.concat([page.DEFAULT_TRACKER]).forEach((t) => {
    assert.ok(t.id === "" || /^\d{19}$/.test(t.id), `${t.name}: ${t.id}`);
  });
});

test("every tracker clause names at least one condition", () => {
  page.TRACKERS.forEach((t) => {
    assert.ok(t.when.length > 0, t.name);
    t.when.forEach((c) => assert.ok(c.source || c.medium || c.content || c.notSource, t.name));
  });
});

// The plan's UTM table (WS3), plus edge cases.
const TRACKER_CASES = [
  [{ source: "linkedin", medium: "paid" }, "linkedin-paid"],
  [{ source: "LinkedIn ", medium: " PAID", content: "ad-a" }, "linkedin-paid"],
  [{ source: "meta", medium: "paid" }, "meta-paid"],
  [{ source: "facebook", medium: "cpc" }, "meta-paid"],
  [{ source: "google", medium: "cpc" }, "google-search"],
  [{ source: "google", medium: "paid_search" }, "google-search"],
  [{ source: "hubspot", medium: "email" }, "hubspot-email"],
  [{ source: "newsletter", medium: "email" }, "hubspot-email"],
  [{ source: "smartlead", medium: "email" }, "smartlead"],
  [{ source: "sales", medium: "invite", content: "am" }, "account-manager-invite"],
  [{ source: "sales", medium: "invite", content: "AM" }, "account-manager-invite"],
  [{ source: "sales", medium: "invite" }, "sales-invite"],
  [{ source: "sales", medium: "invite", content: "krishan-team" }, "sales-invite"],
  [{ source: "website", medium: "popup" }, "website-popup"],
  [{ source: "heyreach", medium: "" }, "heyreach"],
  [{ source: "linkedin", medium: "guide" }, "linkedin-guide"],
  [{ source: "linkedin", medium: "organic" }, "organic-linkedin"],
  [{ source: "linkedin", medium: "" }, "organic-linkedin"],
  [{ source: "x", medium: "organic" }, "organic-x"],
  [{ source: "twitter", medium: "" }, "organic-x"],
  [{ source: "", medium: "" }, "lp-direct"],
  [{ source: "google", medium: "organic" }, "lp-direct"],
  [{ source: "meta", medium: "organic" }, "lp-direct"],
  [{ source: "website", medium: "banner" }, "lp-direct"]
];

TRACKER_CASES.forEach(([utm, name]) => {
  test(`matchTracker ${JSON.stringify(utm)} -> ${name}`, () => {
    assert.equal(page.matchTracker(utm).name, name);
    withTestIds(() => assert.deepEqual(page.resolveTracker(utm), { name, id: "test-" + name }));
  });
});

test("resolveTracker falls back to lp-direct when the matched tracker has no ID yet", () => {
  withTestIds(() => {
    const google = page.TRACKERS.find((t) => t.name === "google-search");
    google.id = "";
    assert.deepEqual(page.resolveTracker({ source: "google", medium: "cpc" }), { name: "lp-direct", id: "test-lp-direct" });
  });
  assert.deepEqual(page.resolveTracker(null), { name: "lp-direct", id: "" });
});

// ---------- Campaign reference ----------

test("campaignReference is the tracker name, plus utm_content when present", () => {
  assert.equal(page.campaignReference({}), "lp-direct");
  assert.equal(page.campaignReference({ source: "linkedin", medium: "paid", content: "Ad-A-In-Scope" }), "linkedin-paid | ad-a-in-scope");
  assert.equal(page.campaignReference({ source: "sales", medium: "invite", content: "am" }), "account-manager-invite | am");
  assert.equal(page.campaignReference({ source: "hubspot", medium: "email" }), "hubspot-email");
});

test("campaignReference names the channel even before its Zoho ID exists, and stays within 100 characters", () => {
  assert.equal(page.campaignReference({ source: "google", medium: "cpc" }), "google-search");
  assert.equal(page.campaignReference({ source: "linkedin", medium: "paid", content: "x".repeat(300) }).length, 100);
});

// ---------- captureUtms ----------

test("captureUtms keeps source, medium, campaign and content, and stores them for the session", () => {
  const storage = fakeStorage();
  const utm = page.captureUtms("?utm_source=Sales&utm_medium=invite&utm_campaign=e-invoicing-webinar-2027&utm_content=am", storage);
  assert.deepEqual(utm, { source: "sales", medium: "invite", campaign: "e-invoicing-webinar-2027", content: "am" });
  assert.deepEqual(page.captureUtms("", storage), utm, "a reload without UTMs keeps them");
  assert.equal(page.captureUtms("?utm_source=x", storage).source, "x", "new UTMs replace them");
});

test("captureUtms survives blocked or corrupt storage", () => {
  const throwing = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } };
  assert.equal(page.captureUtms("?utm_source=linkedin", throwing).source, "linkedin");
  assert.deepEqual(page.captureUtms("", fakeStorage({ tcsZatcaWebinarUtm: "{nope" })), { source: "", medium: "", campaign: "", content: "" });
});

// ---------- Time zone ----------

test("resolveTimezone keeps Zoho zones, maps aliases and falls back to Asia/Riyadh", () => {
  assert.equal(page.resolveTimezone("Asia/Dubai"), "Asia/Dubai");
  assert.equal(page.resolveTimezone("Asia/Calcutta"), "Asia/Kolkata");
  assert.equal(page.resolveTimezone("Asia/Bahrain"), "Asia/Qatar");
  assert.equal(page.resolveTimezone("Mars/Base"), "Asia/Riyadh");
  assert.equal(page.resolveTimezone(undefined), "Asia/Riyadh");
  assert.equal(page.ZOHO_TIMEZONES.length, 314);
});

// ---------- Validation ----------

test("validateForm({}) flags exactly the eight required fields", () => {
  assert.deepEqual(Object.keys(page.validateForm({})), page.REQUIRED_FIELDS);
  assert.deepEqual(page.REQUIRED_FIELDS, ["first", "last", "email", "company", "job", "phone", "business", "stage"]);
});

test("validateForm accepts a full valid set and treats whitespace as empty", () => {
  assert.deepEqual(page.validateForm(VALID), {});
  assert.equal(page.validateForm(Object.assign({}, VALID, { job: "   " })).job, page.MESSAGES.job);
});

test("validateForm checks the email format", () => {
  assert.equal(page.validateForm(Object.assign({}, VALID, { email: "name@company" })).email, page.MESSAGES.emailInvalid);
  assert.equal(page.validateForm(Object.assign({}, VALID, { email: "<name@company.com>" })).email, page.MESSAGES.emailInvalid);
});

test("isValidPhone accepts common mobile formats and rejects text or short numbers", () => {
  ["+966 50 123 4567", "0501234567", "+971-50-123-4567", "(050) 123 4567", "+44 7700 900123"].forEach((p) => assert.ok(page.isValidPhone(p), p));
  ["12345", "call me", "+966 50 abc 4567", "1".repeat(16), "+"].forEach((p) => assert.ok(!page.isValidPhone(p), p));
  assert.equal(page.validateForm(Object.assign({}, VALID, { phone: "12345" })).phone, page.MESSAGES.phoneInvalid);
});

test("messages follow the copy rules: no exclamation marks or em dashes", () => {
  Object.values(page.MESSAGES).forEach((m) => {
    assert.ok(!/[!—]/.test(m), m);
  });
});

// ---------- Launch guard ----------

test("pendingConfig lists empty tracker IDs and every TODO name, value and option in the form", () => {
  const dom = buildDom({ configured: false });
  const pending = page.pendingConfig(dom.form.elements);
  assert.ok(pending.includes("tracker lp-direct"));
  assert.ok(pending.includes("value of sysId"));
  assert.ok(pending.includes("value of xnQsjsdp"));
  assert.ok(pending.includes("field name TODO-business-type-field"));
  assert.ok(pending.some((p) => p.startsWith("option saudi-sme")));
  assert.equal(pending.filter((p) => p.startsWith("tracker ")).length, 13);
});

test("pendingConfig is empty once trackers and the form are configured", () => {
  withTestIds(() => assert.deepEqual(page.pendingConfig(buildDom().form.elements), []));
});

test("the launch guard blocks posting while Zoho values are missing, and says so", () => {
  const dom = buildDom({ configured: false });
  const win = buildWin();
  page.initForm(dom.doc, win);
  fill(dom, Object.assign({}, VALID, { business: "TODO-saudi-sme", stage: "TODO-keeping-up" }));
  const event = dom.form.dispatch("submit");
  assert.equal(event.defaultPrevented, true);
  win.runTimers();
  assert.equal(dom.form.submitCount, 0);
  assert.equal(registrationPushes(win).length, 0, "no conversion without a registration");
  assert.equal(dom.el("form-notice").hidden, false);
  assert.equal(dom.el("form-notice").textContent, page.MESSAGES.notOpen);
  assert.equal(dom.el("register-submit").disabled, false);
});

// ---------- Landing page behaviour ----------

test("initForm sets tracker, campaign reference and time zone on load", () => {
  withTestIds(() => {
    const dom = buildDom();
    page.initForm(dom.doc, buildWin({ search: "?utm_source=sales&utm_medium=invite&utm_content=am", timeZone: "Asia/Dubai" }));
    assert.equal(dom.el("sourcetrackingId").value, "test-account-manager-invite");
    assert.equal(dom.el("campaign-reference").value, "account-manager-invite | am");
    assert.equal(dom.el("zoho-timezone").value, "Asia/Dubai");
  });
});

test("syncCountry posts exactly one REGISTRATIONCF4", () => {
  const dom = buildDom();
  page.initForm(dom.doc, buildWin());
  dom.el("f-country").value = "other";
  dom.el("f-country").dispatch("change");
  assert.equal(dom.el("f-country").hasAttribute("name"), false);
  assert.equal(dom.el("f-country-full").disabled, false);
  assert.equal(dom.el("country-full-field").hidden, false);
  dom.el("f-country").value = "5800854000000008320";
  dom.el("f-country").dispatch("change");
  assert.equal(dom.el("f-country").getAttribute("name"), "REGISTRATIONCF4");
  assert.equal(dom.el("f-country-full").disabled, true);
});

test("an invalid submit shows inline errors, focuses the first invalid field and does not post", () => {
  const dom = buildDom();
  const win = buildWin();
  page.initForm(dom.doc, win);
  fill(dom, Object.assign({}, VALID, { job: "", phone: "abc" }));
  const event = dom.form.dispatch("submit");
  assert.equal(event.defaultPrevented, true);
  assert.equal(dom.el("f-job-error").textContent, page.MESSAGES.job);
  assert.equal(dom.el("f-phone-error").textContent, page.MESSAGES.phoneInvalid);
  assert.equal(dom.el("f-phone").getAttribute("aria-invalid"), "true");
  assert.equal(dom.doc.activeElement, dom.el("f-job"));
  win.runTimers();
  assert.equal(dom.form.submitCount, 0);
  assert.equal(registrationPushes(win).length, 0);
});

test("a field's error clears on input", () => {
  const dom = buildDom();
  page.initForm(dom.doc, buildWin());
  dom.form.dispatch("submit");
  assert.equal(dom.el("f-stage-error").hidden, false);
  dom.el("f-stage").value = "1";
  dom.el("f-stage").dispatch("change");
  assert.equal(dom.el("f-stage-error").hidden, true);
});

test("a valid submit pushes webinar_registration with tracker, business type and stage, then posts once", () => {
  withTestIds(() => {
    const dom = buildDom();
    const win = buildWin({ search: "?utm_source=linkedin&utm_medium=paid&utm_content=ad-c" });
    page.initForm(dom.doc, win);
    fill(dom, Object.assign({}, VALID, { business: "2", stage: "3" }));
    const event = dom.form.dispatch("submit");
    assert.equal(event.defaultPrevented, true);
    const pushes = registrationPushes(win);
    assert.equal(pushes.length, 1);
    assert.equal(pushes[0].webinar_tracker, "linkedin-paid");
    assert.equal(pushes[0].webinar_business_type, "group-entity");
    assert.equal(pushes[0].webinar_einvoicing_stage, "choosing-solution");
    assert.equal(pushes[0].page_language, "en");
    assert.equal(pushes[0].eventTimeout, 2000);
    assert.equal(dom.el("campaign-reference").value, "linkedin-paid | ad-c");
    assert.equal(dom.el("sourcetrackingId").value, "test-linkedin-paid");
    assert.equal(dom.form.submitCount, 0, "waits for GTM");
    pushes[0].eventCallback();
    pushes[0].eventCallback();
    win.runTimers();
    assert.equal(dom.form.submitCount, 1);
  });
});

test("the form posts after 2000 ms when GTM never calls back, and a double click posts once", () => {
  withTestIds(() => {
    const dom = buildDom();
    const win = buildWin({ dataLayer: "missing" });
    page.initForm(dom.doc, win);
    fill(dom, VALID);
    dom.form.dispatch("submit");
    assert.equal(dom.form.dispatch("submit").defaultPrevented, true);
    assert.equal(registrationPushes(win).length, 1);
    assert.deepEqual(win.timers.map((t) => t.ms), [2000]);
    win.runTimers();
    assert.equal(dom.form.submitCount, 1);
  });
});

test("a valid submit trims text fields", () => {
  withTestIds(() => {
    const dom = buildDom();
    page.initForm(dom.doc, buildWin());
    fill(dom, Object.assign({}, VALID, { first: "  Noura ", phone: " +966 50 123 4567 " }));
    dom.form.dispatch("submit");
    assert.equal(dom.el("f-first").value, "Noura");
    assert.equal(dom.el("f-phone").value, "+966 50 123 4567");
  });
});

test("returning from the back-forward cache re-enables the form", () => {
  withTestIds(() => {
    const dom = buildDom();
    const win = buildWin();
    page.initForm(dom.doc, win);
    fill(dom, VALID);
    dom.form.dispatch("submit");
    win.runTimers();
    assert.equal(dom.el("register-submit").disabled, true);
    win.fire("pageshow", { persisted: true });
    assert.equal(dom.el("register-submit").disabled, false);
  });
});

// ---------- Thank-you page ----------

test("conversion fires on submit, never on the thank-you view", () => {
  assert.equal(page.CONVERSION_ON, "submit");
  assert.equal(page.THANK_YOU_URL, "https://lp.tasccorporateservices.com/e-invoicing-webinar-2027/thank-you/");
  const win = buildWin();
  page.initThankYou(buildDom({ page: "thank-you" }).doc, win);
  assert.deepEqual(win.dataLayer, [{ event: "webinar_thank_you_view", page_language: "en" }]);
});
