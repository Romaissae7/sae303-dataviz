// DataViz 7 : taille du requin dans le film vs dans la réalité
async function dessinerMythe() {
  // Animations désactivées si le système demande de réduire les mouvements
  const duree = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600;

  const tous = await d3.json('data/tailles-films.json');
  // On ignore les films dont les tailles ne sont pas encore remplies
  const films = tous.filter(f => f.tailleFilm > 0 && f.tailleReelle > 0);
  if (films.length === 0) return;

  // Format français : 7,6 m
  const format = n => String(n).replace('.', ',') + ' m';

  const largeur = 700, hauteur = 220;
  const marge = { haut: 20, droite: 70, bas: 30, gauche: 120 };
  const maxTaille = d3.max(films, f => Math.max(f.tailleFilm, f.tailleReelle));

  const svg = d3.select('#mythe-graphique').append('svg')
    .attr('viewBox', `0 0 ${largeur} ${hauteur}`)
    .attr('role', 'img');

  // Même échelle pour tous les films, pour pouvoir les comparer
  const x = d3.scaleLinear().domain([0, maxTaille])
    .range([marge.gauche, largeur - marge.droite]);
  const y = d3.scaleBand().domain(['Dans le film', 'Dans la réalité'])
    .range([marge.haut, hauteur - marge.bas]).padding(0.3);

  svg.append('g').attr('transform', `translate(0,${hauteur - marge.bas})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => d + ' m'));
  svg.append('g').attr('transform', `translate(${marge.gauche},0)`)
    .call(d3.axisLeft(y).tickSize(0)).select('.domain').remove();

  // Affiche les barres et les textes du film choisi
  function afficher(film) {
    const donnees = [
      ['Dans le film', film.tailleFilm, '#950E0E'],
      ['Dans la réalité', film.tailleReelle, '#7BBDE8']
    ];
    svg.attr('aria-label',
      `${film.film} : ${format(film.tailleFilm)} dans le film, ${format(film.tailleReelle)} dans la réalité`);

    svg.selectAll('rect').data(donnees, d => d[0]).join('rect')
      .attr('x', x(0))
      .attr('y', d => y(d[0]))
      .attr('height', y.bandwidth())
      .attr('fill', d => d[2])
      .transition().duration(duree)
      .attr('width', d => x(d[1]) - x(0));

    svg.selectAll('.valeur').data(donnees, d => d[0]).join('text')
      .attr('class', 'valeur')
      .attr('x', d => x(d[1]) + 6)
      .attr('y', d => y(d[0]) + y.bandwidth() / 2)
      .attr('dy', '0.35em')
      .text(d => format(d[1]));

    const ratio = film.tailleFilm / film.tailleReelle;
    const ratioTexte = ratio.toFixed(1).replace('.', ',');
    d3.select('#mythe-ratio').text(ratio >= 1
      ? `Dans le film, le requin est ${ratioTexte} fois plus grand que dans la réalité.`
      : `Dans le film, le requin est plus petit que dans la réalité.`);
    d3.select('#mythe-source').text(`Source : ${film.source}`);

    d3.selectAll('#mythe-boutons button')
      .attr('aria-pressed', f => f === film ? 'true' : 'false');
  }

  // Un bouton par film
  d3.select('#mythe-boutons').selectAll('button').data(films).join('button')
    .text(f => `${f.film} (${f.annee})`)
    .on('click', (event, f) => afficher(f));

  afficher(films[0]);
}

dessinerMythe();