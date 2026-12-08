/**
 * Pure local Facebook ID extractor (UID, Page ID, Business Manager ID, Ad Account ID, Group ID).
 * Parses URLs, HTML / JSON source snippets, and cookie c_user values with zero network calls.
 */
(function initIdExtractor(root) {
  'use strict';

  const ID_RE = /^\d{5,30}$/;

  function pushUnique(list, seen, type, id, source) {
    if (!id || !ID_RE.test(String(id))) return;
    const key = `${type}:${id}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push({ type, id: String(id), source });
  }

  /**
   * Extract Facebook IDs from a URL string.
   * @param {string} urlStr
   * @returns {Array<{type: string, id: string, source: string}>}
   */
  function extractFromUrl(urlStr) {
    const out = [];
    const seen = new Set();
    const raw = String(urlStr || '').trim();
    if (!raw) return out;

    let u = null;
    try {
      u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    } catch {
      return out;
    }

    const host = u.hostname.toLowerCase();
    if (!/(?:^|\.)(?:facebook|fb|messenger)\.com$/.test(host)) {
      return out;
    }

    const params = u.searchParams;
    const paramChecks = [
      ['profile_uid', params.get('id'), 'url:id'],
      ['bm_id', params.get('business_id'), 'url:business_id'],
      ['ad_account_id', params.get('act'), 'url:act'],
      ['ad_account_id', params.get('selected_asset_id'), 'url:selected_asset_id'],
      ['page_id', params.get('asset_id'), 'url:asset_id'],
      ['page_id', params.get('page_id'), 'url:page_id'],
    ];
    for (const [type, val, src] of paramChecks) {
      if (val) {
        const cleaned = val.replace(/^act_/i, '');
        pushUnique(out, seen, type, cleaned, src);
      }
    }

    const path = u.pathname;
    const groupsMatch = path.match(/\/groups\/(\d{5,30})(?:\/|$)/);
    if (groupsMatch) pushUnique(out, seen, 'group_id', groupsMatch[1], 'url:groups');

    const pagesMatch = path.match(/\/pages\/[^/]+\/(\d{5,30})(?:\/|$)/);
    if (pagesMatch) pushUnique(out, seen, 'page_id', pagesMatch[1], 'url:pages');

    const peopleMatch = path.match(/\/people\/[^/]+\/(\d{5,30})(?:\/|$)/);
    if (peopleMatch) pushUnique(out, seen, 'profile_uid', peopleMatch[1], 'url:people');

    const adMatch = path.match(/\/act_(\d{5,30})(?:\/|$)/);
    if (adMatch) pushUnique(out, seen, 'ad_account_id', adMatch[1], 'url:act');

    const tailNumeric = path.match(/-(\d{10,30})\/?$/);
    if (tailNumeric) pushUnique(out, seen, 'page_id', tailNumeric[1], 'url:slug-id');

    const rootNumeric = path.match(/^\/(\d{9,30})\/?$/);
    if (rootNumeric) pushUnique(out, seen, 'profile_uid', rootNumeric[1], 'url:path-id');

    return out;
  }

  /**
   * Extract Facebook IDs from HTML markup, meta tags, or embedded JSON snippets.
   * @param {string} text
   * @returns {Array<{type: string, id: string, source: string}>}
   */
  function extractFromText(text) {
    const out = [];
    const seen = new Set();
    const raw = String(text || '');
    if (!raw.trim()) return out;

    // 1. Check if the text itself contains Facebook URLs
    const urlMatches = raw.match(/https?:\/\/[^\s"'<>]+facebook\.com[^\s"'<>]*/gi) || [];
    for (const u of urlMatches.slice(0, 10)) {
      for (const item of extractFromUrl(u)) {
        pushUnique(out, seen, item.type, item.id, item.source);
      }
    }

    // 2. Meta deep links & structured JSON keys commonly found in Facebook page HTML
    const patterns = [
      ['page_id', /fb:\/\/page\/(?:\?id=)?(\d{5,30})/gi, 'meta:fb-page'],
      ['profile_uid', /fb:\/\/profile\/(\d{5,30})/gi, 'meta:fb-profile'],
      ['page_id', /"pageID"\s*:\s*"(\d{5,30})"/g, 'dom:pageID'],
      ['page_id', /"delegate_page"\s*:\s*\{[^{}]*"id"\s*:\s*"(\d{5,30})"/g, 'dom:delegate_page'],
      ['page_id', /"associated_page_id"\s*:\s*"(\d{5,30})"/g, 'dom:associated_page_id'],
      ['profile_uid', /"userID"\s*:\s*"(\d{5,30})"/g, 'dom:userID'],
      ['profile_uid', /"selectedID"\s*:\s*"(\d{5,30})"/g, 'dom:selectedID'],
      ['profile_uid', /"entity_id"\s*:\s*"(\d{5,30})"/g, 'dom:entity_id'],
      ['bm_id', /"business_id"\s*:\s*"(\d{5,30})"/g, 'dom:business_id'],
      ['ad_account_id', /"ad_account_id"\s*:\s*"(?:act_)?(\d{5,30})"/g, 'dom:ad_account_id'],
      ['account_uid', /\bc_user=(\d{5,30})\b/g, 'cookie:c_user'],
    ];

    for (const [type, re, src] of patterns) {
      let m = null;
      while ((m = re.exec(raw)) !== null) {
        if (m[1] !== '0') pushUnique(out, seen, type, m[1], src);
      }
    }

    return out;
  }

  /**
   * Merge and deduplicate extracted ID results from multiple sources (cookie, url, dom).
   * @param {...Array<{type: string, id: string, source: string}>} lists
   * @returns {Array<{type: string, id: string, source: string}>}
   */
  function mergeResults(...lists) {
    const out = [];
    const seen = new Set();
    for (const list of lists) {
      for (const item of list || []) {
        pushUnique(out, seen, item.type, item.id, item.source);
      }
    }
    return out;
  }

  const api = {
    extractFromUrl,
    extractFromText,
    mergeResults,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.IdExtractor = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
