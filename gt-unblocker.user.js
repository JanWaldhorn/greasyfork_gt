// ==UserScript==
// @name         GT+ Unblocker (fixed)
// @namespace    local.gt-reader
// @version      1.0.3
// @description  Shows the full Göttinger Tageblatt article text from Fusion.globalContent (with dark mode)
// @author       Jan Waldhorn (based on "Paywall Unblocker v2 updated" by hazuser)
// @license      MIT
// @homepageURL  https://github.com/JanWaldhorn/greasyfork_gt
// @supportURL   https://github.com/JanWaldhorn/greasyfork_gt/issues
// @match        https://www.goettinger-tageblatt.de/*
// @downloadURL  https://raw.githubusercontent.com/JanWaldhorn/greasyfork_gt/refs/heads/main/gt-unblocker.user.js
// @updateURL    https://raw.githubusercontent.com/JanWaldhorn/greasyfork_gt/refs/heads/main/gt-unblocker.user.js
// @grant        GM_addStyle
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  // Set to false once it works and you no longer want the short status badge.
  var DEBUG = true;
  // Set to false if you want the normal light GT page instead of dark mode.
  var DARK = true;

  var css = [
    '[class^="ReadProgressstyled"],[class^="ArticleContentLoaderstyled__Gradient-"],',
    '[id^="piano-home-inline-"],[id^="piano-lightbox-article-"],',
    '[class^="Adstyled__AdWrapper-sc"],[class^="PianoBannerstyled__PianoBanner-sc"],',
    'article > svg,.OUTBRAIN,[id^="mad_m_incontent-"]{display:none!important;}',
    '[class^="HeaderWithNavBarstyled"]{position:relative!important;}',
    '.h2-pw{font-family:"DIN Next LT Pro",Arial,Roboto,sans-serif;font-weight:700;',
    'letter-spacing:-0.25px;font-size:22px;padding-bottom:4px;}',
    '.gt-badge{position:fixed;left:8px;bottom:8px;z-index:2147483647;background:#111;',
    'color:#fff;font:13px/1.35 sans-serif;padding:6px 10px;border-radius:6px;',
    'max-width:85vw;opacity:.92;}',
    'blockquote.gt-quote{margin:1em 0;padding-left:1em;border-left:3px solid #999;font-style:italic;}',
    // Dark mode for the whole GT page (inverts everything, then re-inverts media/badge):
    DARK ? 'html{filter:invert(1) hue-rotate(180deg) !important;}' : '',
    DARK ? 'img,video,iframe,svg,canvas,picture,.gt-badge{filter:invert(1) hue-rotate(180deg) !important;}' : ''
  ].join('');

  try {
    if (typeof GM_addStyle === 'function') GM_addStyle(css);
    else addStyleFallback();
  } catch (e) {
    addStyleFallback();
  }

  function addStyleFallback() {
    var s = document.createElement('style');
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  var badgeTimer = null;
  function badge(msg, sticky) {
    if (!DEBUG) return;
    try {
      var el = document.querySelector('.gt-badge');
      if (!el) {
        el = document.createElement('div');
        el.className = 'gt-badge';
        (document.body || document.documentElement).appendChild(el);
      }
      el.textContent = msg;
      if (badgeTimer) clearTimeout(badgeTimer);
      if (!sticky) badgeTimer = setTimeout(function () { try { el.remove(); } catch (e) {} }, 4000);
    } catch (e) {}
  }

  function attr(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function getData() {
    // Primary: parse the JSON embedded in #fusion-metadata (same data the original script uses).
    var meta = document.getElementById('fusion-metadata');
    if (meta) {
      var html = meta.textContent || meta.innerHTML || '';
      var parts = html.split(/;Fusion\.globalContent.*?=/);
      for (var i = 1; i < parts.length; i++) {
        try {
          var obj = JSON.parse(parts[i]);
          if (obj && obj.elements && obj.elements.length) return obj;
        } catch (e) {}
      }
    }
    // Fallback: the runtime object, if accessible.
    try {
      var w = (typeof unsafeWindow !== 'undefined' && unsafeWindow) || window;
      if (w.Fusion && w.Fusion.globalContent && w.Fusion.globalContent.elements) return w.Fusion.globalContent;
    } catch (e) {}
    return null;
  }

  function imageUrl(info) {
    if (!info) return '';
    if (info.src) return info.src;
    var auth = info.auth && (info.auth['1'] || Object.keys(info.auth).map(function (k) { return info.auth[k]; })[0]);
    if (info.id && info.fileExtension) {
      return '/resizer/v2/' + info.id + '.' + info.fileExtension +
        (auth ? '?auth=' + encodeURIComponent(auth) + '&width=1200' : '?width=1200');
    }
    return '';
  }

  var SKIP = { ad: 1, piano: 1, newsletterAd: 1, moreItems: 1 };

  function renderElement(e, cls) {
    if (!e || !e.type) return '';
    switch (e.type) {
      case 'text':
        return e.text ? '<p class="' + cls + '">' + e.text + '</p>' : '';
      case 'header':
        return e.text ? '<h2 class="h2-pw ' + cls + '">' + e.text + '</h2>' : '';
      case 'quote':
        var q = Array.isArray(e.elements) ? e.elements.join('<br>') : (e.text || '');
        if (!q) return '';
        return '<blockquote class="gt-quote ' + cls + '">' + q +
          (e.author ? '<footer>– ' + e.author + '</footer>' : '') + '</blockquote>';
      case 'list':
        var items = (e.list && e.list.items) || [];
        if (!items.length) return '';
        return '<ul>' + items.map(function (it) { return '<li>• ' + (it.text || '') + '</li>'; }).join('') + '</ul>';
      case 'image':
        var info = e.imageInfo || {};
        var src = imageUrl(info);
        if (!src) return '';
        return '<figure style="margin:1em 0">' +
          '<img alt="' + attr(info.alt || info.caption || '') + '" src="' + attr(src) + '" style="width:100%;height:auto">' +
          (info.caption || info.credit ? '<figcaption>' + (info.caption || '') +
            (info.credit ? ' <small>' + info.credit + '</small>' : '') + '</figcaption>' : '') +
          '</figure>';
      case 'oembed':
        return e.html ? '<div class="gt-embed">' + e.html + '</div>' : '';
      case 'rawHtml':
        return e.html || e.text || '';
      default:
        return e.text ? '<p class="' + cls + '">' + e.text + '</p>' : '';
    }
  }

  function unblock() {
    var paywall = document.querySelector('div.paywalledContent');
    if (!paywall) return false;

    // Already injected into this exact DOM node (and not wiped by a React re-render)?
    if (paywall.querySelector('.gt-marker')) {
      paywall.classList.remove('paywalledContent');
      return false;
    }

    var articleParagraph = paywall.querySelector('div > p') || paywall.querySelector('p');
    if (!articleParagraph) return false;

    var data = getData();
    if (!data) return false;

    var elements = data.elements.filter(function (e) { return e && !SKIP[e.type]; });
    var readAlso = elements.findIndex(function (e) { return typeof e.text === 'string' && e.text.indexOf('Lesen Sie auch') !== -1; });
    if (readAlso !== -1) elements.splice(readAlso, 2);
    // Remove the "Laden Sie sich jetzt hier kostenfrei unsere ...-App ... herunter" block, as the original did.
    for (var k = 0; k < 2; k++) {
      var appAd = elements.findIndex(function (e) {
        return typeof e.text === 'string' && /Laden Sie sich jetzt hier kostenfrei unsere .*-App.* herunter/.test(e.text);
      });
      if (appAd !== -1) elements.splice(appAd, 3);
    }

    var cls = articleParagraph.className || '';
    var html = '<span class="gt-marker" hidden></span><p class="' + attr(cls) + '">' + articleParagraph.innerHTML + '</p>';
    html += elements.map(function (e) { return renderElement(e, cls); }).join('');

    paywall.classList.remove('paywalledContent');
    paywall.innerHTML = html;

    paywall.querySelectorAll('*').forEach(function (el) {
      if (el.tagName !== 'IMG') el.style.height = 'auto';
    });
    paywall.querySelectorAll('li').forEach(function (el) {
      el.style.fontSize = '17px';
      el.style.marginBottom = '0.5em';
    });
    paywall.querySelectorAll('li > a').forEach(function (el) {
      el.style.color = 'green';
      el.style.textDecoration = 'underline';
    });

    badge('GT+ entsperrt (' + elements.length + ' Absätze)');
    console.log('[GT+] unlocked', elements.length, 'blocks');
    return true;
  }

  // GT leaves a 1300px-tall animated "Loading..." skeleton below the article when the
  // paywall is bypassed. Remove it (and its wrapper) so "Verwandte Themen" follows directly.
  function removeSkeletons() {
    var svgs = document.querySelectorAll('svg[role="img"]');
    for (var i = 0; i < svgs.length; i++) {
      var svg = svgs[i];
      var title = svg.querySelector('title');
      if (!title || !/^loading/i.test(title.textContent || '')) continue;
      var parent = svg.parentElement;
      if (parent && parent.tagName === 'DIV' && parent.closest('article') && parent.children.length <= 2) {
        var allLoader = true;
        for (var j = 0; j < parent.children.length; j++) {
          var c = parent.children[j];
          if (c !== svg && !/ArticleContentLoaderstyled__Gradient/.test(c.className || '')) {
            allLoader = false;
            break;
          }
        }
        if (allLoader) {
          parent.remove();
          continue;
        }
      }
      svg.remove();
    }
  }

  var unlockedOnce = false;
  function tick() {
    try {
      if (unblock()) unlockedOnce = true;
      removeSkeletons();
    } catch (err) {
      badge('GT-Fehler: ' + (err && err.message ? err.message : err), true);
      try { console.error('[GT+]', err); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tick, { once: true });
  } else {
    tick();
  }
  // Keep checking; covers delayed rendering / client-side navigation / re-renders.
  setInterval(tick, 300);

  // If nothing happened after 3 seconds, tell the user why (only in DEBUG mode).
  setTimeout(function () {
    if (!DEBUG || unlockedOnce) return;
    // Only diagnose on article pages, not on the homepage / section pages.
    if (!/\.html$/.test(location.pathname)) return;
    var paywall = document.querySelector('div.paywalledContent');
    if (!paywall) {
      badge('GT: Skript läuft, aber kein div.paywalledContent gefunden (Artikel schon frei oder anderes Seitenlayout?)', true);
    } else if (!getData()) {
      badge('GT: paywalledContent gefunden, aber Fusion.globalContent fehlt', true);
    } else if (!(paywall.querySelector('div > p') || paywall.querySelector('p'))) {
      badge('GT: paywalledContent gefunden, aber kein Einleitungsabsatz', true);
    } else {
      badge('GT: paywalledContent + Daten gefunden, Einbau fehlgeschlagen', true);
    }
  }, 3000);
})();
