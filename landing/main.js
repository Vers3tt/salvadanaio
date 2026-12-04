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
  const setStep = i => {
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
    pics.forEach((p, k) => p.classList.toggle("on", k === i));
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
  $$("[data-mascot]").forEach(m => m.addEventListener("click", () => {
    m.classList.remove("jump"); void m.offsetWidth; m.classList.add("jump");
    const b = $(".bubble", m);
    if (!b) return;
    b.textContent = lines[li++ % lines.length];
    b.classList.add("show");
    clearTimeout(hideT);
    hideT = setTimeout(() => b.classList.remove("show"), 3800);
  }));
})();
