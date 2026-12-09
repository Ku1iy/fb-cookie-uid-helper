# Changelog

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
