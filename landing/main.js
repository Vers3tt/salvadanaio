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
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75) - .35));
    stage.style.setProperty("--p", p.toFixed(3));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(heroProgress); } }, { passive: true });
  addEventListener("resize", heroProgress);
  heroProgress();

  // entrate allo scroll
  const rv = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv").forEach(el => rv.observe(el));

  // storia: il passo al centro dello schermo cambia la schermata del telefono fisso
  const steps = $$(".step"), pics = $$("#storyPhone .shots picture"), dots = $$(".dots span");
  const setStep = i => {
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
    pics.forEach((p, k) => p.classList.toggle("on", k === i));
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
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
