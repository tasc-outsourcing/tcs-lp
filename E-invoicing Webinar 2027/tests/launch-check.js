"use strict";
// Go-live check. Lists everything still to fill in before the page can take registrations:
// empty Zoho tracker IDs in page.js, TODO values and field names in the HTML, and square-bracket
// copy placeholders. Exits with code 1 while anything is left. Run from the repo root:
//   node "E-invoicing Webinar 2027/tests/launch-check.js"
// It is not part of the unit tests (*.test.js), which pass while the page is still a draft.

const fs = require("node:fs");
const path = require("node:path");
const page = require("../assets/page.js");

const ROOT = path.join(__dirname, "..");
const pending = [];

page.TRACKERS.concat([page.DEFAULT_TRACKER]).forEach((t) => {
  if (!t.id) pending.push(`assets/page.js: Zoho tracker ID for ${t.name}`);
});

for (const file of ["index.html", "thank-you/index.html"]) {
  const lines = fs.readFileSync(path.join(ROOT, file), "utf8").split("\n");
  let inScript = false;
  lines.forEach((line, i) => {
    const where = `${file}:${i + 1}`;
    if (/<script\b/.test(line)) inScript = true;
    const scriptLine = inScript;
    if (/<\/script>/.test(line)) inScript = false;
    for (const m of line.matchAll(/(?:name|value)="(TODO[^"]*)"/g)) pending.push(`${where}: ${m[1]}`);
    if (/TODO\(ads session\)/.test(line)) pending.push(`${where}: share image and og:image`);
    if (scriptLine) return;
    // Visible copy placeholders such as [to be announced]; skip HTML comments.
    const text = line.replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ");
    for (const m of text.matchAll(/\[[^\]]+\]/g)) pending.push(`${where}: copy placeholder ${m[0]}`);
  });
}

if (pending.length) {
  console.log(`Not ready to go live. ${pending.length} item(s) left:\n` + pending.map((p) => "  - " + p).join("\n"));
  process.exitCode = 1;
} else {
  console.log("Ready: no Zoho placeholders, tracker gaps or copy placeholders left.");
}
