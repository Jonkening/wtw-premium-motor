/* ===========================================================
   WTW Premium Motor – App logic
   Linear, story-driven e-learning flow.
   Requires COURSE from data/course.js.
   =========================================================== */

'use strict';

const STORAGE_KEY = 'wtw_motor_training_v1';
const ADMIN_PW    = 'wtw-admin';

// ─── Lokalt testläge (fri navigering) ─────────────────────────
// Aktivt ENDAST när sidan körs lokalt: direkt från fil (file://) eller på
// localhost/127.0.0.1. På den publicerade länken (t.ex. github.io) är det
// alltid av, så slutanvändare kan aldrig hoppa fram. I testläge låses
// Fortsätt aldrig, framåtspolning tillåts och alla moduler blir klickbara.
const DEV_MODE = (typeof location !== 'undefined') && (
  location.protocol === 'file:' ||
  ['localhost', '127.0.0.1', ''].includes(location.hostname)
);

// ─── Kundlänkar (WTW admin) ───────────────────────────────────
// Admin skapar kundlänkar som är SJÄLVBÄRANDE: kundens namn + kortkod ligger
// kodade i själva länken (?kund=…), så länken fungerar för vem som helst utan
// backend. När appen öppnas med en sådan länk injiceras kunden i COMPANIES så
// att inloggningskoden blir giltig och kundens namn visas som branding.
const ADMIN_CUSTOMERS_KEY = 'wtw_admin_customers_v1';

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function appBaseUrl() { return location.href.split('?')[0].split('#')[0]; }
function b64encode(s) { return btoa(unescape(encodeURIComponent(s))); }
function b64decode(s) { try { return decodeURIComponent(escape(atob(s))); } catch (_) { return null; } }

function customerLink(code, name) {
  const payload = b64encode(JSON.stringify({ c: code, n: name }));
  return appBaseUrl() + '?kund=' + encodeURIComponent(payload);
}

function loadCustomers() {
  try { return JSON.parse(localStorage.getItem(ADMIN_CUSTOMERS_KEY)) || []; } catch (_) { return []; }
}
function saveCustomers(list) {
  try { localStorage.setItem(ADMIN_CUSTOMERS_KEY, JSON.stringify(list)); } catch (_) {}
}

let URL_CUSTOMER = null;
function applyUrlCustomer() {
  const raw = new URLSearchParams(location.search).get('kund');
  if (!raw) return null;
  const json = b64decode(decodeURIComponent(raw));
  if (!json) return null;
  let data; try { data = JSON.parse(json); } catch (_) { return null; }
  if (!data || !data.c || !data.n) return null;
  const code = String(data.c).trim().toUpperCase();
  const cust = {
    id: 'kund-' + code.toLowerCase(),
    base: true,   // samma upplevelse som standard – kundens kod blir bara giltig,
                  // ingen extra branding eller förändrad inloggning
    name: data.n,
    code,
    welcome: 'Välkommen till WTWs skadeförebyggande utbildning "Bli en säkrare förare i trafiken".'
  };
  if (typeof COMPANIES !== 'undefined') COMPANIES[code] = cust;   // gör inloggningskoden giltig
  URL_CUSTOMER = cust;
  return cust;
}

// En-länk-modell: kunderna som skapats i admin görs giltiga som inloggningskoder.
// I ADMINS EGEN webbläsare räcker detta för att testa direkt. För att en kod ska
// gälla på den delade länken i ALLA webbläsare måste den publiceras i companies.js
// (tills en backend är på plats – se "Kopiera koder för publicering" i admin).
function mergeLocalCustomers() {
  if (typeof COMPANIES === 'undefined') return;
  // Bara koder för den här sajtens egen utbildning ("motor") ska kunna logga in
  // här. Utbildningar skapade i Utbildningsbyggaren spelas upp där, inte här.
  loadCustomers().filter(c => !c.trainingId || c.trainingId === 'motor').forEach(c => {
    const code = String(c.code || '').trim().toUpperCase();
    if (!code || COMPANIES[code]) return;
    COMPANIES[code] = {
      id: 'kund-' + code.toLowerCase(),
      base: true,   // standardupplevelse – koden blir bara giltig
      name: c.name,
      code,
      welcome: 'Välkommen till WTWs skadeförebyggande utbildning "Bli en säkrare förare i trafiken".'
    };
  });
}

// JS-block för companies.js så nya koder kan publiceras (delas till alla).
function customersJsBlock(customers) {
  return (customers || []).map(c => {
    const code = String(c.code).toUpperCase();
    return "  ,'" + code + "': {\n" +
           "    id: 'kund-" + code.toLowerCase() + "',\n" +
           "    base: true,\n" +
           "    name: " + JSON.stringify(c.name) + ",\n" +
           "    welcome: 'Välkommen till WTWs skadeförebyggande utbildning \"Bli en säkrare förare i trafiken\".'\n" +
           "  }";
  }).join('\n');
}

// ─── State ────────────────────────────────────────────────────

const defaultState = () => ({
  user:    null,         // { name, company, code, startedAt }
  pos:     { m: 0, s: 0 }, // current module/step indices
  done:    [],           // flat step indices that are completed
  attempts: [],          // { flatIdx, correct, ts }
  sessions: []           // { name, company, code, completedAt, score }
});

let STATE = defaultState();

function saveState()  { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE)); } catch(_) {} }
function loadState()  {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) STATE = { ...defaultState(), ...JSON.parse(raw) };
  } catch(_) { STATE = defaultState(); }
}

// ─── Flat index helpers ────────────────────────────────────────

function flatIdx(mIdx, sIdx) {
  let n = 0;
  for (let i = 0; i < mIdx; i++) n += COURSE[i].steps.length;
  return n + sIdx;
}

function totalSteps() {
  return COURSE.reduce((sum, m) => sum + m.steps.length, 0);
}

function completedCount() { return STATE.done.length; }

function progressPct() {
  const fi = flatIdx(STATE.pos.m, STATE.pos.s);
  return Math.round((fi / totalSteps()) * 100);
}

// ─── Views ────────────────────────────────────────────────────

const views = {
  login:       document.getElementById('view-login'),
  start:       document.getElementById('view-start'),
  welcomeback: document.getElementById('view-welcomeback'),
  app:         document.getElementById('view-app'),
  admin:       document.getElementById('view-admin')
};

// True bara för första route-anropet efter att sidan laddats om
let isInitialLoad = true;

function showView(name) {
  Object.values(views).forEach(v => v.classList.add('hidden'));
  views[name].classList.remove('hidden');
}

// ─── Router ───────────────────────────────────────────────────

function route() {
  const params = new URLSearchParams(location.search);
  if (params.get('admin') === '1') {
    showView('admin');
    return;
  }
  // En kundlänk för en ANNAN kund öppnades → börja om med den kunden
  if (URL_CUSTOMER && STATE.user && STATE.user.code !== URL_CUSTOMER.code) {
    STATE.user = null;
  }
  if (STATE.user) {
    if (!STATE.user.acknowledgedStart) {
      showView('start');
      renderStartView();
    } else if (isInitialLoad && STATE.done.length > 0) {
      // Återbesökare med befintliga framsteg → visa "välkommen tillbaka"
      isInitialLoad = false;
      showView('welcomeback');
      renderWelcomeBack();
    } else {
      isInitialLoad = false;
      showView('app');
      renderApp();
    }
  } else {
    // Kundlänken (?kund=) gör bara kundens kod giltig – inloggningssidan är
    // exakt som vanligt (ingen förifylld kod, ingen inbjudan-text).
    showView('login');
  }
}

// ─── Login ────────────────────────────────────────────────────

const lfCode   = document.getElementById('lf-code');
const lfName   = document.getElementById('lf-name');
const lfSubmit = document.getElementById('lf-submit');
const lfStatus = document.getElementById('lf-code-status');

function refreshLoginState() {
  const company = lookupCompany(lfCode.value);
  const hasName = lfName.value.trim().length > 0;

  if (lfCode.value.trim().length === 0) {
    lfStatus.textContent = '';
    lfStatus.className = 'code-status';
  } else if (company) {
    lfStatus.textContent = '✓ Giltig kod';
    lfStatus.className = 'code-status ok';
  } else {
    lfStatus.textContent = '✗ Ogiltig kod. Kontrollera koden från din arbetsgivare.';
    lfStatus.className = 'code-status err';
  }

  lfSubmit.disabled = !(company && hasName);
}

lfCode.addEventListener('input', refreshLoginState);
lfName.addEventListener('input', refreshLoginState);

document.getElementById('login-form').addEventListener('submit', e => {
  e.preventDefault();
  const name    = lfName.value.trim();
  const code    = lfCode.value.trim().toUpperCase();
  const company = lookupCompany(code);
  if (!name || !company) return;

  STATE.user = {
    name,
    company:          company.name,
    companyId:        company.id,
    code,
    startedAt:        Date.now(),
    acknowledgedStart: false
  };
  saveState();
  showView('start');
  renderStartView();
});

// ─── Start view (post-login welcome) ──────────────────────────

function renderStartView() {
  const company = companyById(STATE.user.companyId);
  if (!company) return;

  renderBrandLogo(document.getElementById('start-logo'), company, 'large');
  document.getElementById('start-title').textContent = 'Välkommen ' + STATE.user.name.split(' ')[0] + '!';
  document.getElementById('start-welcome').textContent = company.welcome || '';
}

document.getElementById('btn-start-course').addEventListener('click', () => {
  STATE.user.acknowledgedStart = true;
  saveState();
  showView('app');
  renderApp();
});

document.getElementById('btn-start-logout').addEventListener('click', () => {
  stopAllAudio();
  STATE.user = null;
  saveState();
  lfCode.value = '';
  lfName.value = '';
  refreshLoginState();
  showView('login');
});

// ─── Welcome back view (returning user with progress) ─────────

function renderWelcomeBack() {
  const company = companyById(STATE.user.companyId);
  renderBrandLogo(document.getElementById('wb-logo'), company, 'large');

  const firstName = STATE.user.name.split(' ')[0];
  document.getElementById('wb-title').textContent = 'Välkommen tillbaka, ' + firstName + '!';

  const total  = totalSteps();
  const done   = STATE.done.length;
  const pct    = Math.round((done / total) * 100);
  const mod    = COURSE[Math.min(STATE.pos.m, COURSE.length - 1)];
  const modNr  = Math.min(STATE.pos.m, COURSE.length - 1) + 1;

  document.getElementById('wb-status').textContent =
    `Du är på modul ${modNr} av ${COURSE.length} – ${mod.title}. Du har slutfört ${done} av ${total} steg.`;

  document.getElementById('wb-progress-fill').style.width = pct + '%';
  document.getElementById('wb-progress-text').textContent = pct + '% slutfört';
}

document.getElementById('btn-wb-continue').addEventListener('click', () => {
  showView('app');
  renderApp();
});

document.getElementById('btn-wb-restart').addEventListener('click', () => {
  if (!confirm('Vill du verkligen börja om från början? Dina nuvarande framsteg raderas.')) return;
  STATE.pos = { m: 0, s: 0 };
  STATE.done = [];
  STATE.attempts = [];
  STATE.user.startedAt = Date.now();
  saveState();
  showView('app');
  renderApp();
});

document.getElementById('btn-wb-logout').addEventListener('click', () => {
  stopAllAudio();
  STATE.user = null;
  saveState();
  lfCode.value = '';
  lfName.value = '';
  refreshLoginState();
  showView('login');
});

// ─── Brand logo helper (shared by header + start view) ────────

function renderBrandLogo(target, company, size /* 'sm' | 'large' */) {
  if (!target) return;
  // WTW-basen (och utloggat läge) → standard "wtw"-wordmark
  if (!company || company.base) {
    const navCls = size === 'sm' ? ' wtw-wordmark--nav' : '';
    target.innerHTML = `<div class="wtw-wordmark${navCls}">wtw</div>`;
    target.classList.add('has-wordmark');
    return;
  }
  if (company.logoHtml) {
    target.innerHTML = company.logoHtml;
    target.classList.add('has-wordmark');
  } else if (company.logoImg) {
    target.innerHTML = `<img src="${company.logoImg}" alt="${company.name}">`;
    target.classList.add('has-wordmark');
  } else {
    const cls = size === 'large' ? 'logo-mark' : 'logo-mark logo-mark--sm';
    const text = company.logoText || company.name.charAt(0);
    target.innerHTML = `<div class="${cls}">${text}</div>`;
    target.classList.remove('has-wordmark');
  }
}

// ─── Logout ───────────────────────────────────────────────────

document.getElementById('btn-logout').addEventListener('click', () => {
  if (!confirm('Logga ut? Dina framsteg sparas och du kan fortsätta senare.')) return;
  stopAllAudio();
  STATE.user = null;
  saveState();
  showView('login');
});

// ─── App render ───────────────────────────────────────────────

function renderApp() {
  const { name, companyId } = STATE.user;
  document.getElementById('nav-user').textContent = name;
  applyHeaderBrand(companyId);
  document.querySelector('.linear-footer')?.classList.remove('hidden');
  renderRoad();
  renderCurrentStep();
  renderPanelList();
  updateFooter();
}

function applyHeaderBrand(companyId) {
  const company = companyId ? companyById(companyId) : null;
  const logo    = document.getElementById('nav-brand-logo');
  const client  = document.getElementById('nav-brand-client');

  renderBrandLogo(logo, company, 'sm');

  // "för [Företag]" visas bara för riktiga kundföretag, inte WTW-basen
  if (company && !company.base) {
    client.textContent = 'för ' + company.name;
    client.classList.add('visible');
  } else {
    client.textContent = '';
    client.classList.remove('visible');
  }
}

// ─── Road progress ────────────────────────────────────────────

function renderRoad() {
  const { m, s } = STATE.pos;
  const fi       = flatIdx(m, s);
  const total    = totalSteps();
  const pct      = Math.round((fi / total) * 100);

  document.getElementById('road-fill').style.width = pct + '%';
  document.getElementById('road-label').textContent = pct + '% slutfört';

  // Car position: slightly ahead of the fill
  const carPct = Math.min(pct + 1, 99);
  document.getElementById('road-car').style.left = carPct + '%';

  // Module markers
  const markersEl = document.getElementById('road-markers');
  markersEl.innerHTML = '';
  let cumulative = 0;
  COURSE.forEach((mod, mIdx) => {
    cumulative += mod.steps.length;
    const markerPct = Math.round((cumulative / total) * 100);
    const div = document.createElement('div');
    div.className = 'road-marker';
    div.style.left = markerPct + '%';
    const modFlat = flatIdx(mIdx + 1, 0) - 1;
    if (STATE.done.includes(modFlat) || mIdx < m) {
      div.classList.add('done');
    } else if (mIdx === m) {
      div.classList.add('active');
    } else {
      div.classList.add('locked');
    }
    markersEl.appendChild(div);
  });
}

// ─── Step rendering ───────────────────────────────────────────

// Internal caption interval (video-driven manus captions). Only one step is
// ever on screen, so a single timer handle is enough; cleared on step teardown.
let _captionTimer = null;
let _seqTimer = null;
let _seqAudio = null;
let _startDelayTimer = null;   // kort paus innan modulens uppläsning startar
// Fristående Audio-objekt (checklista, sifferpunkter, reveal) skapas med
// `new Audio()` och hamnar inte i DOM:en – de måste spåras för att kunna
// stoppas vid navigering/utloggning, annars fortsätter ljudet spela.
let _extraAudios = [];
function trackAudio(a) { if (a) _extraAudios.push(a); return a; }
function stopCaptionTimer() {
  if (_captionTimer) { clearTimeout(_captionTimer); _captionTimer = null; }
  if (_seqTimer) { clearTimeout(_seqTimer); _seqTimer = null; }
  if (_startDelayTimer) { clearTimeout(_startDelayTimer); _startDelayTimer = null; }
  if (_seqAudio) { try { _seqAudio.pause(); } catch (_) {} _seqAudio = null; }
}

// Stoppa ALLT ljud direkt: sekvens-ljudet, fristående Audio-objekt, talsyntes
// och eventuella audio/video-element i DOM:en. Anropas vid varje stegbyte
// (fram/tillbaka) och vid utloggning.
function stopAllAudio() {
  stopCaptionTimer();
  _extraAudios.forEach(a => { try { a.pause(); a.src = ''; } catch (_) {} });
  _extraAudios = [];
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  document.querySelectorAll('audio, video').forEach(el => {
    try { el.pause(); } catch (_) {}
  });
}

function renderCurrentStep() {
  // Stoppa allt ljud/timers från föregående steg (även fristående Audio-objekt
  // och talsyntes) så inget fortsätter spela när man går vidare eller tillbaka.
  stopAllAudio();

  const { m, s } = STATE.pos;
  if (m >= COURSE.length) { renderCompletion(); return; }
  const mod  = COURSE[m];
  const step = mod.steps[s];
  const main = document.getElementById('main-content');
  main.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'step-card';
  // Bildspels-steg (bild + text i två kolumner) får ett bredare kort så att
  // längre brödtexter får plats utan att bli trånga.
  if (step.type === 'video' && step.audioSequence) card.classList.add('step-card--wide');

  // Card header
  const header = document.createElement('div');
  header.className = 'step-card-header';
  header.innerHTML = `
    <div class="step-module-label">Modul ${m + 1} – ${mod.title}</div>
    <h2>${step.heading || stepDefaultHeading(step)}</h2>
  `;
  card.appendChild(header);

  // Card body
  const body = document.createElement('div');
  body.className = 'step-card-body';
  renderStepBody(step, body, m, s);
  card.appendChild(body);

  main.appendChild(card);
  main.scrollTop = 0;
}

function stepDefaultHeading(step) {
  if (step.type === 'quiz' || step.type === 'scenario') return 'Testfråga';
  if (step.type === 'truefalse') return 'Sant eller falskt?';
  if (step.type === 'dragdrop') return step.heading || 'Dra och släpp';
  if (step.type === 'order') return step.heading || 'Placera i rätt ordning';
  if (step.type === 'match') return step.heading || 'Para ihop';
  if (step.type === 'slider') return step.heading || 'Gissa värdet';
  if (step.type === 'embed') return step.heading || 'Film';
  return '';
}

function renderStepBody(step, container, mIdx, sIdx) {
  switch (step.type) {
    case 'video':    renderVideo(step, container, mIdx, sIdx); break;
    case 'truefalse': renderTrueFalse(step, container, mIdx, sIdx); break;
    case 'quiz':
    case 'scenario': renderQuiz(step, container, mIdx, sIdx); break;
    case 'dragdrop': renderDragDrop(step, container, mIdx, sIdx); break;
    case 'order':    renderOrder(step, container, mIdx, sIdx); break;
    case 'match':    renderMatch(step, container, mIdx, sIdx); break;
    case 'slider':   renderSlider(step, container, mIdx, sIdx); break;
    case 'embed':    renderEmbed(step, container, mIdx, sIdx); break;
  }
}

// ─── Inbäddad video (t.ex. Vimeo) med valfria textremsöverlägg ──

function renderEmbed(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  if (step.text) {
    const p = document.createElement('p');
    p.className = 'reading-p';
    p.textContent = step.text;
    container.appendChild(p);
  }

  const stage = document.createElement('div');
  stage.className = 'video-embed-stage';
  const iframe = document.createElement('iframe');
  iframe.src = step.embedSrc;
  iframe.title = step.embedTitle || 'Video';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.allow = step.embedAllow || 'autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share';
  iframe.allowFullscreen = true;
  stage.appendChild(iframe);

  let subEl = null;
  const hasSubs = !!(step.embedSubtitles || step.embedSubtitlesSrc);
  if (hasSubs) {
    subEl = document.createElement('div');
    subEl.className = 'embed-subtitle';
    stage.appendChild(subEl);
  }

  container.appendChild(stage);

  // Vid första visningen måste filmen ses klart innan Fortsätt låses upp.
  // Vid återbesök (redan avklarat) är knappen upplåst direkt.
  const mustWatch = !alreadyDone;

  if (mustWatch) {
    const note = document.createElement('p');
    note.className = 'embed-watch-note';
    note.textContent = 'Se klart filmen för att gå vidare.';
    container.appendChild(note);
  } else {
    enableContinue();
  }

  const onEnded = mustWatch ? () => {
    if (!STATE.done.includes(fi)) markDone(mIdx, sIdx);
    const note = container.querySelector('.embed-watch-note');
    if (note) note.remove();
    enableContinue();
  } : null;

  if (hasSubs || mustWatch || step.embedAutoplay) {
    setupVimeoPlayer(iframe, step, subEl, onEnded);
  }
}

function loadVimeoApi() {
  if (window.Vimeo) return Promise.resolve();
  if (!window._vimeoApiPromise) {
    window._vimeoApiPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://player.vimeo.com/api/player.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  return window._vimeoApiPromise;
}

function parseVtt(text) {
  const cues = [];
  const blocks = text.trim().split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.trim().split('\n');
    const tIdx = lines.findIndex(l => l.includes('-->'));
    if (tIdx < 0) continue;
    const [s, e] = lines[tIdx].split('-->').map(p => {
      const [h, m, sec] = p.trim().split(':');
      return +h * 3600 + +m * 60 + parseFloat(sec.replace(',', '.'));
    });
    const txt = lines.slice(tIdx + 1).join('\n').trim();
    if (txt) cues.push({ start: s, end: e, text: txt });
  }
  return cues;
}

function setupVimeoPlayer(iframe, step, subEl, onEnded) {
  // Inline VTT-text (step.embedSubtitles) fungerar även när sidan öppnas via
  // file:// – då fetch() av lokala filer blockeras av webbläsaren. Annars
  // hämtas en extern .vtt-fil (kräver server).
  const cuesPromise = step.embedSubtitles
    ? Promise.resolve(parseVtt(step.embedSubtitles))
    : (step.embedSubtitlesSrc
        ? fetch(step.embedSubtitlesSrc).then(r => r.text()).then(parseVtt)
        : Promise.resolve([]));
  Promise.all([
    cuesPromise,
    loadVimeoApi()
  ]).then(([cues]) => {
    // Bail if iframe was removed (user navigated away)
    if (!iframe.isConnected) return;
    const player = new Vimeo.Player(iframe);
    if (subEl && cues.length) {
      player.on('timeupdate', ({ seconds }) => {
        const cue = cues.find(c => seconds >= c.start && seconds < c.end) || null;
        const txt = cue ? cue.text : '';
        if (subEl.dataset.last === txt) return;
        subEl.dataset.last = txt;
        subEl.textContent = txt;
        subEl.classList.toggle('visible', !!txt);
      });
    }
    player.on('ended', () => {
      // Återställ spelaren direkt så att Vimeos slutskärm ("More from …")
      // aldrig hinner visas. Gäller både första visningen och återbesök.
      try { player.unload(); } catch (_) {}
      if (onEnded) onEnded();
    });
    // Auto-start ~0,5s efter att sidan öppnats (best-effort – blockeras autoplay
    // av webbläsaren visar Vimeo sin egen play-knapp).
    if (step.embedAutoplay) {
      setTimeout(() => { if (iframe.isConnected) player.play().catch(() => {}); }, 500);
    }
  }).catch(() => {
    // Kunde inte ladda Vimeo-API (t.ex. offline) – lås inte fast användaren.
    if (onEnded) onEnded();
  });
}

// ─── Uppspelningskontroller: paus + spola BAKÅT (aldrig framåt) ──
// Kontrollrad för berättarrösten: play/paus-knapp, förloppsindikator och tid.
// Man kan dra reglaget bakåt för att lyssna igen, men aldrig längre fram än
// den position man redan hört (klampas mot maxReached).
//
// Som standard styr raden ljudelementet direkt (en fil = en tidslinje).
// Via hooks.timeline kan en VIRTUELL tidslinje kopplas in – t.ex. en kumulativ
// tidslinje över flera ljudklipp i en sekvens – med egna duration/position/seek.
// hooks.timeline.resetKey() identifierar tidslinjen; byter nyckeln (t.ex. nytt
// segment) nollställs maxReached.
function buildNarrationBar(audioEl, hooks = {}) {
  const bar = document.createElement('div');
  bar.className = 'narr-bar';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'narr-toggle';
  btn.setAttribute('aria-label', 'Pausa eller fortsätt uppläsningen');

  const range = document.createElement('input');
  range.type = 'range';
  range.className = 'narr-seek';
  range.min = 0; range.max = 1000; range.value = 0;
  range.setAttribute('aria-label', 'Spola tillbaka i uppläsningen');

  const time = document.createElement('span');
  time.className = 'narr-time';
  time.textContent = '0:00';

  bar.append(btn, range, time);

  // Standard-tidslinje: ljudelementets egen (en fil)
  const tl = hooks.timeline || {
    resetKey: () => audioEl.currentSrc || '',
    duration: () => (audioEl.duration && isFinite(audioEl.duration)) ? audioEl.duration : 0,
    position: () => audioEl.currentTime || 0,
    seek: (t) => {
      try { audioEl.currentTime = t; } catch (_) {}
      if (hooks.onSeek) hooks.onSeek(t);
    }
  };

  let maxReached = 0;
  let lastKey = tl.resetKey();
  let scrubbing = false;

  const fmtT = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  function syncMax() {
    const key = tl.resetKey();
    if (key !== lastKey) { lastKey = key; maxReached = 0; }
    const pos = tl.position();
    if (pos > maxReached) maxReached = pos;
    return pos;
  }

  function paint() {
    const pos = syncMax();
    const d = tl.duration();
    if (!scrubbing) range.value = d ? Math.min(1000, Math.round((pos / d) * 1000)) : 0;
    time.textContent = fmtT(pos) + (d ? ' / ' + fmtT(d) : '');
    const paused = hooks.isPaused ? hooks.isPaused() : audioEl.paused;
    btn.textContent = paused ? '▶' : '⏸';
  }

  audioEl.addEventListener('timeupdate', paint);
  audioEl.addEventListener('play', paint);
  audioEl.addEventListener('pause', paint);
  audioEl.addEventListener('ended', paint);
  audioEl.addEventListener('loadedmetadata', paint);

  btn.addEventListener('click', () => {
    if (hooks.toggle) { hooks.toggle(); setTimeout(paint, 30); return; }
    if (audioEl.ended) { audioEl.currentTime = 0; audioEl.play().catch(() => {}); return; }
    if (audioEl.paused) audioEl.play().catch(() => {});
    else audioEl.pause();
  });

  range.addEventListener('pointerdown', () => { scrubbing = true; });
  range.addEventListener('input', () => {
    const d = tl.duration(); if (!d) return;
    syncMax();                               // säkra mot event-strypning
    let target = (range.value / 1000) * d;
    if (!DEV_MODE && target > maxReached) {   // framåtspolning blockerad (ej i testläge)
      target = maxReached;
      range.value = Math.round((target / d) * 1000);
    }
    tl.seek(target);
  });
  const endScrub = () => { scrubbing = false; paint(); };
  range.addEventListener('pointerup', endScrub);
  range.addEventListener('change', endScrub);

  paint();
  return bar;
}

// ─── Video step ───────────────────────────────────────────────

function renderVideo(step, container, mIdx, sIdx) {
  // Berättarröst uppdelad i sekvens (rubrik → paus → brödtext per segment)
  if (step.audioSequence) { renderVideoSequence(step, container, mIdx, sIdx); return; }

  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);
  const hasAudio = !!step.audioSrc;
  const hasVideo = !!step.videoSrc;

  // Normalize manus into typed blocks:
  //   string / { text } → paragraph, { h } → subheading, { list } → bullet list
  const blocks = (step.manus || []).map(item => {
    if (typeof item === 'string') return { type: 'p', text: item };
    if (item.h)      return { type: 'h', text: item.h };
    if (item.title)  return { type: 'title', text: item.title, t: item.t };
    if (item.reveal) return { type: 'reveal', data: item.reveal };
    if (item.list)   return { type: 'list', items: item.list };
    return { type: 'p', text: item.text || '', t: item.t };
  });
  // Captions can be driven by an audio track or – when a video has no audio –
  // by the video's own playback time (opt-in per step via step.videoCaptions).
  const captionMode = hasAudio || (hasVideo && !!step.videoCaptions);

  // In caption mode, paragraphs are body captions and { title }/{ h } blocks
  // become distinctly styled "title" captions.
  const captionBlocks = captionMode
    ? blocks.filter(b => b.type === 'p' || b.type === 'title' || b.type === 'h')
    : [];

  // Each caption gets a start point as a fraction of the media length, weighted
  // by text length. Resolved against the live media duration at playback time,
  // so it adapts automatically when a different/longer video is swapped in.
  if (captionBlocks.length) {
    const totalChars = captionBlocks.reduce((sum, b) => sum + (b.text.length || 1), 0) || 1;
    let cum = 0;
    captionBlocks.forEach(b => { b._frac = cum / totalChars; cum += (b.text.length || 1); });
  }
  const captionStartSec = (b, duration) =>
    (typeof b.t === 'number') ? b.t : (b._frac || 0) * (duration || 0);

  // ── Visual stage: only when there is a video or audio track to present ──
  let videoEl = null;
  if (hasVideo || hasAudio) {
    const stage = document.createElement('div');
    stage.className = 'video-stage';
    container.appendChild(stage);

    if (hasVideo) {
      videoEl = document.createElement('video');
      videoEl.className = 'video-bg';
      videoEl.src = step.videoSrc;
      videoEl.muted = true;
      videoEl.loop = true;                  // video loops quietly as a backdrop
      videoEl.playsInline = true;
      videoEl.preload = 'metadata';
      videoEl.setAttribute('aria-hidden', 'true');
      stage.appendChild(videoEl);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'video-bg-placeholder';
      stage.appendChild(placeholder);
    }

    // Top-right duration badge
    if (step.duration) {
      const dur = document.createElement('div');
      dur.className = 'video-duration';
      dur.textContent = step.duration;
      stage.appendChild(dur);
    }

    // Subtitle-style caption overlay (audio- or video-driven)
    let captionEl = null;
    if (captionMode) {
      captionEl = document.createElement('div');
      captionEl.className = 'video-caption-overlay';
      captionEl.innerHTML = `<div class="caption-text"></div>`;
      stage.appendChild(captionEl);
    }

    // Bind caption swapping to a media element's timeline (audio or video)
    function bindCaptions(mediaEl, fallbackDur) {
      if (!captionEl || !captionBlocks.length) return;
      const captionText = captionEl.querySelector('.caption-text');
      let lastIdx = -1;
      mediaEl.addEventListener('timeupdate', () => {
        const t = mediaEl.currentTime;
        const d = (mediaEl.duration && isFinite(mediaEl.duration)) ? mediaEl.duration : fallbackDur;
        let activeIdx = -1;
        for (let i = 0; i < captionBlocks.length; i++) {
          if (captionStartSec(captionBlocks[i], d) <= t) activeIdx = i;
          else break;
        }
        if (activeIdx === lastIdx) return;
        lastIdx = activeIdx;
        if (activeIdx >= 0) {
          const b = captionBlocks[activeIdx];
          captionText.textContent = b.text;
          captionText.classList.toggle('caption-title', b.type === 'title' || b.type === 'h');
          captionEl.classList.add('visible');
          captionText.classList.remove('fade-in');
          void captionText.offsetWidth; // restart anim
          captionText.classList.add('fade-in');
        } else {
          captionEl.classList.remove('visible');
        }
      });
    }

    if (hasAudio) {
      const locked = !!step.lockPlayback;
      const audioEl = document.createElement('audio');
      audioEl.className = 'manus-audio';
      audioEl.src = step.audioSrc;
      audioEl.controls = !locked;          // låst läge: inga kontroller (paus/spolning)
      audioEl.preload = 'auto';
      if (locked) audioEl.hidden = true;
      container.appendChild(audioEl);

      // Video follows the audio (loops quietly as a backdrop while narration plays)
      if (videoEl) {
        audioEl.addEventListener('play',  () => videoEl.play().catch(() => {}));
        audioEl.addEventListener('pause', () => { if (!audioEl.ended) videoEl.pause(); });
        audioEl.addEventListener('ended', () => videoEl.pause());
      }
      bindCaptions(audioEl, step.audioDuration || 60);
      audioEl.addEventListener('ended', () => {
        // Uppläsningen klar → markera steget klart och lås upp Fortsätt (med puls).
        if (!alreadyDone) markDone(mIdx, sIdx);
        enableContinue();
        pulseContinueBtn();
      });
      // Säkerhetsnät: om ljudet inte kan laddas/spelas, lås inte fast användaren.
      audioEl.addEventListener('error', () => {
        if (!alreadyDone) markDone(mIdx, sIdx);
        enableContinue();
      });

      if (locked) {
        // Kontrollrad: paus + spola tillbaka tillåtet – men aldrig framåt.
        // (Ersätter tidigare helt låsta läge utan kontroller.)
        const narrBar = buildNarrationBar(audioEl, {
          onSeek: () => {
            // Dra tillbaka → spela därifrån (även om ljudet hunnit ta slut)
            audioEl.play().catch(() => {});
          }
        });
        container.appendChild(narrBar);

        // Startknapp (visas om autoplay blockeras, eller alltid när step.startGate
        // är satt så att man aktivt startar första filmen i stället för att kastas in).
        const showGate = () => {
          if (stage.querySelector('.video-play-gate')) return;
          const gate = document.createElement('button');
          gate.type = 'button';
          gate.className = 'video-play-gate';
          gate.setAttribute('aria-label', 'Starta introduktionen');
          gate.innerHTML = '<span class="vpg-icon">▶</span><span class="vpg-label">Starta introduktionen</span>';
          gate.addEventListener('click', () => {
            audioEl.play().then(() => gate.remove()).catch(() => {});
          });
          stage.appendChild(gate);
        };
        if (step.startGate) {
          // Deliberat start: visa knappen direkt, spela inte upp automatiskt.
          showGate();
        } else {
          // Kort paus (~0,5s) innan uppläsningen börjar – samma buffert som övriga
          // moduler. Timern spåras och avbryts om man lämnar steget under pausen.
          _startDelayTimer = setTimeout(() => {
            _startDelayTimer = null;
            audioEl.play().catch(showGate);
          }, 500);
        }
      }
    } else if (videoEl && captionMode) {
      // No audio track yet: the muted video loops as a backdrop while the manus
      // runs as timed caption intervals on an internal clock. This stays
      // readable regardless of the (placeholder) video's length. When a finished
      // narration video exists, give blocks explicit `t` seconds to pin them.
      videoEl.autoplay = true;
      videoEl.play().catch(() => {});

      const captionText = captionEl.querySelector('.caption-text');
      const dwellMs = b => Math.min(9000, Math.max(2600, (b.text.length || 1) * 55));
      let idx = -1;
      let paused = false;
      const showNext = () => {
        idx = (idx + 1) % captionBlocks.length;
        const b = captionBlocks[idx];
        captionText.textContent = b.text;
        captionText.classList.toggle('caption-title', b.type === 'title' || b.type === 'h');
        captionEl.classList.add('visible');
        captionText.classList.remove('fade-in');
        void captionText.offsetWidth; // restart anim
        captionText.classList.add('fade-in');
        _captionTimer = setTimeout(showNext, dwellMs(b));
      };
      if (captionBlocks.length) showNext();

      // Click the stage to pause / resume the narration.
      stage.classList.add('video-clickable');
      stage.addEventListener('click', () => {
        paused = !paused;
        if (paused) { stopCaptionTimer(); videoEl.pause(); }
        else { videoEl.play().catch(() => {}); _captionTimer = setTimeout(showNext, 350); }
      });
    } else if (videoEl) {
      // No captions: muted video loops quietly as a backdrop
      videoEl.autoplay = true;
      videoEl.play().catch(() => {});
    }
  }

  // ── Readable narration text (shown whenever captions are not in play) ──
  if (!captionMode && blocks.length) {
    const reading = document.createElement('div');
    reading.className = 'step-reading';
    blocks.forEach(b => {
      if (b.type === 'h') {
        const h = document.createElement('h3');
        h.className = 'reading-subhead';
        h.textContent = b.text;
        reading.appendChild(h);
      } else if (b.type === 'title') {
        const h = document.createElement('h3');
        h.className = 'reading-title';
        h.textContent = b.text;
        reading.appendChild(h);
      } else if (b.type === 'list') {
        const ul = document.createElement('ul');
        ul.className = 'reading-list';
        (b.items || []).forEach(it => {
          const li = document.createElement('li');
          li.textContent = it;
          ul.appendChild(li);
        });
        reading.appendChild(ul);
      } else if (b.type === 'reveal') {
        renderRevealScene(b.data, reading, mIdx, sIdx, alreadyDone);
      } else if (b.text) {
        const p = document.createElement('p');
        p.className = 'reading-p';
        p.textContent = b.text;
        reading.appendChild(p);
      }
    });
    container.appendChild(reading);
  }

  // Image suggestion only when there is nothing else to show (production note)
  if (step.suggestion && !hasVideo && !hasAudio && !blocks.length) {
    const sugg = document.createElement('p');
    sugg.className = 'video-suggestion';
    sugg.textContent = '📷 Bildförslag: ' + step.suggestion;
    container.appendChild(sugg);
  }

  // Gating av Fortsätt:
  //  • reveal-block  → låses tills alla ledtrådar avslöjats (renderRevealScene)
  //  • ljuduppläsning → låses tills berättarrösten talat klart (audio 'ended')
  //  • ttsRead        → låses tills talsyntesen läst klart (renderTtsNarration)
  //  • övrigt         → låses upp direkt
  // Vid återbesök (alreadyDone) är allt upplåst direkt.
  const hasReveal = blocks.some(b => b.type === 'reveal');
  if (step.ttsRead && !hasAudio && !hasReveal) {
    renderTtsNarration(step, container, blocks, mIdx, sIdx, alreadyDone);
    return;
  }
  if (alreadyDone) {
    enableContinue();
  } else if (!hasReveal && !hasAudio) {
    markDone(mIdx, sIdx);
    enableContinue();
  }
}

// ─── Uppläst sida via talsyntes (ingen inspelad röst) ─────────
// Läser manus-styckena högt med webbläsarens svenska röst. Fortsätt är låst
// tills uppläsningen är klar. Paus/fortsätt och "börja om" (spola tillbaka)
// finns – men inget sätt att hoppa framåt. Saknas talsyntes, eller om den
// felar, låses användaren inte fast.
function renderTtsNarration(step, container, blocks, mIdx, sIdx, alreadyDone) {
  const texts = blocks.map(b => b.text).filter(Boolean);

  // Kontrollrad: paus/fortsätt + börja om
  const bar = document.createElement('div');
  bar.className = 'tts-bar';
  const btnToggle = document.createElement('button');
  btnToggle.type = 'button';
  btnToggle.className = 'tts-ctrl-btn';
  const btnRestart = document.createElement('button');
  btnRestart.type = 'button';
  btnRestart.className = 'tts-ctrl-btn';
  btnRestart.innerHTML = '⟲ Börja om';
  bar.append(btnToggle, btnRestart);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    btnToggle.disabled = true;
    btnToggle.innerHTML = '✓ Uppläst';
    if (!alreadyDone) markDone(mIdx, sIdx);
    enableContinue();
    pulseContinueBtn();
  };

  if (alreadyDone) enableContinue();          // återbesök: aldrig låst
  if (!supportsSpeech() || !texts.length) {   // ingen talsyntes → lås inte fast
    finish();
    return;
  }
  container.appendChild(bar);

  let idx = 0;          // vilket stycke som läses
  let paused = false;
  let cancelled = false;

  // Säkerhetsnät: om end-eventet aldrig kommer (buggig talsyntes) låses ändå upp.
  const totalChars = texts.reduce((n, t) => n + t.length, 0);
  const safety = setTimeout(finish, Math.min(120000, totalChars * 160 + 8000));

  function speakFrom(i) {
    if (cancelled) return;
    if (i >= texts.length) { clearTimeout(safety); finish(); return; }
    idx = i;
    const u = new SpeechSynthesisUtterance(texts[i]);
    u.lang = 'sv-SE';
    const v = _svVoice || pickSwedishVoice();
    if (v) u.voice = v;
    u.onend = () => { if (!cancelled && !paused) speakFrom(i + 1); };
    u.onerror = () => { clearTimeout(safety); finish(); };
    window.speechSynthesis.speak(u);
  }

  function setToggleLabel() {
    btnToggle.innerHTML = paused ? '▶ Fortsätt uppläsning' : '⏸ Pausa';
  }

  btnToggle.addEventListener('click', () => {
    if (finished) return;
    paused = !paused;
    try {
      if (paused) window.speechSynthesis.pause();
      else window.speechSynthesis.resume();
    } catch (_) {}
    setToggleLabel();
  });

  btnRestart.addEventListener('click', () => {
    // "Spola tillbaka": börja om uppläsningen från början.
    cancelled = true;
    try { window.speechSynthesis.cancel(); } catch (_) {}
    setTimeout(() => {
      cancelled = false;
      paused = false;
      if (!finished) setToggleLabel();
      speakFrom(0);
    }, 120);
  });

  setToggleLabel();
  // Kort fördröjning så att rösterna hinner laddas första gången
  setTimeout(() => speakFrom(0), 250);
}

// ─── Video step med berättarröst i SEKVENS ────────────────────
// Spelar en kedja av ljudklipp (rubrik → paus → brödtext, segment för segment)
// ovanpå en loopande bakgrundsvideo. Textremsorna byts per klipp; längre brödtexter
// roterar sina rader proportionellt mot klippets längd. När hela sekvensen är klar
// fälls ett interaktivt avsnitt (t.ex. distraktionsbilden) in direkt under videon.
function renderVideoSequence(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);
  const base = step.audioBase || '';
  const seq  = step.audioSequence || [];
  const hasReveal = !!step.reveal;
  const revealAfter = hasReveal && step.reveal.revealAfterSequence !== false;
  // Layout: 'split' (standard – media vänster, text höger) eller 'overlay'
  // (text ovanpå bilden under uppläsning, klick-text UNDER bilden).
  const overlay = step.layout === 'overlay';

  // ── Bildspels-scen ──
  const stage = document.createElement('div');
  stage.className = 'seq-stage' + (overlay ? ' seq-stage-overlay' : '');
  container.appendChild(stage);

  const media = document.createElement('div');
  media.className = 'seq-media';
  // Ingen media alls (varken video eller någon bild i sekvensen) → snygg gradient-bakgrund
  const hasAnyImage = (step.audioSequence || []).some(c => c && c.image) || (step.reveal && step.reveal.image);
  if (!step.videoSrc && !hasAnyImage) media.classList.add('seq-media-textonly');
  stage.appendChild(media);

  // Overlay-läge: textremsa ovanpå bilden under uppläsningen + rubrik högst upp
  let capOverlay = null, capText = null, topCap = null;
  if (overlay) {
    capOverlay = document.createElement('div');
    capOverlay.className = 'video-caption-overlay';
    capOverlay.innerHTML = `<div class="caption-text"></div>`;
    media.appendChild(capOverlay);
    capText = capOverlay.querySelector('.caption-text');

    topCap = document.createElement('div');
    topCap.className = 'seq-top-cap';
    media.appendChild(topCap);
  }
  function setTopHeading(text, cls) {
    if (!topCap) return;
    topCap.textContent = text || '';
    topCap.className = 'seq-top-cap' + (cls ? ' ' + cls : '');
    topCap.classList.toggle('visible', !!text);
    if (text) { topCap.classList.remove('fade-in'); void topCap.offsetWidth; topCap.classList.add('fade-in'); }
  }

  // Video används för segment utan egen bild (t.ex. Avsnitt 1)
  let videoEl = null;
  let videoEnded = false;     // true när en icke-loopande video nått sista framen
  if (step.videoSrc) {
    videoEl = document.createElement('video');
    videoEl.className = 'seq-video';
    videoEl.src = step.videoSrc;
    videoEl.muted = true;
    videoEl.loop = step.videoLoop !== false;   // sätt videoLoop:false för att stanna på sista framen
    videoEl.playsInline = true;
    videoEl.preload = 'metadata';
    videoEl.setAttribute('aria-hidden', 'true');
    if (!videoEl.loop) {
      // Stanna på sista framen och spela inte upp igen
      videoEl.addEventListener('ended', () => { videoEnded = true; try { videoEl.pause(); } catch (_) {} });
    }
    media.appendChild(videoEl);
  }
  // Spela videon bara om den inte redan nått slutet (för videoLoop:false)
  function playVideo() { if (videoEl && !videoEnded && !videoEl.hidden) videoEl.play().catch(() => {}); }
  // Två bildlager för äkta crossfade (inget glapp/svart mellan bilderna)
  function makeLayer() {
    const im = document.createElement('img');
    im.className = 'seq-img';      // bas-opacity 0 via CSS
    im.alt = '';
    im.setAttribute('aria-hidden', 'true');
    media.appendChild(im);
    return im;
  }
  const layerA = makeLayer();
  const layerB = makeLayer();
  let frontLayer = layerA;

  // Förladda alla segmentbilder så crossfaden blir mjuk
  seq.forEach(c => { if (c.image) { const pre = new Image(); pre.src = base + c.image; } });
  if (step.reveal && step.reveal.image) { const pre = new Image(); pre.src = step.reveal.image; }

  // Split-läge: textkolumn till höger. Overlay-läge: tom "below"-container under bilden.
  let textCol = null, titleEl = null, bodyEl = null, belowEl = null;
  if (overlay) {
    belowEl = document.createElement('div');
    belowEl.className = 'seq-below';
    stage.appendChild(belowEl);
  } else {
    textCol = document.createElement('div');
    textCol.className = 'seq-text';
    textCol.innerHTML = `<div class="seq-title"></div><div class="seq-body"></div>`;
    stage.appendChild(textCol);
    titleEl = textCol.querySelector('.seq-title');
    bodyEl  = textCol.querySelector('.seq-body');
  }

  function fadeSwap(el, text) {
    el.textContent = text || '';
    el.classList.remove('fade-in');
    void el.offsetWidth;              // starta om animationen
    el.classList.add('fade-in');
  }
  // Visa rubrik/brödtext. Overlay → som textremsa ovanpå bilden; split → i kolumnen.
  function setOverlayCap(text, isTitle) {
    if (!text) { capOverlay.classList.remove('visible'); return; }
    capText.textContent = text;
    capText.classList.toggle('caption-title', !!isTitle);
    capOverlay.classList.add('visible');
    capText.classList.remove('fade-in');
    void capText.offsetWidth;
    capText.classList.add('fade-in');
  }
  function setTitle(text) {
    if (overlay) { setOverlayCap(text, true); return; }
    titleEl.style.display = text ? '' : 'none';
    if (text) fadeSwap(titleEl, text);
  }
  function setBody(text) {
    if (overlay) { setOverlayCap(text, false); return; }
    fadeSwap(bodyEl, text || '');
  }

  // Crossfada in en bild i det bakre lagret och lägg det överst. Animation-baserad
  // (inte transition) för pålitlig rendering. front fångas vid anropet.
  function showImage(src) {
    const back  = (frontLayer === layerA) ? layerB : layerA;
    const front = frontLayer;
    frontLayer = back;                // reservera direkt
    const apply = () => {
      back.classList.remove('seq-img-anim');
      void back.offsetWidth;          // starta om animationen
      back.classList.add('seq-img-show', 'seq-img-anim');
      // Efter fade-längden: släpp animationen (statisk opacity:1 tar över – syns
      // garanterat) och släck det gamla lagret.
      setTimeout(() => {
        back.classList.remove('seq-img-anim');
        front.classList.remove('seq-img-show', 'seq-img-anim');
      }, 520);
    };
    back.src = src;
    if (back.decode) { back.decode().then(apply).catch(apply); }
    else if (back.complete && back.naturalWidth) { apply(); }
    else { back.onload = apply; }
  }

  // Byt media (bild eller video) – sker vid segmentstart (rubrik-klippet)
  function setMedia(clip) {
    if (clip && clip.image) {
      showImage(base + clip.image);
      // Fada ut videon först när bilden tonats in (bara aktuellt i Avsnitt 1→2)
      if (videoEl && !videoEl.hidden) {
        setTimeout(() => { try { videoEl.pause(); } catch (_) {} videoEl.hidden = true; }, 600);
      }
    } else if (videoEl) {
      layerA.classList.remove('seq-img-show', 'seq-img-anim');
      layerB.classList.remove('seq-img-show', 'seq-img-anim');
      videoEl.hidden = false;
      playVideo();
    }
  }

  // ── Interaktivt distraktionsavsnitt – aktiveras IN-PLACE på samma scen ──
  // Prickarna tonas in på den befintliga bilden och textkolumnen blir klick-panel.
  // Inget flyttas, ingen ny bild laddas.
  let revealActivated = false;
  function activateReveal(animate, revealAll) {
    if (revealActivated) return;
    revealActivated = true;
    const _skb = stage.querySelector('.seq-skip'); if (_skb) _skb.remove();  // skip behövs bara under uppläsning
    // Scenen blir interaktiv (bibehåller exakt samma bild som redan visas).
    // frontLayer pekar redan på distraktionsskiktet (satt synkront i showImage).
    // Forcera det till opacity:1 oavsett om decode-callbacken hunnit köra.
    [layerA, layerB].forEach(im => {
      im.classList.remove('seq-img-anim', 'seq-img-show');
      im.style.opacity = (im === frontLayer) ? '1' : '0';
    });
    // Bara gradient-overlayn behövs – inte hela .reveal-scene (krockar med flex).
    media.classList.add('reveal-scene-img');
    if (overlay && capOverlay) { capOverlay.classList.remove('visible'); capOverlay.style.display = 'none'; }  // dölj uppläsnings-texten

    const r = step.reveal || {};
    // Overlay: visa rubrik högst upp på bilden + spela ev. förtext-ljud
    if (overlay && r.leadText) setTopHeading(r.leadText);
    if (overlay && r.leadAudio && !revealAll && !alreadyDone) {
      try { trackAudio(new Audio(base + r.leadAudio)).play().catch(() => {}); } catch (_) {}
    }

    // Var hamnar kontrollrad + klick-panel? Overlay → under bilden. Split → i kolumnen.
    const host = overlay ? belowEl : textCol;
    if (!overlay) textCol.classList.add('seq-text-reveal');
    host.classList.add('reveal-host');
    host.innerHTML = '';
    const bar = document.createElement('div');
    bar.className = 'reveal-bar reveal-bar-inplace';
    const panel = document.createElement('div');
    host.appendChild(bar);
    host.appendChild(panel);
    buildReveal(step.reveal, {
      sceneEl: media, panelEl: panel, barEl: bar, doneMount: host,
      mIdx, sIdx, alreadyDone, base, animateHotspots: !!animate, revealAll: !!revealAll,
      hasClosing: !!(r.closingText || r.closingAudio),
      // I overlay visas avslutningen på bilden i stället för i grön ruta nedanför
      suppressDoneMsg: overlay && !!r.closingText,
      doneText: overlay ? null : r.closingText,
      onComplete: onRevealComplete
    });
  }

  // När alla råd avslöjats (och sista punktens uppläsning är klar): efter en kort
  // paus → byt rubriken på bilden till avslutningen, ta bort knapparna och spela
  // slutljudet. done() körs först när slutljudet talat klart (låser upp Fortsätt).
  let completed = false;
  function onRevealComplete(done) {
    if (completed) { if (done) done(); return; }
    completed = true;
    const r = step.reveal || {};
    const pause = (typeof r.closingDelay === 'number') ? r.closingDelay : 700;
    setTimeout(() => {
      if (overlay && r.closingText) {
        media.querySelectorAll('.reveal-hotspot').forEach(h => {
          h.classList.add('hs-out');
          setTimeout(() => h.remove(), 350);
        });
        const prog = media.querySelector('.reveal-progress');
        if (prog) prog.style.display = 'none';
        setTopHeading(r.closingText, 'closing');
      }
      if (r.closingAudio) {
        try {
          const ca = trackAudio(new Audio(base + r.closingAudio));
          ca.addEventListener('ended', () => { if (done) done(); }, { once: true });
          ca.play().catch(() => { if (done) done(); });
        } catch (_) { if (done) done(); }
      } else if (done) {
        done();
      }
    }, pause);
  }

  // ── Ljudklipp i sekvens ──
  const audioEl = document.createElement('audio');
  audioEl.preload = 'auto';
  audioEl.hidden = true;
  container.appendChild(audioEl);
  _seqAudio = audioEl;

  let clipIdx = -1;
  let lineIdx = -1;

  // Förberäkna radviktning per brödtextklipp (proportionellt mot textlängd,
  // om inte c.lineFracs anger manuella brytpunkter för den klippet).
  seq.forEach(c => {
    if (c.lines && c.lines.length > 1) {
      if (c.lineFracs) {
        c._fracs = c.lineFracs;
      } else {
        const totalChars = c.lines.reduce((s, l) => s + (l.length || 1), 0) || 1;
        let cum = 0;
        c._fracs = c.lines.map(l => { const f = cum / totalChars; cum += (l.length || 1); return f; });
      }
    }
  });

  function playClip(i) {
    clipIdx = i;
    lineIdx = -1;
    if (i >= seq.length) { onSequenceEnd(); return; }
    const c = seq[i];
    // Interaktiva klipp (checklista/sifferpunkter/reveal) har egen ljuduppspelning
    // och pausar sekvensljudet. Dölj då paus/spola-kontrollen så man inte kan
    // spola tillbaka i berättarrösten och spela den ovanpå punktljudet (dubbelt ljud).
    const interactiveClip = c.kind === 'checklist' || c.kind === 'hotspots'
      || (c.kind === 'bridge' && revealAfter);
    if (narrBar) narrBar.style.display = interactiveClip ? 'none' : '';
    if (c.kind === 'title') {
      setMedia(c);            // byt bild/video vid segmentstart
      setTitle(c.text);
      if (!overlay) setBody('');   // overlay delar textremsa – rubriken får stå kvar
      if (overlay && belowEl) belowEl.innerHTML = '';   // rensa ev. föregående checklista
    } else if (c.kind === 'checklist') {
      // Interaktiv checklista: stanna sekvensen tills alla punkter bockats av,
      // fortsätt sedan med nästa klipp (uppföljningen).
      // Rubrik visas redan av föregående title-klipp – visa INTE igen.
      // Pausa videon så den inte distraherar under checklistan.
      if (videoEl) { try { videoEl.pause(); } catch (_) {} }
      const next = i + 1;
      renderChecklist(c, overlay ? belowEl : textCol, base, () => {
        // Återstarta videon när checklistan är klar och sekvensen fortsätter
        playVideo();
        playClip(next);
      }, alreadyDone);
      if (alreadyDone) {
        // Återbesök: checklistan visas avbockad – pausa kort och fortsätt sedan
        // uppläsningen automatiskt (annars stannar replayen vid checklistan).
        _seqTimer = setTimeout(() => { playVideo(); playClip(next); }, 1600);
      }
      return;
    } else if (c.kind === 'hotspots') {
      // Sekventiella klickpunkter PÅ en stillbild från videon (som modul 2/3).
      // Bilden (c.image) visas i stället för den löpande videon så siffrorna
      // ligger garanterat rätt mot motivet. Centrerad text döljs, rubrik högst upp.
      if (c.image) {
        // Visa stillbilden synkront (robust mot att animationsklockan står stilla)
        const back = (frontLayer === layerA) ? layerB : layerA;
        back.src = base + c.image;
        frontLayer = back;
        [layerA, layerB].forEach(im => {
          im.classList.remove('seq-img-anim', 'seq-img-show');
          im.style.opacity = (im === back) ? '1' : '0';
        });
        if (videoEl) { try { videoEl.pause(); } catch (_) {} videoEl.hidden = true; }
      } else if (videoEl) { try { videoEl.pause(); } catch (_) {} }
      if (overlay && capOverlay) { capOverlay.classList.remove('visible'); capOverlay.style.display = 'none'; }
      if (overlay && c.heading) setTopHeading(c.heading);
      media.classList.add('reveal-scene-img');
      const next = i + 1;
      const host = overlay ? belowEl : textCol;
      host.classList.add('reveal-host');
      host.innerHTML = '';
      const bar = document.createElement('div');
      bar.className = 'reveal-bar reveal-bar-inplace';
      const panel = document.createElement('div');
      host.appendChild(bar);
      host.appendChild(panel);
      const resume = () => {
        if (next >= seq.length) {
          // Sista klippet i sekvensen – behåll siffrorna (slutläge) och lås upp Fortsätt
          if (!alreadyDone) markDone(mIdx, sIdx);
          enableContinue();
          pulseContinueBtn();
          return;
        }
        // Annars: städa bort hotspots/overlay och återuppta sekvensen
        media.querySelectorAll('.reveal-hotspot, .reveal-progress').forEach(el => el.remove());
        media.classList.remove('reveal-scene-img');
        if (videoEl) {
          // Video bakom: nollställ bildlager och visa videon igen
          [layerA, layerB].forEach(im => { im.style.opacity = ''; });
          videoEl.hidden = false;
        } else {
          // Ingen video (bild som bakgrund): behåll bilden synlig
          [layerA, layerB].forEach(im => { im.style.opacity = (im === frontLayer) ? '1' : '0'; });
        }
        if (overlay && capOverlay) capOverlay.style.display = '';
        if (overlay) setTopHeading('');
        playClip(next);
      };
      buildReveal({ points: c.points, hint: c.hint }, {
        sceneEl: media, panelEl: panel, barEl: bar, doneMount: host,
        base, sequential: true, animateHotspots: !alreadyDone,
        // Återbesök: visa alla siffror direkt (avklarade) och låt onAllRevealed
        // automatiskt återuppta sekvensen så replayen flödar vidare.
        alreadyDone,
        onAllRevealed: resume
      });
      return;
    } else if (c.kind === 'bridge') {
      if (c.text) setBody(c.text);
      if (revealAfter) activateReveal(true);
      // Bridge utan eget ljud → stanna här (reveal är interaktiv/gate:ad)
      if (!c.src) return;
    } else {
      const first = (c.lines && c.lines[0]) || c.text || '';
      lineIdx = 0;
      setBody(first);
    }
    audioEl.src = base + c.src;
    audioEl.play().catch(showGate);
  }

  // Rotera brödtextrader i takt med klippets uppspelning
  audioEl.addEventListener('timeupdate', () => {
    const c = seq[clipIdx];
    if (!c || c.kind === 'title' || !c._fracs) return;
    const d = (audioEl.duration && isFinite(audioEl.duration)) ? audioEl.duration : 0;
    if (!d) return;
    const frac = audioEl.currentTime / d;
    let idx = 0;
    for (let i = 0; i < c._fracs.length; i++) { if (c._fracs[i] <= frac) idx = i; else break; }
    if (idx !== lineIdx) { lineIdx = idx; setBody(c.lines[idx]); }
  });

  audioEl.addEventListener('ended', () => {
    const c = seq[clipIdx];
    // Interaktiva/gate:ade klipp avancerar via sin egen logik – inte via ljudslut.
    // (hotspots ingår: när man spolat tillbaka och återuppspelat föregående ljud
    // under ett interaktivt avsnitt får det inte trigga en ny avancering.)
    if (c && (c.kind === 'checklist' || c.kind === 'bridge' || c.kind === 'hotspots')) return;
    // Längre paus efter en rubrik gör segmenten tydliga
    const dflt = (c && c.kind === 'title') ? 1.3 : 0.7;
    const gap  = (c && typeof c.gapAfter === 'number') ? c.gapAfter : dflt;
    _seqTimer = setTimeout(() => playClip(clipIdx + 1), Math.max(0, gap * 1000));
  });

  // ── Gemensam tidslinje över klippen (spola tillbaka över hela uppläsningen) ──
  // De interaktiva momenten (checklista/sifferpunkter/reveal) är barriärer:
  // tidslinjen täcker den sammanhängande berättarsträckan ("segmentet") som det
  // aktuella klippet ligger i. För moduler utan interaktiva mitt-avsnitt är det
  // hela uppläsningen. Klipplängder lärs in via metadata-förladdning.
  const clipDur = new Array(seq.length).fill(0);
  seq.forEach((c, i) => {
    if (!c || !c.src || isBarrierClip(c)) return;
    try {
      const probe = new Audio(base + c.src);
      probe.preload = 'metadata';
      probe.addEventListener('loadedmetadata', () => {
        if (isFinite(probe.duration)) clipDur[i] = probe.duration;
      });
    } catch (_) {}
  });
  audioEl.addEventListener('loadedmetadata', () => {
    if (clipIdx >= 0 && clipIdx < seq.length && isFinite(audioEl.duration)) clipDur[clipIdx] = audioEl.duration;
  });

  function isBarrierClip(c) {
    return !!c && (c.kind === 'checklist' || c.kind === 'hotspots' || c.kind === 'bridge');
  }
  function segStartIdx(i) {
    let s = Math.min(Math.max(0, i), seq.length);
    while (s > 0 && !isBarrierClip(seq[s - 1])) s--;
    return s;
  }
  function segClipIdxs(i) {
    const out = [];
    for (let k = segStartIdx(i); k < seq.length && !isBarrierClip(seq[k]); k++) {
      if (seq[k].src) out.push(k);
    }
    return out;
  }
  function tlDuration() {
    return segClipIdxs(clipIdx).reduce((n, k) => n + (clipDur[k] || 0), 0);
  }
  function tlPosition() {
    let pos = 0;
    for (const k of segClipIdxs(clipIdx)) {
      if (k < clipIdx) pos += clipDur[k] || 0;
      else if (k === clipIdx) { pos += Math.min(audioEl.currentTime || 0, clipDur[k] || Infinity); break; }
      else break;
    }
    return pos;
  }
  // Hoppa till ett annat klipp i segmentet och återställ det visuella läget
  // (rubrik + bild från närmast föregående rubrik-klipp).
  function jumpToClip(k, off) {
    clipIdx = k;
    lineIdx = -1;
    const c = seq[k];
    let titleTxt = null, imgClip = null;
    for (let j = k; j >= 0; j--) {
      const cj = seq[j];
      if (cj.kind === 'title') {
        if (titleTxt === null) titleTxt = cj.text || '';
        if (cj.image && !imgClip) imgClip = cj;
        if (titleTxt !== null && imgClip) break;
      }
    }
    if (imgClip && !(frontLayer.src || '').endsWith(encodeURI(imgClip.image))) setMedia(imgClip);
    if (c.kind === 'title') {
      setTitle(c.text);
      if (!overlay) setBody('');
    } else {
      if (!overlay && titleTxt != null) setTitle(titleTxt);
      lineIdx = 0;
      setBody((c.lines && c.lines[0]) || c.text || '');
    }
    audioEl.src = base + c.src;
    audioEl.addEventListener('loadedmetadata', () => {
      try { audioEl.currentTime = off; } catch (_) {}
    }, { once: true });
    playVideo();
    audioEl.play().catch(showGate);
  }
  function tlSeek(t) {
    const clips = segClipIdxs(clipIdx);
    if (!clips.length) return;
    // Hitta målklipp + offset utifrån den kumulativa positionen
    let acc = 0, target = clips[0], off = 0;
    for (let n = 0; n < clips.length; n++) {
      const k = clips[n];
      const d = clipDur[k] || 0;
      if (t < acc + d || n === clips.length - 1) {
        target = k;
        off = Math.min(Math.max(0, t - acc), Math.max(0, d - 0.05));
        break;
      }
      acc += d;
    }
    // Avbryt pågående lucka/paus-läge
    if (_seqTimer) { clearTimeout(_seqTimer); _seqTimer = null; }
    gapResume = null;
    if (target === clipIdx) {
      try { audioEl.currentTime = off; } catch (_) {}
      playVideo();
      audioEl.play().catch(() => {});
    } else {
      jumpToClip(target, off);
    }
  }

  // ── Kontrollrad: paus + spola tillbaka (aldrig framåt) ──
  // Pausar mitt i ett klipp, i luckan mellan klipp, och kan spola tillbaka
  // över hela segmentets uppläsning. Framåtspolning är blockerad i
  // buildNarrationBar (klampas mot längst hörda position).
  let gapResume = null;   // stashad fortsättning när man pausat i luckan mellan klipp
  const narrBar = buildNarrationBar(audioEl, {
    isPaused: () => !!gapResume || (audioEl.paused && !_seqTimer),
    toggle: () => {
      if (gapResume) {                             // pausad i lucka → fortsätt direkt
        const fn = gapResume; gapResume = null;
        fn();
        return;
      }
      if (!audioEl.paused && !audioEl.ended) {     // mitt i ett klipp → pausa
        audioEl.pause();
        if (videoEl) { try { videoEl.pause(); } catch (_) {} }
        return;
      }
      if (audioEl.paused && !audioEl.ended) {      // pausat klipp → fortsätt
        playVideo();
        audioEl.play().catch(() => {});
        return;
      }
      if (_seqTimer) {                             // i luckan mellan klipp → pausa luckan
        clearTimeout(_seqTimer); _seqTimer = null;
        if (videoEl) { try { videoEl.pause(); } catch (_) {} }
        gapResume = () => { playVideo(); playClip(clipIdx + 1); };
      }
    },
    timeline: {
      resetKey: () => segStartIdx(clipIdx),
      duration: tlDuration,
      position: tlPosition,
      seek: tlSeek
    }
  });
  stage.insertAdjacentElement('afterend', narrBar);

  function onSequenceEnd() {
    if (videoEl) { try { videoEl.pause(); } catch (_) {} }
    if (revealAfter) {
      activateReveal(true);   // (oftast redan aktiverad via bridge-klippet)
    } else if (!hasReveal) {
      if (!alreadyDone) markDone(mIdx, sIdx);
      enableContinue();
      pulseContinueBtn();
    }
  }

  // Autoplay kan blockeras tills användaren interagerar – visa en engångsknapp.
  function showGate() {
    if (stage.querySelector('.video-play-gate')) return;
    const gate = document.createElement('button');
    gate.type = 'button';
    gate.className = 'video-play-gate';
    gate.setAttribute('aria-label', 'Spela avsnittet');
    gate.innerHTML = '<span class="vpg-icon">▶</span><span class="vpg-label">Spela avsnittet</span>';
    gate.addEventListener('click', () => {
      gate.remove();
      playVideo();
      audioEl.play().catch(() => {});
    });
    media.appendChild(gate);
  }

  if (videoEl) {
    audioEl.addEventListener('play', () => playVideo());
  }

  // (Ingen "Hoppa över"-knapp – avsnitt får inte skippas; uppläsningen måste
  // spelas klart innan Fortsätt låses upp.)

  if (alreadyDone) {
    // Återbesök: spela upp undervisningen (ljud + text) från början igen.
    // Steget är redan klarmarkerat, så Fortsätt är upplåst hela tiden och
    // interaktiva avsnitt (checklista/siffror/reveal) visas som avklarade och
    // spelas automatiskt förbi så att berättarrösten kan flöda igenom.
    enableContinue();
  }
  // Kort paus (~0,5s) innan uppläsningen börjar – så man hinner läsa in sig och
  // för att undvika att autoplay startar innan sidan/ljudet hunnit bli redo på
  // trögt internet. Timern spåras (_startDelayTimer) och avbryts om man lämnar
  // steget under pausen.
  _startDelayTimer = setTimeout(() => { _startDelayTimer = null; playClip(0); }, 500);
}

// ─── Interactive reveal scene (numbered clue hotspots) ─────────

// Web Speech API – läser upp punkten på svenska utan separata ljudfiler.
function supportsSpeech() {
  return typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && typeof window.SpeechSynthesisUtterance === 'function';
}

let _svVoice = null;
function pickSwedishVoice() {
  if (!supportsSpeech()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find(v => (v.lang || '').toLowerCase().startsWith('sv')) || null;
}
if (supportsSpeech()) {
  _svVoice = pickSwedishVoice();
  // Rösterna laddas asynkront i vissa webbläsare
  window.speechSynthesis.addEventListener('voiceschanged', () => { _svVoice = pickSwedishVoice(); });
}

function speakText(text) {
  if (!supportsSpeech()) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'sv-SE';
    u.rate = 1;
    u.pitch = 1;
    const v = _svVoice || pickSwedishVoice();
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

// SVG-illustration: förarens vy (vindruta + väg, instrumentbräda, ratt,
// infotainmentskärm och kaffekopp) som siffrorna placeras ovanpå.
function buildCockpitSVG() {
  return `<svg class="reveal-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="rvSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#bfe0f2"/><stop offset="60%" stop-color="#dcedf3"/><stop offset="100%" stop-color="#eef3ee"/>
      </linearGradient>
      <linearGradient id="rvRoad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#aab4bf"/><stop offset="100%" stop-color="#737d88"/>
      </linearGradient>
      <linearGradient id="rvDash" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#46415f"/><stop offset="100%" stop-color="#1b1929"/>
      </linearGradient>
      <linearGradient id="rvScreen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#13325a"/><stop offset="100%" stop-color="#0a1b34"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="800" height="300" fill="url(#rvSky)"/>
    <circle cx="612" cy="74" r="44" fill="#fff3d6" opacity=".85"/>
    <path d="M0,168 Q160,120 330,150 Q520,184 800,140 L800,300 L0,300 Z" fill="#bfe0c4" opacity=".6"/>
    <path d="M0,202 Q220,162 460,196 Q640,224 800,196 L800,300 L0,300 Z" fill="#a6d2ad" opacity=".55"/>
    <path d="M362,150 L438,150 L580,300 L220,300 Z" fill="url(#rvRoad)"/>
    <path d="M362,150 L220,300" stroke="#eef1f3" stroke-width="4" opacity=".7"/>
    <path d="M438,150 L580,300" stroke="#eef1f3" stroke-width="4" opacity=".7"/>
    <g fill="#f3d35f">
      <polygon points="397,156 403,156 404,176 396,176"/>
      <polygon points="396,196 404,196 406,224 394,224"/>
      <polygon points="394,250 406,250 409,290 391,290"/>
    </g>
    <path d="M0,236 C 230,196 570,196 800,236 L800,450 L0,450 Z" fill="url(#rvDash)"/>
    <path d="M0,236 C 230,196 570,196 800,236" fill="none" stroke="#5b5578" stroke-width="3" opacity=".55"/>
    <rect x="352" y="10" width="96" height="26" rx="13" fill="#2a2740" stroke="#4a4668" stroke-width="2"/>
    <rect x="298" y="262" width="186" height="104" rx="12" fill="url(#rvScreen)" stroke="#534e74" stroke-width="3"/>
    <path d="M322,344 Q360,300 392,318 Q430,338 462,288" fill="none" stroke="#3adcc9" stroke-width="5" stroke-linecap="round"/>
    <circle cx="322" cy="344" r="6" fill="#ff8204"/>
    <circle cx="462" cy="288" r="7" fill="#3adcc9"/>
    <rect x="312" y="276" width="58" height="8" rx="4" fill="#2a4d7a"/>
    <ellipse cx="650" cy="356" rx="34" ry="9" fill="#000" opacity=".25"/>
    <path d="M630,300 L674,300 L668,352 L636,352 Z" fill="#f3f1ee"/>
    <path d="M634,300 L670,300 L669,312 L635,312 Z" fill="#caa07a"/>
    <path d="M674,308 q22,2 18,24 q-4,16 -22,12" fill="none" stroke="#f3f1ee" stroke-width="6"/>
    <path d="M646,290 q-6,-10 2,-18 M658,290 q6,-10 -2,-18" stroke="#cdd3da" stroke-width="3" fill="none" opacity=".8"/>
    <circle cx="400" cy="452" r="118" fill="none" stroke="#23213a" stroke-width="26"/>
    <circle cx="400" cy="452" r="118" fill="none" stroke="#332f4d" stroke-width="14"/>
    <circle cx="400" cy="452" r="46" fill="#2c2941"/>
    <rect x="356" y="446" width="88" height="16" rx="8" fill="#3a3656"/>
    <rect x="392" y="410" width="16" height="44" rx="8" fill="#3a3656"/>
    <circle cx="400" cy="452" r="14" fill="#4a4668"/>
  </svg>`;
}

// Kärnan i det interaktiva reveal-avsnittet. Renderar in i de element som
// anges (scen, panel, kontrollrad) – så samma logik kan användas både som
// fristående block OCH in-place i bildspels-scenen (prickar tonas in på den
// befintliga bilden utan att något flyttas).
function buildReveal(data, o) {
  const base = o.base || '';
  const points = data.points || [];
  const total  = points.length;
  const revealed = new Set();
  let revealedCount = 0;

  const sceneEl = o.sceneEl;
  const panelEl = o.panelEl;

  // Uppläsning: riktig ljudfil (point.audio) om den finns, annars Web Speech.
  let pointAudio = null;
  function playPoint(point) {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (_) {}
    if (point.audio) {
      if (!pointAudio) { pointAudio = trackAudio(new Audio()); }
      try { pointAudio.pause(); } catch (_) {}
      pointAudio.src = base + point.audio;
      pointAudio.play().catch(() => {});
    } else {
      speakText(point.text);
    }
  }

  const canRead = points.some(p => p.audio) || supportsSpeech();
  let speakOn = canRead;

  // ── Kontrollrad: ledtråds-texten (visas bara om data.hint finns) ──
  if (o.barEl && data.hint) {
    const hint = document.createElement('div');
    hint.className = 'reveal-hint';
    hint.innerHTML = `<span class="reveal-hint-icon">👆</span><span>${data.hint}</span>`;
    o.barEl.appendChild(hint);
  }

  // ── Progress-badge på scenen ──
  const prog = document.createElement('div');
  prog.className = 'reveal-progress';
  const updateProg = () => {
    prog.textContent = `${revealedCount} / ${total} upptäckta`;
    prog.classList.toggle('complete', revealedCount === total);
  };
  updateProg();
  sceneEl.appendChild(prog);

  // ── Aktiv textpanel ──
  panelEl.classList.add('reveal-active');
  panelEl.innerHTML = `
    <div class="reveal-active-empty">
      <span class="rae-icon">👈</span>
    </div>
    <div class="reveal-active-card" hidden>
      <div class="ra-head">
        <span class="ra-num"></span>
        <span class="ra-icon"></span>
        <div class="ra-title"></div>
      </div>
      <div class="ra-text"></div>
    </div>`;
  const paEmpty = panelEl.querySelector('.reveal-active-empty');
  const paCard  = panelEl.querySelector('.reveal-active-card');
  const paNum   = panelEl.querySelector('.ra-num');
  const paIcon  = panelEl.querySelector('.ra-icon');
  const paTitle = panelEl.querySelector('.ra-title');
  const paText  = panelEl.querySelector('.ra-text');
  let activeIdx = -1;

  function showInPanel(i) {
    activeIdx = i;
    const p = points[i];
    paEmpty.hidden = true;
    paCard.hidden = false;
    paNum.textContent = String(i + 1);
    paIcon.textContent = p.icon || '';
    paIcon.style.display = p.icon ? '' : 'none';
    paTitle.textContent = p.title || '';
    paText.textContent = p.text || '';
    paCard.classList.remove('fade-in');
    void paCard.offsetWidth;            // starta om animationen
    paCard.classList.add('fade-in');
  }

  const doneMsg = document.createElement('div');
  doneMsg.className = 'reveal-done-msg';
  doneMsg.textContent = o.doneText || 'Bra jobbat! Du har sett alla råd – klicka på "Fortsätt" för att gå vidare.';

  const hotspots = [];

  function revealPoint(i, fromClick) {
    const firstTime = !revealed.has(i);
    if (firstTime) {
      revealed.add(i);
      revealedCount++;
      const hs = hotspots[i];
      if (hs) { hs.classList.add('done'); hs.innerHTML = '✓'; hs.setAttribute('aria-expanded', 'true'); }
      updateProg();
    }
    hotspots.forEach((h, j) => h && h.classList.toggle('active', j === i));
    // Sekventiellt läge: visa nästa siffra först när den aktuella klickats
    if (firstTime && o.sequential && hotspots[i + 1]) hotspots[i + 1].style.display = '';
    showInPanel(i);
    if (fromClick && speakOn) playPoint(points[i]);
    if (firstTime && revealedCount === total) {
      // Mitt-i-sekvensen (t.ex. session 2): vänta in sista punktens ljud och
      // återuppta sedan sekvensen – ingen gating/markDone här.
      if (typeof o.onAllRevealed === 'function') {
        let fired = false;
        const go = () => { if (fired) return; fired = true; setTimeout(o.onAllRevealed, 600); };
        if (pointAudio && !pointAudio.paused && !pointAudio.ended) {
          pointAudio.addEventListener('ended', go, { once: true });
          pointAudio.addEventListener('error', go, { once: true });
          setTimeout(go, 20000);
        } else { go(); }
        return;
      }
      if (!o.suppressDoneMsg && o.doneMount && !o.doneMount.contains(doneMsg)) o.doneMount.appendChild(doneMsg);
      if (!o.alreadyDone) markDone(o.mIdx, o.sIdx);
      // Lås upp + pulsa Fortsätt – men först när avslutningen lästs upp
      const finalize = () => {
        if (o.alreadyDone) return;
        enableContinue();
        pulseContinueBtn();
      };
      if (o.alreadyDone) {
        // inget – Fortsätt redan upplåst
      } else if (o.revealAll) {
        // "Hoppa över": visa ev. avslutning men lås upp direkt
        if (typeof o.onComplete === 'function') o.onComplete(function () {});
        finalize();
      } else if (!o.hasClosing) {
        // Ingen avslutning (t.ex. modul 2) → lås upp direkt
        finalize();
      } else {
        // Avslutning finns: vänta tills punktens uppläsning talat klart, kör sedan
        // avslutningen, och lås upp Fortsätt först när den talat färdigt.
        let fired = false;
        const runComplete = () => {
          if (fired) return; fired = true;
          if (typeof o.onComplete === 'function') o.onComplete(finalize);
          else finalize();
        };
        if (pointAudio && !pointAudio.paused && !pointAudio.ended) {
          pointAudio.addEventListener('ended', runComplete, { once: true });
          pointAudio.addEventListener('error', runComplete, { once: true });
          setTimeout(runComplete, 12000);   // säkerhetsnät om ljudet aldrig avslutas
        } else {
          runComplete();
        }
      }
    }
  }

  points.forEach((p, i) => {
    const hs = document.createElement('button');
    hs.type = 'button';
    hs.className = 'reveal-hotspot';
    if (o.animateHotspots) {
      // Entré: tonas in i ordning 1→2→3→4
      const enterDelay = (0.15 * i).toFixed(2) + 's';
      // Puls: hela cykeln = total * 1.4s, varje siffra startar sin puls
      // efter enterDelay + 0.5s (vänta tills den är synlig) + i * 1.4s offset
      const cycleLen = (total * 1.4).toFixed(2) + 's';
      const pulseDelay = (0.15 * i + 0.5 + i * 1.4).toFixed(2) + 's';
      hs.classList.add('hs-enter');
      // hsEnter-animation: enkel delay
      // hotspotSeq-animation: sekvensiell puls med lång cykel
      hs.style.setProperty('--hs-enter-delay', enterDelay);
      hs.style.setProperty('--hs-cycle', cycleLen);
      hs.style.setProperty('--hs-pulse-delay', pulseDelay);
    }
    const fallbackX = total > 1 ? 15 + (i * 70 / (total - 1)) : 50;
    hs.style.left = (p.x != null ? p.x : fallbackX) + '%';
    hs.style.top  = (p.y != null ? p.y : 85) + '%';
    hs.textContent = String(i + 1);
    hs.setAttribute('aria-label', `Visa råd ${i + 1}${p.title ? ': ' + p.title : ''}`);
    hs.setAttribute('aria-expanded', 'false');
    hs.addEventListener('click', () => revealPoint(i, true));
    sceneEl.appendChild(hs);
    hotspots[i] = hs;
  });

  // Sekventiellt: bara första siffran syns; nästa avslöjas när man klickat
  if (o.sequential && !o.alreadyDone && !o.revealAll) {
    hotspots.forEach((h, j) => { if (h && j > 0) h.style.display = 'none'; });
  }

  // Återbesök ELLER "hoppa över": markera alla råd direkt (utan uppläsning).
  // revealAll kör completion-blocket (markDone, Fortsätt, onComplete) på sista punkten.
  if (o.alreadyDone || o.revealAll) {
    points.forEach((_, i) => revealPoint(i, false));
    if (total) { showInPanel(0); hotspots.forEach((h, j) => h && h.classList.toggle('active', j === 0)); }
  }
}

// Fristående reveal-block (bygger egen scen + panel + kontrollrad) – används
// utanför bildspels-scenen.
function renderRevealScene(data, container, mIdx, sIdx, alreadyDone, base) {
  const wrap = document.createElement('div');
  wrap.className = 'reveal-block';

  const bar = document.createElement('div');
  bar.className = 'reveal-bar';
  wrap.appendChild(bar);

  const row = document.createElement('div');
  row.className = 'reveal-stage-row';

  const scene = document.createElement('div');
  scene.className = 'reveal-scene' + (data.image ? ' reveal-scene-img' : '');
  scene.innerHTML = data.image
    ? `<img class="reveal-img" src="${data.image}" alt="" aria-hidden="true">`
    : buildCockpitSVG();

  const panel = document.createElement('div');
  panel.className = 'reveal-active';

  row.appendChild(scene);
  row.appendChild(panel);
  wrap.appendChild(row);
  container.appendChild(wrap);

  buildReveal(data, {
    sceneEl: scene, panelEl: panel, barEl: bar, doneMount: wrap,
    mIdx, sIdx, alreadyDone, base, animateHotspots: false
  });
}

function buildRevealCard(point, i, playFn) {
  const card = document.createElement('div');
  card.className = 'reveal-card';
  const icon     = point.icon  ? `<span class="rc-icon">${point.icon}</span>` : '';
  const title    = point.title ? `<div class="rc-title">${point.title}</div>` : '<div class="rc-title"></div>';
  const canRead  = !!point.audio || supportsSpeech();
  const speakBtn = canRead ? `<button type="button" class="rc-speak" aria-label="Lyssna på rådet">🔊</button>` : '';
  card.innerHTML = `
    <span class="rc-num">${i + 1}</span>
    <div class="rc-body">
      <div class="rc-head">${icon}${title}${speakBtn}</div>
      <div class="rc-text">${point.text}</div>
    </div>`;
  const sb = card.querySelector('.rc-speak');
  if (sb) sb.addEventListener('click', () => (playFn ? playFn(point) : speakText(point.text)));
  return card;
}

// ─── Interaktiv checklista (klicka för att fälla ut + bocka av) ─────────
// Annan mekanik än reveal-scenens siffror-på-bild. Används mitt i en
// audioSequence (kind:'checklist'); onAllDone körs när alla punkter bockats av.
function renderChecklist(clip, hostEl, base, onAllDone, alreadyDone) {
  base = base || '';
  const items = clip.items || [];
  const total = items.length;
  const doneSet = new Set();
  let clAudio = null;

  hostEl.classList.add('reveal-host');
  hostEl.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'seq-checklist';
  if (!alreadyDone) {
    const hint = document.createElement('div');
    hint.className = 'cl-hint';
    hint.innerHTML = '<span class="reveal-hint-icon">👆</span><span>Klicka på varje punkt för att läsa, lyssna och bocka av den.</span>';
    wrap.appendChild(hint);
  }
  hostEl.appendChild(wrap);

  function playAudio(src) {
    if (!src) return;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (_) {}
    if (!clAudio) clAudio = trackAudio(new Audio());
    try { clAudio.pause(); } catch (_) {}
    clAudio.src = base + src;
    clAudio.play().catch(() => {});
  }

  const rows = [];
  items.forEach((it, i) => {
    const row = document.createElement('div');
    row.className = 'cl-item';
    row.innerHTML = `
      <button type="button" class="cl-head" aria-expanded="false">
        <span class="cl-num">${i + 1}</span>
        <span class="cl-title">${it.title || ('Punkt ' + (i + 1))}</span>
        <span class="cl-toggle" aria-hidden="true">+</span>
      </button>
      <div class="cl-detail"><p>${it.text || ''}</p></div>`;
    const head = row.querySelector('.cl-head');
    head.addEventListener('click', () => {
      const wasOpen = row.classList.contains('open');
      rows.forEach(r => { if (r !== row) { r.classList.remove('open'); r.querySelector('.cl-head').setAttribute('aria-expanded', 'false'); } });
      if (wasOpen) {
        row.classList.remove('open');
        head.setAttribute('aria-expanded', 'false');
      } else {
        row.classList.add('open');
        head.setAttribute('aria-expanded', 'true');
        playAudio(it.audio);
      }
      if (!doneSet.has(i)) {
        doneSet.add(i);
        row.classList.add('done');
        row.querySelector('.cl-toggle').textContent = '✓';
        if (doneSet.size === total) {
          wrap.classList.add('all-done');
          const hint = wrap.querySelector('.cl-hint');
          if (hint) hint.remove();
          if (!alreadyDone && typeof onAllDone === 'function') {
            // Vänta tills sista punktens ljud talat klart. fired-guard
            // säkerställer att onAllDone bara körs EN gång oavsett vad.
            let fired = false;
            const afterAudio = () => {
              if (fired) return;
              fired = true;
              setTimeout(onAllDone, 600);
            };
            if (clAudio && !clAudio.paused && !clAudio.ended) {
              clAudio.addEventListener('ended', afterAudio, { once: true });
              clAudio.addEventListener('error', afterAudio, { once: true });
              setTimeout(afterAudio, 20000);   // säkerhetsnät (guard förhindrar dubbelkörning)
            } else {
              afterAudio();
            }
          }
        }
      }
    });
    wrap.appendChild(row);
    rows[i] = row;
  });

  // Vid återbesök: visa alla som avbockade direkt (utan ljud)
  if (alreadyDone) {
    rows.forEach((r, i) => {
      doneSet.add(i);
      r.classList.add('done');
      r.querySelector('.cl-toggle').textContent = '✓';
    });
    wrap.classList.add('all-done');
  }
}

// Sant om ett steg innehåller ett interaktivt reveal-block (för gating).
function stepHasReveal(step) {
  return !!step.reveal
    || (step.manus || []).some(it => it && it.reveal)
    || (step.audioSequence || []).some(c => c && (c.kind === 'checklist' || c.kind === 'hotspots'));
}

// ─── True / False step ────────────────────────────────────────

function renderTrueFalse(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  const stmt = document.createElement('div');
  stmt.className = 'tf-statement';
  stmt.textContent = step.statement;
  container.appendChild(stmt);

  const btnWrap = document.createElement('div');
  btnWrap.className = 'tf-buttons';

  const btnSant   = makeBtn('Sant ✓', 'tf-btn');
  const btnFalskt = makeBtn('Falskt ✗', 'tf-btn');
  btnWrap.append(btnSant, btnFalskt);
  container.appendChild(btnWrap);

  const fbEl = document.createElement('div');
  container.appendChild(fbEl);

  if (alreadyDone) {
    const prev = lastAttemptFor(fi);
    // Härled vad användaren sa: använd sparat val om det finns, annars räkna ut från correct
    let userSaid;
    if (prev && typeof prev.chose === 'boolean') userSaid = prev.chose;
    else if (prev) userSaid = prev.correct ? step.correct : !step.correct;
    disableTFButtons(btnSant, btnFalskt, step, userSaid);
    if (prev) showFeedback(fbEl, prev.correct, step.fb);
    enableContinue();
    return;
  }

  function handleAnswer(userSaid) {
    const isCorrect = userSaid === step.correct;
    recordAttempt(fi, isCorrect, userSaid);
    markDone(mIdx, sIdx);
    disableTFButtons(btnSant, btnFalskt, step, userSaid);
    showFeedback(fbEl, isCorrect, step.fb);
    enableContinue();
  }

  btnSant.addEventListener('click',   () => handleAnswer(true));
  btnFalskt.addEventListener('click', () => handleAnswer(false));
}

function disableTFButtons(btnSant, btnFalskt, step, userSaid) {
  [btnSant, btnFalskt].forEach(b => b.disabled = true);
  if (userSaid !== undefined) {
    const isCorrect = (userSaid === step.correct);
    if (userSaid === true)  btnSant.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
    else                    btnFalskt.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
    // Rätt svar markeras inte vid fel – användaren ska försöka igen själv.
  }
}

// ─── Quiz / Scenario step ─────────────────────────────────────

function renderQuiz(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  if (step.type === 'scenario' && step.intro) {
    const intro = document.createElement('p');
    intro.className = 'scenario-intro';
    intro.textContent = step.intro;
    container.appendChild(intro);
  }

  const qEl = document.createElement('p');
  qEl.className = step.type === 'scenario' ? 'scenario-question' : 'quiz-question';
  qEl.textContent = step.question;
  container.appendChild(qEl);

  const optWrap = document.createElement('div');
  optWrap.className = 'quiz-options';
  const letters = ['A', 'B', 'C', 'D'];

  const fbEl = document.createElement('div');

  // Slumpa visningsordningen så rätt svar inte alltid hamnar på plats A.
  // dataset.idx behåller ursprungsindex så att inspelade svar och facit
  // (lockQuizOptions) pekar rätt oavsett ordning.
  const order = step.options.map((opt, i) => ({ opt, i })).sort(() => Math.random() - .5);
  order.forEach(({ opt, i }, pos) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="option-letter">${letters[pos]}</span><span>${opt.text}</span>`;
    btn.dataset.idx = i;
    optWrap.appendChild(btn);
  });
  container.appendChild(optWrap);
  container.appendChild(fbEl);

  if (alreadyDone) {
    const prev = lastAttemptFor(fi);
    const chosenIdx = prev && typeof prev.chose === 'number' ? prev.chose : -1;
    lockQuizOptions(optWrap, chosenIdx, step);
    if (chosenIdx >= 0) {
      const opt = step.options[chosenIdx];
      showFeedback(fbEl, opt.correct, opt.fb);
    }
    enableContinue();
    return;
  }

  optWrap.addEventListener('click', e => {
    const btn = e.target.closest('.quiz-option');
    if (!btn || btn.disabled) return;
    const i = parseInt(btn.dataset.idx, 10);
    const opt = step.options[i];
    recordAttempt(fi, opt.correct, i);
    markDone(mIdx, sIdx);
    lockQuizOptions(optWrap, i, step);
    showFeedback(fbEl, opt.correct, opt.fb);
    enableContinue();
  });
}

function lockQuizOptions(wrap, chosen, step) {
  // chosen och step.options indexeras på ursprungsindex; matcha via dataset.idx
  // eftersom visningsordningen kan vara slumpad.
  // OBS: rätt svar avslöjas INTE när man svarat fel – man får försöka igen
  // i slutet av modulen och ska inte kunna memorera facit.
  wrap.querySelectorAll('.quiz-option').forEach(btn => {
    btn.disabled = true;
    const oi = parseInt(btn.dataset.idx, 10);
    if (oi === chosen) {
      btn.classList.add(step.options[oi].correct ? 'correct' : 'wrong');
    }
  });
}

// ─── Drag & Drop step ─────────────────────────────────────────

function renderDragDrop(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  const instr = document.createElement('p');
  instr.className = 'dd-instruction';
  instr.textContent = step.instruction;
  container.appendChild(instr);

  // Build items bank
  const bank = document.createElement('div');
  bank.className = 'dragdrop-bank';
  bank.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px;min-height:44px;padding:8px;background:#F8F9FB;border-radius:8px;border:2px dashed #E3E5EA;';

  // Build zones
  const zonesWrap = document.createElement('div');
  zonesWrap.className = 'dragdrop-wrap';
  zonesWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:16px;';

  const zoneEls = {};
  step.zones.forEach(z => {
    const zoneEl = document.createElement('div');
    zoneEl.className = 'dd-zone';
    zoneEl.dataset.zoneId = z.id;
    zoneEl.style.cssText = 'min-height:100px;padding:12px;border-radius:8px;border:2px dashed #CBD5E1;background:#F8F9FB;';
    zoneEl.innerHTML = `<div style="font-size:13px;font-weight:700;color:#6B7280;margin-bottom:8px;">${z.label}</div>`;
    zonesWrap.appendChild(zoneEl);
    zoneEls[z.id] = zoneEl;
  });

  const fbEl = document.createElement('div');

  // Shuffle items
  const shuffled = [...step.items].sort(() => Math.random() - .5);
  let placed = {};  // itemId -> zoneId

  shuffled.forEach(item => {
    const chip = createChip(item.id, item.label, alreadyDone);
    bank.appendChild(chip);
  });

  container.appendChild(bank);
  container.appendChild(zonesWrap);
  container.appendChild(fbEl);

  if (alreadyDone) {
    const prev = lastAttemptFor(fi);
    if (prev && !prev.correct) {
      // Facit visas inte efter fel svar – bara en notis om ny chans.
      bank.remove(); zonesWrap.remove();
      fbEl.className = 'step-feedback wrong';
      fbEl.innerHTML = `<strong>Inte helt rätt.</strong> Du får en ny chans i slutet av modulen.`;
    } else {
      // Återställ visuellt: placera varje bricka i sin korrekta zon och visa feedback
      step.items.forEach(item => {
        const chip = bank.querySelector(`[data-item-id="${item.id}"]`);
        if (chip && zoneEls[item.correct]) {
          chip.style.cursor = 'default';
          zoneEls[item.correct].appendChild(chip);
        }
      });
      if (prev) {
        fbEl.className = 'step-feedback correct';
        fbEl.innerHTML = `<strong>Perfekt!</strong> ${step.successFb}`;
      }
    }
    enableContinue();
    return;
  }

  // Drag handlers
  let dragging = null;

  container.addEventListener('dragstart', e => {
    const chip = e.target.closest('[draggable]');
    if (!chip) return;
    dragging = chip;
    chip.style.opacity = '.4';
  });

  container.addEventListener('dragend', e => {
    if (dragging) dragging.style.opacity = '1';
    dragging = null;
  });

  container.addEventListener('dragover', e => {
    const zone = e.target.closest('.dd-zone');
    if (zone) { e.preventDefault(); zone.style.borderColor = '#582C83'; }
  });

  container.addEventListener('dragleave', e => {
    const zone = e.target.closest('.dd-zone');
    if (zone) zone.style.borderColor = '#CBD5E1';
  });

  container.addEventListener('drop', e => {
    e.preventDefault();
    const zone = e.target.closest('.dd-zone');
    if (!zone || !dragging) return;
    zone.style.borderColor = '#CBD5E1';
    const zId = zone.dataset.zoneId;
    placed[dragging.dataset.itemId] = zId;
    // Move chip to zone (after the label div)
    zone.appendChild(dragging);
    checkDDComplete(step, placed, fbEl, mIdx, sIdx);
  });

  // Touch / click fallback: click to cycle zones
  container.addEventListener('click', e => {
    const chip = e.target.closest('[data-item-id]');
    if (!chip || alreadyDone) return;
    const zoneIds = step.zones.map(z => z.id);
    const current = placed[chip.dataset.itemId];
    const nextIdx = current ? (zoneIds.indexOf(current) + 1) % zoneIds.length : 0;
    const nextZone = zoneIds[nextIdx];
    placed[chip.dataset.itemId] = nextZone;
    zoneEls[nextZone].appendChild(chip);
    checkDDComplete(step, placed, fbEl, mIdx, sIdx);
  });
}

function createChip(id, label, disabled) {
  const chip = document.createElement('div');
  chip.className = 'dd-item';
  chip.dataset.itemId = id;
  chip.draggable = !disabled;
  chip.textContent = label;
  chip.style.cssText = 'padding:6px 12px;background:white;border:1.5px solid #CBD5E1;border-radius:20px;font-size:13px;cursor:grab;user-select:none;';
  return chip;
}

function checkDDComplete(step, placed, fbEl, mIdx, sIdx) {
  const allPlaced = step.items.every(item => placed[item.id]);
  if (!allPlaced) return;
  const allCorrect = step.items.every(item => placed[item.id] === item.correct);
  recordAttempt(flatIdx(mIdx, sIdx), allCorrect);
  markDone(mIdx, sIdx);
  if (allCorrect) {
    fbEl.className = 'step-feedback correct';
    fbEl.innerHTML = `<strong>Perfekt!</strong>${step.successFb}`;
  } else {
    fbEl.className = 'step-feedback wrong';
    fbEl.innerHTML = `<strong>Inte helt rätt.</strong> Titta igenom dina placeringar – några stämmer inte. Du kan ändå gå vidare.`;
  }
  enableContinue();
}

// ─── Order step (placera i rätt ordning) ──────────────────────

function renderOrder(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  const instr = document.createElement('p');
  instr.className = 'dd-instruction';
  instr.textContent = step.instruction || 'Tryck på stegen i den ordning de bör utföras.';
  container.appendChild(instr);

  // Ordnad lista (numrerade platser) + bank med blandade brickor
  const slots = document.createElement('ol');
  slots.className = 'order-slots';

  const bank = document.createElement('div');
  bank.className = 'order-bank';

  const fbEl = document.createElement('div');

  const correctOrder = [...step.items].sort((a, b) => a.order - b.order);

  function renderCorrect() {
    slots.innerHTML = '';
    correctOrder.forEach(item => {
      const li = document.createElement('li');
      li.className = 'order-slot filled';
      li.innerHTML = `<span>${item.label}</span>`;
      slots.appendChild(li);
    });
  }

  if (alreadyDone) {
    const prev = lastAttemptFor(fi);
    if (prev && !prev.correct) {
      // Facit visas inte efter fel svar – bara en notis om ny chans.
      container.appendChild(fbEl);
      fbEl.className = 'step-feedback wrong';
      fbEl.innerHTML = `<strong>Inte helt rätt.</strong> Du får en ny chans i slutet av modulen.`;
    } else {
      renderCorrect();
      container.appendChild(slots);
      container.appendChild(fbEl);
      if (prev) {
        fbEl.className = 'step-feedback correct';
        fbEl.innerHTML = `<strong>Perfekt!</strong> ${step.successFb || ''}`;
      }
    }
    enableContinue();
    return;
  }

  // Aktuell ordning av valda brickor (item-objekt)
  const chosen = [];
  const shuffled = [...step.items].sort(() => Math.random() - .5);

  function paint() {
    // Slots
    slots.innerHTML = '';
    step.items.forEach((_, i) => {
      const li = document.createElement('li');
      li.className = 'order-slot';
      const item = chosen[i];
      if (item) {
        li.classList.add('filled');
        li.innerHTML = `<span>${item.label}</span><button type="button" class="order-remove" aria-label="Ta bort">✕</button>`;
        li.querySelector('.order-remove').addEventListener('click', () => {
          const idx = chosen.indexOf(item);
          if (idx > -1) chosen.splice(idx, 1);
          paint();
        });
      } else {
        li.innerHTML = `<span class="order-empty">Plats ${i + 1}</span>`;
      }
      slots.appendChild(li);
    });
    // Bank
    bank.innerHTML = '';
    shuffled.forEach(item => {
      if (chosen.includes(item)) return;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'order-chip';
      chip.textContent = item.label;
      chip.addEventListener('click', () => {
        chosen.push(item);
        paint();
        if (chosen.length === step.items.length) evaluate();
      });
      bank.appendChild(chip);
    });
  }

  function evaluate() {
    const allCorrect = chosen.every((item, i) => item.order === i + 1);
    recordAttempt(fi, allCorrect);
    markDone(mIdx, sIdx);
    bank.querySelectorAll('.order-chip').forEach(c => c.disabled = true);
    slots.querySelectorAll('.order-remove').forEach(b => b.remove());
    slots.querySelectorAll('.order-slot').forEach((li, i) => {
      li.classList.add(chosen[i] && chosen[i].order === i + 1 ? 'slot-correct' : 'slot-wrong');
    });
    if (allCorrect) {
      fbEl.className = 'step-feedback correct';
      fbEl.innerHTML = `<strong>Perfekt!</strong> ${step.successFb || ''}`;
    } else {
      // Rätt ordning avslöjas inte – användaren får försöka igen i slutet av modulen.
      fbEl.className = 'step-feedback wrong';
      fbEl.innerHTML = `<strong>Inte helt rätt.</strong> De rödmarkerade platserna stämmer inte – du får en ny chans i slutet av modulen.`;
    }
    enableContinue();
  }

  container.appendChild(slots);
  container.appendChild(bank);
  container.appendChild(fbEl);
  paint();
}

// ─── Match step (para ihop) ───────────────────────────────────

function renderMatch(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  const instr = document.createElement('p');
  instr.className = 'dd-instruction';
  instr.textContent = step.instruction || 'Klicka på en ruta till vänster och para ihop den med rätt svar.';
  container.appendChild(instr);

  const grid = document.createElement('div');
  grid.className = 'match-grid';

  const bank = document.createElement('div');
  bank.className = 'match-bank';

  const fbEl = document.createElement('div');

  const rights = step.pairs.map((p, i) => ({ id: i, text: p.right }));
  const shuffledRights = [...rights].sort(() => Math.random() - .5);

  if (alreadyDone) {
    const prev = lastAttemptFor(fi);
    if (prev && !prev.correct) {
      // Facit visas inte efter fel svar – bara en notis om ny chans.
      container.appendChild(fbEl);
      fbEl.className = 'step-feedback wrong';
      fbEl.innerHTML = `<strong>Inte helt rätt.</strong> Du får en ny chans i slutet av modulen.`;
    } else {
      step.pairs.forEach((p, i) => {
        const row = document.createElement('div');
        row.className = 'match-row';
        row.innerHTML = `<div class="match-left">${p.left}</div><div class="match-right filled match-correct">${p.right}</div>`;
        grid.appendChild(row);
      });
      container.appendChild(grid);
      container.appendChild(fbEl);
      if (prev) {
        fbEl.className = 'step-feedback correct';
        fbEl.innerHTML = `<strong>Perfekt!</strong> ${step.successFb || ''}`;
      }
    }
    enableContinue();
    return;
  }

  let activeRow = null;          // index of selected left row
  const assigned = {};           // leftIndex -> rightId

  function paint() {
    grid.innerHTML = '';
    step.pairs.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'match-row';
      const left = document.createElement('div');
      left.className = 'match-left' + (activeRow === i ? ' active' : '');
      left.textContent = p.left;
      left.addEventListener('click', () => {
        activeRow = (activeRow === i) ? null : i;
        paint();
      });
      const right = document.createElement('div');
      right.className = 'match-right';
      if (assigned[i] != null) {
        const r = rights.find(x => x.id === assigned[i]);
        right.classList.add('filled');
        right.innerHTML = `<span>${r.text}</span><button type="button" class="order-remove" aria-label="Ta bort">✕</button>`;
        right.querySelector('.order-remove').addEventListener('click', e => {
          e.stopPropagation();
          delete assigned[i];
          paint();
        });
      } else {
        right.classList.add('empty');
        right.textContent = activeRow === i ? 'Välj svar nedan…' : '—';
      }
      row.append(left, right);
      grid.appendChild(row);
    });
    // Bank
    bank.innerHTML = '';
    const used = new Set(Object.values(assigned));
    shuffledRights.forEach(r => {
      if (used.has(r.id)) return;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'order-chip';
      chip.textContent = r.text;
      chip.addEventListener('click', () => {
        if (activeRow == null) {
          // välj första lediga raden automatiskt
          const free = step.pairs.findIndex((_, i) => assigned[i] == null);
          if (free === -1) return;
          activeRow = free;
        }
        assigned[activeRow] = r.id;
        activeRow = null;
        paint();
        if (Object.keys(assigned).length === step.pairs.length) evaluate();
      });
      bank.appendChild(chip);
    });
  }

  function evaluate() {
    const allCorrect = step.pairs.every((_, i) => assigned[i] === i);
    recordAttempt(fi, allCorrect);
    markDone(mIdx, sIdx);
    grid.querySelectorAll('.order-remove').forEach(b => b.remove());
    // Rätt svar avslöjas inte vid fel – bara vilka rader som blev rätt/fel markeras.
    grid.querySelectorAll('.match-row').forEach((row, i) => {
      const right = row.querySelector('.match-right');
      right.classList.add(assigned[i] === i ? 'match-correct' : 'match-wrong');
    });
    grid.querySelectorAll('.match-left').forEach(l => l.style.cursor = 'default');
    if (allCorrect) {
      fbEl.className = 'step-feedback correct';
      fbEl.innerHTML = `<strong>Perfekt!</strong> ${step.successFb || ''}`;
    } else {
      fbEl.className = 'step-feedback wrong';
      fbEl.innerHTML = `<strong>Inte helt rätt.</strong> De rödmarkerade paren stämmer inte – du får en ny chans i slutet av modulen.`;
    }
    enableContinue();
  }

  container.appendChild(grid);
  container.appendChild(bank);
  container.appendChild(fbEl);
  paint();
}

// ─── Slider step (gissa värdet) ───────────────────────────────

function renderSlider(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  const qEl = document.createElement('p');
  qEl.className = 'quiz-question';
  qEl.textContent = step.question;
  container.appendChild(qEl);

  const tol = step.tolerance || 0;
  const unit = step.unit || '';

  const valEl = document.createElement('div');
  valEl.className = 'slider-value';

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'slider-input';
  input.min = step.min;
  input.max = step.max;
  input.step = step.step || 1;
  // Vid återbesök: visa facit bara om senaste svaret var rätt – annars visas
  // användarens eget (felaktiga) värde så att facit inte läcker.
  const prevAttempt = alreadyDone ? lastAttemptFor(fi) : null;
  const revisitValue = prevAttempt && !prevAttempt.correct && typeof prevAttempt.chose === 'number'
    ? prevAttempt.chose : step.answer;
  input.value = alreadyDone ? revisitValue : (step.start != null ? step.start : step.min);

  const fbEl = document.createElement('div');

  function fmt(v) { return `${v}${unit}`; }
  valEl.textContent = fmt(input.value);
  input.addEventListener('input', () => { valEl.textContent = fmt(input.value); });

  const btn = makeBtn('Svara', 'tf-btn slider-submit');

  container.append(valEl, input, btn, fbEl);

  if (alreadyDone) {
    input.disabled = true;
    btn.disabled = true;
    valEl.textContent = fmt(revisitValue);
    if (prevAttempt) {
      showFeedback(fbEl, prevAttempt.correct,
        prevAttempt.correct ? step.fb : 'Det stämmer inte riktigt – du får en ny chans i slutet av modulen.');
    }
    enableContinue();
    return;
  }

  btn.addEventListener('click', () => {
    const v = parseFloat(input.value);
    const isCorrect = Math.abs(v - step.answer) <= tol;
    recordAttempt(fi, isCorrect, v);
    markDone(mIdx, sIdx);
    input.disabled = true;
    btn.disabled = true;
    valEl.classList.add(isCorrect ? 'val-correct' : 'val-wrong');
    // Rätt värde avslöjas inte vid fel (varken i värderaden eller förklaringen)
    // – användaren får försöka igen i slutet av modulen.
    if (!isCorrect) valEl.innerHTML = `Du svarade ${fmt(v)}`;
    showFeedback(fbEl, isCorrect, isCorrect ? step.fb : 'Det stämmer inte riktigt – du får en ny chans i slutet av modulen.');
    enableContinue();
  });
}

// ─── Feedback helper ──────────────────────────────────────────

// Feedback-texterna i course.js inleds ofta med ett domslut ("Rätt.", "Fel.",
// "Nej." …) som beskriver påståendet/alternativet – inte användarens svar.
// Eftersom rubriken redan visar rätt/fel utifrån svaret strippar vi det
// inledande ordet ur förklaringen. Annars kan en rätt-markerad ruta visa
// "Rätt! Fel. …" (och tvärtom), vilket är förvirrande.
function stripVerdict(text) {
  return String(text).replace(
    /^(Rätt|Fel|Ja|Nej(?:,\s*tvärtom)?|Inte\s+tillräckligt|Inte\s+riktigt|Osäkert)[.!,]+\s*/i,
    ''
  );
}

function showFeedback(el, correct, text) {
  el.className = 'step-feedback ' + (correct ? 'correct' : 'wrong');
  el.innerHTML = `<strong>${correct ? 'Rätt!' : 'Inte helt rätt.'}</strong> ${stripVerdict(text)}`;
}

// ─── Attempt recording ────────────────────────────────────────

function recordAttempt(fi, correct, chose) {
  STATE.attempts.push({ fi, correct, chose, ts: Date.now() });
}

// Helper: senaste försök på ett givet steg (för att kunna återställa visuellt vid Tillbaka)
function lastAttemptFor(fi) {
  for (let i = STATE.attempts.length - 1; i >= 0; i--) {
    if (STATE.attempts[i].fi === fi) return STATE.attempts[i];
  }
  return null;
}

function markDone(mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  if (!STATE.done.includes(fi)) STATE.done.push(fi);
  saveState();
  renderRoad();
}

// ─── Navigation ───────────────────────────────────────────────

function enableContinue() {
  document.getElementById('btn-continue').disabled = false;
}

// Pulserar Fortsätt-knappen en gång när ett låst video/ljud-steg tar slut,
// så att användaren ser att det är dags att gå vidare.
function pulseContinueBtn() {
  const btn = document.getElementById('btn-continue');
  if (!btn) return;
  btn.classList.remove('btn-continue-pulse');   // nollställ om den pulserade förut
  void btn.offsetWidth;                          // force reflow för att starta om animationen
  btn.classList.add('btn-continue-pulse');
  // Fortsätter loopa tills användaren klickar – då tas klassen bort.
  btn.addEventListener('click', () => btn.classList.remove('btn-continue-pulse'), { once: true });
}

function disableContinue() {
  if (DEV_MODE) return;   // lokalt testläge: Fortsätt är aldrig spärrad
  document.getElementById('btn-continue').disabled = true;
}

function updateFooter() {
  const { m, s } = STATE.pos;
  const mod = COURSE[m];
  if (!mod) return;
  const total = COURSE.reduce((sum, md) => sum + md.steps.length, 0);
  const fi    = flatIdx(m, s) + 1;
  document.getElementById('footer-step-indicator').textContent = `Steg ${fi} av ${total}`;

  const fi0 = flatIdx(m, s);
  const alreadyDone = STATE.done.includes(fi0);
  const step = mod.steps[s];
  // Video-steg utan uppläsning/reveal låses upp direkt. Video-steg med
  // berättarröst (audioSrc/audioSequence) eller reveal låses tills uppläsningen
  // talat klart / interaktionen är gjord (sköts av render-funktionerna).
  // Avklarade steg (återbesök) är alltid upplåsta.
  const videoAutoUnlocks = step.type === 'video'
    && !stepHasReveal(step)
    && !step.audioSrc
    && !step.audioSequence
    && !step.ttsRead;   // upplästa sidor gate:as tills talsyntesen läst klart
  if (DEV_MODE) {
    enableContinue();          // lokalt testläge: Fortsätt alltid upplåst
  } else if (alreadyDone) {
    enableContinue();
  } else if (videoAutoUnlocks) {
    enableContinue();
  } else {
    disableContinue();
  }

  // Back button visibility – dolt på allra första steget och under omtagning
  // (omtagningen är ett forward-only flöde genom de felsvarade frågorna).
  const inRetry = !!(RETRY && RETRY.m === m);
  document.getElementById('btn-back').style.visibility =
    (inRetry || (m === 0 && s === 0)) ? 'hidden' : 'visible';
}

// ─── Modul-spärr: alla frågor måste vara rätt innan nästa modul ──

const QUESTION_TYPES = ['quiz', 'scenario', 'truefalse', 'dragdrop', 'order', 'match', 'slider'];
function isQuestionStep(step) { return QUESTION_TYPES.includes(step.type); }

// Stegindex (inom modulen) för frågor vars senaste svar inte var rätt.
function moduleWrongSteps(m) {
  const wrong = [];
  COURSE[m].steps.forEach((step, s) => {
    if (!isQuestionStep(step)) return;
    const prev = lastAttemptFor(flatIdx(m, s));
    if (!prev || !prev.correct) wrong.push(s);
  });
  return wrong;
}

// Aktiv omtagning: { m, queue:[stegindex], idx } – hålls i minnet. Modul-spärren
// vid modulslut garanterar korrektheten även om detta nollställs (t.ex. omladdning).
let RETRY = null;

function navRender() {
  renderCurrentStep();
  renderRoad();
  renderPanelList();
  updateFooter();
  document.getElementById('main-content').scrollTop = 0;
  window.scrollTo(0, 0);
}

function gotoStep(m, s) {
  STATE.pos = { m, s };
  saveState();
  navRender();
}

let _moduleTransitioning = false;
function gotoNextModule(m) {
  RETRY = null;
  STATE.pos = (m + 1 < COURSE.length) ? { m: m + 1, s: 0 } : { m: COURSE.length, s: 0 };
  saveState();
  // Kort laddningspaus (~0,5s) innan modulen visas: ger nästa moduls assets
  // (ljud/bilder/video) tid att börja laddas på trögt internet och undviker
  // race-buggar vid modulstart. En spinner visas under tiden.
  stopAllAudio();
  _moduleTransitioning = true;
  const main = document.getElementById('main-content');
  main.innerHTML = '<div class="module-loading"><div class="module-spinner" role="status" aria-label="Laddar nästa modul"></div></div>';
  renderRoad();
  renderPanelList();
  document.getElementById('btn-continue').disabled = true;
  document.getElementById('btn-back').style.visibility = 'hidden';
  main.scrollTop = 0;
  window.scrollTo(0, 0);
  setTimeout(() => {
    _moduleTransitioning = false;
    navRender();
  }, 500);
}

// Startar (eller startar om) omtagning av en moduls felsvar via popup.
function startRetry(m, wrongSteps) {
  showRetryModal(() => {
    // Nollställ de felsvarade frågorna så att de kan besvaras på nytt
    // (annars renderas de i låst "facit"-läge).
    wrongSteps.forEach(s => {
      const di = STATE.done.indexOf(flatIdx(m, s));
      if (di > -1) STATE.done.splice(di, 1);
    });
    RETRY = { m, queue: wrongSteps, idx: 0 };
    gotoStep(m, wrongSteps[0]);
  });
}

function showRetryModal(onRetry) {
  const old = document.getElementById('retry-modal');
  if (old) old.remove();
  const overlay = document.createElement('div');
  overlay.id = 'retry-modal';
  overlay.className = 'retry-modal-overlay';
  overlay.innerHTML = `
    <div class="retry-modal" role="dialog" aria-modal="true" aria-labelledby="retry-modal-title">
      <h3 id="retry-modal-title">Inte helt klart än</h3>
      <p>Du fick inte rätt på alla frågor i den här modulen. För att gå vidare behöver du svara rätt på alla – försök igen på frågorna du missade.</p>
      <button class="btn btn-primary" id="retry-modal-btn">Försök igen</button>
    </div>`;
  document.body.appendChild(overlay);
  const btn = document.getElementById('retry-modal-btn');
  btn.addEventListener('click', () => { overlay.remove(); onRetry(); }, { once: true });
  btn.focus();
}

// Continue button
document.getElementById('btn-continue').addEventListener('click', () => {
  if (_moduleTransitioning) return;   // ignorera klick under modul-laddningen
  const { m, s } = STATE.pos;
  const mod = COURSE[m];

  // I omtagningsläge: gå genom kön av felsvarade frågor en i taget. När kön är
  // slut kontrolleras modulen igen.
  if (RETRY && RETRY.m === m) {
    RETRY.idx++;
    if (RETRY.idx < RETRY.queue.length) {
      gotoStep(m, RETRY.queue[RETRY.idx]);
    } else {
      const stillWrong = moduleWrongSteps(m);
      if (stillWrong.length === 0) gotoNextModule(m);
      else startRetry(m, stillWrong);
    }
    return;
  }

  // Vid modulslut: kräv att alla frågor i modulen är rätt innan man går vidare.
  // (I lokalt testläge hoppas kontrollen över så man kan bläddra fritt.)
  const isLastStep = (s + 1 >= mod.steps.length);
  if (isLastStep && !DEV_MODE) {
    const wrong = moduleWrongSteps(m);
    if (wrong.length > 0) { startRetry(m, wrong); return; }
  }

  // Normal navigering
  if (s + 1 < mod.steps.length) gotoStep(m, s + 1);
  else gotoNextModule(m);
});

// Back button
document.getElementById('btn-back').addEventListener('click', () => {
  if (_moduleTransitioning) return;   // ignorera klick under modul-laddningen
  const { m, s } = STATE.pos;
  // I omtagningsläge är Tillbaka dolt (forward-only flöde) – gör inget.
  if (RETRY && RETRY.m === m) return;
  if (s > 0) {
    gotoStep(m, s - 1);
  } else if (m > 0) {
    gotoStep(m - 1, COURSE[m - 1].steps.length - 1);
  }
});

// ─── Completion screen ────────────────────────────────────────

function renderCompletion() {
  const main = document.getElementById('main-content');
  const total = totalSteps();
  const correct = STATE.attempts.filter(a => a.correct).length;
  const interactive = STATE.attempts.length;
  const score = interactive ? Math.round((correct / interactive) * 100) : 100;

  // Record session
  if (STATE.user && !STATE.sessions.find(s => s.startedAt === STATE.user.startedAt)) {
    STATE.sessions.push({
      name: STATE.user.name,
      company: STATE.user.company,
      companyId: STATE.user.companyId || null,
      code: STATE.user.code,
      startedAt: STATE.user.startedAt,
      completedAt: Date.now(),
      score,
      stepsTotal: total,
      stepsDone: STATE.done.length,
      attempts: STATE.attempts.slice()    // snapshot for per-company question analytics
    });
    saveState();
  }

  main.innerHTML = `
    <div class="completion-wrap">
      <div class="completion-badge">🏆</div>
      <h2>Utbildningen genomförd!</h2>
      <p>
        Grattis, ${STATE.user.name}! Du har slutfört utbildningen
        "Bli en säkrare förare i trafiken".
      </p>
      <div class="completion-actions">
        <button class="btn btn-primary" id="btn-print-cert">Ladda ner kursintyg (PDF)</button>
        <button class="btn btn-ghost" id="btn-restart">Börja om utbildningen</button>
      </div>
    </div>
  `;

  document.getElementById('btn-print-cert').addEventListener('click', downloadCertificate);
  document.getElementById('btn-restart').addEventListener('click', () => {
    STATE.pos  = { m: 0, s: 0 };
    STATE.done = [];
    STATE.attempts = [];
    STATE.user.startedAt = Date.now();   // ny session-stämpel så nästa completion sparas
    saveState();
    renderApp();
  });

  document.querySelector('.linear-footer')?.classList.add('hidden');
  document.getElementById('road-fill').style.width = '100%';
  document.getElementById('road-car').style.left   = '99%';
  document.getElementById('road-label').textContent = '100% slutfört';
}

// ─── Certificate ──────────────────────────────────────────────

// Laddar ner intyget som en riktig PDF-fil (via jsPDF, inbäddat lokalt i
// assets/vendor). Faller tillbaka på utskriftsdialogen om biblioteket saknas.
function downloadCertificate() {
  const { name, company } = STATE.user;
  const dateStr = new Date().toLocaleDateString('sv-SE', { year: 'numeric', month: 'long', day: 'numeric' });
  const safeName = String(name || 'deltagare').replace(/[<>:"/\\|?*]+/g, '').trim() || 'deltagare';

  const JsPDF = window.jspdf && window.jspdf.jsPDF;
  if (!JsPDF) { printCertificateFallback(name, company, dateStr, safeName); return; }

  const doc = new JsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const cx = W / 2;
  const purple = [88, 44, 131], ink = [26, 31, 54], gray = [107, 114, 128], slate = [55, 65, 81];

  // Dekorativ ram
  doc.setDrawColor(...purple); doc.setLineWidth(1.5);
  doc.rect(34, 34, W - 68, H - 68);
  doc.setLineWidth(0.5);
  doc.rect(42, 42, W - 84, H - 84);

  const centered = (txt, y, size, style, color, spacing) => {
    doc.setFont('helvetica', style || 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...(color || ink));
    doc.text(txt, cx, y, spacing ? { align: 'center', charSpace: spacing } : { align: 'center' });
  };

  centered('WTW PREMIUM MOTOR', 118, 11, 'bold', purple, 1.5);
  centered('Kursintyg', 172, 34, 'bold', ink);
  centered('Bli en säkrare förare i trafiken', 200, 14, 'normal', gray);
  centered('Detta intygar att', 268, 13, 'normal', slate);
  centered(name, 308, 26, 'bold', ink);

  // Linje under namnet
  doc.setFont('helvetica', 'bold'); doc.setFontSize(26);
  const nameW = doc.getTextWidth(name);
  doc.setDrawColor(...purple); doc.setLineWidth(1.5);
  doc.line(cx - nameW / 2 - 12, 320, cx + nameW / 2 + 12, 320);

  centered('Företag: ' + company, 358, 13, 'normal', slate);
  centered('Datum: ' + dateStr, 380, 13, 'normal', slate);

  centered('har genomfört kursen', 440, 13, 'normal', gray);
  centered('"Bli en säkrare förare i trafiken"', 462, 13, 'italic', gray);
  centered('– en skadeförebyggande utbildning av WTW Premium Motor.', 484, 13, 'normal', gray);

  doc.save('Kursintyg - ' + safeName + '.pdf');
}

// Fallback (om jsPDF inte skulle laddas): öppnar intyget och utskriftsdialogen.
function printCertificateFallback(name, company, dateStr, safeName) {
  const win = window.open('', '_blank');
  if (!win) { alert('Kunde inte öppna intyget – tillåt popup-fönster och försök igen.'); return; }
  win.document.write(`<!DOCTYPE html>
<html lang="sv"><head>
<meta charset="UTF-8">
<title>Kursintyg - ${safeName}</title>
<style>
  body{font-family:Georgia,serif;max-width:680px;margin:60px auto;color:#1A1F36;text-align:center;}
  .brand{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#582C83;margin-bottom:32px;}
  h1{font-size:36px;margin:0 0 8px;}
  .sub{font-size:16px;color:#6B7280;margin-bottom:40px;}
  .name{font-size:28px;font-weight:bold;border-bottom:2px solid #582C83;display:inline-block;padding-bottom:4px;margin:16px 0;}
  .details{font-size:15px;line-height:2;color:#374151;margin-top:24px;}
  .statement{font-size:14px;color:#6B7280;margin-top:28px;}
  @media print{body{margin:40px;}}
</style>
</head><body>
<div class="brand">WTW Premium Motor</div>
<h1>Kursintyg</h1>
<div class="sub">Bli en säkrare förare i trafiken</div>
<p>Detta intygar att</p>
<div class="name">${name}</div>
<div class="details">
  Företag: <strong>${company}</strong><br>
  Datum: <strong>${dateStr}</strong>
</div>
<p class="statement">har genomfört kursen<br>
<em>"Bli en säkrare förare i trafiken"</em><br>
– en skadeförebyggande utbildning av WTW Premium Motor.</p>
</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}

// ─── Module side panel ────────────────────────────────────────

document.getElementById('btn-modules').addEventListener('click', openPanel);
document.getElementById('btn-close-panel').addEventListener('click', closePanel);
document.getElementById('panel-overlay').addEventListener('click', closePanel);

function openPanel() {
  renderPanelList();
  document.getElementById('modules-panel').classList.add('open');
  document.getElementById('panel-overlay').classList.add('open');
  document.getElementById('modules-panel').removeAttribute('aria-hidden');
  document.getElementById('panel-overlay').removeAttribute('aria-hidden');
}

function closePanel() {
  document.getElementById('modules-panel').classList.remove('open');
  document.getElementById('panel-overlay').classList.remove('open');
  document.getElementById('modules-panel').setAttribute('aria-hidden', 'true');
  document.getElementById('panel-overlay').setAttribute('aria-hidden', 'true');
}

function renderPanelList() {
  const ul  = document.getElementById('panel-module-list');
  const { m } = STATE.pos;
  ul.innerHTML = '';
  COURSE.forEach((mod, mIdx) => {
    const isActive  = mIdx === m;
    const isDone    = mIdx < m || allModuleStepsDone(mIdx);
    const isLocked  = !DEV_MODE && mIdx > m;   // testläge: alla moduler klickbara
    const li = document.createElement('li');
    li.className = 'panel-module-item' + (isActive ? ' active' : '') + (isLocked ? ' locked' : '');

    const statusIcon = isDone ? '✓' : (isActive ? '▶' : '•');
    const statusClass = isDone ? 'done' : (isActive ? 'active' : 'locked');
    const stepCount = mod.steps.length;
    const doneCount = mod.steps.filter((_, si) => STATE.done.includes(flatIdx(mIdx, si))).length;

    li.innerHTML = `
      <span class="pm-icon">${mIdx + 1}</span>
      <div class="pm-info">
        <div class="pm-title">${mIdx + 1}. ${mod.title}</div>
        <div class="pm-sub">${doneCount}/${stepCount} steg slutförda</div>
      </div>
      <div class="pm-status ${statusClass}">${statusIcon}</div>
    `;

    if (!isLocked) {
      li.addEventListener('click', () => {
        STATE.pos = { m: mIdx, s: 0 };
        saveState();
        closePanel();
        renderCurrentStep();
        renderRoad();
        updateFooter();
      });
    }

    ul.appendChild(li);
  });
}

function allModuleStepsDone(mIdx) {
  return COURSE[mIdx].steps.every((_, si) => STATE.done.includes(flatIdx(mIdx, si)));
}

// ─── Admin view ───────────────────────────────────────────────

const adminLoginForm = document.getElementById('admin-login-form');
if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', e => {
    e.preventDefault();
    const pw = document.getElementById('adm-pw').value;
    if (pw !== ADMIN_PW) { alert('Fel lösenord.'); return; }
    document.getElementById('admin-login').classList.add('hidden');
    const dash = document.getElementById('admin-dashboard');
    dash.classList.remove('hidden');
    renderAdminDashboard(dash);
  });
}

// Register över tillgängliga utbildningar. "motor" är den här sajtens egen,
// avancerade utbildning. Övriga kommer från Utbildningsbyggaren – ett separat
// verktyg med en enklare spelmotor (text/flerval/sant-falskt). De två går inte
// att spela upp i varandras motorer, så byggda utbildningar visas här bara som
// referens med länk vidare, utan kundkoder/statistik (det hanteras i byggaren).
const BUILDER_URL = 'https://jonkening.github.io/utbildningsbyggare/';
const PUBLISHED_TRAININGS_KEY = 'wtw_published_trainings_v1';   // delad lagring, samma origin som byggaren
function loadPublishedTrainings() {
  try { return JSON.parse(localStorage.getItem(PUBLISHED_TRAININGS_KEY)) || []; } catch (_) { return []; }
}
function getTrainings() {
  const builderTrainings = loadPublishedTrainings().map(t => ({
    id: t.id, name: t.name, desc: t.desc, status: 'Från Utbildningsbyggaren', live: false, builder: true
  }));
  return [
    { id: 'motor', name: 'Bli en säkrare förare i trafiken', desc: 'Skadeförebyggande motorutbildning · 9 moduler', status: 'Publicerad', live: true },
    ...builderTrainings
  ];
}
let ADMIN_TRAINING = 'motor';   // vald utbildning i konsolen

function renderAdminDashboard(container) {
  const allSessions = STATE.sessions || [];
  const trainings   = getTrainings();
  const customers   = loadCustomers().filter(c => c.trainingId === ADMIN_TRAINING);
  const training    = trainings.find(t => t.id === ADMIN_TRAINING) || trainings[0];
  const shareUrl    = appBaseUrl();   // en-länk-modell: själva sajten är länken

  // Sessioner för vald utbildning (just nu har vi en utbildning → alla sessioner)
  const sessions = allSessions;
  const attempts = sessions.flatMap(s => s.attempts || []);
  const interactive = attempts.length;
  const correct     = attempts.filter(a => a.correct).length;
  const score       = interactive ? Math.round((correct / interactive) * 100) : 0;
  const avgScore    = sessions.length ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length) : 0;

  // ── Utbildningskort ──
  const trainingCards = trainings.map(t => `
    <div class="train-card ${t.id === ADMIN_TRAINING ? 'active' : ''}" data-train="${t.id}">
      <div class="train-status ${t.live ? 'live' : ''}">${t.status}</div>
      <div class="train-name">${escapeHtml(t.name)}</div>
      <div class="train-desc">${escapeHtml(t.desc)}</div>
      ${t.id === ADMIN_TRAINING ? '<div class="train-selected">✓ Vald</div>' : '<button class="btn btn-secondary btn-sm" data-select-train="' + t.id + '">Välj</button>'}
    </div>`).join('');

  // ── Kundkort (skapade kortkoder) ──
  const custCards = customers.length ? customers.map(c => {
    const n = allSessions.filter(s => (s.code || '').toUpperCase() === c.code.toUpperCase()).length;
    return `
    <div class="cust-card">
      <div class="cust-main">
        <div class="cust-name">${escapeHtml(c.name)}</div>
        <div class="cust-meta">skapad ${new Date(c.createdAt).toLocaleDateString('sv-SE')} · ${n} genomförda</div>
        <div class="cust-code-row">
          <span class="cust-code-badge">${escapeHtml(c.code)}</span>
          <button class="btn btn-secondary btn-sm" data-copy="${escapeHtml(c.code)}">Kopiera kod</button>
        </div>
      </div>
      <div class="cust-actions">
        <button class="btn btn-primary btn-sm" data-xlsx-code="${escapeHtml(c.code)}" data-xlsx-name="${escapeHtml(c.name)}">Statistik (Excel)</button>
        <button class="icon-btn cust-del" data-del="${escapeHtml(c.code)}" title="Ta bort kund">🗑</button>
      </div>
    </div>`;
  }).join('') : '<div class="cust-empty">Inga koder ännu. Skapa en kortkod ovan så dyker den upp här.</div>';

  // ── Genomförda sessioner ──
  const sessionRows = sessions.map(s => `<tr>
    <td>${escapeHtml(s.name)}</td>
    <td>${escapeHtml(s.company || '—')}</td>
    <td>${escapeHtml(s.code || '')}</td>
    <td>${(s.stepsDone || 0)}/${(s.stepsTotal || totalSteps())}</td>
    <td>${s.completedAt ? 'Sant' : 'Falskt'}</td>
    <td>${s.startedAt ? new Date(s.startedAt).toLocaleString('sv-SE') : '—'}</td>
  </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;padding:24px;color:#6B7280;">Inga genomförda sessioner ännu i denna webbläsare.</td></tr>';

  container.innerHTML = `
    <div class="admin-wrap">
      <div class="admin-topbar">
        <div class="admin-brand">
          <div class="logo-mark">W</div>
          <div>
            <div class="admin-title">WTW Admin</div>
            <div class="admin-sub">Utbildningskonsol</div>
          </div>
        </div>
        <button id="adm-lock" class="btn btn-ghost btn-sm">Lås konsolen</button>
      </div>

      <!-- 1. Utbildningar -->
      <div class="admin-section">
        <div class="admin-section-head">
          <h2>Utbildningar</h2>
          <a class="btn btn-primary btn-sm" href="${BUILDER_URL}" target="_blank" rel="noopener">+ Skapa ny utbildning</a>
        </div>
        <div class="train-grid">${trainingCards}</div>
      </div>

      ${training.builder ? `
      <!-- Byggd i Utbildningsbyggaren: annan spelmotor, hanteras där – inga kundkoder/statistik här -->
      <div class="admin-section">
        <div class="admin-section-head">
          <h2>${escapeHtml(training.name)}</h2>
          <span class="admin-ctx">Från Utbildningsbyggaren</span>
        </div>
        <div class="admin-note">
          Den här utbildningen är skapad i Utbildningsbyggaren, ett separat verktyg med en enklare spelmotor (text, flerval, sant/falskt). Den kan inte spelas upp här på samma sätt som "Bli en säkrare förare i trafiken" – öppna den i Utbildningsbyggaren för att redigera, förhandsgranska eller dela den.
        </div>
        <a class="btn btn-primary btn-sm" href="${BUILDER_URL}?course=${encodeURIComponent(training.id)}" target="_blank" rel="noopener">Öppna i Utbildningsbyggaren</a>
      </div>
      ` : `
      <!-- 2. Kunder & koder -->
      <div class="admin-section">
        <div class="admin-section-head">
          <h2>Kunder &amp; koder</h2>
          <span class="admin-ctx">${escapeHtml(training.name)}</span>
        </div>

        <div class="share-link">
          <label>Utbildningens länk – samma för alla kunder</label>
          <div class="cust-link">
            <input type="text" readonly value="${escapeHtml(shareUrl)}">
            <button class="btn btn-secondary btn-sm" data-copy="${escapeHtml(shareUrl)}">Kopiera länk</button>
          </div>
          <div class="cust-hint">Dela den här <strong>enda</strong> länken. Varje kund loggar in med sin egen kortkod nedan. Framtida format med egen domän: <code>wtwgruppen.se/motor-utbildning</code></div>
        </div>

        <form id="cust-form" class="cust-form">
          <input id="cust-name" type="text" placeholder="Kundens namn (t.ex. Volvo Lastvagnar)" autocomplete="off">
          <input id="cust-code" type="text" placeholder="Kortkod (t.ex. VOLVO2026)" autocomplete="off" style="text-transform:uppercase">
          <button class="btn btn-primary" type="submit">Skapa kortkod</button>
        </form>

        <div class="cust-list">${custCards}</div>

        <div class="admin-note">
          ⚠️ En ny kortkod fungerar direkt i den här webbläsaren, men blir giltig på den delade länken för <strong>alla</strong> först när den publicerats i <code>companies.js</code> (tills en backend är på plats).
          <button id="adm-copy-codes" class="btn btn-ghost btn-sm" style="margin-left:8px;">Kopiera koder för publicering</button>
        </div>
      </div>

      <!-- 3. Statistik -->
      <div class="admin-section">
        <div class="admin-section-head">
          <h2>Statistik</h2>
          <div class="admin-actions">
            <button id="adm-xlsx" class="btn btn-primary btn-sm">Ladda ner Excel (alla)</button>
            <button id="adm-clear" class="btn btn-ghost btn-sm">Rensa data</button>
          </div>
        </div>
        <div class="admin-note">⚠️ Statistiken läses från denna webbläsares lokala lagring – för central data från alla kunder krävs en backend (kan kopplas på senare).</div>
        <div class="stat-grid">
          ${statCard('Genomförda sessioner', sessions.length)}
          ${statCard('Snittresultat', avgScore + '%')}
          ${statCard('Frågesvar totalt', interactive)}
          ${statCard('Andel rätt', score + '%')}
        </div>
        <div style="overflow-x:auto;margin-top:6px;">
          <table>
            <thead><tr>
              <th>Namn</th>
              <th>Kund</th>
              <th>Kod</th>
              <th>Steg genomförda</th>
              <th>Slutförd</th>
              <th>Startade</th>
            </tr></thead>
            <tbody>${sessionRows}</tbody>
          </table>
        </div>
      </div>
      `}
    </div>
  `;

  // ── Wiring ──
  container.querySelectorAll('[data-select-train]').forEach(b =>
    b.addEventListener('click', () => { ADMIN_TRAINING = b.dataset.selectTrain; renderAdminDashboard(container); }));

  const custForm = document.getElementById('cust-form');
  if (custForm) custForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('cust-name').value.trim();
    const code = document.getElementById('cust-code').value.trim().toUpperCase();
    if (!name || !code) { alert('Fyll i både kundens namn och en kortkod.'); return; }
    if (!/^[A-ZÅÄÖ0-9-]{3,20}$/.test(code)) { alert('Kortkoden får bara innehålla bokstäver/siffror/bindestreck (3–20 tecken).'); return; }
    if (lookupCompany(code) && !loadCustomers().some(c => c.code.toUpperCase() === code)) {
      alert('Den koden är redan upptagen (t.ex. en baskod). Välj en annan.'); return;
    }
    const list = loadCustomers();
    if (list.some(c => c.code.toUpperCase() === code && c.trainingId === ADMIN_TRAINING)) { alert('Den koden finns redan för den här utbildningen.'); return; }
    list.push({ trainingId: ADMIN_TRAINING, name, code, createdAt: Date.now() });
    saveCustomers(list);
    mergeLocalCustomers();   // gör koden giltig direkt i den här webbläsaren
    renderAdminDashboard(container);
  });

  const copyCodesBtn = document.getElementById('adm-copy-codes');
  if (copyCodesBtn) copyCodesBtn.addEventListener('click', () => {
    if (!customers.length) { alert('Skapa minst en kortkod först.'); return; }
    const block = customersJsBlock(customers);
    const note = '// Klistra in raderna nedan i data/companies.js, i COMPANIES-objektet\n' +
                 '// (efter WTW2026-blocket), så blir koderna giltiga på den delade länken.\n';
    navigator.clipboard?.writeText(block).then(() => {
      const t = copyCodesBtn.textContent; copyCodesBtn.textContent = 'Kopierat ✓';
      setTimeout(() => copyCodesBtn.textContent = t, 1600);
    }).catch(() => prompt('Kopiera och skicka till er utvecklare:', note + block));
  });

  container.querySelectorAll('[data-copy]').forEach(b =>
    b.addEventListener('click', () => {
      const link = b.dataset.copy;
      navigator.clipboard?.writeText(link).then(() => { const t = b.textContent; b.textContent = 'Kopierad ✓'; setTimeout(() => b.textContent = t, 1500); })
        .catch(() => { prompt('Kopiera länken:', link); });
    }));

  container.querySelectorAll('[data-xlsx-code]').forEach(b =>
    b.addEventListener('click', () => {
      const code = b.dataset.xlsxCode, name = b.dataset.xlsxName;
      const sess = allSessions.filter(s => (s.code || '').toUpperCase() === code.toUpperCase());
      exportExcel(sess, 'wtw-statistik-' + code.toLowerCase() + '.xlsx');
    }));

  container.querySelectorAll('[data-del]').forEach(b =>
    b.addEventListener('click', () => {
      if (!confirm('Ta bort den här kunden? (Länken slutar inte fungera, men försvinner från listan.)')) return;
      saveCustomers(loadCustomers().filter(c => !(c.code.toUpperCase() === b.dataset.del.toUpperCase() && c.trainingId === ADMIN_TRAINING)));
      renderAdminDashboard(container);
    }));

  const xlsxBtn = document.getElementById('adm-xlsx');
  if (xlsxBtn) xlsxBtn.addEventListener('click', () => exportExcel(sessions, 'wtw-statistik-alla.xlsx'));
  document.getElementById('adm-lock').addEventListener('click', () => location.href = appBaseUrl());
  const clearBtn = document.getElementById('adm-clear');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    if (!confirm('Rensa all lokal sessionsdata? Detta går inte att ångra.')) return;
    localStorage.removeItem(STORAGE_KEY);
    STATE = defaultState();
    alert('Data rensad.');
    location.reload();
  });
}

function statCard(label, value) {
  return `<div style="background:white;border-radius:10px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.06);">
    <div style="font-size:28px;font-weight:800;color:#582C83;">${value}</div>
    <div style="font-size:13px;color:#6B7280;margin-top:4px;">${label}</div>
  </div>`;
}

function stepLabel(fi) {
  let cum = 0;
  for (let mIdx = 0; mIdx < COURSE.length; mIdx++) {
    const mod = COURSE[mIdx];
    for (let sIdx = 0; sIdx < mod.steps.length; sIdx++) {
      if (cum === fi) return `M${mIdx + 1}S${sIdx + 1} – ${mod.steps[sIdx].heading || mod.steps[sIdx].question || mod.title}`.slice(0, 60);
      cum++;
    }
  }
  return 'Steg ' + fi;
}

// Excel-export (.xlsx) med exakt de kolumner WTW vill skicka till kund:
// Namn, Antal steg genomförda, Startade utbildningen, Slutförd (Sant/Falskt).
function exportExcel(sessions, filename) {
  const XLSX = window.XLSX;
  if (!XLSX) { alert('Excel-biblioteket kunde inte laddas. Kontrollera nätverket och försök igen.'); return; }
  const header = ['Namn', 'Antal steg genomförda', 'Startade utbildningen', 'Slutförd'];
  const rows = (sessions || []).map(s => [
    s.name || '',
    (s.stepsDone != null ? s.stepsDone : ''),
    s.startedAt ? new Date(s.startedAt).toLocaleString('sv-SE') : '',
    s.completedAt ? 'Sant' : 'Falskt'
  ]);
  const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
  ws['!cols'] = [{ wch: 26 }, { wch: 22 }, { wch: 22 }, { wch: 10 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Statistik');
  XLSX.writeFile(wb, filename || 'wtw-statistik.xlsx');
}

// ─── Helper ───────────────────────────────────────────────────

function makeBtn(text, cls) {
  const b = document.createElement('button');
  b.className = cls;
  b.textContent = text;
  return b;
}

// ─── Boot ─────────────────────────────────────────────────────

// Lokalt testläge: liten markör längst ned så det är tydligt att fri
// navigering är på – syns aldrig på den publicerade länken.
if (DEV_MODE) {
  const badge = document.createElement('div');
  badge.id = 'dev-badge';
  badge.textContent = '🔓 Lokalt testläge – fri navigering';
  badge.title = 'Aktivt endast lokalt (file:// eller localhost). På den publicerade länken är navigeringen låst som vanligt.';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(badge));
  if (document.body) document.body.appendChild(badge);
}

loadState();
applyUrlCustomer();     // bakåtkompatibelt: ev. kund från ?kund=
mergeLocalCustomers();  // en-länk-modell: admin-skapade koder giltiga i denna webbläsare
route();
