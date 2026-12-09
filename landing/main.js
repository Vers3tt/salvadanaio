// Landing di Keepo: piccoli comportamenti, niente librerie.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // schede accessibili: clic, frecce sinistra/destra, una sola selezionata
  const tablist = (tabs, onPick) => {
    const pick = (t, focus) => {
      tabs.forEach(o => { const on = o === t; o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1; });
      if (focus) t.focus();
      onPick(t, tabs.indexOf(t));
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => pick(t));
      t.addEventListener("keydown", e => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        pick(tabs[(k + d + tabs.length) % tabs.length], true);
      });
    });
    return pick;
  };

  // hero: Home / Movimenti / Obiettivi cambiano la schermata del Mac
  const macPics = $$(".hero .mac-shots picture");
  tablist($$(".hero .seg [role=tab]"), (t, i) => macPics.forEach((p, k) => p.classList.toggle("on", k === i)));

  // le cose che fa: mentre scorri la pagina la sezione resta ferma e le schede passano di lato da sole.
  // "Salta" porta alla sezione dopo. Se lo schermo è troppo basso (o con meno animazioni) si scorre di lato a mano.
  const hl = $(".hl"), pin = $(".hl-pin"), track = $("#track"), cards = track ? $$(".card", track) : [], dots = $$(".dots button"), skip = $("#skip");
  if (track) {
    const cardLines = ["Ogni spesa la trasformo in ore di lavoro.", "Tengo il conto di quello che vuoi comprare.",
      "Ogni mattina ricontrollo il prezzo. Ti avviso io.", "Questa sono io, nell'app!", "Tutti i conti in un numero solo.",
      "Marco ti deve una pizza. Me lo ricordo io.", "Ristoranti all'80%. Andiamoci piano."];
    const n = cards.length, SPEED = .9; // pixel di scorrimento verticale per ogni pixel di lato
    let cur = -1, settleT = 0, lastY = 0, pinned = false, dist = 0, run = 1, top0 = 0, lefts = [];
    const setDot = i => {
      if (i === cur) return;
      if (cur !== -1) window.keepoSays?.(cardLines[i]);
      cur = i;
      dots.forEach((d, k) => { d.setAttribute("aria-selected", k === i); d.tabIndex = k === i ? 0 : -1; });
    };
    const ease = t => t < .12 ? 0 : t > .88 ? 1 : (u => u * u * (3 - 2 * u))((t - .12) / .76); // ogni scheda resta ferma solo un attimo
    const onScroll = () => {
      if (!pinned) return;
      top0 = hl.getBoundingClientRect().top + scrollY; // ricalcolato sempre: se sopra qualcosa cambia altezza, non sballa
      const p = Math.min(1, Math.max(0, (scrollY - top0) / run)), s = p * (n - 1), i = Math.min(n - 2, Math.floor(s));
      goal = lefts[i] + (lefts[i + 1] - lefts[i]) * ease(s - i);
      setDot(Math.round(s));
      if (!slRaf) { slLast = 0; slRaf = requestAnimationFrame(glide); }
      // se ti fermi a metà tra due schede, la pagina si posa piano sulla più vicina
      // (verso la scheda dopo se stavi scendendo, verso quella prima se stavi salendo)
      clearTimeout(settleT);
      const f = s - Math.floor(s), down = scrollY >= lastY; lastY = scrollY;
      if (p > 0 && p < 1 && f > .12 && f < .88) settleT = setTimeout(() =>
        scrollTo({ top: top0 + run * (down ? Math.ceil(s) : Math.floor(s)) / (n - 1), behavior: reduce ? "instant" : "smooth" }), 220);
    };
    // le schede non saltano: scivolano verso il punto giusto, anche se la rotellina va a scatti
    let goal = 0, sl = 0, slRaf = 0, slLast = 0;
    const glide = now => {
      const dt = Math.min(50, slLast ? now - slLast : 16.7) / 1000; slLast = now;
      sl += (goal - sl) * (1 - Math.exp(-dt * 7));
      if (Math.abs(goal - sl) < .5) sl = goal;
      track.scrollLeft = sl;
      slRaf = sl === goal ? 0 : requestAnimationFrame(glide);
      if (!slRaf) window.keepoCheck?.(); // le schede si sono fermate: Keepo ricontrolla di non coprire niente
    };
    let lastW = 0, lastH = 0;
    const layout = () => {
      lastW = innerWidth; lastH = innerHeight;
      hl.classList.remove("pinned"); hl.style.height = ""; track.scrollLeft = 0;
      // misura quanto è alta la sezione nella versione ferma (sul telefono le schede sono più basse)
      hl.classList.add("pinned", "measuring");
      const need = pin.offsetHeight;
      hl.classList.remove("measuring");
      pinned = !reduce && need <= innerHeight;
      hl.classList.toggle("pinned", pinned);
      dist = track.scrollWidth - track.clientWidth;
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      lefts = cards.map(c => Math.min(dist, c.offsetLeft - pad));
      run = Math.max(1, dist * SPEED);
      if (pinned) hl.style.height = innerHeight + run + "px";
      top0 = hl.getBoundingClientRect().top + scrollY;
      onScroll();
      sl = goal; track.scrollLeft = sl; // dopo un ridimensionamento le schede restano dove sono, senza ripartire dalla prima
    };
    // sul telefono la barra degli indirizzi cambia l'altezza mentre scorri: per quello non si ricalcola niente
    const onResize = () => {
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 160) return;
      layout();
    };
    const go = i => {
      if (pinned) scrollTo({ top: top0 + run * i / (n - 1) + 2, behavior: reduce ? "instant" : "smooth" });
      else { track.scrollTo({ left: lefts[i], behavior: reduce ? "instant" : "smooth" }); setDot(i); }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    addEventListener("load", () => {
      layout();
      cards.forEach(c => { const im = $("img", c); if (im) im.loading = "eager"; }); // pronte prima di scivolare dentro
    });
    layout(); setDot(0);
    // a mano (schermi bassi): i puntini seguono la scheda visibile
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!pinned && e.isIntersecting) setDot(+e.target.dataset.i);
    }), { root: track, threshold: .6 });
    cards.forEach(c => io.observe(c));
    dots.forEach((d, k) => d.addEventListener("click", () => go(k)));
    $(".dots").addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const k = Math.min(n - 1, Math.max(0, cur + d)); go(k); dots[k].focus();
    });
    skip?.addEventListener("click", () => {
      const next = hl.nextElementSibling;
      scrollTo({ top: next.getBoundingClientRect().top + scrollY - 40, behavior: reduce ? "instant" : "smooth" });
    });
  }

  // FAQ: una domanda aperta alla volta, con l'altezza animata
  const qas = $$(".qa");
  const animate = (d, open) => {
    const a = $(".a", d);
    if (reduce) { d.open = open; return; }
    if (open) {
      d.open = true;
      const h = a.scrollHeight;
      a.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
    } else {
      const h = a.scrollHeight;
      a.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 240, easing: "ease-in" })
        .onfinish = () => { d.open = false; };
    }
  };
  qas.forEach(d => $("summary", d).addEventListener("click", ev => {
    ev.preventDefault();
    const willOpen = !d.open;
    if (willOpen) qas.forEach(o => { if (o !== d && o.open) animate(o, false); });
    animate(d, willOpen);
  }));
  // calcolatore: stessa formula dell'app (workTime e wageSheet in app.js)
  const cPrice = $("#cPrice"), cMonth = $("#cMonth"), cHours = $("#cHours"), cTime = $("#cTime"), cHint = $("#cHint"),
    cItem = $("#cItem"), cP = $("#cP"), cRate = $("#cRate");
  if (cPrice) {
    // "1.450" e "1450" = mille e quattrocentocinquanta; "129,99" e "129.99" = centoventinove e novantanove
    const num = v => {
      let s = String(v).replace(/\s|€/g, "");
      s = s.includes(",") || !/\.\d{1,2}$/.test(s) ? s.replace(/\./g, "").replace(",", ".") : s;
      return parseFloat(s) || 0;
    };
    const eur = n => n.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
    const fmt = mins => {
      if (mins < 1) return "meno di un minuto";
      if (mins < 60) return `${mins} min`;
      if (mins < 8 * 60) { const h = Math.floor(mins / 60), m = mins % 60; return m ? `${h} h ${m} min` : `${h} h`; }
      const days = mins / (8 * 60);
      return days < 10 ? `${days.toFixed(1).replace(".", ",").replace(",0", "")} giorni` : `${Math.round(days)} giorni`;
    };
    let last = "";
    const calc = () => {
      const price = num(cPrice.value), monthly = num(cMonth.value), hours = num(cHours.value) || 40;
      const hourly = monthly / (hours * 52 / 12);
      const out = price && hourly ? fmt(Math.round(price / hourly * 60)) : "…";
      if (out !== last) { cTime.textContent = out; last = out; if (!reduce) { cTime.classList.remove("tick"); void cTime.offsetWidth; cTime.classList.add("tick"); } }
      if (cTime.dataset.ready && out !== "…") window.keepoSays?.(`${out} di lavoro. Ne vale la pena?`, 900);
      cTime.dataset.ready = 1;
      cP.textContent = price ? eur(price) : "…";
      cRate.textContent = hourly ? eur(hourly) : "…";
      cHint.textContent = hourly ? `Un caffè da 1,20 € sono ${Math.max(1, Math.round(1.2 / hourly * 60))} minuti.` : "Scrivi quanto guadagni al mese.";
    };
    [cPrice, cMonth, cHours].forEach(i => i.addEventListener("input", () => {
      if (i === cPrice) { $$(".presets button").forEach(b => b.setAttribute("aria-pressed", "false")); cItem.textContent = "Quello che vuoi"; }
      calc();
    }));
    $$(".presets button").forEach(b => b.addEventListener("click", () => {
      $$(".presets button").forEach(o => o.setAttribute("aria-pressed", String(o === b)));
      cPrice.value = b.dataset.price; cItem.textContent = b.textContent; calc();
    }));
    calc();
  }


  // installazione: iPhone / Android / Mac e PC, parte da quella del dispositivo
  const instTabs = $$(".inst [role=tab]");
  const pickInst = tablist(instTabs, t => instTabs.forEach(o => { $("#" + o.getAttribute("aria-controls")).hidden = o !== t; }));
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) pickInst($("#t-and"));
  else if (!/iPhone|iPad|iPod/i.test(ua) && !(navigator.maxTouchPoints > 1 && /Mac/.test(ua))) pickInst($("#t-pc"));

  // barra in alto
  const top = $(".top");
  const onScroll = () => top.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // mascotte in fondo: salta quando la tocchi e dice una frase
  const lines = ["Ciao! Sono Keepo. Ti dico io quando un prezzo scende.", "Hai abbastanza per le sneakers. Le compri?",
    "Il budget Ristoranti è all'80%. Andiamoci piano.", "Fra due giorni arrivano 35 € da Vinted.", "Mancano 2.221 € per la fotocamera. Ce la fai!"];
  let li = 0, hideT;
  $$("[data-mascot]:not([data-buddy])").forEach(m => m.addEventListener("click", () => {
    if (!reduce) { m.classList.remove("jump"); void m.offsetWidth; m.classList.add("jump"); }
    const b = $(".bubble", m);
    if (!b) return;
    b.textContent = lines[li++ % lines.length]; b.classList.add("show");
    clearTimeout(hideT); hideT = setTimeout(() => b.classList.remove("show"), 3800);
  }));

  // entrate leggere allo scroll
  if (!reduce && "IntersectionObserver" in window) {
    const els = $$(".good .h2, .facts li, .calc, .duo, .dark .big-t, .dark .sub, .pcards li, .inst, .faq, .end .wrap > *");
    const ro = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(el => {
      el.classList.add("rv");
      el.style.transitionDelay = Math.min([...el.parentElement.children].indexOf(el), 5) * 60 + "ms";
      ro.observe(el);
    });
  }

  // la mascotte grande: all'inizio è accanto al MacBook, poi viaggia con lo scorrimento.
  // In ogni sezione va da un lato (sinistra/destra), si inclina mentre si sposta, salta e dice una frase.
  const buddy = $("#buddy");
  if (buddy) {
    const bm = $(".mascot", buddy), bb = $(".bubble", buddy), mac = $(".hero .mac");
    let sayT, said = "";
    const jump = () => { if (reduce) return; bm.classList.remove("jump"); void bm.offsetWidth; bm.classList.add("jump"); };
    window.keepoSays = (text, delay = 0) => {
      if (!text || text === said) return;
      clearTimeout(sayT);
      sayT = setTimeout(() => {
        // quando fa capolino dal bordo (sul telefono) sta zitta: il fumetto coprirebbe la pagina
        if (buddy.classList.contains("peek")) return;
        bb.textContent = text;
        if (bubbleCovers()) return; // il fumetto coprirebbe un testo o una foto: meglio stare zitta
        said = text; bb.classList.add("show");
        sayT = setTimeout(() => bb.classList.remove("show"), 3600);
      }, delay);
    };
    // il fumetto non deve coprire testi, prezzi o foto
    const bubbleCovers = () => {
      const r = bb.getBoundingClientRect();
      if (!r.width) return false;
      for (const fy of [.15, .5, .85]) for (const fx of [.08, .5, .92]) if (busy(r.left + r.width * fx, r.top + r.height * fy)) return true;
      return false;
    };
    window.keepoCheck = () => { if (bb.classList.contains("show") && bubbleCovers()) bb.classList.remove("show"); kick(); };
    // da che lato sta in ogni sezione
    const sides = [[".good", "r"], [".hl", "l"], [".calc-sec", "r"], [".dark", "l"], ["#privacy", "r"], [".inst-sec", "l"], [".faq-sec", "r"]]
      .map(([s, side]) => [$(s), side]).filter(([el]) => el);
    const size = () => buddy.offsetWidth, vw = () => document.documentElement.clientWidth;
    // cerca un posto libero: niente prezzi, testi, foto o telefoni sotto la mascotte.
    // Prova varie altezze sul lato della sezione, poi il bordo dello schermo; ricalcola al massimo ogni 300 ms.
    const CONTENT = "p,h1,h2,h3,li,label,input,button,a,img,picture,summary,output,.phone,.mac,.seg,.dots,.res,.result";
    const busy = (px, py) => {
      const el = document.elementsFromPoint(px, py).find(e => !buddy.contains(e));
      return el && el.closest(CONTENT) ? 1 : 0;
    };
    const free = (x0, y0, s) => {
      // griglia fitta su tutta la moneta (e un po' di margine intorno), ombra compresa; al primo intoppo scarta il posto
      const bh = buddy.offsetHeight;
      for (const fy of [.45, .2, .7, -.04, .95, 1.06]) for (const fx of [.5, .2, .8, -.06, 1.06]) if (busy(x0 + s * fx, y0 + bh * fy)) return false;
      return true;
    };
    // calma: mentre scorri resta dov'è; quando ti fermi controlla il suo posto e si sposta solo se copre qualcosa
    let cache = null, cacheKey = "", lastScroll = 0, idleT = 0;
    addEventListener("scroll", () => {
      lastScroll = performance.now();
      clearTimeout(idleT); idleT = setTimeout(() => window.keepoCheck(), 450);
    }, { passive: true });
    const spot = (side, s, vw, vh, off, sx, sy) => {
      const now = performance.now(), key = vw + "x" + vh;
      if (cache && key === cacheKey && now - lastScroll < 420) return cache;
      if (cache && key === cacheKey && !cache.peek && x > -1 && x + s < vw + 1 && free(x, y, s)) return (cache = { x, y });
      const edge = vw < 600 ? 8 : 18, bh = buddy.offsetHeight;
      // posti da provare, dal preferito al meno preferito: il lato della sezione, il bordo, poi altri punti dello schermo
      const xs = [[sx, 0], [side === "l" ? edge : vw - s - edge, 1.5]];
      for (const f of [.3, .5, .7, .2, .8]) xs.push([vw * f - s / 2, 2.5]);
      const cands = [];
      for (const [cx, px] of xs) for (let f = .14; f <= .86; f += .06) {
        const cy = vh * f - bh / 2;
        if (cy < 64 || cy + bh > vh - 8 || cx < 0 || cx + s > vw) continue;
        cands.push([px + Math.abs(cy - sy) / vh * 3, cx, cy]);
      }
      cands.sort((a, b) => a[0] - b[0]);
      const ok = cands.find(([, cx, cy]) => free(cx, cy, s));
      // nessun posto libero (succede sul telefono): si nasconde a metà dietro il bordo e fa capolino
      const best = ok ? { x: ok[1], y: ok[2] } : { x: side === "l" ? -s * .62 : vw - s * .38, y: sy, peek: true };
      cache = best; cacheKey = key;
      return best;
    };
    const target = () => {
      const s = size(), vw = document.documentElement.clientWidth, vh = innerHeight;
      // accanto al MacBook, in basso a sinistra, come se ci fosse seduta davanti
      const r = mac.getBoundingClientRect();
      const hx = Math.max(4, r.left - s * .5), hy = r.bottom - s * (vw < 600 ? 1.3 : 1.08);
      // il lato della sezione che occupa il centro dello schermo
      let side = "r";
      for (const [el, sd] of sides) { const b = el.getBoundingClientRect(); if (b.top < vh * .55) side = sd; }
      // più verso il centro: sul computer a circa un ottavo dal bordo, verso il contenuto, a metà altezza
      const off = vw < 600 ? 8 : Math.max(18, vw * .13 - s / 2);
      let sx = side === "l" ? off : vw - s - off, sy = vh * (vw < 600 ? .6 : .5) - s / 2;
      const sp = spot(side, s, vw, vh, off, sx, sy);
      sx = sp.x; sy = sp.y;
      // passaggio graduale dalla hero al viaggio
      const t = Math.min(1, Math.max(0, (vh * .55 - r.bottom) / (vh * .35) + 1));
      const k = 1 - Math.min(1, Math.max(0, (r.bottom - vh * .1) / (vh * .8)));
      return { x: hx + (sx - hx) * k, y: hy + (sy - hy) * k, side: k > .5 ? (sx + s / 2 < vw / 2 ? "l" : "r") : "l", t, hero: k < .5 };
    };
    // come si muove: una molla morbida (parte piano, arriva frenando, senza scatti) con una velocità massima.
    // Mentre va di lato la moneta rotola: il bordo zigrinato gira di quanto si sposta, il muso resta dritto.
    // Quando arriva dopo un bel tragitto fa un saltello, come se atterrasse.
    // In fondo si ferma nel posto sopra la scritta finale e si ingrandisce; da lì scorre insieme alla pagina.
    const spotEl = $("#endSpot");
    let x = 0, y = 0, vx = 0, vy = 0, sc = 1, roll = 0, travel = 0, docked = false, first = true, lastSide = "", last = 0;
    const place = (now = performance.now()) => {
      const dt = Math.min(50, last ? now - last : 16.7) / 1000; last = now;
      const g = target(), s = size();
      let tx = g.x, ty = g.y, tsc = 1, dock = false;
      if (spotEl) {
        const r = spotEl.getBoundingClientRect();
        dock = r.top < innerHeight * .8 && r.bottom > -r.height;
        if (dock) {
          // grande quanto il posto, ma se in fondo alla pagina non c'è spazio sotto la barra in alto si rimpicciolisce un po'
          const bh = buddy.offsetHeight;
          tsc = Math.max(.7, Math.min(r.width / s, (r.bottom - 80) / bh));
          tx = r.left + (r.width - s * tsc) / 2; ty = r.bottom - bh * tsc;
        }
      }
      if (!dock) docked = false;
      let moving;
      if (first || reduce) { x = tx; y = ty; sc = tsc; vx = vy = 0; first = false; moving = false; }
      else if (docked) { x = tx; y = ty; sc = tsc; vx = vy = 0; moving = false; }
      else {
        const k = 12, c = 2 * Math.sqrt(k), max = vw() < 600 ? 240 : 340;
        vx += (k * (tx - x) - c * vx) * dt; vy += (k * (ty - y) - c * vy) * dt;
        const sp = Math.hypot(vx, vy); if (sp > max) { vx *= max / sp; vy *= max / sp; }
        x += vx * dt; y += vy * dt;
        sc += (tsc - sc) * (1 - Math.exp(-dt * 5));
        travel += Math.hypot(vx, vy) * dt;
        roll += vx * dt / (s * sc * .44) * 57.3;
        const left = Math.abs(tx - x) + Math.abs(ty - y);
        if (dock && left < 2 && Math.abs(tsc - sc) < .01) { docked = true; x = tx; y = ty; sc = tsc; }
        moving = !docked && (left > .5 || Math.hypot(vx, vy) > 3 || Math.abs(tsc - sc) > .003);
        if (!moving || docked) { if (travel > 420) jump(); travel = 0; vx = vy = 0; }
      }
      buddy.style.setProperty("--x", x.toFixed(1) + "px");
      buddy.style.setProperty("--y", y.toFixed(1) + "px");
      buddy.style.setProperty("--sc", sc.toFixed(3));
      buddy.style.setProperty("--roll", roll.toFixed(1) + "deg");
      buddy.style.setProperty("--lean", Math.max(-6, Math.min(6, vx * .012)).toFixed(2) + "deg");
      buddy.classList.toggle("in-hero", g.hero);
      buddy.classList.toggle("docked", dock);
      const pk = x < -2 || x + s * sc > vw() + 2; buddy.classList.toggle("peek", pk); if (pk) bb.classList.remove("show");
      if (dock) bb.classList.remove("show");
      if (g.side !== lastSide) { buddy.classList.toggle("side-l", g.side === "l"); buddy.classList.toggle("side-r", g.side === "r"); lastSide = g.side; }
      return moving;
    };
    // si muove solo quando serve: allo scorrimento, al ridimensionamento, finché non arriva
    let raf = 0;
    const loop = now => { raf = place(now) ? requestAnimationFrame(loop) : (last = 0); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", () => { first = true; kick(); });
    place(); buddy.classList.add("show");
    const secLines = { quanto: "Prova: scrivi quanto guadagni, il conto lo faccio io.", funzioni: "Ti faccio vedere come lavoro.",
      installa: "Aggiungimi alla schermata Home: dieci secondi.", privacy: "Quello che scrivi resta tra noi.", domande: "Chiedi pure." };
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && secLines[e.target.id]) setTimeout(() => window.keepoSays(secLines[e.target.id]), 500);
    }), { rootMargin: "-35% 0px -55% 0px" });
    Object.keys(secLines).forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });
    const quips = ["Ciao! Sono Keepo. Ti dico io quando un prezzo scende.", "Scorri, scorri: ti seguo.", "Il prossimo acquisto, al momento giusto.", "Ci pensi ancora un giorno?"];
    let q = 0;
    bm.addEventListener("click", () => { if (buddy.classList.contains("docked")) { jump(); return; } said = ""; window.keepoSays(quips[q++ % quips.length]); });
    // saluta appena la pagina è pronta
    setTimeout(() => window.keepoSays(quips[q++]), reduce ? 0 : 1500);
  }

  // le narici guardano il puntatore
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    let raf = 0, px = 0, py = 0;
    addEventListener("pointermove", e => {
      px = e.clientX; py = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        $$(".mascot svg").forEach(s => {
          const r = s.getBoundingClientRect();
          if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
          const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300) * 2.6;
          s.style.setProperty("--lx", (dx / d * k).toFixed(2) + "px");
          s.style.setProperty("--ly", (dy / d * k).toFixed(2) + "px");
        });
      });
    }, { passive: true });
  }

})();
