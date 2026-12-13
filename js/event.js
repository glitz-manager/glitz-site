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
    var back = '<a class="btn small back" href="./#dates" id="ev-back"><i class="ti ti-arrow-left" aria-hidden="true"></i>' + esc(t('ev.back')) + '</a>';
    box.innerHTML = back + EV.detailHtml(d, t, lang, 'h1');
    document.getElementById('ev-back').addEventListener('click', function (e) {
      // came from our own site: go back to where the visitor was; otherwise open the dates section
      if (document.referrer && document.referrer.indexOf(location.origin) === 0 && history.length > 1) { e.preventDefault(); history.back(); }
    });
    var ld = { '@context': 'https://schema.org', '@type': 'Event', name: d.titre, startDate: d.date + (d.heure ? 'T' + d.heure : ''),
      location: { '@type': 'Place', name: d.lieu, address: d.adresse }, performer: { '@type': 'MusicGroup', name: 'GLITZ!' } };
    var sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
  }).catch(function () { box.innerHTML = '<p><a href="./#dates">' + esc(t('ev.notfound')) + '</a></p>'; });
})();
