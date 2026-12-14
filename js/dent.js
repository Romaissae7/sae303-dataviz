/* Dent de mégalodon : tourne toute seule, et se fait tourner à la souris ou au doigt.
   (Plan B du projet : on pourra la remplacer par un modèle 3D <model-viewer> libre de droits.) */
(function () {
  const dent = document.querySelector('#dent-3d');
  const scene = document.querySelector('.dent-scene');
  if (!dent || !scene) return;

  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 20;           // rotation actuelle (degrés)
  let glisse = false;       // vrai pendant le glissement
  let departX = 0, departAngle = 0;

  /* Applique la rotation à la dent. */
  function dessiner() {
    dent.style.transform = `rotateY(${angle}deg)`;
  }

  /* Rotation automatique douce, sauf si l'utilisateur la réduit. */
  function boucle() {
    if (!glisse && !reduit) angle += 0.4;
    dessiner();
    requestAnimationFrame(boucle);
  }

  scene.addEventListener('pointerdown', e => { glisse = true; departX = e.clientX; departAngle = angle; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', e => { if (glisse) { angle = departAngle + (e.clientX - departX) * 0.8; dessiner(); } });
  scene.addEventListener('pointerup', () => { glisse = false; });
  scene.addEventListener('pointercancel', () => { glisse = false; });

  /* Clavier : flèches gauche/droite pour tourner. */
  scene.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { angle -= 15; dessiner(); }
    if (e.key === 'ArrowRight') { angle += 15; dessiner(); }
  });

  boucle();
})();
