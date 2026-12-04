# Landing di Keepo: requisiti

Fase 1 di 3. Decisioni prese con l'utente il 4 dicembre 2026.

## Cosa è Keepo (dall'app)

PWA in italiano per tenere i propri soldi in ordine: entrate e uscite su più conti, obiettivi di risparmio,
box deposito, previsione a 30 giorni, soldi da ricevere/dare, budget per categoria, movimenti ricorrenti,
sincronizzazione con Supabase. Funziona anche offline. Non si collega alla banca e non chiede la carta.

Funzioni da raccontare (dalla guida, `guida/index.html`):

- **Saldo a colpo d'occhio**, con la previsione dei prossimi 30 giorni (linea tratteggiata).
- **Spesa in tre tocchi**: tastierino, categoria, conto. Ti dice quanto lavoro ti costa.
- **Scontrino in foto**: legge totale, negozio, data e righe. La foto resta sul telefono.
- **Soldi da ricevere e da dare** (Vinted, la cena dell'amico), fuori dal saldo finché non arrivano.
- **Conti** (corrente, Hype, Revolut, contanti) e **trasferimenti** che non sporcano i grafici.
- **Dove vanno i soldi**: ciambella per categoria, budget con avviso all'80%.
- **Obiettivi**: tutto il saldo conta per ogni obiettivo; "L'ho comprato" segna l'uscita.
- **Link del prodotto**: legge prezzo, nome e foto; ogni mattina ricontrolla il prezzo e dice quando comprare.
- **Box deposito**: soldi messi via (Emergenze, Vacanze) fuori dai soldi liberi.
- **Conti con interessi** (tipo Trade Republic), netti del 26%.
- **La mascotte** ti avvisa di budget, prezzi in calo, obiettivi, pagamenti in arrivo.
- **Siri, widget, Apple Pay** con i Comandi Rapidi.

## Identità visiva da rispettare

- Palette (da `index.html`):
  - chiaro: `--bg #F3F5F9`, `--card #FFF`, `--ink #111C38`, `--ink2 #5E6984`, `--navy #162448`, `--navy-2 #26386A`,
    `--rim #46609C`, `--green #18795C`, `--neg #C0362C`
  - scuro: `--bg #080D1A`, `--card #121A2E`, `--ink #EDF1FA`, `--rim #5B78BE`, `--green #5CCBA3`, `--neg #F2786D`
- Font di sistema Apple/SF: `--font` (Text), `--font-d` (Display, titoli pesanti con tracking negativo), `--font-r` (Rounded).
  Niente font esterni: pagina leggera e coerente con l'app.
- Logo: tre monete sovrapposte (`logoSvg` in `app.js`), icone in `icons/`.
- Mascotte: la moneta-muso navy con bordo zigrinato `#46609C`, narici bianche. Fluttua, sbatte le narici,
  salta e si schiaccia (`mascot()` e keyframe `mFloat`, `mJump`, `mSquish`, `mWiggle`). Va riusata come SVG.
- Dark mode: l'app segue `prefers-color-scheme`, la landing fa lo stesso.
- Tono: diretto, concreto, esempi veri (sneakers, cuffie, Vinted, Hype). Seconda persona, frasi corte.

## Decisioni

| Tema | Scelta |
|---|---|
| Pubblico | Giovani 18-30: studenti e primi stipendi |
| Posizione | Per il momento cartella `landing/` nello stesso repo, servita da Pages su `…/salvadanaio/landing/`. L'app resta in radice e non si tocca |
| Animazione | Viva ma misurata: mascotte che fluttua, entrate allo scroll, telefono che scorre gli screenshot. Tutto spento con `prefers-reduced-motion` |
| Badge store | Sì, App Store e Google Play con scritto "in arrivo" (non cliccabili come download) |

## Sezioni

1. **Hero**: titolo, sottotitolo, CTA principale "Apri l'app" (porta a `../`), CTA secondaria "Come si installa",
   telefono con screenshot vero della Home, mascotte.
2. **Funzioni + screenshot**: griglia delle funzioni con screenshot veri presi da `?demo`.
3. **Come si installa**: iPhone (Safari → Condividi → Aggiungi alla schermata Home), Android (Chrome → Installa app),
   Mac (Safari → File → Aggiungi al Dock). Badge store "in arrivo".
4. **Privacy e sicurezza**: ogni account vede solo i suoi dati, niente banca né carta, scontrino letto sul telefono,
   server in UE, backup ed eliminazione account da Altro, funziona offline.
5. **FAQ**: dalla guida (dati al sicuro, saldo degli obiettivi, metti da parte, box deposito, interessi, serve un account?).
6. **CTA finale + footer**: "Apri l'app", link a guida, privacy, termini.

## Direzione scelta (fase 2): "Il telefono racconta"

Scelta fra tre proposte (A telefono che racconta, B bento con mascotte, C notte navy). Struttura e comportamento
presi da 21st, stile di Keepo:

- Hero con telefono che si raddrizza allo scroll: [Phone Scroll Hero](https://21st.dev/@ruixen.ui/components/phone-scroll-hero)
- Telefono fisso che cambia schermata mentre scorrono le funzioni: [Scroll 01](https://21st.dev/@felipemenezes098/components/scroll-01),
  [Sticky Content Wrapper](https://21st.dev/@hyperiux/components/sticky-content-wrapper)
- FAQ ad accordion, una aperta alla volta: [Accordion](https://21st.dev/@ddoemonn/components/accordion)
- Footer con la scritta gigante: [Footer with Suite](https://21st.dev/@scrollxui/components/footer-with-suite)

Tutto riscritto in HTML/CSS/JS senza librerie. Screenshot rigenerabili con `?demo&scene=<nome>` a 390×844, 2x, chiaro e scuro.

## Stile (dicembre 2026): editoriale

Scelto dall'utente dopo due giri giudicati "troppo AI". Hero da copertina di rivista: due righe enormi sfalsate,
fascia navy sotto, iPhone 15 Pro inclinato a cavallo del confine, la mascotte che dice i prezzi in ore di lavoro.
Indici di sezione numerati su una riga sottile, bottoni piatti, niente ombre nette. Riferimenti 21st:
[Cover Bleed Hero](https://21st.dev/@kedhareswer/components/cover-bleed-hero),
[Editorial Hero](https://21st.dev/@felipemenezes098/components/hero-05),
[Editorial Image Hero](https://21st.dev/@felipemenezes098/components/hero-07),
[Kurvo](https://21st.dev/community/templates/fitness-app-landing-page-template-for-vibe-coding-free-html-workout-app-site-with-plans-and-css-scroll-animations).

## Posizionamento (cosa ci distingue)

Deciso con l'utente: unire due cose che le altre app di solito non hanno.

- **Gancio: quanto ti costa davvero.** Ogni spesa e ogni obiettivo in ore o giorni di lavoro (`workTime` in `app.js`).
  Nella landing c'è un calcolatore subito dopo la hero, con la stessa formula dell'app.
- **Cuore: desideri e prezzo giusto.** Obiettivi su tutto il saldo, link del prodotto, prezzo ricontrollato ogni mattina,
  avviso quando è il più basso visto.
- Titolo: "Sai quanto ti costa. Compri quando conviene." Le funzioni classiche (saldo, conti, budget) vengono dopo.

## Vincoli tecnici

- HTML/CSS/JS statico, nessuna build (come il resto del repo). Componenti React di 21st riscritti in vanilla.
- Responsive (da 320px), accessibile (contrasti, focus, landmark, `alt`), veloce (immagini ottimizzate, lazy).
- In italiano, `lang="it"`.
- Screenshot veri dell'app con `?demo`, salvati in `landing/img/`.
- La landing non va nella cache del service worker dell'app e non cambia `sw.js`, `manifest.webmanifest` o `app.js`.
- Niente push né pubblicazione su `main` senza un sì esplicito.

## Punti aperti

- Registrazione: deciso che **chiunque può creare un account**. La landing invita a "Crea il tuo account gratis".
  Da verificare su Supabase: Authentication → Sign In / Providers → "Allow new users to sign up" deve essere acceso
  (il README consigliava di spegnerlo quando l'app era solo personale).
- Il service worker dell'app (`sw.js`, scope `./`) controlla anche `landing/` per chi ha già aperto l'app:
  scarica dalla rete come sempre, ma mette in cache anche le immagini della landing e offline mostra l'app.
  Non è un problema per ora; se dà fastidio basta un `if (url.pathname.includes("/landing/")) return;` in `sw.js`,
  da fare solo con il tuo ok perché tocca l'app.
- `privacy.html` e `termini.html` sono bozze con campi tra parentesi quadre: vanno completate prima di aprire al pubblico.
