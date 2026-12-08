# Privacy Policy — FB Cookie & UID Helper

**Effective date:** December 8, 2026

**FB Cookie & UID Helper** is a free, open-source browser extension designed to run 100% locally on your device.

## 1. Data Collection

We do **not** collect, transmit, sell, or store any personal data, cookies, account IDs, browsing history, or analytics.

- **Zero network requests:** The extension's Manifest V3 Content Security Policy explicitly enforces `connect-src 'none'`. No data ever leaves your browser.
- **No external servers or third-party scripts:** All cookie parsing, format conversion, and ID extraction execute strictly inside your local browser popup memory.
- **No cookie storage:** Cookies and extracted IDs are cleared as soon as you close the popup or click **Clear**. Only your chosen UI language (`en` or `zh`) is optionally stored locally in `localStorage`.

## 2. How Permissions Are Used

- **`activeTab`**: Used solely to inspect the active tab URL when you explicitly click a button in the extension popup.
- **`cookies` (restricted to `https://*.facebook.com/*`)**: Used in read-only mode solely when you click **Read Current FB Tab** or **Inspect Current FB Tab** to export or inspect your own session cookies locally.
- **`scripting`**: Used solely when you click **Inspect Current FB Tab** to run a temporary, read-only extraction of numeric Page / Profile / Business Manager IDs from the currently open Facebook page.

## 3. Open-Source Verification

The full source code is publicly auditable under the MIT License so anyone can verify that no remote calls, obfuscated code, or tracking exist.

## 4. Contact

For questions or privacy concerns, please open an issue in the public GitHub repository or reach out via [https://www.wuyookuajing.com/en/about/](https://www.wuyookuajing.com/en/about/).
