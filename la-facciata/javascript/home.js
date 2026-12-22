/* Omnia, home, versione 3 «La facciata». JavaScript semplice, nessuna libreria da scaricare.

   Pezzi portati da React:
   - Skiper UI (https://skiper-ui.com), gratuiti con attribuzione: skiper52 ExpandOnHover
     (skiper40 CssLink è nel CSS).
   - React Bits (https://reactbits.dev), MIT + Commons Clause, Copyright (c) 2026 David Haz:
     Staggered Menu, Scroll Expand, Split Text, Flowing Menu. Licenza in LICENZE.txt. */
(function () {
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tutti = (s, r = document) => Array.from(r.querySelectorAll(s));
  const stringi = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- chi torna su un punto lo ritrova vivo ----------
     entra: l'elemento è dentro lo schermo. esci: è uscito del tutto, quindi si può richiudere senza che si veda */
  function ritorno(elementi, entra, esci, sotto = 10) {
    const dentro = new IntersectionObserver((v) => v.forEach((e) => { if (e.isIntersecting) entra(e.target); }), { rootMargin: `0px 0px -${sotto}% 0px` });
    const fuori = new IntersectionObserver((v) => v.forEach((e) => { if (!e.isIntersecting) esci(e.target); }));
    elementi.forEach((el) => { dentro.observe(el); fuori.observe(el); });
  }

  /* ---------- skiper52: la facciata ---------- */
  function facciata(el) {
    const tutte = tutti('.finestra', el);
    let finestre = [];
    let base = []; // quanta parte del suo piano ha ogni finestra a riposo
    let piani = []; // sul PC un piano solo; da telefono due, uno sopra l'altro
    let quota = [];
    let vive = false; // risponde al mouse solo quando ha finito di aprirsi
    let pronte = false;
    let raf = 0;
    let m;
    // stessa curva del CSS: cubic-bezier(.76, 0, .24, 1)
    const curva = (t) => {
      let u = t;
      for (let k = 0; k < 6; k++) {
        const x = 3 * (1 - u) * (1 - u) * u * 0.76 + 3 * (1 - u) * u * u * 0.24 + u * u * u - t;
        const d = 3 * (1 - u) * (1 - u) * 0.76 + 6 * (1 - u) * u * (0.24 - 0.76) + 3 * u * u * (1 - 0.24);
        if (Math.abs(x) < 1e-4 || d < 1e-4) break;
        u = stringi(u - x / d, 0, 1);
      }
      return u * u * (3 - 2 * u);
    };
    // solo le due foto rispondono al mouse, e di poco
    function allarga(i) {
      if (i < 0 || finestre[i].classList.contains('campo')) return base.slice();
      return base.map((b, k) => (k === i ? b + 0.06 : b - (0.06 * b) / (1 - base[i])));
    }

    function misura() {
      const css = getComputedStyle(document.documentElement);
      const stretto = innerWidth <= 760;
      finestre = tutte;
      base = stretto ? [0.15, 0.8, 0.2, 0.63, 0.22] : [0.1, 0.48, 0.1, 0.22, 0.1];
      piani = stretto ? [{ f: [1, 2], alto: 0.6 }, { f: [0, 3, 4], alto: 0.4 }] : [{ f: [0, 1, 2, 3, 4], alto: 1 }];
      const g = parseFloat(css.getPropertyValue('--vuoto')) || 10;
      const H = el.clientHeight;
      m = { H, g };
      let y = 0;
      piani.forEach((p) => {
        p.y = y;
        p.h = (H - g * (piani.length - 1)) * p.alto;
        p.libero = el.clientWidth - g * (p.f.length - 1);
        y += p.h + g;
      });
      // ogni finestra è larga come nel suo momento più largo; la foto dentro resta ferma e della stessa misura
      m.larghe = finestre.map((f, i) => {
        const p = piani.find((q) => q.f.includes(i));
        const w = p.libero * Math.max(stretto ? base[i] : allarga(i)[i], 1 / p.f.length);
        f.style.width = w + 'px';
        f.style.height = p.h + 'px';
        const img = f.firstElementChild;
        if (img) {
          const r = img.getAttribute('height') / img.getAttribute('width');
          const iw = Math.max(w, p.h / r);
          const fuoco = parseFloat((stretto && f.dataset.fuocoTelefono) || f.dataset.fuoco);
          img.style.width = iw + 'px';
          img.style.height = iw * r + 'px';
          img.style.transform = `translate3d(${((w - iw) / 2).toFixed(1)}px,${(-(iw * r - p.h) * fuoco).toFixed(1)}px,0)`;
        }
        return w;
      });
    }
    function disegna() {
      piani.forEach((p) => {
        let x = 0;
        p.f.forEach((i) => {
          const w = p.libero * quota[i];
          const lato = (m.larghe[i] - w) / 2;
          finestre[i].style.transform = `translate3d(${(x - lato).toFixed(2)}px,${p.y.toFixed(2)}px,0)`;
          finestre[i].style.clipPath = `inset(0px ${lato.toFixed(2)}px 0px ${lato.toFixed(2)}px round 3px 3px 0px 0px)`;
          x += w + m.g;
        });
      });
    }
    function vai(a, durata, poi) {
      cancelAnimationFrame(raf);
      const da = quota.slice();
      const via = performance.now();
      const giro = (t) => {
        const p = stringi((t - via) / durata, 0, 1);
        const e = curva(p);
        quota = da.map((v, k) => v + (a[k] - v) * e);
        disegna();
        if (p < 1) raf = requestAnimationFrame(giro); else if (poi) poi();
      };
      raf = requestAnimationFrame(giro);
    }
    const uguali = () => finestre.map((f, i) => 1 / piani.find((p) => p.f.includes(i)).f.length);

    misura();
    quota = fermo ? base.slice() : uguali();
    disegna();
    el.classList.add('pronta');
    let largo = el.clientWidth;
    new ResizeObserver(() => {
      if (el.clientWidth === largo && el.clientHeight === m.H) return;
      largo = el.clientWidth;
      cancelAnimationFrame(raf);
      misura();
      quota = base.slice();
      vive = !fermo;
      disegna();
    }).observe(el);
    if (fermo) return;

    if (mouse) {
      tutte.forEach((f, i) => f.addEventListener('pointerenter', () => { if (vive) vai(allarga(i), 700); }));
      el.addEventListener('pointerleave', () => { if (vive) vai(base, 700); });
    }

    // le finestre partono tutte uguali e prendono la loro larghezza. La prima volta aspettano le foto, al massimo 2,5 secondi
    let vista = false;
    let aperta = false;
    const apri = () => {
      if (!vista || !pronte || aperta) return;
      aperta = true;
      vai(base, 1000, () => { vive = true; });
    };
    const arrivate = tutti('img', el).map((img) => (img.complete ? 0 : new Promise((ok) => { img.onload = img.onerror = ok; })));
    Promise.race([Promise.all(arrivate), new Promise((ok) => setTimeout(ok, 2500))]).then(() => { performance.mark('finestre'); pronte = true; apri(); });
    ritorno([el], () => { vista = true; apri(); }, () => {
      cancelAnimationFrame(raf);
      vista = vive = aperta = false;
      quota = uguali();
      disegna();
    });
  }
  tutti('[data-facciata]').forEach(facciata);

  /* ---------- Split Text: i titoli di sezione salgono riga per riga ---------- */
  function dividi(t) {
    const testo = t._testo || (t._testo = t.textContent.replace(/\s+/g, ' ').trim());
    const parole = testo.split(' ');
    t.innerHTML = parole.map((p) => `<span>${p}</span>`).join(' ');
    const righe = [];
    let alto = null;
    Array.from(t.children).forEach((s, i) => {
      if (alto === null || Math.abs(s.offsetTop - alto) > 4) { righe.push([]); alto = s.offsetTop; }
      righe[righe.length - 1].push(parole[i]);
    });
    t.innerHTML = righe.map((r, i) => `<span class="riga-maschera"><span style="--n:${i}">${r.join(' ')}</span></span>`).join(' ');
  }
  const apre = (el) => el.classList.add('su');
  const chiude = (el) => el.classList.remove('su');
  if (fermo) tutti('[data-apre], [data-titolo]').forEach(apre);
  else {
    ritorno(tutti('[data-apre]'), apre, chiude);
    document.fonts.ready.then(() => {
      const titoli = tutti('[data-titolo]');
      titoli.forEach(dividi);
      ritorno(titoli, apre, chiude, 0); // partono appena spuntano: mai uno spazio vuoto al posto del titolo
      let largo = innerWidth;
      addEventListener('resize', () => { if (innerWidth !== largo) { largo = innerWidth; titoli.forEach(dividi); } });
    });
  }

  /* ---------- articoli: gruppi per servizio e pagine ---------- */
  const lista = document.querySelector('.articoli-lista');
  if (lista) {
    const articoli = tutti('.articolo', lista);
    const gruppi = [...new Set(articoli.map((a) => a.dataset.gruppo))];
    const stretto = matchMedia('(max-width: 760px)');
    let gruppo = '';
    let pagina = 0;
    const testa = document.createElement('div');
    testa.className = 'articoli-gruppi';
    testa.setAttribute('role', 'group');
    testa.setAttribute('aria-label', 'Articoli per servizio');
    const bottone = (nome, valore) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = nome;
      b.addEventListener('click', () => { gruppo = valore; pagina = 0; mostra(); });
      b._valore = valore;
      testa.append(b);
    };
    bottone('Tutti', '');
    gruppi.forEach((g) => bottone(g, g));
    // da telefono i pulsanti diventano una tendina sola, accanto al titolo
    const scelta = document.createElement('select');
    scelta.className = 'articoli-scelta';
    scelta.setAttribute('aria-label', 'Articoli per servizio');
    scelta.append(new Option('Tutti', ''), ...gruppi.map((g) => new Option(g, g)));
    scelta.addEventListener('change', () => { gruppo = scelta.value; pagina = 0; mostra(); });
    if (gruppi.length > 1) document.querySelector('.articoli-testa').append(testa, scelta);

    const piede = document.createElement('div');
    piede.className = 'articoli-pagine';
    piede.innerHTML = '<button type="button" aria-label="Articoli precedenti"></button><span aria-live="polite"></span><button type="button" aria-label="Articoli successivi"></button>';
    const [prima, , dopo] = piede.children;
    prima.addEventListener('click', () => { pagina--; mostra(); });
    dopo.addEventListener('click', () => { pagina++; mostra(); });
    // la lista tiene l'altezza della pagina più piena: cambiando gruppo o pagina quello che sta sotto non si sposta
    function altezza(quanti, piena) {
      if (stretto.matches) {
        // da telefono serve solo sfogliando: le frecce restano sotto il pollice
        lista.style.minHeight = '';
        if (piena && pagina === 0) lista._piena = lista.offsetHeight;
        if (piena && pagina > 0 && lista._piena) lista.style.minHeight = lista._piena + 'px';
        return;
      }
      const riga = Math.max(...articoli.map((a) => a.offsetHeight)); // quelli nascosti valgono 0
      const css = getComputedStyle(lista);
      const colonne = css.gridTemplateColumns.split(' ').length;
      const righe = Math.ceil(Math.min(quanti, articoli.length) / colonne);
      lista.style.minHeight = righe * riga + (righe - 1) * parseFloat(css.rowGap) + 'px';
    }
    function mostra() {
      const quanti = stretto.matches ? 3 : 6;
      // le frecce: accanto ai gruppi sul PC, sotto la lista sul telefono, a portata di pollice
      if (stretto.matches) lista.after(piede); else document.querySelector('.articoli-testa').append(piede);
      const scelti = articoli.filter((a) => !gruppo || a.dataset.gruppo === gruppo);
      const pagine = Math.ceil(scelti.length / quanti);
      pagina = stringi(pagina, 0, pagine - 1);
      articoli.forEach((a) => { const i = scelti.indexOf(a); a.hidden = i < pagina * quanti || i >= (pagina + 1) * quanti; a.classList.toggle('primo', i === pagina * quanti); });
      scelta.value = gruppo;
      Array.from(testa.children).forEach((b) => b.setAttribute('aria-pressed', b._valore === gruppo));
      piede.hidden = articoli.length <= quanti;
      piede.style.display = piede.hidden || (stretto.matches && pagine < 2) ? 'none' : '';
      piede.style.visibility = pagine > 1 ? '' : 'hidden';
      prima.disabled = pagina === 0;
      dopo.disabled = pagina === pagine - 1;
      piede.children[1].textContent = `${pagina + 1} / ${pagine}`;
      altezza(quanti, pagine > 1);
    }
    mostra();
    addEventListener('resize', mostra);
  }

  /* ---------- Flowing Menu: il colore entra ed esce dal bordo più vicino al mouse. Il nome non si muove ---------- */
  if (mouse) {
    tutti('.aree-citta-lista a').forEach((a) => {
      const lato = (e) => {
        const r = a.getBoundingClientRect();
        a.style.setProperty('--lato', e.clientY < r.top + r.height / 2 ? '0%' : '100%');
      };
      a.addEventListener('pointerenter', lato);
      a.addEventListener('pointerleave', lato);
    });
  }

  /* ---------- Staggered Menu: tre ante da telefono ---------- */
  const barra = document.querySelector('.site-nav');
  const tasto = document.querySelector('.site-nav-toggle');
  [1, 2].forEach((n) => {
    const anta = document.createElement('div');
    anta.className = 'anta anta-' + n;
    barra.append(anta);
  });
  function menu(apri) {
    barra.classList.toggle('menu-aperto', apri);
    tasto.setAttribute('aria-expanded', apri);
    tasto.setAttribute('aria-label', apri ? 'Chiudi il menu' : 'Apri il menu');
    document.documentElement.style.overflow = apri ? 'hidden' : '';
  }
  const tendine = tutti('.site-nav-dropdown');
  tasto.addEventListener('click', () => menu(!barra.classList.contains('menu-aperto')));
  barra.addEventListener('click', (e) => { if (e.target.closest('.site-nav-menu a')) menu(false); });
  document.addEventListener('click', (e) => tendine.forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    tendine.forEach((d) => { d.open = false; });
    if (barra.classList.contains('menu-aperto')) { menu(false); tasto.focus(); }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', () => menu(false));
})();
