/* Home, versione 2 «Il montacarichi». Comportamenti portati da Aceternity UI e Magic UI (vedi css/home.css). */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const root = document.documentElement;
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Pulsanti: la copia del testo che sale serve solo a vista */
  $$('.b').forEach((b) => {
    const t = document.createElement('span');
    t.className = 't';
    t.append(...b.childNodes);
    const c = document.createElement('span');
    c.className = 'copia';
    c.setAttribute('aria-hidden', 'true');
    c.textContent = t.textContent;
    b.append(t, c);
  });

  /* Menu */
  const nav = $('.site-nav'), tasto = $('.site-nav-toggle');
  const velo = document.createElement('div');
  velo.className = 'velo';
  nav.after(velo);
  let chiusura = 0;
  function menu(apri) {
    const era = nav.classList.contains('is-open') && !nav.classList.contains('chiude');
    if (era === apri) return;
    clearTimeout(chiusura);
    nav.classList.remove('chiude');
    tasto.setAttribute('aria-expanded', String(apri));
    tasto.setAttribute('aria-label', apri ? 'Chiudi il menu' : 'Apri il menu');
    document.body.style.overflow = apri ? 'hidden' : '';
    const via = () => {
      nav.classList.remove('is-open', 'chiude');
      $$('details[open]', nav).forEach((d) => d.removeAttribute('open'));
    };
    if (apri) nav.classList.add('is-open');
    else if (fermo || innerWidth > 999) via();
    else { nav.scrollTop = 0; nav.classList.add('chiude'); chiusura = setTimeout(via, 230); }
  }
  tasto.addEventListener('click', () => menu(!nav.classList.contains('is-open') || nav.classList.contains('chiude')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { menu(false); $$('details[open]', nav).forEach((d) => d.removeAttribute('open')); } });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) { menu(false); $$('details[open]', nav).forEach((d) => d.removeAttribute('open')); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu(false); $$('details[open]', nav).forEach((d) => d.removeAttribute('open')); } });
  addEventListener('resize', () => { if (innerWidth > 999 && nav.classList.contains('is-open')) menu(false); });

  /* Servizi da telefono: quattro piani, uno aperto. Da PC il tasto non c'e' e le schede restano intere */
  const schede = $$('.servizio-card'), telefono = matchMedia('(max-width: 700px)');
  const foto = schede.map((s) => $('.finestra img', s)), intere = foto.map((f) => f.sizes);
  /* il piano chiuso carica solo la foto piccola */
  const taglia = () => foto.forEach((f, i) => {
    const giusta = telefono.matches && !schede[i].classList.contains('aperta') ? '110px' : intere[i];
    if (f.sizes !== giusta) f.sizes = giusta;
  });
  function misura() {
    taglia();
    schede.forEach((s) => s.style.removeProperty('--alta'));
    if (!telefono.matches) return;
    const alte = schede.map((s) => $('.vai', s).offsetTop + $('.vai', s).offsetHeight + 10);
    schede.forEach((s, i) => s.style.setProperty('--alta', alte[i] + 'px'));
  }
  const piani = schede.map((s) => {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'piano';
    t.setAttribute('aria-label', $('h2', s).textContent.trim());
    t.addEventListener('click', () => {
      if (s.classList.contains('aperta')) return;
      /* il titolo toccato deve restare sullo schermo anche quando si chiude il piano di sopra */
      const prima = schede.find((x) => x.classList.contains('aperta'));
      const sopra = prima && schede.indexOf(prima) < schede.indexOf(s) ? prima.offsetHeight - 76 : 0;
      const arrivo = s.getBoundingClientRect().top - sopra;
      schede.forEach((x, i) => { x.classList.toggle('aperta', x === s); piani[i].setAttribute('aria-expanded', String(x === s)); });
      taglia();
      if (arrivo < 76) scrollBy({ top: arrivo - 76, behavior: fermo ? 'auto' : 'smooth' });
    });
    t.setAttribute('aria-expanded', String(s.classList.contains('aperta')));
    s.prepend(t);
    return t;
  });
  misura();
  document.fonts.ready.then(misura);
  addEventListener('resize', misura);

  /* Cabina dei contatti: si sposta sulla voce sotto il mouse */
  $$('.contatti-sidebar ul').forEach((ul) => {
    const voci = $$('li', ul), c = document.createElement('li');
    c.className = 'cabina';
    c.setAttribute('aria-hidden', 'true');
    ul.prepend(c);
    voci.forEach((v) => v.addEventListener('pointerenter', () => {
      c.style.height = v.offsetHeight + 'px';
      c.style.transform = `translateY(${v.offsetTop}px)`;
    }));
  });

  /* Aree: il quadrante ha un comando solo.
     Col mouse segue il mouse e resta dove lo si lascia: la rotella non lo muove.
     Sui telefoni, dove il mouse non c'e', segue la provincia che si sta guardando. */
  const lista = $('.aree-lista'), righe = $$('.area-riga', lista), citta = $$('.aree-citta-lista a', lista);
  citta.forEach((a) => a.classList.add('citta'));
  const quadro = document.createElement('div');
  quadro.className = 'quadrante';
  quadro.setAttribute('aria-hidden', 'true');
  righe.forEach((r) => {
    const c = r.cloneNode(true);
    $$('a', c).forEach((a) => { const s = document.createElement('span'); s.className = a.className; s.textContent = a.textContent.trim(); a.replaceWith(s); });
    $$('h2', c).forEach((t) => { const d = document.createElement('div'); d.className = 'nome'; d.textContent = t.textContent; t.replaceWith(d); });
    quadro.append(c);
  });
  lista.append(quadro);
  const cittaCopia = $$('.citta', quadro);
  let attiva = 0;
  function vai(i) {
    attiva = i;
    const r = righe[i];
    quadro.style.setProperty('--su', r.offsetTop + 'px');
    quadro.style.setProperty('--giu', lista.offsetHeight - r.offsetTop - r.offsetHeight + 'px');
  }
  vai(0);
  new ResizeObserver(() => vai(attiva)).observe(lista);
  righe.forEach((r, i) => r.addEventListener('focusin', () => vai(i)));
  citta.forEach((a, i) => {
    const segna = (si) => () => { a.classList.toggle('indicata', si); cittaCopia[i].classList.toggle('indicata', si); };
    a.addEventListener('pointerenter', segna(true));
    a.addEventListener('pointerleave', segna(false));
    a.addEventListener('focus', segna(true));
    a.addEventListener('blur', segna(false));
  });
  const colMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (colMouse) {
    /* quando la pagina scorre il browser manda un movimento finto, con il mouse nello stesso punto: non conta */
    let x = -1, y = -1, attesa = 0;
    addEventListener('scroll', () => clearTimeout(attesa), { passive: true });
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || (e.screenX === x && e.screenY === y)) return;
      x = e.screenX; y = e.screenY;
      clearTimeout(attesa);
      const i = righe.indexOf(e.target.closest ? e.target.closest('.area-riga') : null);
      if (i >= 0 && i !== attiva) attesa = setTimeout(() => vai(i), 90);
    }, { passive: true });
  }

  /* Articoli: sei per volta (quattro da telefono). Le frecce cambiano gruppo nello stesso spazio:
     la sezione resta alta uguale con qualunque numero di articoli */
  const art = $('.articoli-lista');
  if (art) {
    const tutti = $$('.articolo', art), stretto = matchMedia('(max-width: 700px)');
    const quanti = () => (stretto.matches ? 4 : 6);
    const tasti = document.createElement('div'), conto = document.createElement('span');
    tasti.className = 'gruppi-tasti';
    conto.setAttribute('role', 'status');
    let primo = 0;
    const tasto = (classe, nome, passo) => {
      const t = document.createElement('button');
      t.type = 'button';
      t.className = classe;
      t.setAttribute('aria-label', nome);
      t.addEventListener('click', () => {
        if (t.getAttribute('aria-disabled') !== 'true') mostra(primo + passo * quanti());
      });
      return t;
    };
    const indietro = tasto('indietro', 'Articoli precedenti', -1), avanti = tasto('avanti', 'Altri articoli', 1);
    function mostra(da) {
      const n = quanti();
      primo = Math.floor(da / n) * n;
      const fine = Math.min(primo + n, tutti.length);
      /* l'ultimo gruppo può essere più corto: lo spazio resta quello del gruppo di prima */
      if (primo) art.style.minHeight = art.offsetHeight + 'px';
      tutti.forEach((a, k) => {
        a.hidden = k < primo || k >= fine;
        /* da telefono il primo del gruppo sta in grande */
        a.classList.toggle('primo', k === primo);
        $('img', a).sizes = k === primo && stretto.matches ? '92vw' : '132px';
      });
      tasti.hidden = tutti.length <= n;
      conto.textContent = `${primo + 1}-${fine} di ${tutti.length}`;
      indietro.setAttribute('aria-disabled', String(primo === 0));
      avanti.setAttribute('aria-disabled', String(fine === tutti.length));
    }
    tasti.append(conto, indietro, avanti);
    art.after(tasti);
    art.classList.add('gruppi');
    mostra(0);
    let larghezza = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === larghezza) return;
      larghezza = innerWidth;
      const qui = primo;
      art.style.minHeight = '';
      mostra(0);
      mostra(qui);
    });
  }

  /* Scorrimento: menu, linea di chi siamo e, solo sui telefoni, il quadrante */
  const tempo = $('.linea-tempo'), tappe = $$('.chi-siamo-testo, .chi-siamo-metodo');
  const barra = document.createElement('div');
  barra.className = 'avanzamento';
  tempo.append(barra);
  function segui() {
    nav.classList.toggle('stretta', scrollY > 60);
    const r = tempo.getBoundingClientRect(), quota = innerHeight * .68;
    const p = fermo ? 1 : Math.max(0, Math.min(1, (quota - r.top) / r.height));
    barra.style.setProperty('--p', p.toFixed(4));
    tappe.forEach((x) => x.classList.toggle('raggiunta', fermo || x.getBoundingClientRect().top + 12 < quota));
    if (!colMouse) {
      const l = lista.getBoundingClientRect();
      if (l.bottom < 0 || l.top > innerHeight) return;
      let k = 0;
      righe.forEach((x, i) => { if (x.getBoundingClientRect().top <= innerHeight * .5) k = i; });
      if (k !== attiva) vai(k);
    }
  }
  let atteso = false;
  const chiedi = () => { if (!atteso) { atteso = true; requestAnimationFrame(() => { atteso = false; segui(); }); } };
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', chiedi);
  segui();

  if (fermo) return;

  /* Titoli e foto salgono al loro posto ogni volta che tornano in vista, scendendo e risalendo.
     Si riarmano solo quando sono fuori dallo schermo, quindi non si vede mai niente sparire. */
  const titoli = $$('.titolo-sezione, .chi-siamo h2, .contatti-testo h2');
  titoli.forEach((el) => {
    const pezzi = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    pezzi.forEach((w, i) => {
      const f = document.createElement('span'), d = document.createElement('span');
      f.className = 'parola';
      d.textContent = w;
      f.append(d);
      if (i) el.append(' ');
      el.append(f);
    });
  });
  function sali(el) {
    const p = $$('.parola', el), altezze = [...new Set(p.map((x) => x.offsetTop))];
    p.forEach((x) => x.style.setProperty('--riga', altezze.indexOf(x.offsetTop)));
    el.classList.remove('arma');
    el.classList.add('su');
  }
  const apertura = $$('.hero .finestra');
  const entra = new IntersectionObserver((v) => v.forEach((x) => {
    if (x.isIntersecting && x.target.classList.contains('arma')) sali(x.target);
  }), { rootMargin: '-70px 0px -5% 0px' });
  const esce = new IntersectionObserver((v) => v.forEach((x) => {
    if (!x.isIntersecting) { x.target.classList.remove('su'); x.target.classList.add('arma'); }
  }), { rootMargin: '60px 0px 60px 0px' });
  const osserva = (el) => { esce.observe(el); entra.observe(el); };
  document.fonts.ready.then(() => [...titoli, ...$$('.servizi .finestra')].forEach(osserva));
  Promise.race([
    Promise.all(apertura.map((f) => $('img', f).decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, 1500))
  ]).then(() => apertura.forEach((f) => { sali(f); osserva(f); }));
}());
