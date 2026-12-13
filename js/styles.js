// Style variants per block. The group picks them with the "?choix" link; the chosen set goes in GLITZ_CONFIG.styles.
(function () {
  'use strict';
  var BLOCKS = [
    { key: 'menu', label: 'Menu (barre du haut)', el: 'header.top', opts: [
      { name: 'Barre dorée', s123: true, set: { theme: 'gold' } },
      { name: 'Barre noire', set: { theme: 'black' } } ] },
    { key: 'accueil', label: 'Accueil', el: '#top', opts: [
      { name: 'Logo à paillettes sur fond noir', s123: true, set: { v: 'banner' } },
      { name: 'Photo de groupe + logo rond', set: {} },
      { name: 'Photo sur scène (lumière bleue) + logo rond', set: { v: 'stage' } } ] },
    { key: 'liens', label: 'En un clic (les liens de glitz.be/liens)', isNew: true, el: '#liens', opts: [
      { name: 'Sous l’accueil, fond noir', set: { theme: 'black' } },
      { name: 'Sous l’accueil, fond doré', set: { theme: 'gold' } },
      { name: 'Tout en bas de page, sous le contact', set: { theme: 'black', pos: 'bottom' } } ] },
    { key: 'apropos', label: 'À propos', el: '#about', opts: [
      { name: 'Fond noir + grande photo (sur scène, rideau rouge)', s123: true, set: { theme: 'black', v: 'photo' } },
      { name: 'Fond noir + chiffres clés', set: { theme: 'black' } },
      { name: 'Fond doré + chiffres clés', set: { theme: 'gold' } } ] },
    { key: 'dates', label: 'Dates', el: '#dates', opts: [
      { name: 'Fond doré, en tableau', s123: true, set: { theme: 'gold', v: 'table' } },
      { name: 'Fond noir, avec calendrier', set: { theme: 'black' } },
      { name: 'Fond doré, avec calendrier', set: { theme: 'gold' } } ] },
    { key: 'ecouter', label: 'Écouter (extraits live)', isNew: true, el: '#listen', opts: [
      { name: 'Fond noir', set: { theme: 'black' } },
      { name: 'Fond doré', set: { theme: 'gold' } },
      { name: 'Fond blanc', set: { theme: 'white' } } ] },
    { key: 'voice', label: 'The Voice', el: '#voice', opts: [
      { name: 'Fond doré', s123: true, set: { theme: 'gold' } },
      { name: 'Fond noir', set: { theme: 'black' } } ] },
    { key: 'chanteuses', label: 'Chanteuses', el: '#singers', opts: [
      { name: 'Fond blanc, photos rondes', s123: true, set: { theme: 'white' } },
      { name: 'Fond noir, photos rondes', set: { theme: 'black' } },
      { name: 'Fond blanc, photos rectangulaires', set: { theme: 'white', v: 'square' } } ] },
    { key: 'galerie', label: 'Galerie', el: '#gallery', opts: [
      { name: 'Fond noir, photos carrées', s123: true, set: { theme: 'black', v: 'grid' } },
      { name: 'Fond noir, mosaïque', set: { theme: 'black' } },
      { name: 'Fond blanc, photos carrées', set: { theme: 'white', v: 'grid' } } ] },
    { key: 'contact', label: 'Booking & contact', el: '#booking', opts: [
      { name: 'Fond doré, boutons carrés', s123: true, set: { theme: 'gold', buttons: 'square' } },
      { name: 'Fond noir, boutons arrondis', set: { theme: 'black' } } ] },
    { key: 'police', label: 'Police de caractères', el: 'body', opts: [
      { name: 'Caladea (comme SITE123)', s123: true, set: { font: 'caladea' } },
      { name: 'Cinzel + Lato', set: {} } ] }
  ];
  var LET = 'abc';
  var DEFAULTS = 'bbcbbabbbbb'; // look of version 1

  function fromCode(code) {
    var c = {}; BLOCKS.forEach(function (b, i) { var l = (code || '')[i], k = LET.indexOf(l); c[b.key] = k >= 0 && k < b.opts.length ? k : LET.indexOf(DEFAULTS[i]); }); return c;
  }
  function toCode(c) { return BLOCKS.map(function (b) { return LET[c[b.key]]; }).join(''); }
  function apply(c) {
    BLOCKS.forEach(function (b) {
      var el = document.querySelector(b.el); if (!el) return;
      ['theme', 'v', 'buttons', 'font'].forEach(function (a) { delete el.dataset[a]; });
      var set = b.opts[c[b.key]].set; Object.keys(set).forEach(function (a) { if (a !== 'pos') el.dataset[a] = set[a]; });
      if (b.key === 'liens') {
        if (set.pos === 'bottom') { var bk = document.getElementById('booking'); if (bk) bk.parentNode.insertBefore(el, bk.nextSibling); }
        else { var ab = document.getElementById('about'); if (ab && el.nextElementSibling !== ab) ab.parentNode.insertBefore(el, ab); }
      }
    });
  }

  var q = new URLSearchParams(location.search);
  var picking = q.has('choix');
  var saved = null; try { saved = localStorage.getItem('glitz-styles'); } catch (e) {}
  var code = (picking && new RegExp('^[abc]{' + BLOCKS.length + '}$').test(q.get('choix') || '')) ? q.get('choix')
           : (picking && saved) ? saved
           : ((window.GLITZ_CONFIG || {}).styles || DEFAULTS);
  var choice = fromCode(code);
  apply(choice);
  if (!picking) return;

  // ---------- picker ----------
  var openBtn = document.createElement('button');
  openBtn.className = 'picker-open'; openBtn.type = 'button'; openBtn.textContent = '🎨 Choisir le style';
  var panel = document.createElement('div');
  panel.className = 'picker'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Choisir le style');
  var html = '<div class="actions top"><button type="button" id="pk-reset">Reset</button></div><h3>Choisissez un style par bloc</h3><p>Reset = revenir à la proposition de base. Cliquez sur une option : la page change tout de suite. « SITE123 » = comme le site actuel. Quand vous avez fini, envoyez vos choix.</p>';
  BLOCKS.forEach(function (b, i) {
    html += '<div class="row"><b>' + (i + 1) + '. ' + b.label + (b.isNew ? ' <small style="font-weight:400;color:#2a7a2a">· nouveau, n’existait pas sur SITE123</small>' : '') + '</b><div class="opts">' + b.opts.map(function (o, k) {
      return '<button type="button" data-b="' + b.key + '" data-k="' + k + '">' + LET[k].toUpperCase() + '. ' + o.name + (o.s123 ? '<small>comme SITE123</small>' : '') + '</button>';
    }).join('') + '</div></div>';
  });
  html += '<div class="actions"><button type="button" id="pk-copy">Copier mes choix</button><a id="pk-mail" href="#">Envoyer par e-mail</a></div><p class="note" id="pk-note"></p>';
  panel.innerHTML = html;
  document.body.appendChild(panel); document.body.appendChild(openBtn);

  function summary() {
    var lines = BLOCKS.map(function (b, i) { var k = choice[b.key]; return (i + 1) + '. ' + b.label + ' : ' + LET[k].toUpperCase() + ' (' + b.opts[k].name + ')'; });
    var link = location.origin + location.pathname + '?choix=' + toCode(choice);
    return 'Mes choix pour le site GLITZ! :\n' + lines.join('\n') + '\n\nVoir ce mélange : ' + link;
  }
  function refresh() {
    panel.querySelectorAll('.opts button').forEach(function (bt) { bt.setAttribute('aria-pressed', choice[bt.dataset.b] === +bt.dataset.k); });
    var c = toCode(choice);
    try { localStorage.setItem('glitz-styles', c); } catch (e) {}
    history.replaceState(null, '', location.pathname + '?choix=' + c + location.hash);
    document.getElementById('pk-mail').href = 'mailto:manager@glitz.be?subject=' + encodeURIComponent('Site GLITZ! : mes choix de style') + '&body=' + encodeURIComponent(summary());
  }
  panel.addEventListener('click', function (e) {
    var bt = e.target.closest('.opts button'); if (!bt) return;
    choice[bt.dataset.b] = +bt.dataset.k; apply(choice); refresh();
    var b = BLOCKS.filter(function (x) { return x.key === bt.dataset.b; })[0], el = document.querySelector(b.el);
    if (el && el !== document.body && el.tagName !== 'HEADER') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('pk-reset').addEventListener('click', function () {
    choice = fromCode((window.GLITZ_CONFIG || {}).styles || DEFAULTS); apply(choice); refresh();
    document.getElementById('pk-note').textContent = 'Retour à la proposition de base.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  openBtn.addEventListener('click', function () { panel.hidden = !panel.hidden; });
  document.getElementById('pk-copy').addEventListener('click', function () {
    var note = document.getElementById('pk-note');
    (navigator.clipboard ? navigator.clipboard.writeText(summary()) : Promise.reject()).then(function () { note.textContent = 'Copié ! Collez-le dans WhatsApp ou un e-mail pour Bernd.'; },
      function () { note.textContent = 'Copie impossible ici : utilisez « Envoyer par e-mail ».'; });
  });
  refresh();
})();
