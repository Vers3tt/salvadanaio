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

  // le cose che fa: scorrono da sole ogni 6 secondi, i puntini seguono la scheda visibile
  const track = $("#track"), cards = track ? $$(".card", track) : [], dots = $$(".dots button"), pauseBtn = $("#pause");
  if (track) {
    const DUR = 6000;
    let cur = 0, playing = !reduce, held = false, prog = 0, last = 0, raf = 0;
    const fillOf = i => dots[i].querySelector("i");
    const setDot = i => {
      cur = i; prog = 0;
      dots.forEach((d, k) => { d.setAttribute("aria-selected", k === i); d.tabIndex = k === i ? 0 : -1; fillOf(k).style.removeProperty("--fill"); });
      if (playing) fillOf(i).style.setProperty("--fill", 0);
    };
    const go = i => {
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      track.scrollTo({ left: cards[i].offsetLeft - pad, behavior: reduce ? "instant" : "smooth" });
      setDot(i);
    };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { const i = +e.target.dataset.i; if (i !== cur) setDot(i); }
    }), { root: track, threshold: .6 });
    cards.forEach(c => io.observe(c));
    const tick = now => {
      raf = requestAnimationFrame(tick);
      const dt = last ? now - last : 0; last = now;
      if (!playing || held || document.hidden) return;
      prog = Math.min(1, prog + dt / DUR);
      fillOf(cur).style.setProperty("--fill", prog.toFixed(3));
      if (prog >= 1) go((cur + 1) % cards.length);
    };
    const setPlaying = on => {
      playing = on;
      pauseBtn.classList.toggle("paused", !on);
      pauseBtn.setAttribute("aria-label", on ? "Metti in pausa" : "Fai scorrere da solo");
      if (!on) fillOf(cur).style.removeProperty("--fill");
    };
    pauseBtn.addEventListener("click", () => setPlaying(!playing));
    dots.forEach((d, k) => d.addEventListener("click", () => go(k)));
    $(".dots").addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = (cur + d + cards.length) % cards.length; go(n); dots[n].focus();
    });
    // si ferma mentre ci sei sopra; se lo scorri tu, smette di andare da solo
    track.addEventListener("pointerenter", () => { held = true; });
    track.addEventListener("pointerleave", () => { held = false; });
    track.addEventListener("focusin", () => { held = true; });
    track.addEventListener("focusout", () => { held = false; });
    track.addEventListener("touchstart", () => setPlaying(false), { passive: true });
    track.addEventListener("wheel", e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) setPlaying(false); }, { passive: true });
    setPlaying(playing);
    setDot(0);
    if (!reduce) {
      // gira solo quando la sezione è sullo schermo
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !raf) { last = 0; raf = requestAnimationFrame(tick); }
        else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
      }).observe(track);
    }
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
  $$("[data-mascot]").forEach(m => m.addEventListener("click", () => {
    if (!reduce) { m.classList.remove("jump"); void m.offsetWidth; m.classList.add("jump"); }
    const b = $(".bubble", m);
    if (!b) return;
    b.textContent = lines[li++ % lines.length]; b.classList.add("show");
    clearTimeout(hideT); hideT = setTimeout(() => b.classList.remove("show"), 3800);
  }));

  // entrate leggere allo scroll
  if (!reduce && "IntersectionObserver" in window) {
    const els = $$(".good .h2, .facts li, .hl .h2, .calc, .duo, .dark .big-t, .dark .sub, .pcards li, .inst, .faq, .end .wrap > *");
    const ro = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(el => {
      el.classList.add("rv");
      el.style.transitionDelay = Math.min([...el.parentElement.children].indexOf(el), 5) * 60 + "ms";
      ro.observe(el);
    });
  }
})();
