/* Umschalter „Texte neu / bisher“ – nur zur Abstimmung mit der Praxis. Vor dem Livegang in build.py TEXTWAHL = False setzen. */
(function () {
  'use strict';
  var neu = document.querySelector('[data-text="neu"]'), alt = document.querySelector('[data-text="alt"]');
  if (!neu || !alt) return;
  var wahl = 'neu';
  try { wahl = sessionStorage.getItem('text') || 'neu'; } catch (e) {}
  var box = document.createElement('div');
  box.className = 'farbwahl textwahl';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Textfassung');
  var label = document.createElement('span');
  label.textContent = 'Texte';
  box.appendChild(label);
  function setze(name) {
    neu.hidden = name !== 'neu'; alt.hidden = name !== 'alt';
    try { sessionStorage.setItem('text', name); } catch (e) {}
    box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.text === name ? 'true' : 'false'); });
    window.dispatchEvent(new Event('scroll'));
  }
  [['neu', 'Neu'], ['alt', 'Bisher']].forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.dataset.text = t[0]; b.textContent = t[1];
    b.addEventListener('click', function () { setze(t[0]); window.scrollTo(0, 0); });
    box.appendChild(b);
  });
  document.body.appendChild(box);
  setze(wahl);
})();
