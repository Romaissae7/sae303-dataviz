// Menu burger (mobile) : ouvre / ferme la navigation
(function () {
  const entete = document.querySelector('.menu');
  const bouton = document.querySelector('.menu-bouton');
  const nav = document.getElementById('menu-nav');
  if (!entete || !bouton || !nav) return;
  entete.classList.add('menu-js');

  function basculer(ouvert) {
    entete.classList.toggle('ouvert', ouvert);
    bouton.setAttribute('aria-expanded', String(ouvert));
    bouton.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  bouton.addEventListener('click', () => basculer(!entete.classList.contains('ouvert')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => basculer(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') basculer(false); });
})();
