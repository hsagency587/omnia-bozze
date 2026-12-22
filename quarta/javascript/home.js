/*
 * Home, versione 4. Motore: GSAP 3.15.0, SplitText (licenza standard gratuita, gsap.com/standard-license).
 * Pezzi adattati:
 *  - Vertical Blinds, Hiroki Watanabe per Codrops, MIT: github.com/Hiro-kiii/Scroll-Transition
 *  - Line Hover Styles, Codrops, MIT (in css/home.css): github.com/codrops/LineHoverStyles (testo in javascript/vendor/LICENZE-MIT.txt)
 *  - Staggered Menu e Scroll Expand, React Bits, MIT + Commons Clause, Copyright (c) 2026 David Haz: testo in javascript/LICENZE.txt
 *  - Resizable Navbar e Card Hover Effect, Aceternity UI; Blur Fade, Magic UI (MIT, copyright Magic UI)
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
  /* da telefono la forma puo' essere un'altra: data-tel="cime;fondi;linea da cui si apre" */
  const TEL = '(max-width: 700px)';
  const datiTel = (el) => (el.dataset.tel && matchMedia(TEL).matches ? el.dataset.tel.split(';') : null);
  const linea = (el) => +(datiTel(el)?.[2] ?? el.dataset.m);
  const forma = (el) => {
    const tel = datiTel(el), t = numeri(tel ? tel[0] : el.dataset.t), b = numeri(tel ? tel[1] : el.dataset.b), w = 100 / t.length;
    /* da telefono le foto toccano i bordi dello schermo: li' niente fessura */
    const oltre = tel && t.length > 1 ? 0.6 : 0;
    return t.map((v, i) => ({ l: w * i - (i ? 0 : oltre), r: w * (i + 1) + (i < t.length - 1 ? 0 : oltre), t: v, b: 100 - b[i] }));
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

  /* Da chiusi non spariscono mai del tutto: resta sempre una parte di foto, quindi niente buchi */
  const chiusi = {
    /* A. Vertical Blinds: strisce sottili che si allargano dal loro centro */
    apri: (q) => { const c = (q.l + q.r) / 2, w = (q.r - q.l) * 0.16; return { ...q, l: c - w, r: c + w }; },
    casa: (q) => ({ ...q, t: 46 }),
  };

  /* ---------- Menu. Da telefono il pannello sale dal fondo dietro due ante e si ferma sulla barra; la pagina sotto non si sposta ---------- */
  const nav = $('.site-nav'), menu = $('#site-nav-menu'), tasto = $('.site-nav-toggle');
  const ante = [1, 2].map((n) => { const a = document.createElement('div'); a.className = `anta anta-${n}`; nav.append(a); return a; });
  new ResizeObserver(() => ante.forEach((a) => { a.style.height = `${menu.offsetHeight}px`; })).observe(menu);
  const aperto = () => nav.classList.contains('menu-aperto');
  const cambia = (apre) => {
    nav.classList.toggle('menu-aperto', apre);
    tasto.setAttribute('aria-expanded', apre);
    tasto.setAttribute('aria-label', apre ? 'Chiudi il menu' : 'Apri il menu');
    document.body.style.overflow = apre ? 'hidden' : '';
  };
  tasto.addEventListener('click', () => {
    if (!aperto()) { $$('details[open]', menu).forEach((d) => { d.open = false; }); menu.scrollTop = 0; }
    cambia(!aperto());
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) cambia(false); });
  document.addEventListener('click', (e) => { if (aperto() && !nav.contains(e.target)) cambia(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aperto()) { cambia(false); tasto.focus(); } });
  matchMedia('(max-width: 1100px)').addEventListener('change', () => cambia(false));
  const stringe = () => nav.classList.toggle('stretta', scrollY > 60);
  addEventListener('scroll', stringe, { passive: true }); stringe();
  const tendine = $$('.site-nav-dropdown');
  document.addEventListener('click', (e) => tendine.forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tendine.forEach((d) => { if (d.open && innerWidth > 1100) { d.open = false; $('summary', d).focus(); } }); });

  /* ---------- Solo telefono: le foto a teli prendono la forma scritta in data-tel ---------- */
  gsap.matchMedia().add(TEL, () => {
    const formati = $$('[data-tel]'), prima = formati.map((el) => el.style.clipPath);
    formati.forEach((el) => disegna(el, forma(el), linea(el)));
    return () => formati.forEach((el, i) => { el.style.clipPath = prima[i]; });
  });

  /* ---------- Articoli: ogni servizio mostra tre titoli alla volta, nello stesso spazio ---------- */
  const gruppi = $$('.articoli-gruppo'), PER_VOLTA = 3;
  gruppi.forEach((g) => {
    const voci = $$('li', g), pagine = Math.ceil(voci.length / PER_VOLTA);
    if (pagine < 2) return;
    const altri = document.createElement('button');
    altri.type = 'button'; altri.className = 'articoli-altri';
    let pagina = 0;
    const mostra = () => {
      const da = pagina * PER_VOLTA;
      voci.forEach((v, i) => { v.style.visibility = ''; v.hidden = i < da || i >= da + PER_VOLTA; });
      const testo = pagina === pagine - 1 ? 'Torna ai primi' : 'Altri articoli';
      const conto = `${da + 1}-${Math.min(da + PER_VOLTA, voci.length)} di ${voci.length}`;
      altri.innerHTML = `<b>${testo}</b><span>${conto}</span>`;
      altri.setAttribute('aria-label', `${testo}: ${$('summary', g).textContent}, ${conto}`);
    };
    altri.addEventListener('click', () => {
      $('ul', g).style.minHeight = `${$('ul', g).offsetHeight}px`;
      pagina = (pagina + 1) % pagine; mostra();
    });
    mostra(); g.append(altri);
  });
  if (gruppi.length) {
    const stretto = matchMedia('(max-width: 700px)');
    /* da telefono i servizi partono chiusi; se ce n'e' uno solo resta aperto */
    const sistema = () => gruppi.forEach((g) => { g.open = !stretto.matches || gruppi.length === 1; });
    sistema(); stretto.addEventListener('change', sistema);
    gruppi.forEach((g) => g.addEventListener('toggle', () => { if (g.open && stretto.matches) gruppi.forEach((a) => { if (a !== g) a.open = false; }); }));
  }

  /* ---------- Tutto il movimento, solo se non e' chiesto di ridurlo ----------
     Ogni elemento si apre quando entra nello schermo, da sopra o da sotto, e poi resta fermo.
     Si richiude solo quando e' uscito del tutto: chi torna indietro lo ritrova vivo. */
  gsap.matchMedia().add({ moto: '(prefers-reduced-motion: no-preference)', tel: TEL }, (ctx) => {
    if (!ctx.conditions.moto) return;
    const vivi = new Map(), ferma = [];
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
      const fine = forma(el), m = linea(el), inizio = fine.map((q) => chiusi[modo](q, m));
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
    /* le case salgono da terra una dopo l'altra. Da chiuse se ne vede gia' il tetto */
    $$('.case').forEach((el) => {
      const edifici = $$('.casa', el);
      const sali = gsap.fromTo(edifici, { y: (i, c) => c.getBBox().height * 0.65 }, { y: 0, duration: 0.9, ease: 'power3.out', stagger: { amount: 0.45, from: 'center' }, paused: true });
      segui(el, sali);
      ferma.push(() => gsap.set(edifici, { clearProps: 'transform' }));
    });
    /* le foto dei servizi: il gesto e' nel CSS */
    $$('.servizio-foto').forEach((el) => {
      segui(el, { restart: () => el.classList.add('su'), pause: () => el.classList.remove('su') });
    });

    /* titoli: SplitText, parola per parola */
    document.fonts.ready.then(() => ctx.add(() => {
      $$('[data-titolo]').forEach((el) => {
        SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'parola', onSplit: (s) => {
          el.classList.add('diviso'); s.words[0].classList.add('prima');
          segui(el, gsap.from(s.words, { yPercent: 105, duration: 0.6, ease: 'expo.out', stagger: 0.05, paused: true }));
        } });
      });
    }));

    return () => { cancelAnimationFrame(attesa); removeEventListener('scroll', suScorri); removeEventListener('resize', suScorri); ferma.forEach((f) => f()); $$('.servizio-foto').forEach((el) => el.classList.remove('su')); originali.forEach((v, el) => { el.style.clipPath = v; }); $$('.diviso').forEach((el) => el.classList.remove('diviso')); };
  });

})();
