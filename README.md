# FB Cookie & UID Helper

[Chrome Web Store](https://chromewebstore.google.com/detail/fglabidaiaemjbehijgkpbdccmmmphho) · [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/fb-cookie-uid-helper-%E2%80%94-/kgffgoiahimopoppppilljeaonkmigjd) · [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/fb-cookie-uid-helper/) · [简体中文](README.zh-CN.md) · [Privacy Policy](PRIVACY.md) · [License (MIT)](LICENSE)

A free, lightweight, open-source browser extension for **Google Chrome**, **Microsoft Edge**, and **Mozilla Firefox** (Manifest V3) for converting Facebook cookies between **JSON**, **Netscape `cookies.txt`**, and **HTTP `Cookie` header** formats, and extracting **Account UID (`c_user`)**, **Profile UID**, **Page ID**, **Business Manager ID**, and **Ad Account ID** — **100% locally in your browser with zero network requests**.

## Features

- **One-click Current Tab Cookie Export**: On any `facebook.com` page, read the active tab's cookies locally and export to JSON (EditThisCookie / Playwright / Selenium compatible), Netscape (`#HttpOnly_` preserved for cURL / yt-dlp / scripts), or `Cookie:` header string.
- **Offline Cookie Converter & Validator**: Paste JSON arrays, Netscape `cookies.txt`, raw `Cookie:` headers, or delimited account lines. Automatically detects input format, checks core Facebook fields (`c_user`, `xs`, `datr`, `sb`, `fr`), flags expired entries, filters by domain, and extracts `c_user` UID.
- **Quick UID / Page ID / BM ID Finder**: Click **Inspect Current FB Tab** on any Facebook profile, Page, Business Manager, or Ads Manager page—or paste a URL / HTML snippet offline—to extract and copy numeric IDs.
- **Bilingual UI (EN / 中文)**: Switch between English and Simplified Chinese inside the popup.
- **Zero Network Calls by Design**: Enforces `connect-src 'none'` in `manifest.json` Content Security Policy. No backend server, no API keys, no analytics, no telemetry, no cloud storage.

## Screenshots

| Cookie Converter (JSON / Validation) | UID, Page ID, BM ID & Ad Account ID |
|---|---|
| ![Cookie Converter](store/screenshots/01-cookie-json.png) | ![UID & Page ID Finder](store/screenshots/03-uid-page-id.png) |

## Permissions Explained

This extension follows strict least-privilege design (no `<all_urls>`, no background service worker, no persistent content scripts):

| Permission | Why it is requested |
|---|---|
| `activeTab` | Reads the active tab's URL only when you click a button inside the popup. |
| `cookies` + `https://*.facebook.com/*` | Reads cookies for the current Facebook tab only when you click **Read Current FB Tab** or **Inspect Current FB Tab**. Never modifies cookies and never runs in the background. |
| `scripting` | Runs a short, read-only script on the active Facebook tab only when you click **Inspect Current FB Tab** to find numeric Page / Profile / BM IDs in already-loaded page metadata. |

## Install

### Option 1: Official Browser Extension Stores (Recommended)

- **Google Chrome**: **[FB Cookie & UID Helper on Chrome Web Store](https://chromewebstore.google.com/detail/fglabidaiaemjbehijgkpbdccmmmphho)**
- **Microsoft Edge**: **[FB Cookie & UID Helper on Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/fb-cookie-uid-helper-%E2%80%94-/kgffgoiahimopoppppilljeaonkmigjd)**
- **Mozilla Firefox** (140 or later): **[FB Cookie & UID Helper on Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/fb-cookie-uid-helper/)**. The first time you click **Read Current FB Tab** or **Inspect Current FB Tab**, Firefox asks you to allow access to `facebook.com`; nothing runs until you allow it.

### Option 2: Load Unpacked (Manual / Audit from Source)

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `extension/` folder.

## Build Chrome Web Store Package & Run Tests

```bash
# Run zero-dependency unit tests (Node.js 18+)
node tests/core.test.mjs

# Regenerate icons (Python 3.12 stdlib only)
python scripts/generate_icons.py

# Build dist/fb-cookie-uid-helper-v1.0.0.zip
python scripts/build_zip.py
```

## Companion Browser-Local Web Tools

If you prefer not to install an extension, you can also use the browser-local web tools maintained by [WuYoo](https://www.wuyookuajing.com/en/tools/):

- [Online Facebook Cookie Converter (JSON / Netscape / Header)](https://www.wuyookuajing.com/en/tools/cookie-converter/)
- [Facebook UID Live Checker](https://www.wuyookuajing.com/en/tools/facebook-check/)
- [2FA TOTP Code Generator (Offline in Browser)](https://www.wuyookuajing.com/en/tools/2fa/)
- [Facebook Account Text Formatter](https://www.wuyookuajing.com/en/tools/account-formatter/)

## License

MIT License — see [LICENSE](LICENSE). This project is an independent open-source utility and is not affiliated with or endorsed by Meta Platforms, Inc.
