// Shared helpers for concert dates (used by the home page and event.html).
window.GLITZ_EV = (function () {
  function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50); }
  function id(d) { return d.date + '-' + slug(d.titre); }
  function safeUrl(u) { return /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''; }
  function mapsUrl(d) { var q = [d.lieu, d.adresse].filter(Boolean).join(', '); return d.adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) : ''; }
  function hasDetails(d) { return !!(d.heure || d.adresse || safeUrl(d.billets) || safeUrl(d.site) || d.infos); }
  function getJSON(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  // --- Google Sheet published as CSV (File > Share > Publish to web) ---
  function parseCsv(t) {
    var rows = [], row = [], f = '', q = false, i, c;
    t = String(t || '').replace(/^\uFEFF/, '');
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function key(h) { return slug(h).replace(/-/g, ''); }
  var COLS = { date: 'date', heure: 'heure', titre: 'titre', lieu: 'lieu', adresse: 'adresse', billets: 'billets', site: 'site', infos: 'infos' };
  function normDate(s) {
    s = String(s || '').trim(); var m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/.exec(s))) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return '';
  }
  function normTime(s) { var m = /^(\d{1,2})[:hH.](\d{2})/.exec(String(s || '').trim()); return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : String(s || '').trim(); }
  function csvToDates(t) {
    var rows = parseCsv(t); if (rows.length < 2) return [];
    var head = rows[0].map(function (h) { return COLS[key(h)] || ''; });
    return rows.slice(1).map(function (r) {
      var d = {}; head.forEach(function (k, i) { if (k) d[k] = String(r[i] || '').trim(); });
      d.date = normDate(d.date); d.heure = normTime(d.heure); return d;
    }).filter(function (d) { return d.date && d.titre; });
  }
  function loadCsv(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { var d = csvToDates(t); if (!d.length) throw new Error('empty sheet'); return d; });
  }
  function loadDates(base) {
    base = base || '';
    var cfg = window.GLITZ_CONFIG || {};
    var local = function () { return getJSON(base + 'data/dates.json'); };
    if (cfg.datesCsv) return loadCsv(cfg.datesCsv).catch(local);
    if (!cfg.dataUrl) return local();
    return getJSON(cfg.dataUrl).then(function (d) { if (!d || !Array.isArray(d.dates)) throw new Error('bad'); return d.dates; }).catch(local);
  }
  var LOCALES = { fr: 'fr-BE', en: 'en-GB', nl: 'nl-BE' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Title + when/where/info + buttons; tag = 'h1' on the event page, 'h3' in the pop-up.
  function detailHtml(d, t, lang, tag) {
    tag = tag || 'h1';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d.date), dt = new Date(+m[1], m[2] - 1, +m[3]);
    var when = dt.toLocaleDateString(LOCALES[lang] || 'fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (d.heure ? ' · ' + d.heure : '');
    var tk = safeUrl(d.billets), map = mapsUrl(d), web = safeUrl(d.site);
    return '<' + tag + ' class="ev-title">' + esc(d.titre) + '</' + tag + '><dl class="ev-dl">' +
      '<dt>' + esc(t('ev.when')) + '</dt><dd>' + esc(when) + '</dd>' +
      ((d.lieu || d.adresse) ? '<dt>' + esc(t('ev.where')) + '</dt><dd>' + esc(d.lieu) + (d.adresse ? '<br>' + esc(d.adresse) : '') + '</dd>' : '') +
      (d.infos ? '<dt>' + esc(t('ev.infos')) + '</dt><dd>' + esc(d.infos) + '</dd>' : '') + '</dl><div class="ctas ev-ctas">' +
      (tk ? '<a class="btn main" href="' + esc(tk) + '" target="_blank" rel="noopener"><i class="ti ti-ticket" aria-hidden="true"></i>' + esc(t('ev.tickets')) + '</a>' : '') +
      (map ? '<a class="btn" href="' + esc(map) + '" target="_blank" rel="noopener"><i class="ti ti-map-pin" aria-hidden="true"></i>' + esc(t('ev.map')) + '</a>' : '') +
      (web ? '<a class="btn" href="' + esc(web) + '" target="_blank" rel="noopener"><i class="ti ti-world" aria-hidden="true"></i>' + esc(t('ev.site')) + '</a>' : '') + '</div>';
  }
  return { detailHtml: detailHtml, id: id, safeUrl: safeUrl, mapsUrl: mapsUrl, hasDetails: hasDetails, loadDates: loadDates, csvToDates: csvToDates };
})();
