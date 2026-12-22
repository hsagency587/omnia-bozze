/* La home vera, fino ai servizi, con le foto da provare. vista.html?a=B&s=C : a = apertura, s = seconda sezione */
(() => {
  const q = new URLSearchParams(location.search);
  const scelta = { apertura: q.get('a') || 'A', seconda: q.get('s') || 'A' };
  const tel = matchMedia('(max-width: 700px)');
  const img = { apertura: document.querySelector('.hero-foto img'), seconda: document.querySelector('.chi-siamo-immagine img') };
  const barra = document.querySelector('.cambia'), titolo = barra.querySelector('p'), lettere = barra.querySelector('div');
  if (q.has('foto')) barra.remove(); else document.documentElement.classList.add('con-barra');
  document.addEventListener('click', (e) => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });

  let posto = '';
  const mostra = (p) => {
    /* da PC la seconda sezione non e' in discussione: resta quella di adesso */
    const l = p === 'seconda' && !tel.matches ? 'A' : FOTO[p][scelta[p]] ? scelta[p] : 'A', f = FOTO[p][l], i = img[p];
    i.removeAttribute('srcset'); i.removeAttribute('sizes'); i.loading = 'eager';
    i.src = `img/${f.file}.webp`;
    i.style.objectPosition = tel.matches ? f.tel : f.pc || '';
  };
  const disegna = () => {
    const n = posto === 'seconda' ? 3 : tel.matches ? 2 : 1;
    barra.querySelector('a').href = `index.html#p${n}`;
    titolo.textContent = `${n}. ${posto === 'seconda' ? 'Seconda sezione' : 'Apertura'}`;
    lettere.replaceChildren(...Object.keys(FOTO[posto]).map((l) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = l; b.setAttribute('aria-pressed', l === scelta[posto]);
      b.setAttribute('aria-label', l === 'A' ? 'A, la foto di adesso' : `Foto ${l}`);
      b.onclick = () => {
        scelta[posto] = l; mostra(posto); disegna();
        history.replaceState(null, '', `?a=${scelta.apertura}&s=${scelta.seconda}`);
      };
      return b;
    }));
  };
  const dove = () => {
    const p = tel.matches && document.querySelector('#chi-siamo').getBoundingClientRect().top < innerHeight * 0.5 ? 'seconda' : 'apertura';
    if (p !== posto) { posto = p; disegna(); }
  };
  mostra('apertura'); mostra('seconda'); dove();
  addEventListener('scroll', dove, { passive: true });
  tel.addEventListener('change', () => { mostra('apertura'); mostra('seconda'); posto = ''; dove(); });
  if (q.get('vai') === 'seconda') document.querySelector('.chi-siamo-immagine').scrollIntoView({ block: 'center', behavior: 'instant' });
})();
