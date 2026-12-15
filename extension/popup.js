/* FB Cookie & UID Helper — Popup UI controller (100% local, zero network calls) */
(() => {
  'use strict';

  const { CORE_KEYS, parseAny, isFacebookDomain, isExpired, extractUidFromCookies, formatOutput } = window.CookieCore;
  const { extractFromUrl, extractFromText, mergeResults } = window.IdExtractor;

  const DEMO_COOKIE =
    'c_user=100000000000001; xs=42%3AdemoSessionTokenSample%3A2%3A1790000000%3A-1%3A-1; datr=demoDatrTokenSample0001; sb=demoSbTokenSample0001; fr=0demoFrToken.AWdemoSample.1790000000';

  const I18N = {
    en: {
      tagline: '100% local · Zero network calls',
      tab_cookie: 'Cookie Converter',
      tab_id: 'UID & Page ID',
      read_tab_cookies: 'Read Current FB Tab',
      sample: 'Sample',
      clear: 'Clear',
      input_label: 'Input (JSON / Netscape / Header)',
      input_placeholder: 'Paste JSON, Netscape cookies.txt, or Cookie header string, or click Read Current FB Tab...',
      opt_only_fb: 'FB domains only',
      opt_skip_expired: 'Skip expired',
      opt_compact: 'Minify JSON',
      output_label: 'Converted Output',
      copy: 'Copy',
      copied: 'Copied',
      copy_output: 'Copy Output',
      download: 'Download',
      inspect_tab: 'Inspect Current FB Tab',
      id_input_label: 'Or paste Facebook URL / Page HTML / Cookie',
      id_placeholder: 'https://www.facebook.com/profile.php?id=1000... or Business / Ads Manager URL',
      id_empty: 'Click Inspect Current FB Tab on any Facebook page, or paste a Facebook URL / snippet above.',
      foot_note: 'Free · MIT Open Source · Offline',
      link_cookie: 'Web Converter',
      link_uid: 'UID Checker',
      link_2fa: '2FA Tool',
      detected: 'Detected: {format}',
      fmt_json: 'JSON',
      fmt_netscape: 'Netscape',
      fmt_header: 'Header',
      stats: '{kept} / {total} cookies',
      diag_summary: '{count} parsed ({expired} expired)',
      expired_badge: '{n} expired',
      invalid_cookie: 'Could not recognize JSON, Netscape, or Header cookie format.',
      empty_filtered: 'No cookies left after filtering. Try turning off FB domains only or Skip expired.',
      multi_accounts: 'Detected {n} accounts; showing the first one.',
      not_fb_tab: 'Current tab is not a facebook.com page. Open Facebook first, or paste cookies below.',
      no_cookies_found: 'No Facebook cookies found in this browser profile.',
      read_ok: 'Loaded {n} cookies locally from current Facebook tab.',
      read_err: 'Unable to read tab cookies: {err}',
      host_perm_denied: 'Permission for facebook.com was not granted. Allow access or paste cookies below offline.',
      inspect_not_fb: 'Current tab is not facebook.com. Open any Facebook profile/Page/BM, or paste a URL below.',
      inspect_ok: 'Found {n} ID(s) locally on current page.',
      inspect_none: 'No numeric UID / Page ID / BM ID found on this page.',
      id_types: {
        account_uid: 'Account UID (c_user)',
        profile_uid: 'Profile UID',
        page_id: 'Page ID',
        bm_id: 'Business Manager ID',
        ad_account_id: 'Ad Account ID',
        group_id: 'Group ID',
      },
      urls: {
        cookie: 'https://www.wuyookuajing.com/en/tools/cookie-converter/',
        uid: 'https://www.wuyookuajing.com/en/tools/facebook-check/',
        tfa: 'https://www.wuyookuajing.com/en/tools/2fa/',
      },
    },
    zh: {
      tagline: '100% 本地运行 · 零联网请求',
      tab_cookie: 'Cookie 转换',
      tab_id: '查 UID / Page ID',
      read_tab_cookies: '读取当前 FB 标签页',
      sample: '示例',
      clear: '清空',
      input_label: '输入（JSON / Netscape / Header）',
      input_placeholder: '粘贴 JSON、Netscape cookies.txt 或 Header 字符串，或点上方读取当前 FB 标签页…',
      opt_only_fb: '仅保留 FB 域名',
      opt_skip_expired: '跳过已过期',
      opt_compact: '压缩 JSON',
      output_label: '转换结果',
      copy: '复制',
      copied: '已复制',
      copy_output: '复制结果',
      download: '下载文件',
      inspect_tab: '提取当前 FB 页面 ID',
      id_input_label: '或粘贴 Facebook 网址 / 页面源码 / Cookie',
      id_placeholder: 'https://www.facebook.com/profile.php?id=1000... 或 BM / 广告管理后台网址',
      id_empty: '在任意 Facebook 页面点上方按钮一键提取，或直接粘贴网址 / Cookie 离线解析。',
      foot_note: '免费 · MIT 开源 · 纯离线',
      link_cookie: '网页版转换',
      link_uid: 'UID 检活工具',
      link_2fa: '2FA 验证码',
      detected: '已识别：{format}',
      fmt_json: 'JSON',
      fmt_netscape: 'Netscape',
      fmt_header: 'Header',
      stats: '保留 {kept} / {total} 条',
      diag_summary: '解析 {count} 条（过期 {expired} 条）',
      expired_badge: '{n} 条已过期',
      invalid_cookie: '无法识别为 JSON、Netscape 或 Cookie Header 格式，请检查粘贴内容。',
      empty_filtered: '过滤后没有剩余 Cookie，可取消勾选「仅保留 FB 域名」或「跳过已过期」。',
      multi_accounts: '检测到 {n} 个账号，当前展示第 1 个。',
      not_fb_tab: '当前标签页不是 facebook.com，请先切到 Facebook 页面，或直接在下方粘贴离线转换。',
      no_cookies_found: '当前浏览器配置中未读到 Facebook Cookie。',
      read_ok: '已在本地读取当前 Facebook 标签页共 {n} 条 Cookie。',
      read_err: '读取失败：{err}',
      host_perm_denied: '未授予 facebook.com 页面权限；你可以允许权限，或直接在下方粘贴离线解析。',
      inspect_not_fb: '当前标签页不是 facebook.com，请打开主页/个号/BM 页面，或在下方粘贴网址解析。',
      inspect_ok: '已在当前页面本地提取到 {n} 个 ID。',
      inspect_none: '当前页面未匹配到数字 UID、Page ID 或 BM ID。',
      id_types: {
        account_uid: '登录账号 UID (c_user)',
        profile_uid: '个人号 UID',
        page_id: '公共主页 Page ID',
        bm_id: '商务管理平台 BM ID',
        ad_account_id: '广告账户 ID (act)',
        group_id: '小组 Group ID',
      },
      urls: {
        cookie: 'https://www.wuyookuajing.com/zh/tools/cookie-converter/',
        uid: 'https://www.wuyookuajing.com/zh/tools/facebook-check/',
        tfa: 'https://www.wuyookuajing.com/zh/tools/2fa/',
      },
    },
  };

  let lang = 'en';
  try {
    const saved = localStorage.getItem('fb_helper_lang');
    if (saved === 'en' || saved === 'zh') {
      lang = saved;
    } else if (navigator.language && navigator.language.toLowerCase().startsWith('zh')) {
      lang = 'zh';
    }
  } catch {
    lang = 'en';
  }

  let targetFormat = 'json';
  let currentUid = '';
  let lastExtractedIds = [];

  const $ = (id) => document.getElementById(id);
  const cookieInput = $('cookie-input');
  const cookieOutput = $('cookie-output');
  const cookieMsg = $('cookie-msg');
  const cookieDetected = $('cookie-detected');
  const cookieStats = $('cookie-stats');
  const cookieDiag = $('cookie-diag');
  const cookieSummary = $('cookie-summary');
  const cookieUidRow = $('cookie-uid-row');
  const cookieUidEl = $('cookie-uid');
  const cookiePills = $('cookie-pills');
  const chkOnlyFb = $('chk-only-fb');
  const chkSkipExpired = $('chk-skip-expired');
  const chkCompact = $('chk-compact');
  const btnCopyOut = $('btn-copy-out');
  const btnDownload = $('btn-download');
  const btnCopyUid = $('btn-copy-uid');

  const idInput = $('id-input');
  const idMsg = $('id-msg');
  const idResults = $('id-results');
  const idEmpty = $('id-empty');

  const t = (key, vars = {}) => {
    let text = I18N[lang][key] || I18N.en[key] || key;
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
    return text;
  };

  function setMsg(el, text, isError = false) {
    el.textContent = text || '';
    el.classList.toggle('is-error', Boolean(text && isError));
  }

  async function copyText(str) {
    try {
      await navigator.clipboard.writeText(str);
      return true;
    } catch {
      return false;
    }
  }

  function applyLang() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lang === lang);
    });
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    $('link-cookie').href = I18N[lang].urls.cookie;
    $('link-uid').href = I18N[lang].urls.uid;
    $('link-2fa').href = I18N[lang].urls.tfa;
    renderCookie();
    renderIds(lastExtractedIds);
  }

  function renderCookie() {
    const raw = cookieInput.value;
    if (!raw.trim()) {
      cookieOutput.value = '';
      cookieDetected.textContent = '';
      cookieStats.textContent = '';
      cookieDiag.hidden = true;
      cookieUidRow.hidden = true;
      currentUid = '';
      btnCopyOut.disabled = true;
      btnDownload.disabled = true;
      return;
    }

    const parsed = parseAny(raw);
    if (!parsed) {
      cookieOutput.value = '';
      cookieDetected.textContent = '';
      cookieStats.textContent = '';
      cookieDiag.hidden = true;
      cookieUidRow.hidden = true;
      currentUid = '';
      btnCopyOut.disabled = true;
      btnDownload.disabled = true;
      setMsg(cookieMsg, t('invalid_cookie'), true);
      return;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const total = parsed.items.length;
    const expiredAll = parsed.items.filter((c) => isExpired(c, nowSec)).length;
    let filtered = parsed.items.slice();
    if (chkOnlyFb.checked) filtered = filtered.filter((c) => isFacebookDomain(c.domain));
    if (chkSkipExpired.checked) filtered = filtered.filter((c) => !isExpired(c, nowSec));

    const fmtLabel = t(`fmt_${parsed.format}`);
    cookieDetected.textContent = t('detected', { format: fmtLabel });
    cookieStats.textContent = t('stats', { kept: filtered.length, total });

    cookieDiag.hidden = false;
    cookieSummary.textContent = t('diag_summary', { count: total, expired: expiredAll });

    currentUid = extractUidFromCookies(filtered);
    if (currentUid) {
      cookieUidEl.textContent = currentUid;
      cookieUidRow.hidden = false;
    } else {
      cookieUidRow.hidden = true;
    }

    const names = new Set(filtered.map((c) => c.name));
    cookiePills.replaceChildren();
    for (const key of CORE_KEYS) {
      const span = document.createElement('span');
      const has = names.has(key);
      span.className = `pill ${has ? 'is-ok' : ''}`;
      span.textContent = `${has ? '✓' : '·'} ${key}`;
      cookiePills.append(span);
    }
    if (expiredAll > 0) {
      const warn = document.createElement('span');
      warn.className = 'pill is-warn';
      warn.textContent = t('expired_badge', { n: expiredAll });
      cookiePills.append(warn);
    }

    const result = formatOutput(filtered, targetFormat, chkCompact.checked);
    cookieOutput.value = result;
    btnCopyOut.disabled = !result;
    btnDownload.disabled = !result;

    if (!filtered.length) {
      setMsg(cookieMsg, t('empty_filtered'), true);
    } else if (parsed.accounts > 1) {
      setMsg(cookieMsg, t('multi_accounts', { n: parsed.accounts }), true);
    }
  }

  function renderIds(items) {
    lastExtractedIds = items || [];
    idResults.replaceChildren();
    idEmpty.hidden = lastExtractedIds.length > 0;
    const typeLabels = I18N[lang].id_types;

    for (const item of lastExtractedIds) {
      const card = document.createElement('div');
      card.className = 'id-card';

      const meta = document.createElement('div');
      meta.className = 'id-meta';

      const typeRow = document.createElement('div');
      typeRow.className = 'id-type-row';

      const badge = document.createElement('span');
      badge.className = 'id-badge';
      badge.textContent = typeLabels[item.type] || item.type;

      const src = document.createElement('span');
      src.className = 'id-source';
      src.textContent = item.source;

      typeRow.append(badge, src);

      const num = document.createElement('code');
      num.className = 'id-num';
      num.textContent = item.id;

      meta.append(typeRow, num);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn-mini';
      copyBtn.textContent = t('copy');
      copyBtn.addEventListener('click', async () => {
        if (await copyText(item.id)) {
          copyBtn.textContent = t('copied');
          setTimeout(() => {
            copyBtn.textContent = t('copy');
          }, 1200);
        }
      });

      card.append(meta, copyBtn);
      idResults.append(card);
    }
  }

  const extApi = typeof browser !== 'undefined' ? browser : typeof chrome !== 'undefined' ? chrome : null;
  const FB_HOST_PERM = { origins: ['https://*.facebook.com/*'] };
  let hasFbHostPerm = true;

  async function refreshHostPermState() {
    if (!extApi || !extApi.permissions || typeof extApi.permissions.contains !== 'function') return;
    try {
      hasFbHostPerm = Boolean(await extApi.permissions.contains(FB_HOST_PERM));
    } catch {
      hasFbHostPerm = true;
    }
  }

  async function ensureFbHostPermFromGesture() {
    if (hasFbHostPerm || !extApi || !extApi.permissions || typeof extApi.permissions.request !== 'function') {
      return true;
    }
    try {
      const granted = await extApi.permissions.request(FB_HOST_PERM);
      hasFbHostPerm = Boolean(granted);
      return hasFbHostPerm;
    } catch {
      return false;
    }
  }

  async function getActiveFacebookTab() {
    if (!extApi || !extApi.tabs) return null;
    const tabs = await extApi.tabs.query({ active: true, currentWindow: true });
    const tab = tabs && tabs[0];
    if (!tab || !tab.url) return null;
    try {
      const u = new URL(tab.url);
      if (/(?:^|\.)facebook\.com$/i.test(u.hostname)) return tab;
    } catch {
      return null;
    }
    return null;
  }

  async function readFacebookCookies(tab) {
    if (!extApi || !extApi.cookies) return [];
    const store = await extApi.cookies.getAll({ url: tab.url });
    return store || [];
  }

  $('btn-read-cookies').addEventListener('click', async () => {
    setMsg(cookieMsg, '');
    if (!(await ensureFbHostPermFromGesture())) {
      setMsg(cookieMsg, t('host_perm_denied'), true);
      return;
    }
    const tab = await getActiveFacebookTab();
    if (!tab) {
      setMsg(cookieMsg, t('not_fb_tab'), true);
      return;
    }
    try {
      const cookies = await readFacebookCookies(tab);
      if (!cookies.length) {
        setMsg(cookieMsg, t('no_cookies_found'), true);
        return;
      }
      cookieInput.value = JSON.stringify(cookies, null, 2);
      renderCookie();
      setMsg(cookieMsg, t('read_ok', { n: cookies.length }), false);
    } catch (err) {
      setMsg(cookieMsg, t('read_err', { err: err?.message || String(err) }), true);
    }
  });

  $('btn-sample').addEventListener('click', () => {
    setMsg(cookieMsg, '');
    cookieInput.value = DEMO_COOKIE;
    renderCookie();
  });

  $('btn-clear').addEventListener('click', () => {
    setMsg(cookieMsg, '');
    cookieInput.value = '';
    renderCookie();
    cookieInput.focus();
  });

  cookieInput.addEventListener('input', () => {
    setMsg(cookieMsg, '');
    renderCookie();
  });

  [chkOnlyFb, chkSkipExpired, chkCompact].forEach((el) => el.addEventListener('change', renderCookie));

  document.querySelectorAll('[data-format]').forEach((btn) => {
    btn.addEventListener('click', () => {
      targetFormat = btn.dataset.format;
      document.querySelectorAll('[data-format]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCookie();
    });
  });

  btnCopyOut.addEventListener('click', async () => {
    if (!cookieOutput.value) return;
    if (await copyText(cookieOutput.value)) {
      btnCopyOut.textContent = t('copied');
      setTimeout(() => {
        btnCopyOut.textContent = t('copy_output');
      }, 1300);
    }
  });

  btnCopyUid.addEventListener('click', async () => {
    if (!currentUid) return;
    if (await copyText(currentUid)) {
      btnCopyUid.textContent = t('copied');
      setTimeout(() => {
        btnCopyUid.textContent = t('copy');
      }, 1300);
    }
  });

  btnDownload.addEventListener('click', () => {
    if (!cookieOutput.value) return;
    const ext = targetFormat === 'json' ? 'json' : 'txt';
    const mime = targetFormat === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([cookieOutput.value], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `facebook-cookies.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Tab 2: Inspect active FB tab (on-demand read-only scripting) or parse pasted URL/HTML/Cookie
  function inspectDomOnPage() {
    const snippets = [];
    const metas = document.querySelectorAll('meta[property="al:ios:url"], meta[property="al:android:url"], meta[property="og:url"]');
    metas.forEach((m) => {
      const c = m.getAttribute('content');
      if (c) snippets.push(c);
    });
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon && canon.getAttribute('href')) snippets.push(canon.getAttribute('href'));

    const scripts = document.querySelectorAll('script[type="application/json"], script:not([src])');
    let scanned = 0;
    for (const s of scripts) {
      const txt = s.textContent || '';
      if (!txt || txt.length > 600000) continue;
      if (/(?:pageID|delegate_page|associated_page_id|selectedID|entity_id|business_id|ad_account_id|userID)/.test(txt)) {
        const matches = txt.match(
          /"(?:pageID|associated_page_id|selectedID|entity_id|business_id|ad_account_id|userID)"\s*:\s*"(?:act_)?\d{5,30}"|"delegate_page"\s*:\s*\{[^{}]*"id"\s*:\s*"\d{5,30}"/g
        );
        if (matches) snippets.push(matches.slice(0, 12).join('\n'));
      }
      scanned += 1;
      if (scanned >= 80) break;
    }
    return snippets.join('\n');
  }

  $('btn-inspect-tab').addEventListener('click', async () => {
    setMsg(idMsg, '');
    if (!(await ensureFbHostPermFromGesture())) {
      setMsg(idMsg, t('host_perm_denied'), true);
      return;
    }
    const tab = await getActiveFacebookTab();
    if (!tab) {
      setMsg(idMsg, t('inspect_not_fb'), true);
      return;
    }
    try {
      const fromUrl = extractFromUrl(tab.url);
      const cookies = await readFacebookCookies(tab);
      const cUserUid = extractUidFromCookies(cookies);
      const fromCookie = cUserUid ? [{ type: 'account_uid', id: cUserUid, source: 'cookie:c_user' }] : [];

      let fromDom = [];
      if (extApi && extApi.scripting && tab.id) {
        const res = await extApi.scripting.executeScript({
          target: { tabId: tab.id },
          func: inspectDomOnPage,
        });
        const domSnippet = res && res[0] && typeof res[0].result === 'string' ? res[0].result : '';
        fromDom = extractFromText(domSnippet);
      }

      const merged = mergeResults(fromCookie, fromUrl, fromDom);
      renderIds(merged);
      if (merged.length) {
        setMsg(idMsg, t('inspect_ok', { n: merged.length }), false);
      } else {
        setMsg(idMsg, t('inspect_none'), true);
      }
    } catch (err) {
      setMsg(idMsg, t('read_err', { err: err?.message || String(err) }), true);
    }
  });

  idInput.addEventListener('input', () => {
    setMsg(idMsg, '');
    const raw = idInput.value.trim();
    if (!raw) {
      renderIds([]);
      return;
    }
    const merged = mergeResults(extractFromUrl(raw), extractFromText(raw));
    renderIds(merged);
  });

  $('btn-id-clear').addEventListener('click', () => {
    setMsg(idMsg, '');
    idInput.value = '';
    renderIds([]);
    idInput.focus();
  });

  // Tabs & language switching
  document.querySelectorAll('[data-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const target = tabBtn.dataset.tab;
      document.querySelectorAll('[data-tab]').forEach((b) => {
        const active = b === tabBtn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('[data-panel]').forEach((p) => {
        p.hidden = p.dataset.panel !== target;
      });
    });
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      lang = btn.dataset.lang;
      try {
        localStorage.setItem('fb_helper_lang', lang);
      } catch {
        // Ignore storage errors in restricted contexts
      }
      applyLang();
    });
  });

  refreshHostPermState();
  applyLang();
})();
