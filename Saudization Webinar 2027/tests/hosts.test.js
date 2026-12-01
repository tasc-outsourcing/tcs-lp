"use strict";
// Checks the "Meet your hosts" section of index.html. Run from the repo root:
//   node --test "Saudization Webinar 2027/tests/hosts.test.js"
//
// Why: the HubSpot invite email names the same three hosts with the same titles,
// and the page went live with placeholders for them. These checks fail if a host,
// title or photo drifts, or if placeholder text comes back into the section.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

// As in the invite email v1.4 (1 Dec 2026), in page order.
const HOSTS = [
  { photo: "host-albatul.jpg", name: "Albatul Alharthi", title: "Government Relations and Corporate Services Consultant", company: "TASC Corporate Services" },
  { photo: "host-fawaz.jpg", name: "Fawaz Alhumoudi", title: "Saudization and Compliance Consultant", company: "TASC Outsourcing KSA" },
  { photo: "host-khaled.jpg", name: "Khaled Khedr", title: "Government Relations Consultant", company: "TASC Corporate Services" }
];

function hostsSection() {
  const m = html.match(/<section\b[^>]*\bid="hosts"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(m, 'no <section id="hosts"> in index.html');
  return m[1];
}

function cards() {
  // Any element carrying the lp-consultant class starts a card, whatever other classes it has.
  return hostsSection().split(/<[a-z]+\b[^>]*\bclass="[^"]*\blp-consultant\b[^"]*"[^>]*>/).slice(1).map((c) => ({
    img: (c.match(/<img\b[^>]*>/) || [""])[0],
    name: (c.match(/<h3 class="lp-consultant__name">([^<]*)<\/h3>/) || [])[1],
    title: (c.match(/<p class="lp-consultant__role">([^<]*)<\/p>/) || [])[1],
    company: (c.match(/<p class="wb-host__company">([^<]*)<\/p>/) || [])[1]
  }));
}

test("the hosts section lists the three confirmed hosts in order, with title and company", () => {
  const section = hostsSection();
  assert.equal((section.match(/class="lp-consultant__name"/g) || []).length, HOSTS.length, "number of host names");
  assert.equal((section.match(/<img\b/g) || []).length, HOSTS.length, "number of host photos");
  assert.deepEqual(
    cards().map(({ name, title, company }) => ({ name, title, company })),
    HOSTS.map(({ name, title, company }) => ({ name, title, company }))
  );
});

test("each host card has its own photo, sized and present in assets/", () => {
  cards().forEach((c, i) => {
    const src = (c.img.match(/\bsrc="([^"]*)"/) || [])[1];
    assert.equal(src, `/saudization-webinar-2027/assets/${HOSTS[i].photo}`, `photo for ${HOSTS[i].name}`);
    assert.match(c.img, /\bclass="lp-consultant__photo"/);
    assert.match(c.img, /\bwidth="80"/);
    assert.match(c.img, /\bheight="80"/);
    assert.match(c.img, /\balt=""/, "the name sits beside the photo, so the photo is decorative");
    assert.ok(fs.statSync(path.join(ROOT, "assets", HOSTS[i].photo)).size > 0, `${HOSTS[i].photo} is missing or empty`);
  });
});

test("the hosts section has no placeholder text and no leftover initials or bios", () => {
  const text = hostsSection().replace(/<[^>]*>/g, " ");
  assert.doesNotMatch(text, /\[[^\]]*\]/, "square-bracket placeholder in the hosts section");
  assert.doesNotMatch(hostsSection(), /wb-host__initial|wb-host__bio/);
});
