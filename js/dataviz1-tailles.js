// DataViz 1 : comparateur de taille (plongeuse, grand requin blanc, requin-baleine, mégalodon)
// Les silhouettes sont les vraies images SVG du dossier assets/images, à l'échelle réelle.
async function dessinerTailles() {
  const zone = document.querySelector('#tailles');
  if (!zone) return;

  // Chargement des données et des silhouettes SVG
  const animaux = await d3.json('data/tailles.json');
  const textesSvg = await Promise.all(
    animaux.map(a => fetch(`assets/images/${a.id}.svg`).then(r => r.text()))
  );

  const curseur = document.querySelector('#curseur-megalodon');
  const sortieCurseur = document.querySelector('#valeur-megalodon');
  const detail = document.querySelector('#tailles-detail');
  const mega = animaux.find(a => a.id === 'megalodon');

  // Taille affichée pour chaque animal (milieu de la fourchette)
  const tailles = {};
  animaux.forEach(a => { tailles[a.id] = (a.min + a.max) / 2; });

  curseur.min = mega.min;
  curseur.max = mega.max;
  curseur.step = 0.5;
  curseur.value = tailles.megalodon;

  // Format français : 17,5 m
  const format = n => n.toLocaleString('fr-FR') + ' m';
  const fourchette = a => (a.min === a.max ? format(a.min) : `${a.min.toLocaleString('fr-FR')} – ${format(a.max)}`);

  // Construction des 4 silhouettes côte à côte (empilées sur mobile grâce au CSS)
  zone.innerHTML = '';
  zone.classList.add('tailles-ligne');
  const figures = animaux.map((a, i) => {
    const figure = document.createElement('figure');
    figure.className = 'animal';
    figure.tabIndex = 0;
    figure.setAttribute('role', 'button');
    figure.setAttribute('aria-label', `${a.nom} : ${fourchette(a)}. Appuyer pour le détail.`);

    const boite = document.createElement('div');
    boite.className = 'silhouette';
    boite.innerHTML = textesSvg[i];
    const svg = boite.querySelector('svg');
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const legende = document.createElement('figcaption');
    legende.innerHTML = `<strong>${fourchette(a)}</strong><span>${a.nom}</span>`;

    figure.append(boite, legende);
    zone.append(figure);

    figure.addEventListener('click', () => afficherDetail(a));
    figure.addEventListener('mouseenter', () => afficherDetail(a));
    figure.addEventListener('focus', () => afficherDetail(a));
    return { a, figure, svg };
  });

  // Pixels par mètre : le plus grand animal (20 m) doit tenir dans la carte
  function pixelsParMetre() {
    const largeurZone = zone.clientWidth || 600;
    const mobile = window.innerWidth <= 600;
    const total = animaux.filter(a => a.id !== 'plongeuse').reduce((s, a) => s + a.max, 0) + 4;
    return mobile ? largeurZone / (mega.max + 4) : (largeurZone - 60) / total;
  }

  // Applique les tailles réelles : requins en largeur, plongeuse en hauteur
  function dimensionner() {
    const ppm = pixelsParMetre();
    figures.forEach(({ a, svg }) => {
      if (a.id === 'plongeuse') {
        svg.style.height = `${tailles[a.id] * ppm}px`;
        svg.style.width = 'auto';
      } else {
        svg.style.width = `${tailles[a.id] * ppm}px`;
        svg.style.height = 'auto';
      }
    });
  }

  // Détail d'un animal sous le graphique
  function afficherDetail(a) {
    let texte = `<h3>${a.nom} : ${fourchette(a)}</h3>`;
    if (a.id === 'megalodon') {
      texte += `<p>Dessiné ici à ${format(tailles.megalodon)}, une estimation : on ne connaît presque que ses dents et quelques vertèbres, d'où la fourchette.</p>`;
    } else {
      texte += `<p>Taille représentée à l'échelle réelle.</p>`;
    }
    texte += `<p class="source">Source : ${a.source}</p>`;
    detail.innerHTML = texte;
  }

  // Curseur : change la taille du mégalodon (la fourchette montre l'incertitude)
  function majCurseur() {
    tailles.megalodon = +curseur.value;
    sortieCurseur.textContent = format(tailles.megalodon);
    dimensionner();
    afficherDetail(mega);
  }
  curseur.addEventListener('input', majCurseur);
  window.addEventListener('resize', dimensionner);

  dimensionner();
  sortieCurseur.textContent = format(tailles.megalodon);
  afficherDetail(mega);

  // Animation : les silhouettes arrivent en nageant quand la zone apparaît à l'écran
  const observateur = new IntersectionObserver(entrees => {
    if (entrees[0].isIntersecting) {
      figures.forEach(({ figure }, i) => setTimeout(() => figure.classList.add('visible'), i * 250));
      observateur.disconnect();
    }
  }, { threshold: 0.2 });
  observateur.observe(zone);
}

dessinerTailles();
