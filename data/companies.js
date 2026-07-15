/* ===========================================================
   WTW Premium Motor – Företagsregister (engångskoder)
   ───────────────────────────────────────────────────────────
   GRUNDEN: en vanlig WTW/Willis-brandad utbildning.
   Här ligger bara WTW-basen. Den renderas med standard-
   WTW-utseendet (wtw-wordmark, ingen "för [Företag]"-rad).

   Lägg till en kund senare genom att lägga in en ny nyckel
   (se den utkommenterade mallen längst ner). Nyckeln är
   engångskoden som anställda skriver i login. Koder matchas
   case-insensitive och trimmas.
   =========================================================== */

'use strict';

const COMPANIES = {

  // ─── WTW-bas (standardutbildning, Willis-brandad) ──────────
  // base: true → renderas med standard-WTW-utseende, ingen kundbranding.
  'WTW2026': {
    id: 'wtw',
    base: true,
    name: 'WTW Premium Motor',
    welcome: 'Välkommen till WTWs skadeförebyggande utbildning "Bli en säkrare förare i trafiken". Pausa när du vill – dina framsteg sparas automatiskt.',
    tagline: 'Säkrare förare – färre skador',
    contractStart: '2026-01-01',
    contractEnd:   '2026-12-31',
    seats: 100
  }

  // ─── Kundkoder (en länk för alla – varje kund har sin kortkod) ─
  // Skapa nya i admin (?admin=1) → "Kopiera koder för publicering"
  // och klistra in blocken här. base: true ger standardupplevelsen;
  // namnet används bara i statistiken. Exempel:
  ,'VOLVO2026': {
    id: 'kund-volvo2026',
    base: true,
    name: 'Volvo Cars',
    welcome: 'Välkommen till WTWs skadeförebyggande utbildning "Bli en säkrare förare i trafiken". Pausa när du vill – dina framsteg sparas automatiskt.'
  }

  // ─── Mall för kundbranding (om ni vill ha "för [Företag]") ──
  // Utelämna "base" för kunder så att kundbranding och
  // "för [Företag]"-raden i headern aktiveras.
  //
  // ,'VOLVO2026': {
  //   id: 'volvo',                         // stabilt id, används i statistik
  //   name: 'Volvo Cars',                  // visningsnamn
  //   welcome: 'Välkommen Volvo-medarbetare! ...',
  //   logoText: 'V',                       // initial i logobadge (fallback)
  //   logoHtml: '<span class="brand-wordmark" ...>volvo</span>', // valfri färgad logo
  //   // logoImg: 'assets/logos/volvo.png', // alternativt en riktig logo-bild
  //   tagline: 'För säkrare körning i tjänst',
  //   contractStart: '2026-01-01',
  //   contractEnd:   '2026-12-31',
  //   seats: 250                           // antal anställda i avtalet (nyttjandegrad)
  // }
};

// ─── Hjälpfunktion ──────────────────────────────────────────

function lookupCompany(code) {
  if (!code) return null;
  const key = String(code).trim().toUpperCase();
  return COMPANIES[key] || null;
}

function companyById(id) {
  for (const code in COMPANIES) {
    if (COMPANIES[code].id === id) {
      return { ...COMPANIES[code], code };
    }
  }
  return null;
}

function allCompanies() {
  return Object.entries(COMPANIES).map(([code, c]) => ({ ...c, code }));
}
