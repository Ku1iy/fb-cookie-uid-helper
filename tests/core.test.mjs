import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CookieCore = require('../extension/lib/cookie-core.js');
const IdExtractor = require('../extension/lib/id-extractor.js');

// --- 1. CookieCore tests ---
{
  const header = 'c_user=100012345678901; xs=42%3Atoken%3A2%3A1890000000; datr=abc123; sb=xyz789; fr=0frtoken';
  const parsed = CookieCore.parseAny(header);
  assert.equal(parsed.format, 'header');
  assert.equal(parsed.items.length, 5);
  assert.equal(CookieCore.extractUidFromCookies(parsed.items), '100012345678901');

  // Round-trip Header -> Netscape -> JSON -> Header
  const netscape = CookieCore.formatOutput(parsed.items, 'netscape');
  assert.ok(netscape.includes('#HttpOnly_.facebook.com\tTRUE\t/\tTRUE\t0\txs\t'));
  const reparsedNet = CookieCore.parseAny(netscape);
  assert.equal(reparsedNet.format, 'netscape');
  assert.equal(reparsedNet.items.length, 5);
  assert.equal(reparsedNet.items.find((c) => c.name === 'xs').httpOnly, true);

  const jsonStr = CookieCore.formatOutput(reparsedNet.items, 'json', true);
  const reparsedJson = CookieCore.parseAny(jsonStr);
  assert.equal(reparsedJson.format, 'json');
  assert.equal(reparsedJson.items.length, 5);
  assert.equal(CookieCore.formatOutput(reparsedJson.items, 'header'), header);

  // Delimited account line extraction
  const accountLine = '100012345678901|pass123|2FAKEY|c_user=100012345678901; xs=tok; datr=dt';
  const parsedLine = CookieCore.parseAny(accountLine);
  assert.equal(parsedLine.format, 'header');
  assert.equal(parsedLine.items.length, 3);
  assert.equal(CookieCore.extractUidFromCookies(parsedLine.items), '100012345678901');

  // Broken JSON must return null (not fall back to header)
  assert.equal(CookieCore.parseAny('[{"name": "c_user"'), null);

  // Domain filter & expiry check
  const mixed = [
    CookieCore.normalizeItem({ name: 'c_user', value: '1000999', domain: '.facebook.com', expirationDate: 1999999999 }),
    CookieCore.normalizeItem({ name: 'old', value: '1', domain: '.facebook.com', expirationDate: 1000000000 }),
    CookieCore.normalizeItem({ name: 'ga', value: '2', domain: '.google.com', expirationDate: 1999999999 }),
  ];
  assert.equal(mixed.filter((c) => CookieCore.isFacebookDomain(c.domain)).length, 2);
  assert.equal(mixed.filter((c) => CookieCore.isExpired(c, 1800000000)).length, 1);
}

// --- 2. IdExtractor tests ---
{
  const r1 = IdExtractor.extractFromUrl('https://www.facebook.com/profile.php?id=100088899900011');
  assert.deepEqual(
    r1.map((x) => [x.type, x.id]),
    [['profile_uid', '100088899900011']]
  );

  const r2 = IdExtractor.extractFromUrl(
    'https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=298765432109876&business_id=456789012345678'
  );
  assert.deepEqual(
    r2.map((x) => [x.type, x.id]),
    [
      ['bm_id', '456789012345678'],
      ['ad_account_id', '298765432109876'],
    ]
  );

  const r3 = IdExtractor.extractFromUrl('https://www.facebook.com/pages/My-Shop/102938475610293');
  assert.deepEqual(
    r3.map((x) => [x.type, x.id]),
    [['page_id', '102938475610293']]
  );

  const r4 = IdExtractor.extractFromUrl('https://www.facebook.com/groups/556677889900112/posts/123');
  assert.deepEqual(
    r4.map((x) => [x.type, x.id]),
    [['group_id', '556677889900112']]
  );

  const html = `
    <meta property="al:ios:url" content="fb://page/?id=61550011223344">
    <script type="application/json">{"pageID":"61550011223344","delegate_page":{"id":"61550011223344"},"userID":"100011122233344","business_id":"99887766554433"}</script>
  `;
  const r5 = IdExtractor.extractFromText(html);
  assert.deepEqual(
    r5.map((x) => [x.type, x.id]),
    [
      ['page_id', '61550011223344'],
      ['profile_uid', '100011122233344'],
      ['bm_id', '99887766554433'],
    ]
  );

  // Deduplication across sources
  const merged = IdExtractor.mergeResults(
    [{ type: 'account_uid', id: '100011122233344', source: 'cookie:c_user' }],
    r5,
    [{ type: 'page_id', id: '61550011223344', source: 'url:page_id' }]
  );
  assert.equal(merged.length, 4);

  // Non-Facebook URL must return empty
  assert.deepEqual(IdExtractor.extractFromUrl('https://example.com/?id=123456789'), []);
}

console.log('[OK] All CookieCore and IdExtractor unit tests passed');
