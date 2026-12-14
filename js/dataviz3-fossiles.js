import { Map as CarteLeaflet, GeoJSON, CircleMarker, LayerGroup } from 'leaflet';

// DataViz 3 : carte des fossiles de mégalodon
async function dessinerCarte() {
  // Chargement des données
  const reponse = await fetch('data/fossiles.json');
  const fossiles = await reponse.json();

  const curseur = document.querySelector('#curseur-age');
  const texteAge = document.querySelector('#valeur-age');
  const compteur = document.querySelector('#carte-compteur');
  const listeEre = document.querySelector('#liste-ere');

  // Nom du pays en français (les codes océaniques type "O2" deviennent "Océan")
  const noms = new Intl.DisplayNames(['fr'], { type: 'region' });
  function nomPays(code) {
    try { return noms.of(code === 'UK' ? 'GB' : code); } catch (e) { return 'Océan'; }
  }

  // Ère géologique d'après l'âge moyen du fossile (en millions d'années)
  function ere(f) {
    const milieu = (f.ageMax + f.ageMin) / 2;
    if (milieu > 23.03) return 'Oligocène';
    if (milieu > 5.333) return 'Miocène';
    return 'Pliocène';
  }

  // Création de la carte
  const carte = new CarteLeaflet('map', { scrollWheelZoom: false, minZoom: 1, maxBounds: [[-60, -190], [85, 200]], worldCopyJump: false }).setView([25, 10], 2);
  // Fond de carte : les continents (Natural Earth) en bleu clair sur la mer bleu nuit, sans appel à un serveur de tuiles
  const monde = await (await fetch('data/monde.json')).json();
  new GeoJSON(monde, { style: { fillColor: '#7BBDE8', fillOpacity: 1, color: '#4E8EA2', weight: 0.6 }, interactive: false }).addTo(carte);
  carte.attributionControl.addAttribution('Fond de carte : Natural Earth');
  const marqueurs = new LayerGroup().addTo(carte);

  // Texte accessible en français à la place du "Map" par défaut
  carte.getContainer().setAttribute('aria-label', 'Carte des fossiles de mégalodon');

  // Si la fenêtre change de taille (rotation du téléphone), on recalcule la carte
  window.addEventListener('resize', () => carte.invalidateSize());

  // Liste par ère : nombre de fossiles par pays
  function afficherListe(visibles) {
    const groupes = d3.group(visibles, ere);
    let html = '';
    ['Pliocène', 'Miocène', 'Oligocène'].forEach(nom => {
      if (!groupes.has(nom)) return;
      const parPays = d3.rollups(groupes.get(nom), v => v.length, f => nomPays(f.pays))
        .sort((a, b) => b[1] - a[1]);
      html += `<h4>${nom} (${groupes.get(nom).length} fossiles)</h4><ul>`;
      parPays.forEach(p => { html += `<li>${p[0]} : ${p[1]}</li>`; });
      html += '</ul>';
    });
    listeEre.innerHTML = html || '<p>Aucun fossile pour cette période.</p>';
  }

  // Affiche les fossiles dont l'âge contient la valeur du curseur
  function afficherFossiles() {
    const age = +curseur.value;
    texteAge.textContent = age === 0
      ? "aujourd'hui"
      : `il y a ${age.toLocaleString('fr-FR')} millions d'années`;

    const visibles = fossiles.filter(f => f.ageMin <= age && f.ageMax >= age);
    compteur.textContent = `${visibles.length} fossile(s) daté(s) de cette période.`;

    // On met à jour la liste (téléphone) et les points (ordinateur)
    afficherListe(visibles);
    marqueurs.clearLayers();
    visibles.forEach(f => {
      new CircleMarker([f.lat, f.lng], {
        radius: 6, color: '#F2F7FA', weight: 2, fillColor: '#033144', fillOpacity: 1
      })
        .bindPopup(`<strong>${nomPays(f.pays)}</strong> ${f.lieu}<br>Âge : ${f.ageMin} à ${f.ageMax} Ma<br><small>${f.ref}</small>`)
        .addTo(marqueurs);
    });
  }

  curseur.addEventListener('input', afficherFossiles);
  afficherFossiles();
}

dessinerCarte();
