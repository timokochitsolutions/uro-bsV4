/* Farbwähler – nur zur Abstimmung mit der Praxis. Vor dem Livegang in build.py FARBWAHL = False setzen. */
(function () {
  'use strict';
  var FARBEN = [
    ['beige', 'Beige & Grün', '#f4efe9', '#3f5649'],
    ['gruen', 'Grün (erster Entwurf)', '#e7eee9', '#3f5649'],
    ['warm', 'Warm: Beige, Dunkelgrün und Braun wie im Logo', '#f4efe9', '#857e75'],
    ['sand', 'Sand: kräftiges Beige', '#e9dfd0', '#4a5148'],
    ['salbei', 'Salbei: Beige mit hellem Logo-Grün', '#f4efe9', '#627d6e']
  ];
  var root = document.documentElement, wahl = 'beige';
  try { wahl = localStorage.getItem('farbe') || 'beige'; } catch (e) {}
  var box = document.createElement('div');
  box.className = 'farbwahl';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Farbvorschau');
  var label = document.createElement('span');
  label.textContent = 'Farben';
  box.appendChild(label);
  function setze(name) {
    root.setAttribute('data-farbe', name);
    try { localStorage.setItem('farbe', name); } catch (e) {}
    box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.farbe === name ? 'true' : 'false'); });
  }
  FARBEN.forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button'; b.dataset.farbe = f[0]; b.title = f[1]; b.setAttribute('aria-label', f[1]);
    b.style.background = 'linear-gradient(135deg,' + f[2] + ' 50%,' + f[3] + ' 50%)';
    b.addEventListener('click', function () { setze(f[0]); });
    box.appendChild(b);
  });
  document.body.appendChild(box);
  setze(wahl);
})();
