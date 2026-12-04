// Landing di Keepo: piccoli comportamenti, niente librerie.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // barra in alto: bordo quando la pagina scorre
  const top = $(".top");
  const onTopScroll = () => top.classList.toggle("scrolled", scrollY > 8);

  // hero: il telefono si raddrizza e sale mentre scorri (--p da 0 a 1)
  const stage = $("#heroStage");
  let ticking = false;
  const heroProgress = () => {
    ticking = false;
    onTopScroll();
    if (reduce || !stage) return;
    const r = stage.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    stage.style.setProperty("--p", p.toFixed(3));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(heroProgress); } }, { passive: true });
  addEventListener("resize", heroProgress);
  heroProgress();

  // hero: la mascotte dice quanto lavoro costano le cose (stessa formula del calcolatore)
  const sayWhat = $("#sayWhat"), sayTime = $("#sayTime");
  const says = [["Le cuffie da 279 €", "4 giorni di lavoro"], ["Uno spritz da 6,50 €", "44 minuti"], ["Spotify, 11,99 € al mese", "1 ora e 22 minuti"],
    ["La pizza con gli amici, 25 €", "2 ore e 50 minuti"], ["Le sneakers da 129 €", "1,8 giorni di lavoro"], ["Lo smartphone da 979 €", "14 giorni di lavoro"]];
  if (sayWhat && !reduce) {
    let s = 0;
    setInterval(() => {
      if (document.hidden) return;
      s = (s + 1) % says.length;
      [sayWhat.textContent, sayTime.textContent] = says[s];
      const line = sayWhat.parentElement;
      line.classList.remove("swap"); void line.offsetWidth; line.classList.add("swap");
    }, 3200);
  }

  // storia: il passo al centro dello schermo cambia la schermata del telefono fisso
  const steps = $$(".step"), pics = $$("#storyPhone .shots picture");
  const stepLines = ["Ogni spesa la trasformo in ore di lavoro.", "Tengo il conto di quello che vuoi comprare.",
    "Ogni mattina ricontrollo il prezzo. Ti avviso io.", "Questa sono io, nell'app!", "Tutti i conti in un numero solo.",
    "Marco ti deve una pizza. Me lo ricordo io.", "Ristoranti all'80%. Andiamoci piano."];
  const setStep = i => {
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
    pics.forEach((p, k) => p.classList.toggle("on", k === i));
    window.keepoSays?.(stepLines[i]);
    // carica in anticipo la schermata successiva
    const next = pics[i + 1]?.querySelector("img");
    if (next) next.loading = "eager";
  };
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) setStep(+e.target.dataset.i);
  }), { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach(s => so.observe(s));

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
      if (cTime.dataset.ready && out !== "…") { window.keepoSays?.(`${out} di lavoro. Ne vale la pena?`, 900); window.keepoCoins?.(cTime, 8); }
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

  // installazione: schede iPhone / Android / Computer, parte da quella del dispositivo
  const tabs = $$('[role="tab"]');
  const pick = t => tabs.forEach(o => {
    const on = o === t;
    o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1;
    $("#" + o.getAttribute("aria-controls")).hidden = !on;
  });
  tabs.forEach((t, k) => {
    t.addEventListener("click", () => pick(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = tabs[(k + d + tabs.length) % tabs.length]; pick(n); n.focus();
    });
  });
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) pick($("#t-and"));
  else if (!/iPhone|iPad|iPod/i.test(ua) && !(navigator.maxTouchPoints > 1 && /Mac/.test(ua))) pick($("#t-pc"));

  // mascotte: salta quando la tocchi, quella in alto dice anche una frase
  const lines = [
    "Ciao! Sono Keepo. Ti dico io quando un prezzo scende.",
    "Hai abbastanza per le sneakers. Le compri?",
    "Il budget Ristoranti è all'80%. Andiamoci piano.",
    "Fra due giorni arrivano 35 € da Vinted.",
    "Mancano 2.221 € per la fotocamera. Ce la fai!"
  ];
  let li = 0, hideT;
  $$("[data-mascot]:not([data-buddy])").forEach(m => m.addEventListener("click", () => {
    m.classList.remove("jump"); void m.offsetWidth; m.classList.add("jump");
    window.keepoCoins?.(m, 14);
    const b = $(".bubble", m);
    if (!b) return;
    b.textContent = lines[li++ % lines.length];
    b.classList.add("show");
    clearTimeout(hideT);
    hideT = setTimeout(() => b.classList.remove("show"), 3800);
  }));

  // la mascotte che ti accompagna: compare quando la hero esce, si inclina mentre scorri,
  // in ogni sezione salta e dice una frase
  const buddy = $("#buddy");
  if (buddy) {
    const bm = $(".mascot", buddy), bb = $(".bubble", buddy);
    let inHero = true, inEnd = false, sayT, last = "", pending = "";
    const jump = () => { if (reduce) return; bm.classList.remove("jump"); void bm.offsetWidth; bm.classList.add("jump"); };
    window.keepoSays = (text, delay = 0) => {
      if (!text || text === last) return;
      clearTimeout(sayT);
      sayT = setTimeout(() => {
        if (!buddy.classList.contains("show")) { pending = text; return; }
        pending = ""; last = text; bb.textContent = text; bb.classList.add("show"); jump();
        sayT = setTimeout(() => bb.classList.remove("show"), 3600);
      }, delay);
    };
    const toggle = () => {
      const on = !inHero && !inEnd;
      const was = buddy.classList.contains("show");
      buddy.classList.toggle("show", on);
      if (on && !was) setTimeout(() => pending ? window.keepoSays(pending) : jump(), 450);
      if (!on) bb.classList.remove("show");
    };
    new IntersectionObserver(([e]) => { inHero = e.isIntersecting; toggle(); }, { rootMargin: "-90px 0px 0px 0px" }).observe($(".hero"));
    new IntersectionObserver(([e]) => { inEnd = e.isIntersecting; toggle(); }).observe($(".end"));
    const secLines = { quanto: "Prova: scrivi quanto guadagni, il conto lo faccio io.",
      installa: "Aggiungimi alla schermata Home: dieci secondi.", privacy: "Quello che scrivi resta tra noi.", domande: "Chiedi pure." };
    const so2 = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && secLines[e.target.id]) setTimeout(() => window.keepoSays(secLines[e.target.id]), 300);
    }), { rootMargin: "-35% 0px -55% 0px" });
    Object.keys(secLines).forEach(id => { const s = document.getElementById(id); if (s) so2.observe(s); });
    const quips = ["Ehi! Sono Keepo.", "Scorri, scorri: ti seguo.", "Il prossimo acquisto, al momento giusto.", "Ci pensi ancora un giorno?"];
    let q = 0;
    bm.addEventListener("click", () => { last = ""; window.keepoSays(quips[q++ % quips.length]); window.keepoCoins?.(bm, 10); });
    if (!reduce) {
      // si inclina nella direzione in cui scorri
      let ly = scrollY, leanT;
      addEventListener("scroll", () => {
        const d = scrollY - ly; ly = scrollY;
        buddy.style.setProperty("--lean", Math.max(-14, Math.min(14, d * .5)).toFixed(1) + "deg");
        clearTimeout(leanT); leanT = setTimeout(() => buddy.style.setProperty("--lean", "0deg"), 140);
      }, { passive: true });
    }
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

  // ---------- sfondo: una griglia di puntini che respira e si scansa al passaggio ----------
  // (struttura da Animated Fractal Dot Grid e Kinetic Grid su 21st, rifatta senza librerie)
  const bg = document.createElement("canvas");
  bg.className = "bg-dots"; bg.setAttribute("aria-hidden", "true");
  document.body.prepend(bg);
  const bx = bg.getContext("2d");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  let W = 0, H = 0, dpr = 1, mx = -999, my = -999, ripples = [], bgRaf = 0, lastMove = 0;
  const GAP = innerWidth < 600 ? 24 : 30;
  const sizeBg = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    bg.width = W * dpr; bg.height = H * dpr; bx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const drawBg = t => {
    bx.clearRect(0, 0, W, H);
    const dk = dark.matches, base = dk ? "244,246,250" : "17,28,56", hot = dk ? "92,203,163" : "24,121,92";
    const off = (scrollY * .25) % GAP;
    for (let y = -off; y < H + GAP; y += GAP) {
      for (let x = GAP / 2; x < W; x += GAP) {
        const wave = Math.sin(x * .012 + y * .008 + t * .0009) * .5 + .5;
        let r = .8 + wave * .7, a = .07 + wave * .07, dx = 0, dy = 0, heat = 0;
        const ddx = x - mx, ddy = y - my, d = Math.hypot(ddx, ddy);
        if (d < 150) { const f = 1 - d / 150; r += f * 2.2; a += f * .4; heat = f; dx = ddx / (d || 1) * f * 9; dy = ddy / (d || 1) * f * 9; }
        for (const rp of ripples) {
          const rd = Math.hypot(x - rp.x, y - rp.y), ring = Math.abs(rd - rp.r);
          if (ring < 26) { const f = (1 - ring / 26) * rp.life; r += f * 2; a += f * .45; heat = Math.max(heat, f); }
        }
        bx.fillStyle = heat > .15 ? `rgba(${hot},${Math.min(.9, a)})` : `rgba(${base},${a})`;
        bx.beginPath(); bx.arc(x + dx, y + dy, r, 0, 6.283); bx.fill();
      }
    }
  };
  const loopBg = t => {
    ripples = ripples.filter(r => (r.r += 6, r.life -= .012) > 0);
    drawBg(t);
    bgRaf = document.hidden ? 0 : requestAnimationFrame(loopBg);
  };
  sizeBg();
  addEventListener("resize", () => { sizeBg(); if (reduce) drawBg(0); });
  if (reduce) { drawBg(0); dark.addEventListener("change", () => drawBg(0)); }
  else {
    bgRaf = requestAnimationFrame(loopBg);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !bgRaf) bgRaf = requestAnimationFrame(loopBg); });
    addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", () => { mx = my = -999; });
    addEventListener("pointerdown", e => { if (ripples.length < 4) ripples.push({ x: e.clientX, y: e.clientY, r: 0, life: 1 }); }, { passive: true });
  }

  // ---------- monetine: la mascotte le lancia quando la tocchi o quando fai un conto ----------
  // (struttura da Confetti di motion.dev su 21st: esplosione con gravità, qui fatta di monete Keepo)
  const fx = document.createElement("canvas");
  fx.className = "fx-coins"; fx.setAttribute("aria-hidden", "true");
  document.body.appendChild(fx);
  const cx = fx.getContext("2d");
  let coins = [], fxRaf = 0;
  const sizeFx = () => { fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  sizeFx(); addEventListener("resize", sizeFx);
  const coin = (c, s) => {
    cx.save(); cx.translate(c.x, c.y); cx.rotate(c.a); cx.scale(Math.abs(Math.cos(c.spin)) * .85 + .15, 1);
    cx.globalAlpha = Math.min(1, c.life * 2);
    cx.fillStyle = c.g ? "#18795C" : "#162448"; cx.beginPath(); cx.arc(0, 0, s, 0, 6.283); cx.fill();
    cx.strokeStyle = c.g ? "#5CCBA3" : "#46609C"; cx.lineWidth = s * .18; cx.beginPath(); cx.arc(0, 0, s * .78, 0, 6.283); cx.stroke();
    cx.fillStyle = "#fff"; cx.beginPath(); cx.ellipse(-s * .22, 0, s * .1, s * .17, 0, 0, 6.283); cx.ellipse(s * .22, 0, s * .1, s * .17, 0, 0, 6.283); cx.fill();
    cx.restore();
  };
  const loopFx = () => {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    coins = coins.filter(c => {
      c.vy += .32; c.vx *= .99; c.x += c.vx; c.y += c.vy; c.a += c.va; c.spin += .18; c.life -= .011;
      coin(c, c.s); return c.life > 0 && c.y < innerHeight + 40;
    });
    fxRaf = coins.length ? requestAnimationFrame(loopFx) : 0;
  };
  window.keepoCoins = (el, n = 12) => {
    if (reduce || !el) return;
    const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const ox = r.left + r.width / 2, oy = r.top + r.height * .4;
    for (let k = 0; k < n && coins.length < 60; k++) {
      const ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = 6 + Math.random() * 7;
      coins.push({ x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, a: Math.random() * 6, va: (Math.random() - .5) * .3, spin: Math.random() * 6, s: 7 + Math.random() * 6, g: Math.random() < .4, life: 1.2 });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(loopFx);
  };

  // ---------- la mascotte in ogni sezione: sbuca da dietro il riquadro quando ci arrivi ----------
  const svgSrc = $(".mascot svg")?.outerHTML || "";
  const peekLines = { quanto: "Fammi vedere!", installa: "Dieci secondi e ci sono.", privacy: "Shh, resta tra noi.", domande: "Chiedimi pure." };
  [["#quanto .receipt", "quanto"], ["#installa .panel:not([hidden])", "installa"], ["#privacy .safe", "privacy"], ["#domande .qas", "domande"], [".list", "resto"]].forEach(([sel, id]) => {
    const box = $(sel); if (!box || !svgSrc) return;
    let host = id === "installa" ? box.parentElement : box;
    if (id === "quanto") { // lo scontrino ha il bordo seghettato con una maschera: la mascotte sta in un involucro
      host = document.createElement("div"); host.className = "receipt-wrap";
      box.before(host); host.appendChild(box);
    }
    host.classList.add("peek-host");
    const pk = document.createElement("span");
    pk.className = "peek mascot"; pk.setAttribute("aria-hidden", "true"); pk.innerHTML = svgSrc;
    if (peekLines[id]) pk.dataset.say = peekLines[id];
    host.prepend(pk);
    new IntersectionObserver(([e]) => {
      pk.classList.toggle("up", e.isIntersecting);
      if (e.isIntersecting && !reduce) setTimeout(() => window.keepoCoins?.(pk, 5), 500);
    }, { rootMargin: "-25% 0px -25% 0px" }).observe(host);
  });
})();
