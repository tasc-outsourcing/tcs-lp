# E-invoicing webinar 2027 landing page

Registration page and thank-you page for the TASC Corporate Services webinar "E-invoicing by 1 February 2027: what ZATCA's new wave means for your business" (Wednesday 13 January 2027, 11:00 KSA, 12:00 UAE; 40 minutes plus live Q&A). Built from the Saudization webinar page (`../Saudization Webinar 2027/`), which it follows for the form, tracker, validation and conversion logic.

**Status: draft, not live.** The Zoho webinar does not exist yet, so the Zoho IDs are TODOs and the launch guard stops the form from posting. See "Before go-live".

The form posts straight to Zoho Webinar. There is no HubSpot form on this page: Zoho sends the joining link and reminders and syncs registrants to HubSpot. Every registration carries a Zoho source tracker, chosen from the UTM tags in the page address, and a campaign reference.

## Routes

| Route | Source |
|---|---|
| `https://lp.tasccorporateservices.com/e-invoicing-webinar-2027/` | `index.html` |
| `https://lp.tasccorporateservices.com/e-invoicing-webinar-2027/thank-you/` | `thank-you/index.html` |
| `/e-invoicing-webinar-2027/assets/<file>` | `assets/` |

The no-slash paths redirect to the slash versions (`vercel.json`). Both pages are `noindex, nofollow` and load the TCS GTM container `GTM-55QZ8ZJ` (the same container as the Saudization page). "Fatoora" is kept out of the URL, titles and headings.

## Files

| File | What it is |
|---|---|
| `index.html` | Landing page with the registration form in the hero |
| `thank-you/index.html` | Thank-you page (`<body data-page="thank-you">`) |
| `assets/page.js` | Tracker config, UTM capture, campaign reference, time zone, validation, launch guard and the conversion push for both pages. Exports its pure functions for the Node tests |
| `assets/page.css` | The few layout rules the page needs, using design system tokens only |
| `assets/tokens.css`, `assets/bundle.css` | Copies of the repo's design system, frozen for this page |
| `assets/hero-saudi-team.jpg`, `assets/agenda-adviser.jpg`, `assets/band-tablet.jpg`, `assets/cta-documents.jpg` | Section photos from the TASC Website 2026 library, saved as JPG quality 82, at most 1400px wide. Hero: `Finder Output/Corporate Services/KSA Business Setup Cost Calculator` hero, mirrored so the Saudi colleagues sit on the right. Agenda: `library-crops/portrait/banking-finance/compliance-officer-with-a-document-at-a-quiet-desk-riyadh-e493-0` (AI-generated library image). Band: Banking Assistance in KSA hero. CTA: Tax & Accounting in KSA hero |
| `assets/tcs-logo.png`, `assets/tcs-logo-white.png` | Supplied TCS logos (never redraw them) |
| `assets/share-1200x630.jpg` | Open Graph and Twitter share image, 1200x630, from the ads session's v1.3 board (TASC design system version) (`05_Ads and social/web-and-event/`), saved as JPG quality 88. Awaiting Damian's approval. LinkedIn and Meta cache share images, so re-scrape the URL in their post inspectors after a change |
| `assets/e-invoicing-webinar-2027.ics` | "Add to calendar" file: 13 Jan 2027, 08:00 to 09:00 UTC |
| `tests/page.test.js` | Unit tests for `page.js` |
| `tests/styles.test.js` | Checks that `page.css` switches off the design system's large blurs (see "iPhone rendering") |
| `tests/launch-check.js` | Go-live check: lists every Zoho ID, TODO and copy placeholder still to fill in |

`scripts/build-multi-lp.sh` copies this folder to `dist/e-invoicing-webinar-2027/` and deletes `README.md` and `tests/` from the copy.

## The form

- `POST` to `https://webinar.zoho.com/meeting/WebForm`, `accept-charset="UTF-8"`, a normal full-page post (no iframe).
- Hidden fields: `xnQsjsdp`, `zc_gad`, `xmIwtLD`, `actionType`, `returnURL`, `sysId`, `isEmbedForm`, `sourcetrackingId`, `REGISTRATIONCF16` (campaign reference) and `timezone`. The two long tokens and `sysId` come together from this webinar's Zoho form source. Replace all three from the same snippet.
- Fields, in the plan's order (WS1):

| Label | Zoho field | Required | Notes |
|---|---|---|---|
| First name | `NAME` | Yes | |
| Last name | `REGISTRATIONCF1` | Yes | |
| Work email | `EMAIL` | Yes | Format checked |
| Company | `REGISTRATIONCF8` | Yes | |
| Job title | `REGISTRATIONCF9` | Yes | |
| Mobile number | `REGISTRATIONCF7` | Yes | 8 to 15 digits, `+`, spaces, dots, dashes, brackets. WhatsApp hint below the field |
| Employees in Saudi Arabia | `REGISTRATIONCF13` | No | Account-wide option IDs, as on the Saudization form |
| Country | `REGISTRATIONCF4` | No | Short list plus "Other country", which reveals Zoho's full list. Only one `REGISTRATIONCF4` posts. Option IDs copied from the Saudization form: check against this webinar's form |
| Which best describes your business? | new custom field (TODO) | Yes | Five options, each with a `data-label` |
| Where are you with e-invoicing? | new custom field (TODO) | Yes | Five options, each with a `data-label` |
| Campaign reference | `REGISTRATIONCF16` | Hidden | See "Campaign reference" |

- Select values are Zoho option IDs, not label text. The two new questions carry a `data-label` on every option. GTM gets the label, so the dataLayer stays readable when the IDs change:

| Business type label | Option | Stage label | Option | Call priority (WS4) |
|---|---|---|---|---|
| `saudi-sme` | Saudi company or SME | `not-sure-in-scope` | Not sure if we are in scope | warm, P2 |
| `group-entity` | Saudi entity of a regional or international group | `in-scope-not-started` | In scope, not started | hot, P1 |
| `consumer` | Retail, F&B, school or other consumer business | `choosing-solution` | Choosing or onboarding a solution | hot, P1 |
| `existing-client` | We already work with TASC | `connected-books-vat` | Connected, want help with books and VAT | warm, P2 |
| `adviser-vendor` | I work for an accounting, tax or software firm (screen out) | `keeping-up` | Just keeping up to date | nurture, P3 |

- `timezone` is the visitor's IANA zone when it is in Zoho's list, otherwise `Asia/Riyadh`.
- Required fields, the email and the phone are checked in the page with inline messages; no alert boxes. The wording is in `MESSAGES` in `page.js`, so the Arabic page (phase 2) can swap it.

## Launch guard

While anything in the form still starts with `TODO` (a field name, a hidden value or an option value), or any tracker ID in `page.js` is empty, a valid submit does not post. The page shows "Registration opens on 17 December. Please come back then." below the button instead, and no conversion fires. This stops a half-configured page from creating broken Zoho registrations or counting fake conversions.

## Before go-live

Run the go-live check from the repo root. It lists every item left and exits with code 1 until there are none:

```bash
node "E-invoicing Webinar 2027/tests/launch-check.js"
```

1. Clone the RPO webinar in Zoho (plan WS1). From this webinar's form source copy `sysId`, `xnQsjsdp` and `xmIwtLD` into `index.html`.
2. Replace `TODO-business-type-field` and `TODO-einvoicing-stage-field` with the two new `REGISTRATIONCF` names, and each `TODO-...` option value with its Zoho option ID. Keep the `data-label` values.
3. Confirm `REGISTRATIONCF16` is still the Campaign reference field in the clone, and that the country and employee option IDs match the clone's form source. Check the time zone list too.
4. Copy the 13 Source Tracker IDs into `TRACKERS` and `DEFAULT_TRACKER` in `page.js`.
5. Swap the host placeholders for the confirmed names, titles and photos.
6. Confirm the share image is approved (v1.3 is in place).
7. Confirm the thank-you page's secondary link (`/book-keeping-ksa/` with UTMs) is the accounting and bookkeeping page you want.
8. Add the page to the root `index.html` directory once it is live.

Then run the unit tests and the test registrations in WS3 (Damian's OK first; each creates a real Zoho registrant and HubSpot contact).

## UTM scheme and ad URLs

Add `utm_campaign=e-invoicing-webinar-2027` to every link. Ads also carry `utm_content=<ad name>`. `utm_source` and `utm_medium` decide the tracker; `utm_content` does too for account manager invites.

Base URL: `https://lp.tasccorporateservices.com/e-invoicing-webinar-2027/` (always with the trailing slash).

| Channel | Add to the base URL | Tracker |
|---|---|---|
| LinkedIn ads | `?utm_source=linkedin&utm_medium=paid&utm_campaign=e-invoicing-webinar-2027&utm_content=<ad name>` | linkedin-paid |
| Meta ads (only if approved) | `?utm_source=meta&utm_medium=paid&utm_campaign=e-invoicing-webinar-2027&utm_content=<ad name>` | meta-paid |
| Google Search | `?utm_source=google&utm_medium=cpc&utm_campaign=e-invoicing-webinar-2027` | google-search |
| HubSpot emails | `?utm_source=hubspot&utm_medium=email&utm_campaign=e-invoicing-webinar-2027&utm_content=<email, e.g. e1>` | hubspot-email |
| Smartlead / Krishan's sequence | `?utm_source=smartlead&utm_medium=email&utm_campaign=e-invoicing-webinar-2027` | smartlead |
| Account manager invites | `?utm_source=sales&utm_medium=invite&utm_campaign=e-invoicing-webinar-2027&utm_content=am` | account-manager-invite |
| Krishan's team personal invites | `?utm_source=sales&utm_medium=invite&utm_campaign=e-invoicing-webinar-2027` | sales-invite |
| Website pop-ups | `?utm_source=website&utm_medium=popup&utm_campaign=e-invoicing-webinar-2027` | website-popup |
| Organic LinkedIn posts | `?utm_source=linkedin&utm_medium=organic&utm_campaign=e-invoicing-webinar-2027` | organic-linkedin |
| X posts | `?utm_source=x&utm_medium=organic&utm_campaign=e-invoicing-webinar-2027` | organic-x |
| No UTMs, or anything not listed | none | lp-direct |

Watch for:

- Account manager links must carry `utm_content=am`. Without it they count as sales-invite.
- Any link with `utm_medium=email` counts as hubspot-email unless the source is `smartlead`.
- Google organic (`utm_source=google` with a non-paid medium) falls through to lp-direct.
- Meta needs a paid medium; organic Facebook or Instagram posts fall through to lp-direct.

## Trackers

Defined once, in `TRACKERS` at the top of `assets/page.js`. Values are trimmed and lower-cased, then matched in this order; the first match wins.

| # | Tracker | `sourcetrackingId` | Matches when |
|---|---|---|---|
| 1 | linkedin-paid | TODO | source `linkedin` and medium `paid`, `cpc` or `paid_social` |
| 2 | meta-paid | TODO | source `facebook`, `instagram`, `fb`, `ig` or `meta`, and medium in `PAID_MEDIA` |
| 3 | google-search (new) | TODO | source `google` and medium `cpc`, `ppc`, `paid` or `paid_search` |
| 4 | hubspot-email | TODO | source `hubspot`; or medium `email` with any source except `smartlead` |
| 5 | smartlead | TODO | source `smartlead` |
| 6 | account-manager-invite (new) | TODO | source `sales`, medium `invite` and content `am` |
| 7 | sales-invite | TODO | source `sales` (any other medium or content) |
| 8 | website-popup | TODO | source `website` and medium `popup` |
| 9 | heyreach | TODO | source `heyreach` (proposed: not in the plan's UTM table) |
| 10 | linkedin-guide | TODO | source `linkedin` and medium `guide` (proposed: not in the plan's UTM table) |
| 11 | organic-linkedin | TODO | source `linkedin` with any other medium |
| 12 | organic-x | TODO | source `x` or `twitter` |
| | lp-direct (default) | TODO | no UTMs, or anything not listed above |

account-manager-invite sits above sales-invite on purpose: both share source and medium, and the first match wins.

How the tracker is kept:

- On the first page load with UTMs, `utm_source`, `utm_medium`, `utm_campaign` and `utm_content` are saved in `sessionStorage` (key `tcsZatcaWebinarUtm`). A reload or an in-page "Register free" link keeps them. A new address with UTMs replaces them.
- `sourcetrackingId` and the campaign reference are set again just before the form posts.
- A tracker with no ID yet falls back to lp-direct. An empty `sourcetrackingId` is never posted, because the launch guard blocks the post.

The tracker names are the values copied into SF Lead Source / SF Submission Source after the event, so keep them exactly as they are. Do not change or reuse a tracker's ID once registrations have started.

## Campaign reference

The hidden `REGISTRATIONCF16` field carries the channel to HubSpot (`webinar_registration_source`): the tracker name, then ` | ` and `utm_content` when there is one, at most 100 characters. Examples: `linkedin-paid | ad-a-in-scope`, `account-manager-invite | am`, `hubspot-email | e1`, `lp-direct`. It uses the tracker the UTMs point to, so it names the channel correctly even if that tracker's ID were missing. Proposed format: change `campaignReference` in `page.js` if the RPO page uses a different one.

## Conversion events

The pages push events to `window.dataLayer`; GTM decides which tags fire. No tag or pixel code is hard-coded here.

| Event | Pushed when | Fields |
|---|---|---|
| `webinar_registration` | A valid registration, on submit, before posting to Zoho | `webinar_tracker`, `webinar_business_type`, `webinar_einvoicing_stage` (the `data-label` values), `page_language: 'en'` |
| `webinar_thank_you_view` | Every thank-you page view | `page_language: 'en'` |

`CONVERSION_ON` stays `'submit'`: Zoho ignores a custom `returnURL` (Saudization live test, 28 Nov 2026). On a valid submit the page disables the button, pushes `webinar_registration` with an `eventCallback` and `eventTimeout: 2000`, then posts once, when GTM calls back or after 2 seconds. To land registrants on the thank-you page, switch on Zoho's Registration Setup > Other Configurations > "Redirect registrants to a custom page after registration" with the thank-you URL. The conversion still fires on submit, never on the thank-you view.

GTM set-up (in the TCS container, not in this repo): a custom event trigger on `webinar_registration` firing the LinkedIn Insight Tag conversion "Webinar registration" on the TCS ad account, the Meta Pixel `Lead` event (only if Meta is approved) and a GA4 event with the three labels as parameters. The LinkedIn conversion ID and pixel IDs live in GTM; none are needed here.

## Run the tests

From the repo root (Node 18 or later; no dependencies):

```bash
node --test "E-invoicing Webinar 2027/tests/"*.test.js
```

The tracker IDs are empty until Zoho is set up, so the tests fill them with obvious fakes (`test-<name>`) while they run. The tests also fail if a tracker ID is anything other than empty or a 19-digit Zoho ID.

## iPhone rendering

The design system's glows use `filter: blur(135px)` to `blur(260px)` and its glass cards `backdrop-filter: blur(140px)`. On the Saudization page these made iPhone browsers draw slowly, show white areas and reset while scrolling. The end of `page.css` switches them off and redraws each glow as a soft radial fade; `tests/styles.test.js` fails if a blur over 40px from `bundle.css` can reach the page. Keep both if `bundle.css` is replaced. See the Saudization README for the full explanation.

## Preview locally

Asset URLs are absolute, so serve the folder under its route:

```bash
mkdir -p /tmp/preview && cp -R "E-invoicing Webinar 2027" /tmp/preview/e-invoicing-webinar-2027
python3 -m http.server --directory /tmp/preview 8080
```

Then open `http://localhost:8080/e-invoicing-webinar-2027/`. `npm run build` also works and produces the full site in `dist/`. Once the Zoho values are in, do not submit the form from a preview unless you mean to create a real Zoho registration.

## Copy

Copy follows the plan's section 6: British spelling, sentence case (buttons included, see `page.css`), no em dashes, no exclamation marks, no client names. TASC is never described as a software vendor; the FAQ says TASC connects clients through a ZATCA-approved solution partner. Fines appear once, low on the page and without amounts ("a warning first, then fines for repeat findings"). Scope facts follow ZATCA's wave 25 announcement: threshold SAR 187,500 of VAT-able revenue in any year from 2022 to 2025, integration by 1 February 2027.

Text in square brackets is a deliberate placeholder (hosts). Leave it visible until confirmed.
