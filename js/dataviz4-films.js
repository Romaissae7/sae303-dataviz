// DataViz 4 : histogramme du nombre de films de requins par décennie
async function dessinerHistogramme() {
  // Animations désactivées si le système demande de réduire les mouvements
  const duree = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 800;

  // Chargement des données
  const films = await d3.json('data/films.json');

  // On recalcule la décennie à partir de l'année 
  films.forEach(f => { f.decennie = Math.floor(f.annee / 10) * 10; });

  // Compte des films par décennie 
  const donnees = d3.rollups(films, v => v.length, d => d.decennie)
    .sort((a, b) => a[0] - b[0]);

  // Chiffres des textes, calculés à partir des données
  const nb = Object.fromEntries(donnees);
  // Écrit un chiffre dans le texte (sans erreur si l'élément n'existe pas dans la page)
  const ecrire = (id, valeur) => { const el = document.querySelector(id); if (el) el.textContent = valeur; };
  ecrire('#n-2000', nb[2000]);
  ecrire('#n-2010', nb[2010]);
  ecrire('#n-2020', nb[2020]);
  ecrire('#n-avant', films.filter(f => f.annee < 1970).length);
  ecrire('#total-films', films.length);

  const largeur = 700, hauteur = 400;
  const marge = { haut: 20, droite: 20, bas: 40, gauche: 40 };

  const svg = d3.select('#histogramme').append('svg')
    .attr('viewBox', `0 0 ${largeur} ${hauteur}`)
    .attr('role', 'img')
    .attr('aria-label', 'Histogramme du nombre de films de requins par décennie');

  // Échelles : X pour les décennies, Y pour le nombre de films
  const x = d3.scaleBand()
    .domain(donnees.map(d => d[0]))
    .range([marge.gauche, largeur - marge.droite])
    .padding(0.2);
  const y = d3.scaleLinear()
    .domain([0, d3.max(donnees, d => d[1])]).nice()
    .range([hauteur - marge.bas, marge.haut]);

  // Axes
  svg.append('g')
    .attr('transform', `translate(0,${hauteur - marge.bas})`)
    .call(d3.axisBottom(x).tickFormat(d => d + 's'));
  svg.append('g')
    .attr('transform', `translate(${marge.gauche},0)`)
    .call(d3.axisLeft(y).ticks(5));

  // Barres (la décennie de Jaws en rouge)
  const barres = svg.selectAll('rect').data(donnees).join('rect')
    .attr('x', d => x(d[0]))
    .attr('width', x.bandwidth())
    .attr('y', hauteur - marge.bas)
    .attr('height', 0)
    .attr('fill', d => d[0] === 1970 ? '#950E0E' : '#7BBDE8')
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr('aria-label', d => `${d[0]}s : ${d[1]} films`)
    .style('cursor', 'pointer');

  // Affiche la liste des films d'une décennie sous le graphique
  function afficherFilms(decennie) {
    const liste = films.filter(f => f.decennie === decennie)
      .sort((a, b) => a.annee - b.annee);
    d3.select('#titre-liste').text(`Films des années ${decennie}`);
    d3.select('#liste-films').html('')
      .selectAll('li').data(liste).join('li')
      .text(f => `${f.titre} (${f.annee})`);
  }

  // Clic souris, ou touche Entrée au clavier
  barres
    .on('click', (event, d) => afficherFilms(d[0]))
    .on('keydown', (event, d) => { if (event.key === 'Enter') afficherFilms(d[0]); });

  // Animation de montée
  barres.transition().duration(duree)
    .attr('y', d => y(d[1]))
    .attr('height', d => hauteur - marge.bas - y(d[1]));

  // Tableau de données : alternative textuelle au graphique
  d3.select('#tableau-films tbody').selectAll('tr').data(donnees).join('tr')
    .html(d => `<th scope="row">${d[0]}s</th><td>${d[1]}</td>`);

  // Sur mobile, on ouvre directement le tableau de données
  if (window.matchMedia('(max-width: 600px)').matches) {
    const det = document.querySelector('#dataviz4 details'); if (det) det.open = true;
  }
}

dessinerHistogramme();
