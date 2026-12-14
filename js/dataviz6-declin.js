// Charge chiffres.json et declin.json pour animer les compteurs, les ailerons et la courbe
async function dessinerDeclin() {
  const [chiffres, declin] = await Promise.all([
    d3.json('data/chiffres.json'),
    d3.json('data/declin.json')
  ]);

  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duree = reduit ? 0 : 2000;

  // 1. Compteur des requins tués 
  const compteurRequins = document.querySelector('#compteur-requins');
  const zoneChoc = document.querySelector('#choc-chiffres');
  if (compteurRequins && zoneChoc) {
    const cible = chiffres.requinsTues.estimation;
    const obsCompteur = new IntersectionObserver(entrees => {
      if (entrees[0].isIntersecting) {
        d3.select(compteurRequins).transition().duration(duree).tween('text', () => {
          const interp = d3.interpolateRound(0, cible);
          return t => {
            compteurRequins.textContent = interp(t).toLocaleString('fr-FR');
          };
        });
        obsCompteur.disconnect();
      }
    }, { threshold: 0.25 });
    obsCompteur.observe(zoneChoc);
  }

  // 2. Représentation de l'ordre de grandeur des requins tués
  const canvas = document.querySelector('#canvas-ailerons');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width = 640;
    const h = canvas.height = 120;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#950E0E';

    for (let i = 0; i < 320; i++) {
      const ax = (i * 22) % (w - 12);
      const ay = Math.floor((i * 22) / (w - 12)) * 12 + 12;
      if (ay > h - 4) break;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + 5, ay - 9);
      ctx.lineTo(ax + 10, ay);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 3. Courbe d'aire D3 du déclin (indice 100 en 1970 -> 29 aujourd'hui, soit -71 %)
  const zoneGraphique = document.querySelector('#declin-graphique');
  if (zoneGraphique && Array.isArray(declin.points)) {
    const largeur = 700, hauteur = 280;
    const marge = { haut: 20, droite: 20, bas: 36, gauche: 45 };

    const svg = d3.select(zoneGraphique).append('svg')
      .attr('viewBox', `0 0 ${largeur} ${hauteur}`)
      .attr('role', 'img')
      .attr('aria-label', 'Déclin des requins océaniques de 71 % depuis 1970');

    const x = d3.scaleLinear()
      .domain(d3.extent(declin.points, d => d.annee))
      .range([marge.gauche, largeur - marge.droite]);

    const y = d3.scaleLinear()
      .domain([0, 100])
      .range([hauteur - marge.bas, marge.haut]);

    svg.append('g')
      .attr('transform', `translate(0,${hauteur - marge.bas})`)
      .call(d3.axisBottom(x).ticks(7).tickFormat(d => d))
      .selectAll('text').attr('fill', '#F2F7FA');

    svg.append('g')
      .attr('transform', `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(5))
      .selectAll('text').attr('fill', '#F2F7FA');

    const aire = d3.area()
      .x(d => x(d.annee))
      .y0(hauteur - marge.bas)
      .y1(d => y(d.indice));

    const ligne = d3.line()
      .x(d => x(d.annee))
      .y(d => y(d.indice));

    // Dégradé rouge qui s'estompe vers le bas (comme la maquette)
    const defs = svg.append('defs');
    const degrade = defs.append('linearGradient').attr('id', 'degrade-declin').attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
    degrade.append('stop').attr('offset', '0%').attr('stop-color', '#C41818').attr('stop-opacity', 0.85);
    degrade.append('stop').attr('offset', '100%').attr('stop-color', '#950E0E').attr('stop-opacity', 0.05);

    svg.append('path')
      .datum(declin.points)
      .attr('fill', 'url(#degrade-declin)')
      .attr('d', aire.curve(d3.curveMonotoneX));

    svg.append('path')
      .datum(declin.points)
      .attr('fill', 'none')
      .attr('stroke', '#FF5A5A')
      .attr('stroke-width', 3)
      .attr('d', ligne.curve(d3.curveMonotoneX));
  }

  // 4. Ailerons SVG qui s'atténuent au scroll sur ordinateur (masqués sur mobile)
  const zoneAilerons = document.querySelector('#declin-ailerons');
  if (zoneAilerons && window.innerWidth > 600) {
    const total = 20;
    const nbDisparus = Math.round((Math.abs(declin.variationPct) / 100) * total);

    const svgAilerons = d3.select(zoneAilerons).append('svg')
      .attr('viewBox', '0 0 520 34')
      .attr('aria-hidden', 'true');

    const triangles = svgAilerons.selectAll('polygon')
      .data(d3.range(total))
      .join('polygon')
      .attr('points', '0,24 8,4 16,24')
      .attr('transform', d => `translate(${d * 25 + 6}, 4)`)
      .attr('fill', '#7BBDE8')
      .style('transition', reduit ? 'none' : 'opacity 0.35s ease');

    const obsAilerons = new IntersectionObserver(entrees => {
      if (entrees[0].isIntersecting) {
        triangles.each(function (_, i) {
          if (i >= total - nbDisparus) {
            setTimeout(() => d3.select(this).style('opacity', '0.15'), i * 60);
          }
        });
        obsAilerons.disconnect();
      }
    }, { threshold: 0.3 });
    obsAilerons.observe(zoneAilerons);
  }
}

dessinerDeclin();
