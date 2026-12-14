// DataViz 2 : frise chronologique cliquable
async function dessinerFrise() {
  // Chargement des événements
  const reponse = await fetch('data/frise.json');
  const evenements = await reponse.json();

  const frise = document.querySelector('#frise');
  const detail = document.querySelector('#frise-detail');

  evenements.forEach(evt => {
    const li = document.createElement('li');
    const bouton = document.createElement('button');
    bouton.setAttribute('aria-pressed', 'false');
    bouton.innerHTML = `<span class="date">${evt.date}</span><span class="point" aria-hidden="true"></span><span class="titre">${evt.titre}</span>`;
    li.classList.add(evt.type || 'science');

    // Au clic : on met le bouton en évidence et on affiche le texte
    bouton.addEventListener('click', () => {
      frise.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
      bouton.setAttribute('aria-pressed', 'true');
      detail.innerHTML = `<h4>${evt.titre} (${evt.date})</h4><p>${evt.texte}</p><p class="source">Source : ${evt.source}</p>`;
    });

    li.appendChild(bouton);
    frise.appendChild(li);
  });
}

dessinerFrise();
