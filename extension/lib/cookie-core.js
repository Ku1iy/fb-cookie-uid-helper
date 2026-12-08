/**
 * Core cookie parsing, validation, and conversion engine (zero dependencies, 100% local).
 * Supports JSON (array / {cookies: []}), Netscape cookies.txt (#HttpOnly_ preserved),
 * and Cookie Header / delimited account lines.
 * Works both in browser extension pages (window.CookieCore) and Node.js ESM tests.
 */
(function initCookieCore(root) {
  'use strict';

  const CORE_KEYS = ['c_user', 'xs', 'datr', 'sb', 'fr'];
  const SAME_SITE = {
    none: 'no_restriction',
    no_restriction: 'no_restriction',
    lax: 'lax',
    strict: 'strict',
    unspecified: 'unspecified',
  };
  const COOKIE_NAME = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

  function normalizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = String(raw.name ?? raw.key ?? '').trim();
    if (!name || !COOKIE_NAME.test(name)) return null;
    const value = String(raw.value ?? '');
    const domain = String(raw.domain || '.facebook.com').trim() || '.facebook.com';
    const path = String(raw.path || '/').trim() || '/';
    const secure = raw.secure !== undefined ? Boolean(raw.secure) : true;
    const httpOnly =
      raw.httpOnly !== undefined
        ? Boolean(raw.httpOnly)
        : name === 'xs' || name === 'datr' || name === 'sb' || name === 'fr';
    let exp = raw.expirationDate ?? raw.expires ?? raw.expiry ?? null;
    if (exp !== null && exp !== '' && exp !== undefined) {
      const n = Number(exp);
      exp = Number.isFinite(n) && n > 0 ? (n > 1e12 ? Math.floor(n / 1000) : Math.floor(n)) : null;
    } else {
      exp = null;
    }
    const sameSite =
      SAME_SITE[String(raw.sameSite || '').toLowerCase()] || (secure ? 'no_restriction' : 'unspecified');
    return {
      domain,
      expirationDate: exp,
      hostOnly: raw.hostOnly !== undefined ? Boolean(raw.hostOnly) : !domain.startsWith('.'),
      httpOnly,
      name,
      path,
      sameSite,
      secure,
      session: exp === null,
      value,
    };
  }

  function jsonItems(text) {
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      return null;
    }
    const arr = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.cookies)
        ? parsed.cookies
        : null;
    const items = arr ? arr.map(normalizeItem).filter(Boolean) : [];
    return items.length ? items : null;
  }

  function parseJsonCookies(text) {
    const trimmed = text.trim();
    const startIdx = trimmed.indexOf('[');
    const endIdx = trimmed.lastIndexOf(']');
    const whole =
      jsonItems(trimmed) ||
      (startIdx >= 0 && endIdx > startIdx ? jsonItems(trimmed.slice(startIdx, endIdx + 1)) : null);
    if (whole) return { format: 'json', items: whole, accounts: 1 };
    const perLine = trimmed
      .split(/\r?\n/)
      .map((line) => (line.includes('[') ? jsonItems(line.slice(line.indexOf('['), line.lastIndexOf(']') + 1)) : null))
      .filter(Boolean);
    return perLine.length ? { format: 'json', items: perLine[0], accounts: perLine.length } : null;
  }

  function parseNetscapeCookies(text) {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items = [];
    for (const line of lines) {
      if (line.startsWith('#') && !line.startsWith('#HttpOnly_')) continue;
      const httpOnlyPrefix = line.startsWith('#HttpOnly_');
      const clean = httpOnlyPrefix ? line.slice('#HttpOnly_'.length) : line;
      const cols = clean.split('\t');
      if (cols.length < 7) continue;
      const [domain, , path, secureStr, expStr, name, ...rest] = cols;
      const value = rest.join('\t');
      if (!name) continue;
      const exp = Number(expStr);
      items.push(
        normalizeItem({
          domain,
          path,
          secure: secureStr.toUpperCase() === 'TRUE',
          httpOnly: httpOnlyPrefix,
          expirationDate: Number.isFinite(exp) && exp > 0 ? exp : null,
          name,
          value,
        })
      );
    }
    const valid = items.filter(Boolean);
    return valid.length ? { format: 'netscape', items: valid, accounts: 1 } : null;
  }

  function cookieSegment(line) {
    let source = line.trim();
    if (/\||----/.test(source)) {
      const hit = source
        .split(/\||----/)
        .map((s) => s.trim())
        .find((s) => /(?:^|[;:,]\s*)(?:c_user|xs|datr|sb)=/i.test(s));
      if (hit) source = hit;
    }
    source = source.replace(/^cookie\s*:\s*/i, '');
    if (/^[\w-]+=/.test(source)) return source;
    return source.replace(/^.*?[:,\t]\s*(?=(?:c_user|xs|datr|sb)=)/i, '');
  }

  function parseHeaderString(text) {
    const items = [];
    const seen = new Set();
    let accounts = 0;
    for (const line of text.split(/\r?\n/)) {
      const pairs = cookieSegment(line)
        .split(/;\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (pairs.some((p) => p.startsWith('c_user='))) accounts += 1;
      if (accounts > 1) continue;
      for (const pair of pairs) {
        const eq = pair.indexOf('=');
        if (eq <= 0) continue;
        const name = pair.slice(0, eq).trim();
        if (!COOKIE_NAME.test(name) || seen.has(name)) continue;
        seen.add(name);
        items.push(
          normalizeItem({
            name,
            value: pair.slice(eq + 1).trim(),
            domain: '.facebook.com',
            path: '/',
            secure: true,
          })
        );
      }
    }
    return items.length ? { format: 'header', items, accounts: Math.max(accounts, 1) } : null;
  }

  function parseAny(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return null;
    const json = parseJsonCookies(trimmed);
    if (json || /^[[{]/.test(trimmed)) return json;
    return parseNetscapeCookies(trimmed) || parseHeaderString(trimmed);
  }

  function isFacebookDomain(domain) {
    return /(?:^|\.)(?:facebook|messenger|fbcdn)\.com$/i.test(String(domain || '').replace(/^\./, ''));
  }

  function isExpired(item, nowSec = Math.floor(Date.now() / 1000)) {
    return item.expirationDate !== null && item.expirationDate < nowSec;
  }

  function extractUidFromCookies(items) {
    const cUser = (items || []).find((c) => c.name === 'c_user');
    return cUser && /^\d{5,30}$/.test(cUser.value) ? cUser.value : '';
  }

  function formatOutput(items, fmt = 'json', compact = false) {
    if (!items || !items.length) return '';
    if (fmt === 'header') {
      return items.map((c) => `${c.name}=${c.value}`).join('; ');
    }
    if (fmt === 'netscape') {
      const head = '# Netscape HTTP Cookie File\n# Generated locally by FB Cookie & UID Helper\n';
      const rows = items.map((c) => {
        const domain = c.domain;
        const flag = domain.startsWith('.') ? 'TRUE' : 'FALSE';
        const secure = c.secure ? 'TRUE' : 'FALSE';
        const exp = c.expirationDate ? String(c.expirationDate) : '0';
        return `${c.httpOnly ? '#HttpOnly_' : ''}${domain}\t${flag}\t${c.path}\t${secure}\t${exp}\t${c.name}\t${c.value}`;
      });
      return head + rows.join('\n');
    }
    const clean = items.map((c) => {
      const obj = {
        domain: c.domain,
        hostOnly: c.hostOnly,
        httpOnly: c.httpOnly,
        name: c.name,
        path: c.path,
        sameSite: c.sameSite,
        secure: c.secure,
        session: c.session,
        value: c.value,
      };
      if (c.expirationDate !== null) obj.expirationDate = c.expirationDate;
      return obj;
    });
    return compact ? JSON.stringify(clean) : JSON.stringify(clean, null, 2);
  }

  const api = {
    CORE_KEYS,
    normalizeItem,
    parseJsonCookies,
    parseNetscapeCookies,
    parseHeaderString,
    parseAny,
    isFacebookDomain,
    isExpired,
    extractUidFromCookies,
    formatOutput,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CookieCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
