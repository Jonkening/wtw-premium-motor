# CONTEXT.md – WTW Premium Motor

Teknisk referens för Claude och framtida bidragsgivare. Uppdatera detta dokument när du ändrar arkitektur, datastruktur eller designbeslut.

---

## 1. Projektöversikt

**Produkt:** WTW Premium Motor – Skadeförebyggande utbildning  
**Kurs:** "Bli en säkrare förare i trafiken"  
**Målgrupp:** Yrkesförare och företag som vill minska trafikskador och försäkringskostnader  
**Format:** Linjärt, story-driven e-learning i webbläsaren (ingen app, ingen installation)  
**Teknik:** Vanilla HTML5 / CSS3 / ES2020 – noll beroenden, ingen build-step  

---

## 2. Filstruktur

```
wtw-premium-motor/
├── index.html        HTML-skelett: login-vy, linjär app-vy, admin-vy
├── styles.css        Allt CSS – WTW-variabler, linjär layout, steg-komponenter, företagsbranding
├── script.js         All applogik – state, routing, rendering, admin, CSV-export
├── data/
│   ├── companies.js  COMPANIES-konstanten – företagsregister med engångskoder och branding
│   └── course.js     COURSE-konstanten – 10 moduler med alla steg och innehåll
├── assets/           Bilder och videor (se filnamn i course.js, alla är platshållare)
├── README.md         Enkel driftsättningsguide
└── CONTEXT.md        Denna fil
```

### Ansvar per fil

| Fil | Ansvar |
|-----|--------|
| `index.html` | HTML-struktur för tre vyer + road-progress-strip + modules-panel |
| `styles.css` | Designsystem med CSS-variabler, linjär layout, alla steg-komponenter |
| `data/companies.js` | Definierar `const COMPANIES` – företagsregister: koder → branding |
| `data/course.js` | Definierar `const COURSE` – ändra här för att redigera kursinnehåll |
| `script.js` | State (localStorage), routing, rendering av alla stegtyper, admin, CSV |
| `assets/` | Mediafiler – namn matchar `videoSrc`/`poster` i `course.js` |

---

## 3. Designsystem – CSS-variabler

```css
--wtw-purple:       #582C83   /* primärfärg – knappar, accenter */
--wtw-purple-dark:  #3F1E60
--wtw-purple-light: #7B3FA8
--wtw-magenta:      #E90649   /* sekundär accent */
--wtw-coral:        #FF6A39   /* highlight */
--wtw-navy:         #1A1F36   /* text, header-bakgrund */
--wtw-navy-2:       #232940
--wtw-bg:           #F4F5F8   /* sidans bakgrund */
--wtw-card:         #FFFFFF
--wtw-border:       #E3E5EA
--wtw-text:         #1A1F36
--wtw-text-muted:   #6B7280
--wtw-success:      #14B881   /* rätt svar, avklarade markeringar */
--wtw-warning:      #F4B400
--wtw-error:        #DC2626   /* fel svar */
```

---

## 4. App-logik och state

### localStorage-nyckel
```
wtw_motor_training_v1
```

### State-objekt
```js
{
  user: {           // null om ej inloggad
    name:      string,
    company:   string,       // visningsnamn från COMPANIES[code].name
    companyId: string,       // stabilt id, t.ex. 'volvo' – används i admin-filter
    code:      string,       // engångskoden (uppercase)
    startedAt: number        // Date.now()
  },
  pos: {            // aktuell position i kursen
    m: number,      // modul-index (0-baserat)
    s: number       // steg-index inom modulen (0-baserat)
  },
  done: number[],   // flat-index-lista på avklarade steg
  attempts: [       // alla interaktiva svar (aktuell session)
    { fi: number, correct: boolean, ts: number }
  ],
  sessions: [       // genomförda sessioner (sparas vid completion)
    {
      name, company, companyId, code,
      startedAt, completedAt,
      score, stepsTotal, stepsDone,
      attempts: [{ fi, correct, ts }]   // snapshot för per-företag frågeanalys
    }
  ]
}
```

### Flat-index-logik
Varje steg i hela kursen har ett unikt platt index:
```js
flatIdx(mIdx, sIdx) = sum(COURSE[0..mIdx-1].steps.length) + sIdx
```
Används för `STATE.done`-listan, road-car-position och admin-statistik.

### Routing
- `?admin=1` i URL → admin-vy (lösenord: `wtw-admin`)
- `STATE.user !== null` → app-vy
- annars → login-vy

---

## 4b. Företagsregister (B2B-modellen)

Hela affärsmodellen bygger på att varje kund (företag) får en eller flera **engångskoder**. Koden ger åtkomst till kursen och driver branding + per-företag statistik.

**Grunden levereras med endast WTW-basen** (`WTW2026`, `base: true`). Basen renderas med standard-WTW-utseendet: lowercase `wtw`-wordmark i login/start/header och **ingen** "för [Företag]"-rad. Kundföretag läggs till per kund (utelämna `base` så att kundbranding och "för [Företag]" aktiveras) – se mallen i `data/companies.js`.

### Lägga till en ny kund
Editera `data/companies.js` och lägg till en ny nyckel:

```js
'NYTTAB2026': {
  id: 'nyttab',                              // stabilt id, används i statistik
  name: 'Nytt AB',                           // visningsnamn
  welcome: 'Välkommen Nytt AB-medarbetare!', // visas på login efter giltig kod
  logoText: 'N',                             // initial i logobadge
  tagline: 'Säkrare körning för Nytt AB',
  contractStart: '2026-04-01',
  contractEnd:   '2027-03-31',
  seats: 150                                 // antal anställda i avtalet (för nyttjandegrad)
}
```

### Login-flöde
1. Användaren skriver koden i `#lf-code`.
2. `lookupCompany(code)` slår upp i COMPANIES (case-insensitive, trimmad).
3. Vid giltig kod: branding swappas in (logo, welcome-meddelande, och för kundföretag "för [Företag]" i headern) och Continue-knappen aktiveras när namn också finns. För WTW-basen visas standard-WTW-utseendet utan "för"-rad.
4. Vid ogiltig kod: rött felmeddelande, knappen disabled.

### Branding-applikation
- `renderBrandLogo(target, company, size)` – renderar logon. Base/null → `wtw`-wordmark (nav-variant vid `size:'sm'`); kund → `logoHtml` / `logoImg` / `logoText`-badge.
- `applyHeaderBrand(companyId)` – uppdaterar nav-logo + "för [Företag]" (visas **ej** för `base`).
- Båda tar gracefully höjd för att company kan vara null.

### Per-företag statistik
- Varje session sparas med `companyId` så admin kan filtrera
- Admin-dashboard har en select-dropdown `#adm-filter` för att växla mellan företag
- CSV-export respekterar filtret – filnamn blir `wtw-statistik-{companyId}.csv`
- Sessioner sparar en snapshot av `attempts` för per-företag frågeanalys

---

## 5. Linjär navigationmodell

Kursen körs alltid i fast ordning: Modul 1, Steg 1 → 2 → … → Modul 2 Steg 1 → …

**Continue-knappen** är disabled tills steget är "done":
- `video`-steg: done omedelbart (vid rendering)
- Interaktiva steg: done när användaren svarat

**Back-knappen** låter användaren gå tillbaka utan begränsning.

**Modulöversikt-panelen** (höger) visar alla moduler. Låsta (ej nådda) moduler kan inte klickas. Upplåsta kan klickas för att hoppa direkt.

---

## 6. Road-progress-strip

HTML-element i `#road-strip`:
- `#road-fill` – div vars `width` animeras till `pct%`
- `#road-car` – emoji-element vars `left` animeras till `carPct%`  
- `#road-markers` – en `<div class="road-marker">` per modul, placerad vid `cumulative/total * 100%`

Marker-klasser: `.done` (grön) / `.active` (vit) / `.locked` (transparent)

Animationer: `transition: width/left .8s cubic-bezier(.4,0,.2,1)`

---

## 7. COURSE-array – datastruktur

```js
const COURSE = [
  {
    id:    string,   // slug, t.ex. 'hastighet'
    title: string,   // visningsnamn
    icon:  string,   // emoji
    color: string,   // hex-färg (används i framtida UI)
    steps: [ /* se stegtyper nedan */ ]
  },
  // ...
]
```

### Stegtyper

#### `video` (även rena lässteg)
```js
{
  type:         'video',
  heading:      string,
  videoSrc:     string,  // valfri – 'assets/x.mp4'. Spelas tyst i loop som bakgrund.
  audioSrc:     string,  // valfri – 'assets/audio/x.mp3'. Berättarröst som styr captions.
  audioDuration: number, // valfri – fallback-längd om metadata saknas.
  lockPlayback: true,    // valfri – låst uppspelning: inga kontroller, ingen paus/spolning.
  videoCaptions: true,   // valfri – captions från videons tid (när ljud SAKNAS).
  suggestion:   string,  // bildförslag (visas bara om varken video, ljud eller manus finns)
  manus:        [        // innehållsblock – läsbar text, ELLER captions om audioSrc/videoCaptions
    { title: 'Modulrubrik', t: 0 },     // { title } → titel-caption (Playfair + korall) / .reading-title
    { t: 4.4, text: 'Stycketext …' },   // { text, t } → bröd-caption som börjar vid sekund t
    'Stycketext …',                      // sträng    → <p class="reading-p"> (eller caption utan tajming)
    { h: 'Underrubrik' },                // { h }     → <h3 class="reading-subhead"> / titel-caption
    { list: ['punkt', '…'] },            // { list }  → <ul class="reading-list">
    { reveal: { … } }                    // interaktiv punktlista – se nedan
  ]
}
```
**Två lägen för manuset** (styrs i `renderVideo`):
- **Lästext** (standard): saknas både `audioSrc` och `videoCaptions` visas `manus`
  som läsbar text under videon.
- **Captions** (när `audioSrc` finns, eller `videoCaptions: true`): `manus` visas
  som textremsor i intervall ovanpå videon. `{ title }`/`{ h }` blir distinkta
  titel-captions, stycken blir bröd-captions. **Med `audioSrc`** synkas remsorna
  mot ljudspåret – ge varje block `t: <sekunder>` (= när det börjar talas) för exakt
  matchning; annars fördelas de proportionellt mot textlängd. **Utan ljud**
  (`videoCaptions`) drivs de av en intern timer i läsbar takt; klicka på videon för
  att pausa/återuppta.
- **`lockPlayback: true`** (för ljudsteg): ljudelementet får inga kontroller och är
  dolt – ingen paus/spolning. Spelas i ett svep; om webbläsaren blockerar autoplay
  visas en engångsknapp (`.video-play-gate`) som bara startar uppspelningen.

Exempel i drift: **Modul 1 (Introduktion)** har `audioSrc: 'assets/audio/intro.mp3'`
(~83 s), `lockPlayback: true` och `t`-tajmade captions.

##### Berättarröst i **sekvens** (`audioSequence`)

För längre avsnitt där berättarrösten är uppdelad i separata ljudklipp (en
**rubrik**-fil + en **brödtext**-fil per segment). Spelas i ett svep ovanpå den
loopande bakgrundsvideon, med en textremsa per klipp. Hanteras av
`renderVideoSequence()` (egen gren i `renderVideo` när `step.audioSequence` finns).

Layouten är ett **bildspel i två kolumner**: media till vänster (video eller
segmentets bild), rubrik + brödtext till höger. Media byts vid varje rubrik-klipp.

```js
{
  type: 'video',
  videoSrc: 'assets/grundlaggande/video.mp4',   // media för segment UTAN egen bild
  lockPlayback: true,
  audioBase: 'assets/grundlaggande/',     // prefix för src/image nedan
  audioSequence: [
    { kind: 'title', text: 'Rubrik', src: 's1-rubrik.mp3', gapAfter: 1.4 },   // ingen image → video
    { kind: 'body',  src: 's1-brod.mp3', gapAfter: 1.0,
      lines: ['Mening 1 …', 'Mening 2 …'] },  // roterar proportionellt mot klippets längd
    { kind: 'title', text: 'Trafikregler', src: 's2-rubrik.mp3', image: 's2-bild.png' },
    { kind: 'body',  src: 's2-brod.mp3', lines: ['…'] },
    …
    { kind: 'bridge', text: 'För att undvika …', src: 'mellan.mp3', gapAfter: 0 }  // crossfadar till reveal
  ],
  reveal: { revealAfterSequence: true, image: '…', points: [ … ] }
}
```
- `kind: 'title'` → byter media (egen `image`, annars videon) och visar rubriken
  (Playfair + korall-streck). `kind: 'body'` → brödtext; flera `lines` byts av i takt
  med klippets uppspelningstid.
- `kind: 'bridge'` → aktiverar det interaktiva `reveal`-avsnittet IN-PLACE på samma bild
  (prickarna tonas in, textkolumnen blir klick-panel). Med eget `src` spelas ett
  övergångsljud; utan `src` stannar sekvensen direkt vid listan (eco-driving).
- **`layout: 'overlay'`** → bild i full bredd med texten ovanpå (textremsa) under
  uppläsningen, och klick-texten UNDER bilden. Standard (utelämnat) = `split`
  (media vänster, text höger). Eco-driving använder overlay.
- **`reveal.closingText` / `reveal.closingAudio`** → visas som "klar"-ruta och spelas
  när alla punkter avslöjats (t.ex. eco-drivings avslutande mening + slutljud).
- `gapAfter` = paus (sek) efter klippet. Default 1.3 s efter rubrik, 0.7 s annars –
  **den längre pausen efter rubriken gör segmenten tydliga**.
- Media-box är 16:9 med `object-fit: cover`; bilder med annan ratio beskärs mjukt.
  På smala skärmar (<680px) staplas kolumnerna. Autoplay-block hanteras med
  engångsknapp (`.video-play-gate`).
- Vid återbesök spelas **inte** hela uppläsningen om; det interaktiva avsnittet visas
  direkt och `Fortsätt` låses upp.

#### `reveal`-block (interaktiv punktlista)

Ersätter ett `{ list }`-block med en klickbar variant: en SVG-illustration av
förarmiljön (vindruta, väg, instrumentbräda, ratt, infotainmentskärm, kaffekopp)
med numrerade "ledtråds"-cirklar. Varje siffra avslöjar sin punkt vid klick och
läses upp via webbläsarens talsyntes (Web Speech API, `sv-SE` – kräver **inga**
separata ljudfiler). Lässteget är **gate:at** – `Fortsätt` aktiveras först när alla
punkter avslöjats. Vid återbesök (steget redan klart) visas alla punkter direkt.

```js
{ reveal: {
  hint: 'Klicka på siffrorna …',        // valfri instruktionstext
  image: 'assets/…/distraktion.png',     // valfri – bakgrundsbild istället för SVG-illustration
  revealAfterSequence: true,             // valfri – fälls in under videon när audioSequence är klar
  points: [
    { x: 44, y: 68,                       // x/y i % av scenen (var cirkeln placeras)
      icon: '🗺️', title: 'Kort rubrik',  // valfria
      audio: 'd1.mp3',                    // valfri – riktig ljudfil (prefixas med audioBase); annars talsyntes
      text: 'Hela punkttexten som läses upp.' }
  ]
} }
```

Rendering: `renderRevealScene()` + (`buildCockpitSVG()` eller `<img class="reveal-img">`
om `image` finns) + `buildRevealCard()` i `script.js`; CSS under "Interactive reveal
scene" i `styles.css`. Gating sköts av `stepHasReveal()` (i `renderVideo`/`renderVideoSequence`
och `updateFooter`). Uppläsning sker via `point.audio` (riktig mp3) om den finns,
annars Web Speech (`supportsSpeech()`/`speakText()`); degraderar tyst om båda saknas.

Exempel i drift: **Modul 2 (Grundläggande trafiksäkerhet)** – `audioSequence` (6 segment
rubrik+brödtext) + `reveal` med `image` (distraktionsbild) och `audio` per punkt
(`d1`–`d4.mp3`).

#### `truefalse`
```js
{
  type:      'truefalse',
  heading:   string,
  statement: string,
  correct:   boolean,
  fb:        string     // förklarande feedback (samma text oavsett svar)
}
```

> **Feedback-rubrik vs. text:** `showFeedback()` sätter själv rubriken
> ("Rätt!" / "Inte helt rätt.") utifrån **användarens** svar. Feedback-texterna
> får gärna inledas med ett domslutsord ("Rätt.", "Fel.", "Nej." …) – `stripVerdict()`
> tar bort det inledande ordet så att en rätt-markerad ruta aldrig visar "Fel. …"
> (och tvärtom). För `truefalse` visas samma `fb` oavsett svar; rubriken bär rätt/fel.

#### `quiz`
```js
{
  type:     'quiz',
  heading:  string,     // valfri
  question: string,
  options:  [
    { text: string, correct: boolean, fb: string }
    // 4 alternativ, ett correct: true
  ]
}
```

#### `scenario`
```js
{
  type:     'scenario',
  heading:  string,
  intro:    string,     // bakgrundsbeskrivning
  question: string,
  options:  [
    { text: string, correct: boolean, fb: string }
  ]
}
```

#### `dragdrop`
```js
{
  type:        'dragdrop',
  heading:     string,
  instruction: string,
  items:       [ { id: string, label: string, correct: string /* zone-id */ } ],
  zones:       [ { id: string, label: string } ],
  successFb:   string
}
```

---

## 8. Modulförteckning

| # | ID | Titel | Steg | Typer |
|---|-----|-------|------|-------|
| 1 | intro | Introduktion | 3 | video, truefalse, quiz |
| 2 | grundlaggande | Grundläggande trafiksäkerhet | 5 | video, truefalse, quiz, scenario×2 |
| 3 | eco-driving | Eco-driving | 3 | video, dragdrop, truefalse |
| 4 | vid-olycka | Vid olycka | 4 | video, scenario, quiz, truefalse |
| 5 | viltolyckor | Viltolyckor | 4 | video, scenario, quiz, truefalse |
| 6 | glasskador | Glasskador | 4 | video, quiz, scenario, truefalse |
| 7 | stoldskador | Stöldskador | 3 | video, dragdrop, truefalse |
| 8 | vinter | Vinterväglag | 3 | video, dragdrop, truefalse |
| 9 | sammanfattning | Sammanfattning | 3 | video, quiz, truefalse |

**Totalt:** 9 moduler, 32 steg. Innehållet följer manuset
"Manus – digital motorutbildning" (Introduktion + Avsnitt 1–8). Varje modul
inleds med ett lässteg ur manuset, följt av interaktiva moment vars innehåll
är förankrat i samma manustext.

---

## 9. Admin-dashboard

- URL: `?admin=1` → admin-inloggning → lösenord `wtw-admin`
- Filter-dropdown: visa alla företag eller ett specifikt
- Sektioner:
  - **Topp-stats:** sessioner, snittresultat, frågesvar, andel rätt (alla respekterar filtret)
  - **Kundföretag-tabell:** översikt av alla kunder med nyttjandegrad (sessioner / platser) och snittresultat. "Visa"-knapp filtrerar på företaget.
  - **Genomförda sessioner:** lista per filter (namn, företag, kod, slutförd, resultat)
  - **Frågeanalys:** per-steg svar och andel rätt – grunden för det vi säljer tillbaka till kund
- CSV-export: laddar ner `wtw-statistik-{filter}.csv` (alla eller per företag)
- Rensa data: raderar `localStorage`-nyckeln

---

## 10. Kända begränsningar och TODO

- [ ] Video finns för intro, olycka, vilt och glas; övriga moduler är rena lässteg (text utan bakgrundsvideo)
- [x] **Modul 1 (Introduktion)** har fått ny berättarröst: `assets/audio/intro.mp3`
  (~83 s, inspelad mot nuvarande manus) är kopplad via `audioSrc` + `lockPlayback`
  med `t`-tajmade captions.
- [ ] `del 1–8.mp3` i `assets/audio/` är fortfarande **inte kopplade** – de lästes in
  från det gamla manuset och matchar inte nuvarande text. Övriga moduler får ny
  berättarröst en i taget (samma upplägg som introt) när nytt ljud spelats in.
- [ ] Engångskoder valideras inte mot backend – valfri kod accepteras
- [ ] localStorage-data delas inte mellan enheter
- [ ] Drag-och-släpp på touch-skärmar fungerar via klick-fallback (inte native touch-drag)
- [ ] Ingen Web Speech API-berättarröst i den linjära versionen (rensad ut)
- [ ] Inga ARIA-labels på interaktiva steg-knappar (a11y-arbete återstår)
- [ ] Mobilanpassning testad men inte polerad på alla skärmstorlekar
- [ ] Backend för statistik: localStorage bör ersättas med Supabase eller liknande för produktionsbruk
