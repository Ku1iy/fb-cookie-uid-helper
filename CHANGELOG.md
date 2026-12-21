# Changelog

## [1.0.5] - 2026-12-21

### Changed
- Claude added the approved official Firefox Add-ons listing link (`https://addons.mozilla.org/en-US/firefox/addon/fb-cookie-uid-helper/`, verified `public`, version `1.0.1`) to `README.md` and `README.zh-CN.md`, listed Mozilla Firefox (140 or later) as a supported browser, and noted that Firefox asks for `facebook.com` access on the first click of **Read Current FB Tab** / **Inspect Current FB Tab**. No extension code changes.

## [1.0.4] - 2026-12-15

### Added
- Antigravity added Firefox Add-ons (AMO) Manifest V3 build support to `scripts/build_zip.py` (`--target chromium|firefox|all`), injecting `browser_specific_settings.gecko` (`id: "fb-cookie-uid-helper@wuyookuajing.com"`, `strict_min_version: "140.0"`, `data_collection_permissions.required: ["none"]`) and AMO's 45-character-compliant display name (`FB Cookie & UID Helper — Converter & Finder`), plus `store/FIREFOX_AMO.md` submission sheet.

### Changed
- Antigravity updated `extension/manifest.json` to `1.0.1` and enhanced `extension/popup.js` with `browser`/`chrome` dual-namespace support and user-gesture `permissions.request` handling for Firefox MV3 optional `https://*.facebook.com/*` host permissions (no behavior change on Chrome/Edge).

## [1.0.3] - 2026-12-14

### Changed
- Antigravity added the approved official Microsoft Edge Add-ons store listing link (`https://microsoftedge.microsoft.com/addons/detail/fb-cookie-uid-helper-%E2%80%94-/kgffgoiahimopoppppilljeaonkmigjd`, verified `In the Store` with publisher `WuYoo`) to `README.md` and `README.zh-CN.md` alongside the Chrome Web Store install link.

## [1.0.2] - 2026-12-11

### Added
- Antigravity generated the Microsoft Edge Add-ons `300×300` store icon (`store/edge-logo-300.png`) using `scripts/generate_icons.py` and added the copy-ready Microsoft Partner Center submission sheet (`store/EDGE_ADDONS.md`) reusing `dist/fb-cookie-uid-helper-v1.0.0.zip` and existing screenshots (`store/screenshots/01-03.png`) for the `$0` free Edge Add-ons developer program.

## [1.0.1] - 2026-12-09

### Changed
- Antigravity added the approved official Chrome Web Store install link (`https://chromewebstore.google.com/detail/fglabidaiaemjbehijgkpbdccmmmphho`) to `README.md` and `README.zh-CN.md`.

## [1.0.0] - 2026-12-08

### Added
- Antigravity initialized the open-source Manifest V3 Chrome extension `FB Cookie & UID Helper` (`extension/manifest.json`, `popup.html`, `popup.css`, `popup.js`, `lib/cookie-core.js`, `lib/id-extractor.js`, and 16/32/48/128 PNG icons).
- Antigravity added one-click active Facebook tab cookie export (JSON / Netscape `#HttpOnly_` / Header) plus offline paste converter, domain/expiry filters, core cookie field validation (`c_user`, `xs`, `datr`, `sb`, `fr`), and `c_user` UID extraction.
- Antigravity added one-click & offline numeric ID extraction (`Account UID`, `Profile UID`, `Page ID`, `Business Manager ID`, `Ad Account ID`, `Group ID`) with EN/中文 UI switcher and strict `connect-src 'none'` CSP.
- Antigravity added zero-dependency Node.js unit tests (`tests/core.test.mjs`), Python stdlib icon generator (`scripts/generate_icons.py`), Chrome Web Store ZIP packager (`scripts/build_zip.py`), public MIT docs (`README.md`, `README.zh-CN.md`, `PRIVACY.md`), and store submission materials (`store/CHROME_WEB_STORE.md`, `store/ALTERNATIVETO.md`).

### Fixed
- Antigravity shortened `manifest.json` `description` from 159 to 126 characters (within Chrome Web Store's 132-character limit) and `short_name` to `FB Helper`, and added manifest `name`/`description` length checks to `scripts/build_zip.py`.
