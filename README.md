# WTW Premium Motor – Skadeförebyggande utbildning

En interaktiv e-learning-applikation för WTW | Willis Premium Motor. Utbildningen heter **"Bli en säkrare förare i trafiken"** och riktar sig till yrkesförare och företag som vill minska trafikskador och försäkringskostnader.

## Funktioner

- **Login-vy** – engångskod-baserad inloggning (demo: valfri kod, t.ex. `WTW2026`)
- **9 moduler** – introduktion, grundläggande trafiksäkerhet, eco-driving, vid olycka, viltolyckor, glasskador, stöldskador, vinterväglag och sammanfattning (följer utbildningsmanuset)
- **Interaktiva stegtyper** – lässteg, quiz, scenarier, sant/falskt och drag-och-släpp
- **Manusbaserat innehåll** – varje modul inleds med läsbar text ur manuset; video spelas tyst i loop som bakgrund där sådan finns
- **Framstegssparning** – localStorage, inga externa beroenden
- **Kursintyg** – utskrivbart PDF-intyg vid genomförd kurs
- **Admin-dashboard** – statistik, frågeanalys, CSV-export (`?admin=1`, lösenord: `wtw-admin`)

## Teknikstack

- Vanilla HTML5 / CSS3 / JavaScript (ES2020)
- Ingen build-step, inga beroenden, inga ramverk
- Manustext renderas på skärmen; valfri tyst bakgrundsvideo via HTML5 `<video>`
- localStorage för session och statistik

## Starta projektet lokalt

Öppna helt enkelt `index.html` i en webbläsare. Eftersom appen använder Web Speech API och eventuellt lokala mediafiler rekommenderas en lokal HTTP-server:

```bash
# Python 3
python3 -m http.server 8080

# Node.js (npx)
npx serve .

# VS Code: Live Server-tillägget fungerar utmärkt
```

Gå sedan till `http://localhost:8080`.

### Admin-vy
Lägg till `?admin=1` i URL:en och logga in med lösenordet `wtw-admin`.

## Filstruktur

```
wtw-premium-motor/
├── index.html          # HTML-skelett, inga inline-stilar eller scripts
├── styles.css          # All CSS – WTW-variabler, komponenter, responsiv layout
├── script.js           # All applogik – routing, rendering, quiz, drag-drop, admin
├── data/
│   └── course.js       # COURSE-konstanten – alla moduler, steg, frågor och narration
├── assets/             # Placera bilder och videor här (se filnamn i course.js)
└── README.md
```

### Hur filerna hänger ihop

| Fil | Ansvar |
|-----|--------|
| `index.html` | HTML-struktur för de tre vyerna (login, app, admin). Laddar CSS och JS. |
| `styles.css` | Designsystem med CSS-variabler (`--wtw-purple`, etc.), alla komponenter. |
| `data/course.js` | Definierar `const COURSE` – ändra här för att redigera kursinnehåll. |
| `script.js` | State-hantering (localStorage), routing, rendering av steg/quiz/admin. |
| `assets/` | Lägg mediafiler här – filnamnen matchar `src`-värden i `course.js`. |

## Lägga till mediafiler

Bilder och videor refereras med relativa sökvägar i `data/course.js`, t.ex.:

```js
src: 'assets/grundlaggande-hero.jpg'
```

Placera filen i `assets/`-mappen med exakt det namnet. Tills filen finns visas en platshållare med förslag på vad bilden bör föreställa.

## WTW-färgprofil

```css
--wtw-purple:  #582C83   /* primärfärg */
--wtw-magenta: #E90649   /* accent */
--wtw-coral:   #FF6A39   /* highlight */
--wtw-navy:    #1A1F36   /* text/bakgrund */
```

## TODO – nästa steg

- [ ] Lägg till riktiga bilder och videor i `assets/`
- [ ] Dela upp `script.js` i moduler (ES modules) när projektet växer
- [ ] Lägg till fler kurser – skapa nya objekt i `COURSE`-arrayen i `data/course.js`
- [ ] Backend för statistik – ersätt localStorage med ett riktigt API (t.ex. Supabase eller ett enkelt Node-API)
- [ ] Riktiga engångskoder – validera mot backend istället för att acceptera valfri kod
- [ ] E-postutskick av kursintyg direkt från appen
- [ ] Mobilanpassning – testa och finslipa touch-interaktion för drag-och-släpp
- [ ] Tillgänglighet (a11y) – ARIA-labels, tangentbordsnavigation i quiz och drag-drop
- [ ] Fler moduler – anpassa efter WTW:s riskprofil per kundkategori
