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

/* Vidéo de la dent : si le fichier assets/video/dent-megalodon.mp4 existe sur le site,
   on affiche la vraie vidéo à la place de la dent dessinée. Sinon rien ne change.
   Aucune lecture automatique : c'est une règle d'accessibilité (la vidéo démarre au clic). */
(function () {
  const bloc = document.querySelector('#dent-video-bloc');
  const scene = document.querySelector('.dent-scene');
  const aide = document.querySelector('.dent-aide');
  const source = document.querySelector('#dent-video source');
  if (!bloc || !scene || !source) return;

  fetch(source.getAttribute('src'), { method: 'HEAD' })
    .then(reponse => {
      if (!reponse.ok) return;
      bloc.hidden = false;
      scene.hidden = true;
      if (aide) aide.hidden = true;
      document.querySelector('#dent-video').load();
    })
    .catch(() => { /* pas de vidéo : on garde la dent dessinée */ });
})();

/* Modèle 3D de la dent (Smithsonian, CC0) avec <model-viewer> :
   si le fichier assets/dent-megalodon.glb existe, on charge model-viewer et on l'affiche
   à la place de la dent dessinée. Sinon, rien ne change. */
(function () {
  const bloc = document.querySelector('#dent-3d-bloc');
  const modele = document.querySelector('#dent-modele');
  const scene = document.querySelector('.dent-scene');
  const aide = document.querySelector('.dent-aide');
  if (!bloc || !modele || !scene) return;

  const fichier = 'assets/dent-megalodon.glb';
  fetch(fichier, { method: 'HEAD' })
    .then(reponse => {
      if (!reponse.ok) return;
      // On charge la bibliothèque seulement si le modèle existe
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
      document.head.append(script);
      modele.setAttribute('src', fichier);
      bloc.hidden = false;
      scene.hidden = true;
      if (aide) aide.textContent = 'Glisse avec la souris ou le doigt pour faire tourner la dent.';
      // Le modèle 3D est prioritaire sur la vidéo
      const video = document.querySelector('#dent-video-bloc');
      if (video) video.hidden = true;
    })
    .catch(() => { /* pas de modèle : on garde la dent dessinée */ });
})();
