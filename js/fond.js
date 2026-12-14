/* Fond de mer : plus on descend dans la page, plus le voile est sombre (« la descente en profondeur »). */
(function () {
  const racine = document.documentElement;

  /* Calcule la progression du scroll (0 en haut, 1 en bas) et la donne au CSS. */
  function majProfondeur() {
    const max = racine.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    racine.style.setProperty('--profondeur', p.toFixed(3));
  }

  window.addEventListener('scroll', majProfondeur, { passive: true });
  window.addEventListener('resize', majProfondeur);
  majProfondeur();
})();
