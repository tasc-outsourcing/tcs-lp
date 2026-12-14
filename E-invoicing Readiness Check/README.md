# E-invoicing readiness check landing page (campaign 045)

Landing page and thank-you page for the TASC Corporate Services ZATCA e-invoicing campaign without the webinar. The offer is a free 30-minute e-invoicing readiness check. Copy comes from the G1 general email (v1.3) and the LinkedIn ads (v1.0); the look follows the e-invoicing webinar page, with the ads' yellow "Free e-invoicing readiness check" pill.

**Status: draft, not live** until Damian approves.

## Routes

| Route | Source |
|---|---|
| `https://lp.tasccorporateservices.com/e-invoicing-readiness-check/` | `index.html` |
| `https://lp.tasccorporateservices.com/e-invoicing-readiness-check/thank-you/` | `thank-you/index.html` |
| `/e-invoicing-readiness-check/assets/<file>` | `assets/` |

Both pages are `noindex, nofollow` and load GTM `GTM-55QZ8ZJ`. "Fatoora" is kept out of the URL, titles and meta.

## Form

HubSpot embed (portal 20309062, region na1), set in `assets/page.js` (`HUBSPOT.formId`). It starts on the KSA bookkeeping page's form `945fea17-ad0c-457b-86a4-14da4df8c12f`, whose fields are: first name, last name, email, mobile (country code defaults to +966), company, business sector and message (all required), and hidden `how_can_we_help_` ("Book keeping and Accounting"), `country_list`, `utm_source`, `utm_medium`, `utm_campaign`, `gclid`.

To use a dedicated form, change `HUBSPOT.formId` only. The form's own settings must not redirect: `page.js` sends the visitor to the thank-you page after submit.

- UTMs: HubSpot fills hidden fields from the query string. `page.js` also reads tags after a `#` (LinkedIn) and keeps them for the session, and fills `utm_content`, `utm_term` and `gclid` when the form has those fields.
- Conversion: `tcs_zatca_check_form_submit` is pushed to the dataLayer on a successful submit (with `utm_source` and `utm_content`). Map it in Tag Manager.
- Destination links in ads and emails should not end in `#form` or `#contact`.

## Assets

`tokens.css` and `bundle.css` are frozen copies of `design-system/`. Photos are the campaign 045 ads photos (`045-campaign/ads-v1.0/_build/img`), saved at most 1400px wide, JPG quality 82. `share-1200x627.jpg` is LinkedIn ad A (1200x627).

`scripts/build-multi-lp.sh` copies this folder to `dist/e-invoicing-readiness-check/` and drops this README.
