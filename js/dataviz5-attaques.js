// attaques.json et films.json puis affiche la DataViz 5
async function dessinerFilmsAttaques() {
  const conteneur = document.querySelector('#films-attaques');
  const info = document.querySelector('#films-attaques-info');
  const boutonsMobile = document.querySelector('#films-attaques-mobile');
  if (!conteneur) return;

  const [attaques, films] = await Promise.all([
    d3.json('data/attaques.json'),
    d3.json('data/films.json')
  ]);

  //  films chaque année à partir de data/films.json
  const filmsParAnnee = d3.rollup(films, v => v.length, f => +f.annee);
  const mapAttaques = new Map(attaques.map(a => [+a.annee, +a.attaques]));

  const annees = Array.from(new Set([
    ...attaques.map(a => +a.annee),
    ...films.map(f => +f.annee)
  ])).sort((a, b) => a - b);

  const donnees = annees.map(annee => ({
    annee,
    attaques: mapAttaques.get(annee) ?? null,
    films: filmsParAnnee.get(annee) ?? 0
  }));

  let serieMobile = 'attaques';

  // Affiche les valeurs correspondant à l'année survolée ou touchée
  function afficherInfo(point) {
    if (!info || !point) return;
    const texteAtt = point.attaques !== null ? `${point.attaques} attaques (ISAF)` : 'pas de relevé ISAF cette année';
    info.textContent = `${point.annee} — ${texteAtt} | ${point.films} film(s)`;
  }

  // Courbes D3 selon la taille d'écran (desktop ou mobile)
  function tracer() {
    conteneur.innerHTML = '';
    const estMobile = window.innerWidth <= 600;
    const pointsAttaques = donnees.filter(d => d.attaques !== null);

    const largeur = estMobile ? 420 : 700, hauteur = estMobile ? 300 : 380;
    const marge = { haut: 25, droite: estMobile ? 20 : 50, bas: 40, gauche: 48 };

    const svg = d3.select(conteneur).append('svg')
      .attr('viewBox', `0 0 ${largeur} ${hauteur}`)
      .attr('role', 'img')
      .attr('aria-label', 'Comparaison du nombre de films de requins et des attaques réelles par année');

    const x = d3.scaleLinear()
      .domain(d3.extent(donnees, d => d.annee))
      .range([marge.gauche, largeur - marge.droite]);

    const yAttaques = d3.scaleLinear()
      .domain([0, d3.max(pointsAttaques, d => d.attaques) || 100]).nice()
      .range([hauteur - marge.bas, marge.haut]);

    const yFilms = d3.scaleLinear()
      .domain([0, d3.max(donnees, d => d.films) || 10]).nice()
      .range([hauteur - marge.bas, marge.haut]);

    svg.append('g')
      .attr('transform', `translate(0,${hauteur - marge.bas})`)
      .call(d3.axisBottom(x).ticks(estMobile ? 5 : 8).tickFormat(d => d))
      .selectAll('text').attr('fill', '#F2F7FA');

    const echelleGauche = (estMobile && serieMobile === 'films') ? yFilms : yAttaques;
    svg.append('g')
      .attr('transform', `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(echelleGauche).ticks(5))
      .selectAll('text').attr('fill', '#F2F7FA');

    if (!estMobile) {
      svg.append('g')
        .attr('transform', `translate(${largeur - marge.droite},0)`)
        .call(d3.axisRight(yFilms).ticks(5))
        .selectAll('text').attr('fill', '#F2F7FA');
    }

    // Repère visuel sur l'année 1975
    const x1975 = x(1975);
    svg.append('line')
      .attr('x1', x1975).attr('x2', x1975)
      .attr('y1', marge.haut).attr('y2', hauteur - marge.bas)
      .attr('stroke', '#950E0E')
      .attr('stroke-dasharray', '4 4');

    svg.append('text')
      .attr('x', x1975 + 5)
      .attr('y', marge.haut + 12)
      .attr('fill', '#F2F7FA')
      .attr('font-size', '13px')
      .attr('font-weight', '600')
      .text(estMobile ? '1975' : '1975 — Les Dents de la mer');

    // Étiquettes directes : la couleur n'est jamais le seul repère (accessibilité)
    const premierAtt = pointsAttaques[0];
    const premier = donnees[0];
    if (!estMobile) {
      svg.append('text').attr('x', x(premierAtt.annee) - 10).attr('y', yAttaques(premierAtt.attaques) + 5)
        .attr('text-anchor', 'end').style('fill', '#7BBDE8').attr('font-size', '13px').attr('font-weight', '600').text('Attaques réelles');
      svg.append('text').attr('x', x(premier.annee) + 8).attr('y', yFilms(premier.films) - 12)
        .attr('text-anchor', 'start').style('fill', '#FF8A8A').attr('font-size', '13px').attr('font-weight', '600').text('Films de requins');
    }

    if (!estMobile || serieMobile === 'attaques') {
      svg.append('path')
        .datum(pointsAttaques)
        .attr('fill', 'none')
        .attr('stroke', '#7BBDE8')
        .attr('stroke-width', 2.2)
        .attr('d', d3.line().curve(d3.curveMonotoneX).x(d => x(d.annee)).y(d => yAttaques(d.attaques)));
    }

    if (!estMobile || serieMobile === 'films') {
      svg.append('path')
        .datum(donnees)
        .attr('fill', 'none')
        .attr('stroke', '#950E0E')
        .attr('stroke-width', 2.2)
        .attr('d', d3.line().curve(d3.curveMonotoneX).x(d => x(d.annee)).y(d => yFilms(d.films)));
    }

    const ligneGuide = svg.append('line')
      .attr('y1', marge.haut)
      .attr('y2', hauteur - marge.bas)
      .attr('stroke', '#F2F7FA')
      .attr('stroke-width', 1.2)
      .style('opacity', 0);

    const bissectrice = d3.bisector(d => d.annee).left;

    svg.append('rect')
      .attr('x', marge.gauche)
      .attr('y', marge.haut)
      .attr('width', largeur - marge.gauche - marge.droite)
      .attr('height', hauteur - marge.bas - marge.haut)
      .attr('fill', 'transparent')
      .on('mousemove touchmove', function (event) {
        const [px] = d3.pointer(event, this);
        const idx = Math.min(donnees.length - 1, Math.max(0, bissectrice(donnees, x.invert(px))));
        const point = donnees[idx];
        ligneGuide.attr('x1', x(point.annee)).attr('x2', x(point.annee)).style('opacity', 1);
        afficherInfo(point);
      })
      .on('mouseleave touchend', () => {
        ligneGuide.style('opacity', 0);
      });
  }

  // Bascule d'une courbe à la fois sur mobile
  if (boutonsMobile) {
    boutonsMobile.innerHTML = `
      <button type="button" data-serie="attaques" aria-pressed="true">Attaques réelles</button>
      <button type="button" data-serie="films" aria-pressed="false">Films par an</button>
    `;
    boutonsMobile.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        serieMobile = btn.dataset.serie;
        boutonsMobile.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        tracer();
      });
    });
  }

  tracer();
  window.addEventListener('resize', tracer);
}

dessinerFilmsAttaques();
