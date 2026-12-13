// Shared helpers for concert dates (used by the home page and event.html).
window.GLITZ_EV = (function () {
  function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50); }
  function id(d) { return d.date + '-' + slug(d.titre); }
  function safeUrl(u) { return /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''; }
  function mapsUrl(d) { var q = [d.lieu, d.adresse].filter(Boolean).join(', '); return d.adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) : ''; }
  function hasDetails(d) { return !!(d.heure || d.adresse || safeUrl(d.billets) || safeUrl(d.site) || d.infos); }
  function getJSON(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadDates(base) {
    base = base || '';
    var cfg = window.GLITZ_CONFIG || {};
    var local = function () { return getJSON(base + 'data/dates.json'); };
    if (!cfg.dataUrl) return local();
    return getJSON(cfg.dataUrl).then(function (d) { if (!d || !Array.isArray(d.dates)) throw new Error('bad'); return d.dates; }).catch(local);
  }
  return { id: id, safeUrl: safeUrl, mapsUrl: mapsUrl, hasDetails: hasDetails, loadDates: loadDates };
})();
