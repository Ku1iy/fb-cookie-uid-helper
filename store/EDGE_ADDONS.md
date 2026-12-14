# Microsoft Edge Add-ons Submission Sheet (Copy-Ready)

> - **Developer Portal ($0 Free)**: `https://partner.microsoft.com/en-us/dashboard/microsoftedge/overview`
> - **Upload Package**: `dist/fb-cookie-uid-helper-v1.0.0.zip` (identical Chromium MV3 package approved on Chrome Web Store)
> - **Store Logo (300×300 PNG)**: `store/edge-logo-300.png`
> - **Screenshots (1280×800 PNG)**: `store/screenshots/01-cookie-json.png`, `02-cookie-netscape.png`, `03-uid-page-id.png`

---

## 1. Properties

- **Category**: `Developer Tools`
- **Privacy Policy URL**: `https://github.com/Ku1iy/fb-cookie-uid-helper/blob/main/PRIVACY.md`
- **Website URL**: `https://www.wuyookuajing.com/en/tools/cookie-converter/`
- **Support Contact / URL**: `https://github.com/Ku1iy/fb-cookie-uid-helper/issues`

## 2. Store Listings (English — `en-US`)

- **Display Name**: `FB Cookie & UID Helper — Local Converter & ID Finder`
- **Short Description** (≤ 132 chars):
  `Free, open-source, 100% local tool to convert Facebook cookies (JSON, Netscape, Header) & find UID, Page ID, BM ID. Zero network.`
- **Description**:
```text
FB Cookie & UID Helper is a free, open-source, 100% browser-local utility for social media managers, ad operators, and developers working with Facebook assets.

What it does:
1. Facebook Cookie Converter (JSON / Netscape / Header)
- Click "Read Current FB Tab" on any facebook.com page to export cookies locally.
- Or paste JSON arrays, Netscape cookies.txt (#HttpOnly_ preserved), HTTP Cookie headers, or delimited lines offline.
- Automatically checks key fields (c_user, xs, datr, sb, fr), flags expired cookies, filters by Facebook domains, extracts the c_user UID, and supports 1-click Copy or Download.

2. Quick UID, Page ID, Business Manager ID & Ad Account ID Finder
- Click "Inspect Current FB Tab" on any Facebook profile, Page, Business Manager, or Ads Manager page to read numeric IDs from the already-loaded URL, cookies, and page metadata.
- Also works offline by pasting any Facebook URL, HTML snippet, or Cookie string.

3. Strict Privacy & Zero Network Calls
- 100% offline: manifest.json enforces connect-src 'none'.
- No API keys, no sign-up, no analytics, no telemetry, no remote servers, and no background service worker.
- Fully auditable MIT open-source code on GitHub: https://github.com/Ku1iy/fb-cookie-uid-helper

Looking for browser-local web tools without installing an extension? Visit our companion free web tools at https://www.wuyookuajing.com/en/tools/cookie-converter/

Independent open-source utility; not affiliated with Meta Platforms, Inc.
```
- **Search Terms** (up to 7, comma-separated):
  `facebook cookie converter, netscape cookies.txt, cookie json, facebook uid finder, facebook page id, business manager id, open source`

## 3. Notes for Certification (Reviewer Notes)

```text
This extension is a 100% local, zero-network MIT open-source utility (manifest.json sets content_security_policy connect-src 'none' and has no background service worker).

How to test without logging into Facebook:
1. Open the extension popup -> Cookie Converter tab -> click "Load Sample" to test offline conversion across JSON, Netscape cookies.txt (#HttpOnly_ preserved), and HTTP Cookie Header formats, plus 1-click Copy/Download.
2. Switch to the "ID Finder" tab -> click "Load Sample" to test offline extraction of Profile UID, Page ID, Business Manager ID, and Ad Account ID.
3. Optional live test: on any facebook.com tab, "Read Current FB Tab" (uses cookies + activeTab) and "Inspect Current FB Tab" (uses activeTab + scripting) execute read-only local parsing only on explicit user click; no data ever leaves the browser.

Full auditable source code: https://github.com/Ku1iy/fb-cookie-uid-helper
```
