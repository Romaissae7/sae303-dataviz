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

  // Le curseur va de 0 à 20 m : à chaque taille, l'animal correspondant s'allume
  curseur.min = 0;
  curseur.max = 20;
  curseur.step = 0.5;
  curseur.value = 17.5;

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

  // Animal "allumé" pour une taille donnée : celui dont la fourchette contient la valeur
  // (petite tolérance de 0,5 m pour la plongeuse, qui n'a qu'une seule valeur)
  function animalPourTaille(v) {
    return animaux.find(a => v >= a.min - (a.min === a.max ? 0.5 : 0) && v <= a.max + (a.min === a.max ? 0.5 : 0)) || null;
  }

  // Détail d'un animal sous le graphique
  function afficherDetail(a) {
    detail.innerHTML = `<h3>${a.nom} : ${fourchette(a)}</h3><p>${a.description || ''}</p><p class="source">Source : ${a.source}</p>`;
  }

  // Allume la silhouette choisie et éteint les autres
  function allumer(a) {
    figures.forEach(f => {
      const actif = a && f.a.id === a.id;
      f.figure.classList.toggle('active', actif);
      f.figure.setAttribute('aria-current', actif ? 'true' : 'false');
    });
    zone.classList.toggle('aucun', !a);
  }

  // Curseur : change la taille mesurée et allume l'animal correspondant
  function majCurseur() {
    const v = +curseur.value;
    sortieCurseur.textContent = format(v);
    // Le mégalodon est dessiné à la taille du curseur tant qu'on reste dans sa fourchette (incertitude scientifique)
    tailles.megalodon = (v >= mega.min && v <= mega.max) ? v : (mega.min + mega.max) / 2;
    dimensionner();
    const a = animalPourTaille(v);
    allumer(a);
    if (a) {
      afficherDetail(a);
    } else {
      const avant = [...animaux].reverse().find(x => x.max < v);
      const apres = animaux.find(x => x.min > v);
      detail.innerHTML = `<h3>${format(v)}</h3><p>Aucun de nos animaux ne mesure exactement ${format(v)}. ${avant ? `Plus petit : ${avant.nom.toLowerCase()} (${fourchette(avant)}). ` : ''}${apres ? `Plus grand : ${apres.nom.toLowerCase()} (${fourchette(apres)}).` : ''}</p>`;
    }
  }
  curseur.addEventListener('input', majCurseur);
  window.addEventListener('resize', dimensionner);

  // Repères sous le curseur : un bouton par animal, placé à sa taille (cliquable)
  const reperes = document.querySelector('#tailles-reperes');
  if (reperes) {
    reperes.innerHTML = '';
    animaux.forEach(a => {
      const milieu = (a.min + a.max) / 2;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'repere';
      b.style.left = `${(milieu / 20) * 100}%`;
      b.textContent = a.nom;
      b.addEventListener('click', () => { curseur.value = milieu; majCurseur(); });
      reperes.append(b);
    });
  }

  // Clic ou survol d'une silhouette : on place le curseur sur sa taille
  figures.forEach(({ a, figure }) => {
    const aller = () => { curseur.value = (a.min + a.max) / 2; majCurseur(); };
    figure.addEventListener('click', aller);
    figure.addEventListener('focus', aller);
  });

  dimensionner();
  majCurseur();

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
