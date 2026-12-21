#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
PRO_DIR="$ROOT_DIR/PRO Landing Page"
VAT_DIR="$ROOT_DIR/TCS VAT Filing UAE"
SAUDI_DIR="$ROOT_DIR/Saudi Business Setup"
KSA_WORKFORCE_DIR="$ROOT_DIR/KSA Workforce Governance Advisory"
PAYROLL_OUT_DIR="$ROOT_DIR/Payroll Outsourcing"
GRO_DIR="$ROOT_DIR/GRO Services"
PAYROLL_MGMT_DIR="$ROOT_DIR/Payroll Management Services"
THANK_YOU_DIR="$ROOT_DIR/Thank You RFP"

echo "Cleaning combined dist..."
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"

echo "Building uae-pro LP..."
pushd "$PRO_DIR" >/dev/null
npm install --no-audit --no-fund
npm run build -- --base /uae-pro/
popd >/dev/null

echo "Building uae-vat-filing LP..."
pushd "$VAT_DIR" >/dev/null
npm install --no-audit --no-fund
npm run build -- --base /uae-vat-filing/
popd >/dev/null

echo "Building saudi-business-setup LP..."
pushd "$SAUDI_DIR" >/dev/null
npm install --no-audit --no-fund
npm run build -- --base /saudi-business-setup/
popd >/dev/null

echo "Building ksa-workforce-advisory LP..."
pushd "$KSA_WORKFORCE_DIR" >/dev/null
npm install --no-audit --no-fund
npm run build -- --base /ksa-workforce-advisory/
popd >/dev/null

echo "Copying outputs into combined dist..."
mkdir -p "$DIST_DIR/assets" "$DIST_DIR/uae-pro" "$DIST_DIR/uae-vat-filing" "$DIST_DIR/saudi-business-setup" "$DIST_DIR/ksa-workforce-advisory"
cp "$ROOT_DIR/index.html" "$DIST_DIR/index.html"
cp "$ROOT_DIR/robots.txt" "$DIST_DIR/robots.txt"
cp "$KSA_WORKFORCE_DIR/tcs 1.png" "$DIST_DIR/assets/tcs-logo.png"
cp -R "$PRO_DIR/dist/." "$DIST_DIR/uae-pro/"
cp -R "$VAT_DIR/dist/." "$DIST_DIR/uae-vat-filing/"
cp -R "$SAUDI_DIR/dist/." "$DIST_DIR/saudi-business-setup/"
cp -R "$KSA_WORKFORCE_DIR/dist/." "$DIST_DIR/ksa-workforce-advisory/"

echo "Copying static LPs (payroll-outsourcing, gro-services, payroll-management-services)..."
mkdir -p "$DIST_DIR/payroll-outsourcing" "$DIST_DIR/gro-services" "$DIST_DIR/payroll-management-services"
cp -R "$PAYROLL_OUT_DIR/." "$DIST_DIR/payroll-outsourcing/"
cp -R "$GRO_DIR/." "$DIST_DIR/gro-services/"
cp -R "$PAYROLL_MGMT_DIR/." "$DIST_DIR/payroll-management-services/"

echo "Copying thank-you pages (en, ar)..."
mkdir -p "$DIST_DIR/en/thank-you-request-for-proposal" "$DIST_DIR/ar/thank-you-request-for-proposal"
cp -R "$THANK_YOU_DIR/en/." "$DIST_DIR/en/thank-you-request-for-proposal/"
cp -R "$THANK_YOU_DIR/ar/." "$DIST_DIR/ar/thank-you-request-for-proposal/"

echo "Copying KSA pages moved from lp.tascoutsourcing.sa / marketing.tascoutsourcing.com..."
mkdir -p "$DIST_DIR/book-keeping-ksa"
cp -R "$ROOT_DIR/Bookkeeping KSA/." "$DIST_DIR/book-keeping-ksa/"
mkdir -p "$DIST_DIR/ar/book-keeping-ksa"
cp -R "$ROOT_DIR/Bookkeeping KSA AR/." "$DIST_DIR/ar/book-keeping-ksa/"
mkdir -p "$DIST_DIR/ar/gro-ksa"
cp -R "$ROOT_DIR/GRO KSA AR/." "$DIST_DIR/ar/gro-ksa/"
# The page's unit tests stay in the repo; they are not served.
rm -rf "$DIST_DIR/ar/gro-ksa/tests"
mkdir -p "$DIST_DIR/ksa-gro-services"
cp -R "$ROOT_DIR/GRO KSA EN/." "$DIST_DIR/ksa-gro-services/"
mkdir -p "$DIST_DIR/uae-pro-services"
cp -R "$ROOT_DIR/PRO UAE EN/." "$DIST_DIR/uae-pro-services/"
mkdir -p "$DIST_DIR/pro-services-uae"
cp -R "$ROOT_DIR/PRO Services UAE/." "$DIST_DIR/pro-services-uae/"
mkdir -p "$DIST_DIR/payroll-outsourcing-uae"
cp -R "$ROOT_DIR/Payroll Outsourcing UAE/." "$DIST_DIR/payroll-outsourcing-uae/"
mkdir -p "$DIST_DIR/everything-you-need-to-setup-your-business-in-saudi-arabia"
cp -R "$ROOT_DIR/KSA Business Setup Guide/." "$DIST_DIR/everything-you-need-to-setup-your-business-in-saudi-arabia/"

mkdir -p "$DIST_DIR/ksa-business-setup"
cp -R "$ROOT_DIR/KSA Business Setup RHQ/." "$DIST_DIR/ksa-business-setup/"
mkdir -p "$DIST_DIR/saudi-business-visa"
cp -R "$ROOT_DIR/Saudi Business Visa/." "$DIST_DIR/saudi-business-visa/"

mkdir -p "$DIST_DIR/en/thank-you-download"
cp -R "$ROOT_DIR/Thank You Download/en/." "$DIST_DIR/en/thank-you-download/"

mkdir -p "$DIST_DIR/thank-you-candidate"
cp -R "$ROOT_DIR/Thank You Candidate/." "$DIST_DIR/thank-you-candidate/"

echo "Copying saudization-webinar-2027 (webinar LP and thank-you page)..."
mkdir -p "$DIST_DIR/saudization-webinar-2027"
cp -R "$ROOT_DIR/Saudization Webinar 2027/." "$DIST_DIR/saudization-webinar-2027/"
# The page README and unit tests stay in the repo; they are not served.
rm -rf "$DIST_DIR/saudization-webinar-2027/README.md" "$DIST_DIR/saudization-webinar-2027/tests"

echo "Copying e-invoicing-webinar-2027 (webinar LP and thank-you page)..."
mkdir -p "$DIST_DIR/e-invoicing-webinar-2027"
cp -R "$ROOT_DIR/E-invoicing Webinar 2027/." "$DIST_DIR/e-invoicing-webinar-2027/"
# The page README and tests stay in the repo; they are not served.
rm -rf "$DIST_DIR/e-invoicing-webinar-2027/README.md" "$DIST_DIR/e-invoicing-webinar-2027/tests"

echo "Copying e-invoicing-readiness-check (campaign 045 LP and thank-you page)..."
mkdir -p "$DIST_DIR/e-invoicing-readiness-check"
cp -R "$ROOT_DIR/E-invoicing Readiness Check/." "$DIST_DIR/e-invoicing-readiness-check/"
rm -rf "$DIST_DIR/e-invoicing-readiness-check/README.md"

echo "Multi-LP build complete."
