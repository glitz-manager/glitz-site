(function () {
  'use strict';
  var I18N = window.GLITZ_I18N, CFG = window.GLITZ_CONFIG || {};
  var LOCALES = { fr: 'fr-BE', en: 'en-GB', nl: 'nl-BE' };
  var lang = 'fr', data = { dates: [], photos: [] }, pastState = { shown: 0, more: 0 };

  // ---------- language ----------
  function pickLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q && I18N[q]) return q;
    try { var s = localStorage.getItem('glitz-lang'); if (s && I18N[s]) return s; } catch (e) {}
    return 'fr';
  }
  function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.fr[key] || ''; }
  function applyLang(l) {
    lang = l; document.documentElement.lang = l;
    try { localStorage.setItem('glitz-lang', l); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(function (el) { var v = t(el.dataset.i18n); if (v) el.textContent = v; });
    document.querySelectorAll('[data-i18n-label]').forEach(function (el) { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    document.querySelectorAll('.langs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l); });
    document.querySelectorAll('.track').forEach(function (tr) { setState(tr, tr.classList.contains('playing')); });
    renderDates();
  }
  document.querySelectorAll('.langs button').forEach(function (b) { b.addEventListener('click', function () { applyLang(b.dataset.lang); }); });

  // ---------- menu ----------
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  burger.addEventListener('click', function () { var o = !menu.classList.contains('open'); menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });

  // ---------- data ----------
  function getJSON(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadLocal() {
    return Promise.all([getJSON('data/dates.json'), getJSON('data/galerie.json')]).then(function (r) { return { dates: r[0], photos: r[1] }; });
  }
  function load() {
    if (CFG.datesCsv) return Promise.all([window.GLITZ_EV.loadDates(''), getJSON('data/galerie.json')]).then(function (r) { return { dates: r[0], photos: r[1] }; });
    if (!CFG.dataUrl) return loadLocal();
    return getJSON(CFG.dataUrl).then(function (d) {
      if (!d || !Array.isArray(d.dates)) throw new Error('bad data');
      if (!d.photos || !d.photos.length) return loadLocal().then(function (l) { d.photos = l.photos; return d; });
      return d;
    }).catch(function () { return loadLocal(); });
  }

  // ---------- dates ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function safeUrl(u) { return /^https:\/\//i.test(u || '') ? u : ''; }
  function item(d, upcoming) {
    var EV = window.GLITZ_EV;
    var dt = parseDate(d.date), loc = LOCALES[lang];
    var day = dt.getDate(), mon = dt.toLocaleDateString(loc, { month: 'short' }).replace('.', ''), yr = dt.getFullYear();
    var wd = dt.toLocaleDateString(loc, { weekday: 'long' });
    var place = [d.lieu, d.adresse].filter(Boolean).join(' · ');
    var acts = '';
    if (upcoming) {
      var tk = EV.safeUrl(d.billets), map = EV.mapsUrl(d), web = EV.safeUrl(d.site);
      if (tk) acts += '<a class="ico" href="' + esc(tk) + '" target="_blank" rel="noopener" title="' + esc(t('dates.tickets')) + '" aria-label="' + esc(t('dates.tickets')) + '"><i class="ti ti-ticket" aria-hidden="true"></i></a>';
      if (map) acts += '<a class="ico" href="' + esc(map) + '" target="_blank" rel="noopener" title="' + esc(t('dates.map')) + '" aria-label="' + esc(t('dates.map')) + '"><i class="ti ti-map-pin" aria-hidden="true"></i></a>';
      if (web) acts += '<a class="ico" href="' + esc(web) + '" target="_blank" rel="noopener" title="' + esc(t('dates.site')) + '" aria-label="' + esc(t('dates.site')) + '"><i class="ti ti-world" aria-hidden="true"></i></a>';
      if (EV.hasDetails(d)) acts += '<a class="btn small det" data-ev="' + esc(EV.id(d)) + '" aria-expanded="false" href="event.html?e=' + encodeURIComponent(EV.id(d)) + '">' + esc(t('dates.details')) + '</a>';
    }
    return '<li><div class="dday"><b>' + day + '</b><span>' + esc(mon) + ' ' + yr + '</span></div>' +
      '<div><div class="dtitle">' + esc(d.titre) + '</div><div class="dplace">' + esc(wd) + (d.heure ? ' · ' + esc(d.heure) : '') + (place ? ' · ' + esc(place) : '') + '</div></div>' +
      '<div class="dacts">' + acts + '</div></li>';
  }
  function renderDates() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var all = (data.dates || []).filter(function (d) { return parseDate(d.date); });
    // a concert counts as upcoming only from the day after today: on the day itself it moves to "recent"
    var up = all.filter(function (d) { return parseDate(d.date) > today; }).sort(function (a, b) { return parseDate(a.date) - parseDate(b.date); });
    var past = all.filter(function (d) { return parseDate(d.date) <= today; }).sort(function (a, b) { return parseDate(b.date) - parseDate(a.date); }).slice(0, 10);
    document.getElementById('upcoming').innerHTML = up.length ? up.map(function (d) { return item(d, true); }).join('') : '<li class="status">' + esc(t('dates.none')) + '</li>';
    // at least 6 dates on screen: if fewer than 6 are upcoming, show recent ones too (at least 2 when we do)
    var shown = up.length >= 6 ? 0 : Math.min(past.length, Math.max(2, 6 - up.length));
    document.getElementById('recent').innerHTML = past.slice(0, shown).map(function (d) { return item(d, false); }).join('');
    document.getElementById('past').innerHTML = past.slice(shown).map(function (d) { return item(d, false); }).join('');
    pastState.shown = shown; pastState.more = past.length - shown;
    updatePast();
    ['hero-next', 'liens-next'].forEach(function (id) {
      var hn = document.getElementById(id); if (!hn) return;
      if (up.length) {
        var n = up[0], dt = parseDate(n.date), url = safeUrl(n.billets);
        hn.innerHTML = '<b><i class="ti ti-ticket" aria-hidden="true"></i> ' + esc(t('hero.next')) + '</b><small>' +
          esc(dt.toLocaleDateString(LOCALES[lang], { day: 'numeric', month: 'long' })) + ' · ' + esc(n.lieu || n.titre) + '</small>';
        var EVd = window.GLITZ_EV; if (!url && EVd.hasDetails(n)) { hn.href = 'event.html?e=' + encodeURIComponent(EVd.id(n)); } else hn.href = url || '#dates'; if (url) { hn.target = '_blank'; hn.rel = 'noopener'; } else { hn.removeAttribute('target'); hn.removeAttribute('rel'); }
        hn.hidden = false;
      } else hn.hidden = true;
    });
  }
  var tp = document.getElementById('toggle-past'), pw = document.getElementById('past-wrap');
  // ---------- concert details: pop-up on wide screens, unfolds under the date on phones ----------
  function findEv(id) { return (data.dates || []).filter(function (x) { return window.GLITZ_EV.id(x) === id; })[0]; }
  var dlg = null;
  function closeInline() {
    document.querySelectorAll('.dlist li.ev-inline').forEach(function (n) { n.remove(); });
    document.querySelectorAll('.det[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function openDetails(id, btn) {
    var d = findEv(id); if (!d) return false;
    var html = window.GLITZ_EV.detailHtml(d, t, lang, 'h3');
    if (window.matchMedia('(max-width: 700px)').matches) {
      var li = btn && btn.closest('li');
      if (!li) { li = document.querySelector('.det[data-ev="' + id + '"]'); li = li && li.closest('li'); }
      if (!li) return false;
      var open = li.nextElementSibling && li.nextElementSibling.classList.contains('ev-inline');
      closeInline();
      if (open) return true;
      var x = document.createElement('li'); x.className = 'ev-inline';
      x.innerHTML = '<div class="ev-box"><button type="button" class="ev-x" aria-label="' + esc(t('ev.close')) + '">×</button>' + html + '</div>';
      li.after(x); var b = li.querySelector('.det'); if (b) b.setAttribute('aria-expanded', 'true');
      x.querySelector('.ev-x').addEventListener('click', closeInline);
      li.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'ev-dialog';
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.ev-x')) dlg.close(); });
      document.body.appendChild(dlg);
    }
    if (!dlg.showModal) return false;
    dlg.innerHTML = '<div class="ev-box"><button type="button" class="ev-x" aria-label="' + esc(t('ev.close')) + '">×</button>' + html + '</div>';
    dlg.showModal();
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="event.html?e="]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var id = a.dataset.ev || decodeURIComponent(a.getAttribute('href').split('e=')[1] || '');
    if (!a.classList.contains('det') && window.matchMedia('(max-width: 700px)').matches) {
      // "Prochain concert" on a phone: go to the dates and unfold that concert
      e.preventDefault(); document.getElementById('dates').scrollIntoView(); openDetails(id, null); return;
    }
    if (openDetails(id, a.classList.contains('det') ? a : null)) e.preventDefault();
  });

  function updatePast() {
    var open = tp.getAttribute('aria-expanded') === 'true';
    pw.hidden = !open;
    document.getElementById('past-block').hidden = !(pastState.shown || open);
    tp.parentNode.hidden = !pastState.more;
    tp.textContent = t(open ? 'dates.hidepast' : (pastState.shown ? 'dates.showmore' : 'dates.showpast'));
  }
  tp.addEventListener('click', function () { tp.setAttribute('aria-expanded', tp.getAttribute('aria-expanded') !== 'true'); updatePast(); });

  // ---------- gallery ----------
  var photos = [], cur = 0, lb = document.getElementById('lightbox'), lbImg = document.getElementById('lb-img');
  function renderGallery() {
    photos = (data.photos || []).filter(function (p) { return p && p.src; });
    document.getElementById('gallery-grid').innerHTML = photos.map(function (p, i) {
      return '<button type="button" data-i="' + i + '"><img src="' + esc(p.thumb || p.src) + '" alt="' + esc(p.alt || 'GLITZ!') + '" loading="lazy" referrerpolicy="no-referrer"></button>';
    }).join('');
  }
  function show(i) { cur = (i + photos.length) % photos.length; lbImg.src = photos[cur].src; lbImg.alt = photos[cur].alt || 'GLITZ!'; }
  document.getElementById('gallery-grid').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; show(+b.dataset.i); lb.showModal(); });
  document.getElementById('lb-prev').addEventListener('click', function () { show(cur - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { show(cur + 1); });
  document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });

  // ---------- The Voice video (loads YouTube only on click) ----------
  function playVoice() {
    var box = document.querySelector('#voice .video');
    if (!box.querySelector('button')) return;
    box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/z7DSsJFUxtA?autoplay=1" title="GLITZ! The Voice Belgique" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }
  document.getElementById('play-voice').addEventListener('click', playVoice);
  document.getElementById('play-voice-btn').addEventListener('click', playVoice);

  // ---------- audio ----------
  var audio = new Audio(); audio.preload = 'none'; var current = null;
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function setState(tr, playing) {
    tr.classList.toggle('playing', playing);
    var b = tr.querySelector('.play');
    b.querySelector('i').className = 'ti ' + (playing ? 'ti-player-pause-filled' : 'ti-player-play-filled');
    b.setAttribute('aria-label', t(playing ? 'listen.pause' : 'listen.play') + ' ' + b.dataset.name);
  }
  function reset(tr) { setState(tr, false); tr.querySelector('.bar span').style.width = '0'; tr.querySelector('.time').textContent = tr.dataset.dur; }
  function start(tr) { if (current) reset(current); current = tr; audio.src = tr.dataset.src; audio.play(); setState(tr, true); }
  function seek(tr, bar, x) {
    var r = bar.getBoundingClientRect(), f = Math.min(1, Math.max(0, (x - r.left) / r.width));
    bar.querySelector('span').style.width = (f * 100) + '%';
    if (current !== tr) start(tr);
    if (audio.duration) audio.currentTime = f * audio.duration;
    else audio.addEventListener('loadedmetadata', function once() { audio.removeEventListener('loadedmetadata', once); audio.currentTime = f * audio.duration; });
  }
  document.querySelectorAll('.track').forEach(function (tr) {
    tr.querySelector('.play').addEventListener('click', function () {
      if (current === tr) { if (audio.paused) { audio.play(); setState(tr, true); } else { audio.pause(); setState(tr, false); } return; }
      start(tr);
    });
    var bar = tr.querySelector('.bar'), drag = false;
    bar.addEventListener('pointerdown', function (e) { drag = true; bar.setPointerCapture(e.pointerId); seek(tr, bar, e.clientX); });
    bar.addEventListener('pointermove', function (e) { if (drag) seek(tr, bar, e.clientX); });
    bar.addEventListener('pointerup', function () { drag = false; });
    bar.addEventListener('pointercancel', function () { drag = false; });
  });
  audio.addEventListener('timeupdate', function () {
    if (!current || !audio.duration) return;
    current.querySelector('.bar span').style.width = (audio.currentTime / audio.duration * 100) + '%';
    current.querySelector('.time').textContent = fmt(audio.duration - audio.currentTime);
  });
  audio.addEventListener('ended', function () { if (current) reset(current); current = null; });

  // ---------- start ----------
  document.getElementById('year').textContent = new Date().getFullYear();
  applyLang(pickLang());
  load().then(function (d) { data = d; renderDates(); renderGallery(); });
})();
