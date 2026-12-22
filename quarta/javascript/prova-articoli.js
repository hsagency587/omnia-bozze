/* SOLO PER LA PROVA, da togliere online. /?articoli=14 mostra la sezione dei lavori quando sono tanti.
   Senza niente nell'indirizzo si vede la pagina com'e' all'inizio: un lavoro solo. */
(() => {
  const quanti = parseInt(new URLSearchParams(location.search).get('articoli'), 10) || 1;
  if (quanti < 2) return;
  const servizi = ['Ristrutturazione casa', 'Tetti e coperture', 'Rifacimento facciate', 'Ristrutturazione bagno'];
  const elenco = document.createElement('ul');
  elenco.className = 'lavori-servizi';
  elenco.innerHTML = servizi.slice(0, quanti).map((s) => `<li><a href="#lavori">${s}</a></li>`).join('');
  document.querySelector('.lavoro-testo').after(elenco);
})();
