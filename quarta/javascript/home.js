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
  /* data-unisci: a riposo le strisce si toccano (si sovrappongono di un pixel, cosi' non resta un filo chiaro), il profilo a scalini resta */
  const FESSURA = 1.5, riposo = (el) => ('unisci' in el.dataset ? -0.5 : FESSURA);
  const disegna = (el, teli, m, fessura = riposo(el)) => {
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

  /* ---------- Menu. Da telefono il pannello scende da dietro la barra, dopo due ante; la pagina sotto non si sposta ---------- */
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
  /* ---------- Tendine Servizi e Dove lavoriamo. Da PC lo stesso gesto del menu da telefono, in apertura e in chiusura:
     il blocco resta "open" finche' le ante non sono risalite. Da telefono sono voci che si aprono dentro il menu ---------- */
  const PC = matchMedia('(min-width: 1101px)');
  const tendine = $$('.site-nav-dropdown');
  tendine.forEach((d) => {
    d.removeAttribute('name'); /* con name il browser chiuderebbe l'altra di colpo */
    const t = document.createElement('div'), pannello = $('.site-nav-dropdown-panel', d);
    t.className = 'tendina'; t.innerHTML = '<div class="anta anta-1"></div><div class="anta anta-2"></div>';
    pannello.before(t); t.append(pannello);
  });
  const scendi = (d) => { d.open = true; d.offsetHeight; d.classList.add('scesa'); };
  const risali = (d) => {
    if (!d.classList.contains('scesa')) { if (!PC.matches) d.open = false; return; }
    d.classList.remove('scesa');
    Promise.allSettled($('.tendina', d).getAnimations({ subtree: true }).map((a) => a.finished)).then(() => { if (!d.classList.contains('scesa')) d.open = false; });
  };
  tendine.forEach((d) => $('summary', d).addEventListener('click', (e) => {
    tendine.forEach((altra) => { if (altra !== d) risali(altra); });
    if (!PC.matches) return;
    e.preventDefault();
    if (d.classList.contains('scesa')) risali(d); else scendi(d);
  }));
  PC.addEventListener('change', () => tendine.forEach((d) => { d.classList.remove('scesa'); d.open = false; }));
  document.addEventListener('click', (e) => { if (PC.matches) tendine.forEach((d) => { if (!d.contains(e.target)) risali(d); }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && PC.matches) tendine.forEach((d) => { if (d.classList.contains('scesa')) { risali(d); $('summary', d).focus(); } }); });

  /* ---------- Solo telefono: le foto a teli prendono la forma scritta in data-tel ---------- */
  gsap.matchMedia().add(TEL, () => {
    const formati = $$('[data-tel]'), prima = formati.map((el) => el.style.clipPath);
    formati.forEach((el) => disegna(el, forma(el), linea(el)));
    return () => formati.forEach((el, i) => { el.style.clipPath = prima[i]; });
  });

  /* ---------- I nostri lavori: il cursore fra prima e dopo ---------- */
  const cursori = $$('.cursore').map((el) => {
    const c = { el, toccato: false, metti: (v) => el.style.setProperty('--n', v) };
    const input = $('input', el);
    const sposta = (v) => { c.toccato = true; c.tween?.pause(); c.metti(v); };
    input.addEventListener('input', () => sposta(input.value));
    /* Col dito la riga si muove solo se il gesto va di lato, o con un tocco secco: scorrendo la pagina resta dov'e' */
    let g = null;
    const segue = (e) => {
      const r = el.getBoundingClientRect();
      input.value = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
      sposta(input.value);
    };
    el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button) return;
      g = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, mosso: false, valore: input.value, toccato: c.toccato };
      if (e.pointerType !== 'mouse') return;
      e.preventDefault(); input.focus({ preventScroll: true, focusVisible: false });
      g.mosso = true; el.setPointerCapture(e.pointerId); segue(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      if (!g.mosso) {
        const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y);
        if (Math.max(dx, dy) < 8) return;
        if (dx <= dy) { g = null; return; }
        g.mosso = true; el.setPointerCapture(e.pointerId);
      }
      segue(e);
    });
    el.addEventListener('pointerup', (e) => {
      if (g && e.pointerId === g.id && !g.mosso && e.timeStamp - g.t < 300) segue(e);
      g = null;
    });
    el.addEventListener('pointercancel', (e) => {
      if (!g || e.pointerId !== g.id) return;
      if (g.mosso) { input.value = g.valore; c.metti(g.valore); c.toccato = g.toccato; }
      g = null;
    });
    return c;
  });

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
        else if (v.quota) { /* si apre solo quando se ne vede una parte vera: cosi' il gesto non va perso sotto il bordo */
          const visto = Math.min(r.bottom, basso) - Math.max(r.top, alto);
          if (visto >= v.quota * Math.min(r.height, basso - alto)) v.apri();
        }
        else if (r.bottom > alto + soglia && r.top < basso - soglia) v.apri();
      });
    };
    let attesa = 0;
    const suScorri = () => { attesa ||= requestAnimationFrame(() => { attesa = 0; guarda(); }); };
    addEventListener('scroll', suScorri, { passive: true }); addEventListener('resize', suScorri);
    const segui = (el, tween, quota = 0) => {
      let aperto = false;
      vivi.set(el, {
        quota,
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
      const riga = { f: FESSURA };
      const mostra = () => disegna(el, ora, m, riga.f);
      const tl = gsap.timeline({ paused: true, onUpdate: mostra });
      ora.forEach((q, i) => tl.to(q, { ...fine[i], duration: opzioni.duration, ease: opzioni.ease }, (opzioni.delay || 0) + i * opzioni.stagger));
      if (riposo(el) !== FESSURA) tl.to(riga, { f: riposo(el), duration: 0.4, ease: 'power2.inOut' });
      mostra();
      const pausa = tl.pause.bind(tl);
      tl.pause = (t) => { pausa(t); if (t === 0) mostra(); return tl; };
      segui(el, tl, opzioni.quota);
    };

    /* la casa si alza dai teli in piano: prima il colmo di bronzo, poi la foto */
    $$('.hero-colmo, .hero-foto').forEach((el, k) => telo(el, 'casa', { duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: k * 0.14 }));
    $$('[data-apri]').forEach((el) => telo(el, 'apri', { duration: 0.9, ease: 'power3.out', stagger: 0.07, quota: 0.6 }));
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

    /* il cursore: la riga passa sulla foto e si ferma a meta'. Chi l'ha gia' mosso lo ritrova dove l'ha lasciato */
    cursori.forEach((c) => {
      const riga = { x: 88 };
      const tween = c.tween = gsap.to(riga, { x: 50, duration: 1.3, ease: 'power3.inOut', paused: true, onUpdate: () => c.metti(riga.x) });
      segui(c.el, {
        restart: () => { if (!c.toccato) tween.restart(); },
        pause: () => { if (!c.toccato) { tween.pause(0); c.metti(88); } },
      });
      if (!c.toccato) c.metti(88);
      ferma.push(() => { tween.kill(); c.metti($('input', c.el).value); });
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
