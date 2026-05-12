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
├── styles.css        Allt CSS – WTW-variabler, linjär layout, steg-komponenter
├── script.js         All applogik – state, routing, rendering, admin, CSV-export
├── data/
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
    company:   string,
    code:      string,
    startedAt: number  // Date.now()
  },
  pos: {            // aktuell position i kursen
    m: number,      // modul-index (0-baserat)
    s: number       // steg-index inom modulen (0-baserat)
  },
  done: number[],   // flat-index-lista på avklarade steg
  attempts: [       // alla interaktiva svar
    { fi: number, correct: boolean, ts: number }
  ],
  sessions: [       // genomförda sessioner (sparas vid completion)
    { name, company, code, startedAt, completedAt, score, stepsTotal, stepsDone }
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

#### `video`
```js
{
  type:       'video',
  heading:    string,
  videoSrc:   string,   // 'assets/x.mp4'
  poster:     string,   // 'assets/x.jpg'
  duration:   string,   // '2:15'
  suggestion: string,   // bildförslag för videoproduktion
  manus:      string[]  // berättartext, en mening per element
}
```

#### `truefalse`
```js
{
  type:      'truefalse',
  heading:   string,
  statement: string,
  correct:   boolean,
  fb:        string     // förklarande feedback
}
```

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
| 1 | intro | Introduktion | 3 | video, truefalse×2 |
| 2 | hastighet | Hastighet och reaktionstid | 3 | video, quiz×2 |
| 3 | fordon-distraktioner | Fordon och distraktioner | 3 | video, scenario, quiz |
| 4 | eco-driving | Eco-driving | 2 | video, dragdrop |
| 5 | vid-olycka | Vid olycka | 3 | video, scenario, quiz |
| 6 | viltolyckor | Viltolyckor | 3 | video, scenario, quiz |
| 7 | glasskador | Glasskador | 3 | video, quiz, truefalse |
| 8 | stoldskador | Stöldskador | 3 | video, dragdrop, truefalse |
| 9 | vinter | Vinterväglag | 3 | video, dragdrop, quiz |
| 10 | brand | Brandskyddskontroll | 3 | video, quiz, truefalse |

**Totalt:** 29 steg

---

## 9. Admin-dashboard

- URL: `?admin=1` → admin-inloggning → lösenord `wtw-admin`
- Visar: genomförda sessioner, frågeanalys per steg, totalt resultat
- CSV-export: laddar ner `wtw-statistik.csv` med alla sessioner
- Rensa data: raderar `localStorage`-nyckeln

---

## 10. Kända begränsningar och TODO

- [ ] Riktiga videofiler saknas – video-steget visar platshållare med manus-text
- [ ] Bilder saknas i `assets/` – bildnamnen finns i `course.js`
- [ ] Engångskoder valideras inte mot backend – valfri kod accepteras
- [ ] localStorage-data delas inte mellan enheter
- [ ] Drag-och-släpp på touch-skärmar fungerar via klick-fallback (inte native touch-drag)
- [ ] Ingen Web Speech API-berättarröst i den linjära versionen (rensad ut)
- [ ] Inga ARIA-labels på interaktiva steg-knappar (a11y-arbete återstår)
- [ ] Mobilanpassning testad men inte polerad på alla skärmstorlekar
- [ ] Backend för statistik: localStorage bör ersättas med Supabase eller liknande för produktionsbruk
