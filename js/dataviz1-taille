// DataViz 1 : comparateur de taille (plongeuse, requins, mégalodon)
async function dessinerTailles() {
  // Chargement des données
  const animaux = await d3.json('data/tailles.json');

  const largeur = 700, hauteurLigne = 80;
  const marge = { haut: 20, droite: 20, bas: 40, gauche: 20 };
  const hauteur = marge.haut + hauteurLigne * animaux.length + marge.bas;
  const hauteurSilhouette = 36;

  // Respect de l'option "réduire les animations" du système
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duree = reduit ? 0 : 1200;

  const svg = d3.select('#tailles').append('svg')
    .attr('viewBox', `0 0 ${largeur} ${hauteur}`)
    .attr('role', 'img')
    .attr('aria-label', 'Comparateur de taille : plongeuse, grand requin blanc, requin-baleine et mégalodon');

  // Échelle : taille en mètres -> position en pixels (0 à 20 m)
  const x = d3.scaleLinear()
    .domain([0, 20])
    .range([marge.gauche, largeur - marge.droite]);

  // Formes simples dessinées dans une boîte de 100 x 30 (tête à gauche)
  const FORME_REQUIN = 'M0,15 C10,4 30,0 55,6 C70,10 80,14 100,4 L94,15 L100,28 C80,18 70,22 55,24 C30,30 10,26 0,15 Z';
  const FORME_PLONGEUSE = 'M0,15 C0,8 10,8 20,10 L80,10 C95,10 100,12 100,15 C100,18 95,20 80,20 L20,20 C10,22 0,22 0,15 Z';

  // Taille affichée pour chaque animal : le curseur change celle du mégalodon
  const tailles = {};
  animaux.forEach(a => { tailles[a.id] = a.max; });
  const mega = animaux.find(a => a.id === 'megalodon');

  const curseur = document.querySelector('#curseur-megalodon');
  const sortieCurseur = document.querySelector('#valeur-megalodon');
  curseur.min = mega.min;
  curseur.max = mega.max;
  curseur.value = (mega.min + mega.max) / 2;
  tailles.megalodon = +curseur.value;

  // Format français : 17,5 m
  const format = n => n.toLocaleString('fr-FR') + ' m';

  // Position et largeur de la silhouette (facteur = 0 au départ, 1 à la fin de l'animation)
  function transformation(a, facteur) {
    const largeurForme = (x(tailles[a.id]) - x(0)) * facteur;
    return `translate(${marge.gauche},28) scale(${largeurForme / 100},${hauteurSilhouette / 30})`;
  }

  // Affiche le détail d'un animal sous le graphique
  function afficherDetail(a) {
    const fourchette = a.min === a.max ? format(a.min) : `de ${format(a.min)} à ${format(a.max)}`;
    d3.select('#tailles-detail').html(
      `<h3>${a.nom}</h3><p>Taille : ${fourchette}</p><p class="source">Source : ${a.source}</p>`
    );
  }

  // Une ligne par animal
  const lignes = svg.selectAll('g.animal').data(animaux).join('g')
    .attr('class', 'animal')
    .attr('transform', (a, i) => `translate(0,${marge.haut + i * hauteurLigne})`)
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr('aria-label', a => `${a.nom} : ${format(tailles[a.id])}`)
    .style('cursor', 'pointer')
    .on('click', (event, a) => afficherDetail(a))
    .on('keydown', (event, a) => { if (event.key === 'Enter') afficherDetail(a); });

  // Étiquette directe avec le nom et la taille
  const etiquettes = lignes.append('text')
    .attr('x', marge.gauche)
    .attr('y', 16)
    .attr('fill', '#F2F7FA')
    .text(a => `${a.nom} : ${format(tailles[a.id])}`);

  // Silhouettes : elles partent de largeur 0 puis "nagent" jusqu'à leur taille
  const silhouettes = lignes.append('path')
    .attr('d', a => (a.id === 'plongeuse' ? FORME_PLONGEUSE : FORME_REQUIN))
    .attr('fill', '#7BBDE8')
    .attr('stroke', '#F2F7FA')
    .attr('transform', a => transformation(a, 0));

  // Axe en mètres
  svg.append('g')
    .attr('transform', `translate(0,${hauteur - marge.bas})`)
    .call(d3.axisBottom(x).ticks(10).tickFormat(d => d + ' m'))
    .selectAll('text').attr('fill', '#F2F7FA');

  // Animation : lancée quand le graphique apparaît à l'écran
  const observateur = new IntersectionObserver(entrees => {
    if (entrees[0].isIntersecting) {
      silhouettes.transition().duration(duree)
        .delay((a, i) => i * 250)
        .attr('transform', a => transformation(a, 1));
      observateur.disconnect();
    }
  }, { threshold: 0.3 });
  observateur.observe(document.querySelector('#tailles'));

  // Curseur : change la taille du mégalodon
  function majCurseur() {
    tailles.megalodon = +curseur.value;
    sortieCurseur.textContent = format(tailles.megalodon);
    silhouettes.filter(a => a.id === 'megalodon')
      .attr('transform', a => transformation(a, 1));
    etiquettes.filter(a => a.id === 'megalodon')
      .text(a => `${a.nom} : ${format(tailles.megalodon)}`);
  }
  curseur.addEventListener('input', majCurseur);
  sortieCurseur.textContent = format(tailles.megalodon);
}

dessinerTailles();
