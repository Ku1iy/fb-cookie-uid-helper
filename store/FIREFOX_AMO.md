# Firefox Add-ons (AMO) Submission Sheet (Copy-Ready)

> - **Developer Portal ($0 Free)**: `https://addons.mozilla.org/en-US/developers/`
> - **Upload Package**: `dist/fb-cookie-uid-helper-firefox-v1.0.1.zip` (MV3 with `browser_specific_settings.gecko`, `strict_min_version: 140.0`, `data_collection_permissions.required: ["none"]`, zero bundler/minifier)
> - **Icon**: Uses `icons/icon-128.png` from package (or upload `store/edge-logo-300.png` if requested)
> - **Screenshots (1280×800 PNG)**: `store/screenshots/01-cookie-json.png`, `02-cookie-netscape.png`, `03-uid-page-id.png`

---

## 1. Listing Metadata (`en-US`)

- **Name**: `FB Cookie & UID Helper — Converter & Finder`
- **Add-on URL (slug)**: `fb-cookie-uid-helper`
- **Summary** (≤ 250 chars):
  `Free, MIT open-source, 100% browser-local tool to convert Facebook cookies (JSON, Netscape cookies.txt, Header) and find UID, Page ID, Business Manager ID, and Ad Account ID. Strict connect-src 'none' CSP, zero network calls.`
- **Categories** (Firefox): `Web Development`, `Privacy & Security`
- **Tags**: `facebook`, `cookies`, `netscape`, `json`, `developer-tools`, `open-source`, `privacy`, `offline`
- **License**: `MIT License`
- **Homepage**: `https://www.wuyookuajing.com/en/tools/cookie-converter/`
- **Support Site**: `https://github.com/Ku1iy/fb-cookie-uid-helper/issues`
- **Privacy Policy**: Copy contents of `PRIVACY.md` (100% local, zero data collection/transmission)

## 2. Description

```text
FB Cookie & UID Helper is a free, MIT open-source, 100% browser-local utility for social media managers, ad operators, and developers working with Facebook assets.

What it does:
1. Facebook Cookie Converter (JSON / Netscape / Header)
- Click "Read Current FB Tab" on any facebook.com page to export cookies locally.
- Or paste JSON arrays, Netscape cookies.txt (#HttpOnly_ preserved), HTTP Cookie headers, or delimited lines offline.
- Automatically checks key fields (c_user, xs, datr, sb, fr), flags expired cookies, filters by Facebook domains, extracts the c_user UID, and supports 1-click Copy or Download.

2. Quick UID, Page ID, Business Manager ID & Ad Account ID Finder
- Click "Inspect Current FB Tab" on any Facebook profile, Page, Business Manager, or Ads Manager page to read numeric IDs from the already-loaded URL, cookies, and page metadata.
- Also works offline by pasting any Facebook URL, HTML snippet, or Cookie string.

3. Strict Privacy & Zero Network Calls
- 100% offline: manifest.json enforces connect-src 'none' and declares data_collection_permissions.required = ["none"].
- No API keys, no sign-up, no analytics, no telemetry, no remote servers, and no background service worker.
- Fully auditable unminified MIT open-source code on GitHub: https://github.com/Ku1iy/fb-cookie-uid-helper

Companion browser-local web tools (no install required): https://www.wuyookuajing.com/en/tools/cookie-converter/

Independent open-source utility; not affiliated with Meta Platforms, Inc.
```

## 3. Notes for Reviewers

```text
This add-on is a 100% local, zero-network MIT open-source utility written in plain, unminified vanilla JavaScript/HTML/CSS (no bundler, no transpiler, no minifier, no third-party dependencies, no background script). manifest.json enforces content_security_policy connect-src 'none' and declares data_collection_permissions.required = ["none"].

How to test without logging into Facebook:
1. Open the extension popup -> "Cookie Converter" tab -> click "Sample" to test offline conversion across JSON, Netscape cookies.txt (#HttpOnly_ preserved), and HTTP Cookie Header formats, plus Copy and Download.
2. Switch to "UID & Page ID" tab -> paste any sample URL (e.g. https://www.facebook.com/profile.php?id=100000000000001 or https://business.facebook.com/settings?business_id=123456789012345) to verify offline ID extraction.
3. Optional live test: on a facebook.com tab, clicking "Read Current FB Tab" or "Inspect Current FB Tab" checks/requests https://*.facebook.com/* host permission via a direct user gesture and reads cookies / page metadata locally without any network requests.

Full public repository: https://github.com/Ku1iy/fb-cookie-uid-helper
```
