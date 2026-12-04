// DataViz 4: histogramme du nombre de films de requins par décennie
async function dessinerHistogramme() {
    //chargement des données
    const films = await d3.json('data/films.json');

    // On recalcule la décennie à partir de l'année (filet de sécurité)
    films.forEach(f => { f.decennie = Math.floor(f.annee / 10) * 10; });

    // Compte des films par décennie : [[1970, 2], [1980, 4], ...]
    const donnees = d3.rollups(films, v => v.length, d=> d.decennie)
      .sort((a, b) => a[0] - b[0]);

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
      .attr  ('transform', `translate(0,${hauteur - marge.bas})`)
      .call(d3.axisBottom(x).tickFormat(d => d + 's'));
    svg.append('g')
      .attr('transform', `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(5));

    // Barres, avec animation de montée
    svg.selectAll('rect').data(donnees).join('rect')
      .attr('x', d => x(d[0]))
      .attr('width', x.bandwidth())
      .attr('y', hauteur - marge.bas)
      .attr('height', 0)
      .attr('fill', d => d[0] === 1970 ? '#950E0E' : '#7BBDE8')
      .transition().duration(800)
      .attr('y', d => y(d[1]))
      .attr('height', d => hauteur - marge.bas - y(d[1]));
}

dessinerHistogramme();