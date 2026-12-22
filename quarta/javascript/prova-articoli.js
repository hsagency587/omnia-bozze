/* SOLO PER LA PROVA, da togliere online. /?articoli=14 riempie la sezione con 14 articoli finti, divisi per servizio.
   Senza niente nell'indirizzo si vede la pagina com'e' all'inizio: un articolo solo. */
(() => {
  const quanti = Math.min(200, parseInt(new URLSearchParams(location.search).get('articoli'), 10) || 1);
  if (quanti < 2) return;
  const servizi = ['Rifacimento facciate', 'Tetti e coperture', 'Ristrutturazione bagno', 'Ristrutturazione casa'];
  const voci = servizi.map(() => []);
  for (let i = 0; i < quanti - 1; i++) voci[[0, 1, 0, 2, 3, 1, 0][i % 7]].push('<li><a href="#articoli">Titolo dell’articolo</a></li>');
  const indice = document.createElement('div');
  indice.className = 'articoli-indice';
  indice.innerHTML = servizi.map((s, i) => (voci[i].length ? `<details class="articoli-gruppo" open><summary>${s}</summary><ul>${voci[i].join('')}</ul></details>` : '')).join('');
  document.querySelector('.articolo').after(indice);
})();
