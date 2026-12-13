// Landing page of one concert: event.html?e=<id>. Reads the same data as the home page.
(function () {
  'use strict';
  var I18N = window.GLITZ_I18N, EV = window.GLITZ_EV;
  var LOCALES = { fr: 'fr-BE', en: 'en-GB', nl: 'nl-BE' };
  var lang = 'fr';
  try { var s = localStorage.getItem('glitz-lang'); if (s && I18N[s]) lang = s; } catch (e) {}
  var q = new URLSearchParams(location.search).get('lang'); if (q && I18N[q]) lang = q;
  document.documentElement.lang = lang;
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.fr[k] || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
  var box = document.getElementById('ev'), id = new URLSearchParams(location.search).get('e');
  EV.loadDates('').then(function (dates) {
    var d = (dates || []).filter(function (x) { return EV.id(x) === id; })[0];
    if (!d) { box.innerHTML = '<p><a href="./#dates">' + esc(t('ev.notfound')) + '</a></p>'; return; }
    document.title = 'GLITZ! · ' + d.titre;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d.date), dt = new Date(+m[1], m[2] - 1, +m[3]);
    var when = dt.toLocaleDateString(LOCALES[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (d.heure ? ' · ' + d.heure : '');
    var tk = EV.safeUrl(d.billets), map = EV.mapsUrl(d), web = EV.safeUrl(d.site);
    var html = '<a class="back" href="./#dates"><i class="ti ti-arrow-left" aria-hidden="true"></i>' + esc(t('ev.back')) + '</a>' +
      '<h1>' + esc(d.titre) + '</h1><dl>' +
      '<dt>' + esc(t('ev.when')) + '</dt><dd>' + esc(when) + '</dd>' +
      ((d.lieu || d.adresse) ? '<dt>' + esc(t('ev.where')) + '</dt><dd>' + esc(d.lieu) + (d.adresse ? '<br>' + esc(d.adresse) : '') + '</dd>' : '') +
      (d.infos ? '<dt>' + esc(t('ev.infos')) + '</dt><dd>' + esc(d.infos) + '</dd>' : '') + '</dl><div class="ctas">' +
      (tk ? '<a class="btn main" href="' + esc(tk) + '" target="_blank" rel="noopener"><i class="ti ti-ticket" aria-hidden="true"></i>' + esc(t('ev.tickets')) + '</a>' : '') +
      (map ? '<a class="btn" href="' + esc(map) + '" target="_blank" rel="noopener"><i class="ti ti-map-pin" aria-hidden="true"></i>' + esc(t('ev.map')) + '</a>' : '') +
      (web ? '<a class="btn" href="' + esc(web) + '" target="_blank" rel="noopener"><i class="ti ti-world" aria-hidden="true"></i>' + esc(t('ev.site')) + '</a>' : '') + '</div>';
    box.innerHTML = html;
    var ld = { '@context': 'https://schema.org', '@type': 'Event', name: d.titre, startDate: d.date + (d.heure ? 'T' + d.heure : ''),
      location: { '@type': 'Place', name: d.lieu, address: d.adresse }, performer: { '@type': 'MusicGroup', name: 'GLITZ!' } };
    var sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
  }).catch(function () { box.innerHTML = '<p><a href="./#dates">' + esc(t('ev.notfound')) + '</a></p>'; });
})();
