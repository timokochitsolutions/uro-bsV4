/* Urologie Steinwender – Öffnungsstatus, Hinweisband, Menü, Online-Rezeption.
   Sprechzeiten und Hinweise stehen in /assets/js/daten.js (wird von _build/build.py erzeugt). */
(function () {
  'use strict';
  var D = window.PRAXIS || { zeiten: {}, hinweise: [] };
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  /* Aktuelle Zeit in Deutschland, egal wo der Besucher sitzt */
  function jetzt() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
    return { datum: d, iso: p.year + '-' + p.month + '-' + p.day, min: +p.hour * 60 + +p.minute };
  }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function plus(d, n) { return new Date(d.getTime() + n * 864e5); }
  function uhr(m) { return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
  function kurz(s) { var t = s.split('-'); return t[2] + '.' + t[1] + '.'; }

  /* Gesetzliche Feiertage in Niedersachsen */
  function feiertag(d) {
    var y = d.getUTCFullYear(), a = y % 19, b = Math.floor(y / 100), c = y % 100,
      h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      i = c >> 2, k = c % 4, l = (32 + 2 * (b % 4) + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451),
      mon = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1,
      ostern = new Date(Date.UTC(y, mon - 1, tag));
    var liste = {};
    liste[y + '-01-01'] = 'Neujahr'; liste[y + '-05-01'] = 'Tag der Arbeit'; liste[y + '-10-03'] = 'Tag der Deutschen Einheit';
    liste[y + '-10-31'] = 'Reformationstag'; liste[y + '-12-25'] = '1. Weihnachtstag'; liste[y + '-12-26'] = '2. Weihnachtstag';
    liste[iso(plus(ostern, -2))] = 'Karfreitag'; liste[iso(plus(ostern, 1))] = 'Ostermontag';
    liste[iso(plus(ostern, 39))] = 'Christi Himmelfahrt'; liste[iso(plus(ostern, 50))] = 'Pfingstmontag';
    return liste[iso(d)] || '';
  }
  function schliessung(tagIso) {
    for (var i = 0; i < D.hinweise.length; i++) {
      var h = D.hinweise[i];
      if (h.geschlossen && tagIso >= h.von && tagIso <= h.bis) return h;
    }
    return null;
  }
  function slots(d) {
    if (feiertag(d) || schliessung(iso(d))) return [];
    return D.zeiten[d.getUTCDay()] || [];
  }
  function naechste(n) {
    for (var i = 0; i < 60; i++) {
      var d = plus(n.datum, i), s = slots(d);
      for (var j = 0; j < s.length; j++) {
        if (i > 0 || s[j][0] > n.min) return { tage: i, datum: d, ab: s[j][0] };
      }
    }
    return null;
  }
  function status() {
    var n = jetzt(), s = slots(n.datum), i;
    for (i = 0; i < s.length; i++) {
      if (n.min >= s[i][0] && n.min < s[i][1]) return { offen: true, kurz: 'Jetzt geöffnet', text: 'Heute noch bis ' + uhr(s[i][1]) + ' Uhr für Sie da.' };
    }
    var zu = schliessung(n.iso), ft = feiertag(n.datum), nx = naechste(n), wann = '';
    if (nx) {
      wann = nx.tage === 0 ? 'heute um ' + uhr(nx.ab) + ' Uhr'
        : nx.tage === 1 ? 'morgen um ' + uhr(nx.ab) + ' Uhr'
        : 'am ' + TAGE[nx.datum.getUTCDay()] + (nx.tage > 6 ? ', ' + kurz(iso(nx.datum)) + ',' : '') + ' um ' + uhr(nx.ab) + ' Uhr';
    }
    var grund = zu ? zu.titel + ' bis einschließlich ' + kurz(zu.bis) + ' ' : ft ? 'Heute ist Feiertag (' + ft + '). ' : '';
    return { offen: false, kurz: 'Zurzeit geschlossen', text: grund + (wann ? 'Wir sind ' + wann + ' wieder für Sie da.' : '') };
  }

  function zeigeStatus() {
    var st = status(), heute = jetzt().datum.getUTCDay();
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.textContent = st.kurz;
      el.classList.toggle('is-open', st.offen);
      el.classList.toggle('is-closed', !st.offen);
    });
    document.querySelectorAll('[data-status-text]').forEach(function (el) { el.textContent = st.text; });
    document.querySelectorAll('tr[data-tag]').forEach(function (tr) { tr.classList.toggle('today', +tr.getAttribute('data-tag') === heute); });
  }

  function zeigeHinweis() {
    var box = document.getElementById('hinweis'), n = jetzt();
    if (!box) return;
    for (var i = 0; i < D.hinweise.length; i++) {
      var h = D.hinweise[i];
      if (n.iso >= (h.zeigen_ab || h.von) && n.iso <= h.bis) {
        box.querySelector('strong').textContent = h.titel + (h.von ? ' ' + kurz(h.von) + ' bis ' + kurz(h.bis) : '') + ':';
        box.querySelector('span').textContent = ' ' + h.text;
        box.hidden = false;
        return;
      }
    }
  }

  function menue() {
    var b = document.querySelector('.burger'), nav = document.getElementById('nav');
    if (!b || !nav) return;
    b.addEventListener('click', function () {
      var auf = nav.classList.toggle('open');
      b.setAttribute('aria-expanded', auf ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.focus(); }
    });
  }

  /* Knöpfe mit data-rezeption öffnen die Online-Rezeption (321 MED).
     Ist sie nicht geladen, führt der normale Link zur Kontaktseite. */
  function rezeption() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-rezeption]');
      if (!a) return;
      var ziel = a.getAttribute('data-rezeption');
      try {
        if (ziel && typeof window.open_321med === 'function') { e.preventDefault(); window.open_321med(ziel); }
        else if (typeof window.toggle_321med === 'function') { e.preventDefault(); window.toggle_321med(); }
      } catch (err) { /* Link bleibt als Ausweg */ }
    });
  }

  function einblenden() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); io.observe(el); }
    });
  }

  /* Klick auf das Arztfoto klappt den Werdegang auf */
  function werdegang() {
    document.querySelectorAll('.doc-photo').forEach(function (b) {
      var d = document.getElementById(b.getAttribute('data-cv'));
      if (!d) return;
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function () { d.open = !d.open; });
      d.addEventListener('toggle', function () { b.setAttribute('aria-expanded', d.open ? 'true' : 'false'); });
    });
  }

  zeigeHinweis(); zeigeStatus(); menue(); rezeption(); werdegang(); einblenden();
  setInterval(zeigeStatus, 60000);
})();
