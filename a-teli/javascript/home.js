/*
 * Home, versione 1 "A teli". Motore: GSAP 3.15.0, SplitText (licenza standard gratuita, gsap.com/standard-license).
 * Pezzi adattati, tutti con licenza MIT (testo in javascript/vendor/LICENZE-MIT.txt):
 *  A. Vertical Blinds, Hiroki Watanabe per Codrops: github.com/Hiro-kiii/Scroll-Transition
 *  B. Connected Grid, Codrops: github.com/codrops/ConnectedGrid
 *  C. Clip Menu con EaseReverse, Codrops: github.com/codrops/EaseReverseClipMenu
 *  D. Line Hover Styles, Codrops (in css/home.css): github.com/codrops/LineHoverStyles
 */
(() => {
  const root = document.documentElement;
  root.classList.replace('no-js', 'js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  if (!window.gsap) { root.classList.replace('js', 'no-js'); return; }
  gsap.registerPlugin(SplitText);

  /* ---------- I teli: una foto (o un pannello) divisa in strisce verticali ---------- */
  const numeri = (s) => s.split(',').map(Number);
  const forma = (el) => {
    const t = numeri(el.dataset.t), b = numeri(el.dataset.b), w = 100 / t.length;
    return t.map((v, i) => ({ l: w * i, r: w * (i + 1), t: v, b: 100 - b[i] }));
  };
  const disegna = (el, teli, m, fessura = 1.5) => {
    const x = (v, s, f) => `calc(${v.toFixed(3)}% ${s} ${f}px)`;
    const avanti = [], indietro = [];
    teli.forEach((q) => {
      const f = Math.min(fessura, (q.r - q.l) * 0.5);
      const l = x(q.l, '+', f), r = x(q.r, '-', f);
      avanti.push(`${l} ${m}%,${l} ${q.t}%,${r} ${q.t}%,${r} ${m}%`);
      indietro.unshift(`${r} ${m}%,${r} ${q.b}%,${l} ${q.b}%,${l} ${m}%`);
    });
    el.style.clipPath = `polygon(${avanti.concat(indietro).join(',')})`;
  };

  /* Due modi di chiudersi. Da chiusi non spariscono mai del tutto: resta sempre una parte di foto, quindi niente buchi */
  const chiusi = {
    /* A. Vertical Blinds: strisce sottili che si allargano dal loro centro */
    apri: (q) => { const c = (q.l + q.r) / 2, w = (q.r - q.l) * 0.16; return { ...q, l: c - w, r: c + w }; },
    /* B. Connected Grid: crescono dalla riga in comune, in alto o in basso */
    cresci: (q, m) => (m === 100 ? { ...q, t: q.t + (100 - q.t) * 0.6 } : { ...q, b: q.b * 0.4 }),
    casa: (q) => ({ ...q, t: 46 }),
  };

  /* ---------- Menu ---------- */
  const menu = $('#site-nav-menu'), tasto = $('.site-nav-toggle');
  const fermo = matchMedia('(prefers-reduced-motion: reduce)');
  gsap.matchMedia().add('(max-width: 1100px)', () => {
    /* C. Clip Menu: si apre a ritaglio e si chiude con la curva rovesciata, anche a meta' */
    const pieno = Array.from({ length: 5 }, (_, i) => ({ l: i * 20, r: (i + 1) * 20, t: 0, b: 100 }));
    const teli = pieno.map((q) => ({ ...q, b: 0 }));
    const mostra = () => disegna(menu, teli, 0, 0);
    mostra();
    const tl = gsap.timeline({ paused: true, onUpdate: mostra, onReverseComplete: () => menu.classList.remove('aperto') })
      .to(teli, { b: 100, duration: 0.6, ease: 'expo', easeReverse: true, stagger: 0.05 })
      .from(menu.children, { y: 28, autoAlpha: 0, duration: 0.5, ease: 'expo', easeReverse: true, stagger: 0.04 }, 0.2);
    const cambia = (apre) => {
      tasto.setAttribute('aria-expanded', apre);
      tasto.setAttribute('aria-label', apre ? 'Chiudi il menu' : 'Apri il menu');
      document.body.style.overflow = apre ? 'hidden' : '';
      if (apre) menu.classList.add('aperto');
      if (fermo.matches) { tl.progress(apre ? 1 : 0); menu.classList.toggle('aperto', apre); }
      else tl.timeScale(apre ? 1 : 1.5)[apre ? 'play' : 'reverse']();
    };
    const suTasto = () => cambia(tasto.getAttribute('aria-expanded') !== 'true');
    const suEsc = (e) => { if (e.key === 'Escape' && tasto.getAttribute('aria-expanded') === 'true') { cambia(false); tasto.focus(); } };
    const suLink = (e) => { if (e.target.closest('a')) cambia(false); };
    tasto.addEventListener('click', suTasto); document.addEventListener('keydown', suEsc); menu.addEventListener('click', suLink);
    return () => {
      tasto.removeEventListener('click', suTasto); document.removeEventListener('keydown', suEsc); menu.removeEventListener('click', suLink);
      tasto.setAttribute('aria-expanded', false); document.body.style.overflow = ''; menu.classList.remove('aperto'); menu.style.clipPath = '';
    };
  });
  const tendine = $$('.site-nav-dropdown');
  document.addEventListener('click', (e) => tendine.forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tendine.forEach((d) => { if (d.open && innerWidth > 1100) { d.open = false; $('summary', d).focus(); } }); });

  /* ---------- Articoli: il primo resta, gli altri quattro alla volta ---------- */
  const lista = $('.articoli-lista'), altri = $$('.articolo', lista).slice(1), PER_VOLTA = 4;
  let alCambio = () => {};
  if (altri.length > PER_VOLTA) {
    const pagine = Math.ceil(altri.length / PER_VOLTA);
    const frecce = document.createElement('div');
    frecce.className = 'articoli-frecce';
    frecce.innerHTML = '<button type="button" aria-label="Articoli precedenti"></button><span aria-live="polite"></span><button type="button" aria-label="Articoli successivi"></button>';
    $('.articoli-testa').append(frecce);
    const [prima, dopo] = $$('button', frecce);
    let pagina = 0;
    const mostra = () => {
      altri.forEach((el, i) => { el.hidden = Math.floor(i / PER_VOLTA) !== pagina; });
      $('span', frecce).textContent = `${pagina + 1} di ${pagine}`;
      prima.disabled = pagina === 0; dopo.disabled = pagina === pagine - 1;
    };
    const vai = (d) => { pagina += d; mostra(); alCambio(); };
    prima.addEventListener('click', () => vai(-1)); dopo.addEventListener('click', () => vai(1));
    mostra();
  }

  /* ---------- Tutto il movimento, solo se non e' chiesto di ridurlo ----------
     Ogni elemento si apre quando entra nello schermo, da sopra o da sotto, e poi resta fermo.
     Si richiude solo quando e' uscito del tutto: chi torna indietro lo ritrova vivo. */
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', (ctx) => {
    const vivi = new Map();
    /* conta la posizione dell'elemento intero: IntersectionObserver guarderebbe solo la parte non ritagliata e lo aprirebbe tardi */
    const barra = $('.site-nav');
    const guarda = () => {
      const alto = barra.offsetHeight, basso = innerHeight, soglia = basso * 0.04;
      [...vivi].map(([el, v]) => [v, el.getBoundingClientRect()]).forEach(([v, r]) => {
        if (!r.height || r.bottom <= 0 || r.top >= basso) v.chiudi();
        else if (r.bottom > alto + soglia && r.top < basso - soglia) v.apri();
      });
    };
    let attesa = 0;
    const suScorri = () => { attesa ||= requestAnimationFrame(() => { attesa = 0; guarda(); }); };
    addEventListener('scroll', suScorri, { passive: true }); addEventListener('resize', suScorri);
    const segui = (el, tween) => {
      let aperto = false;
      vivi.set(el, {
        apri: () => { if (!aperto) { aperto = true; tween.restart(true); } },
        chiudi: () => { if (aperto) { aperto = false; tween.pause(0); } },
      });
      suScorri();
    };

    const originali = new Map();
    const telo = (el, modo, opzioni) => {
      originali.set(el, el.style.clipPath);
      const fine = forma(el), m = +el.dataset.m, inizio = fine.map((q) => chiusi[modo](q, m));
      const ora = inizio.map((q) => ({ ...q }));
      const mostra = () => disegna(el, ora, m);
      const tl = gsap.timeline({ paused: true, onUpdate: mostra });
      ora.forEach((q, i) => tl.to(q, { ...fine[i], duration: opzioni.duration, ease: opzioni.ease }, (opzioni.delay || 0) + i * opzioni.stagger));
      mostra();
      const pausa = tl.pause.bind(tl);
      tl.pause = (t) => { pausa(t); if (t === 0) mostra(); return tl; };
      segui(el, tl);
    };

    /* la casa si alza dai teli in piano: prima il colmo di bronzo, poi la foto */
    $$('.hero-colmo, .hero-foto').forEach((el, k) => telo(el, 'casa', { duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: k * 0.14 }));
    $$('[data-apri]').forEach((el) => telo(el, 'apri', { duration: 0.9, ease: 'power3.out', stagger: 0.07 }));
    $$('[data-cresci]').forEach((el) => telo(el, 'cresci', { duration: 0.9, ease: 'power3.out', stagger: el.classList.contains('aree-tetto') ? 0.05 : 0.08 }));
    alCambio = () => $$('.articolo:not(:first-child):not([hidden]) [data-apri]').forEach((el) => { vivi.get(el).chiudi(); vivi.get(el).apri(); });

    /* titoli: SplitText, parola per parola */
    document.fonts.ready.then(() => ctx.add(() => {
      $$('[data-titolo]').forEach((el) => {
        SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'parola', onSplit: (s) => {
          el.classList.add('diviso'); s.words[0].classList.add('prima');
          segui(el, gsap.from(s.words, { yPercent: 105, duration: 0.6, ease: 'expo.out', stagger: 0.05, paused: true }));
        } });
      });
    }));

    return () => { cancelAnimationFrame(attesa); removeEventListener('scroll', suScorri); removeEventListener('resize', suScorri); alCambio = () => {}; originali.forEach((v, el) => { el.style.clipPath = v; }); $$('.diviso').forEach((el) => el.classList.remove('diviso')); };
  });

})();
