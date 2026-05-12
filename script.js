/* ===========================================================
   WTW Premium Motor – App logic
   Linear, story-driven e-learning flow.
   Requires COURSE from data/course.js.
   =========================================================== */

'use strict';

const STORAGE_KEY = 'wtw_motor_training_v1';
const ADMIN_PW    = 'wtw-admin';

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
  login: document.getElementById('view-login'),
  app:   document.getElementById('view-app'),
  admin: document.getElementById('view-admin')
};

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
  if (STATE.user) {
    showView('app');
    renderApp();
  } else {
    showView('login');
  }
}

// ─── Login ────────────────────────────────────────────────────

document.getElementById('login-form').addEventListener('submit', e => {
  e.preventDefault();
  const name    = document.getElementById('lf-name').value.trim();
  const company = document.getElementById('lf-company').value.trim();
  const code    = document.getElementById('lf-code').value.trim().toUpperCase();
  if (!name || !company || !code) return;
  STATE.user = { name, company, code, startedAt: Date.now() };
  saveState();
  showView('app');
  renderApp();
});

// ─── Logout ───────────────────────────────────────────────────

document.getElementById('btn-logout').addEventListener('click', () => {
  if (!confirm('Logga ut? Dina framsteg sparas och du kan fortsätta senare.')) return;
  STATE.user = null;
  saveState();
  showView('login');
});

// ─── App render ───────────────────────────────────────────────

function renderApp() {
  const { name } = STATE.user;
  document.getElementById('nav-user').textContent = name;
  renderRoad();
  renderCurrentStep();
  renderPanelList();
  updateFooter();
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

function renderCurrentStep() {
  const { m, s } = STATE.pos;
  if (m >= COURSE.length) { renderCompletion(); return; }
  const mod  = COURSE[m];
  const step = mod.steps[s];
  const main = document.getElementById('main-content');

  main.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'step-card';

  // Card header
  const header = document.createElement('div');
  header.className = 'step-card-header';
  header.innerHTML = `
    <div class="step-module-label">${mod.icon} Modul ${m + 1} – ${mod.title}</div>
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
  return '';
}

function renderStepBody(step, container, mIdx, sIdx) {
  switch (step.type) {
    case 'video':    renderVideo(step, container, mIdx, sIdx); break;
    case 'truefalse': renderTrueFalse(step, container, mIdx, sIdx); break;
    case 'quiz':
    case 'scenario': renderQuiz(step, container, mIdx, sIdx); break;
    case 'dragdrop': renderDragDrop(step, container, mIdx, sIdx); break;
  }
}

// ─── Video step ───────────────────────────────────────────────

function renderVideo(step, container, mIdx, sIdx) {
  const fi = flatIdx(mIdx, sIdx);
  const alreadyDone = STATE.done.includes(fi);

  // Player
  const player = document.createElement('div');
  player.className = 'video-player';
  player.innerHTML = `
    <div class="video-placeholder-text">
      <div class="video-play-btn" aria-label="Spela video">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M7 4L18 11L7 18V4Z" fill="white"/>
        </svg>
      </div>
      <span>Videoplats: ${step.videoSrc}</span>
    </div>
    ${step.duration ? `<div class="video-duration">${step.duration}</div>` : ''}
  `;
  container.appendChild(player);

  // Image suggestion
  if (step.suggestion) {
    const sugg = document.createElement('p');
    sugg.className = 'video-suggestion';
    sugg.textContent = '📷 Bildförslag: ' + step.suggestion;
    container.appendChild(sugg);
  }

  // Manus
  if (step.manus && step.manus.length) {
    const sec = document.createElement('div');
    sec.className = 'manus-section';
    sec.innerHTML = `<div class="manus-label">Manus / berättartext</div>`;
    const ul = document.createElement('ul');
    ul.className = 'manus-list';
    step.manus.forEach((line, i) => {
      const li = document.createElement('li');
      li.textContent = line;
      li.style.animationDelay = (i * 60) + 'ms';
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    container.appendChild(sec);
  }

  // Videos are auto-unlocked: enable Continue right away
  if (!alreadyDone) {
    markDone(mIdx, sIdx);
  }
  enableContinue();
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
    disableTFButtons(btnSant, btnFalskt, step);
    enableContinue();
    return;
  }

  function handleAnswer(userSaid) {
    const isCorrect = userSaid === step.correct;
    recordAttempt(fi, isCorrect);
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
    if (userSaid === true)  btnSant.classList.add(step.correct ? 'selected-correct' : 'selected-wrong');
    else                    btnFalskt.classList.add(step.correct ? 'selected-wrong' : 'selected-correct');
    if (!step.correct)      btnSant.classList.add('reveal-correct');
    else                    btnFalskt.classList.add('reveal-correct');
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

  step.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="option-letter">${letters[i]}</span><span>${opt.text}</span>`;
    btn.dataset.idx = i;
    optWrap.appendChild(btn);
  });
  container.appendChild(optWrap);
  container.appendChild(fbEl);

  if (alreadyDone) {
    revealQuizAnswers(optWrap, step);
    enableContinue();
    return;
  }

  optWrap.addEventListener('click', e => {
    const btn = e.target.closest('.quiz-option');
    if (!btn || btn.disabled) return;
    const i = parseInt(btn.dataset.idx, 10);
    const opt = step.options[i];
    recordAttempt(fi, opt.correct);
    markDone(mIdx, sIdx);
    lockQuizOptions(optWrap, i, step);
    showFeedback(fbEl, opt.correct, opt.fb);
    enableContinue();
  });
}

function lockQuizOptions(wrap, chosen, step) {
  wrap.querySelectorAll('.quiz-option').forEach((btn, i) => {
    btn.disabled = true;
    if (i === chosen) {
      btn.classList.add(step.options[i].correct ? 'correct' : 'wrong');
    } else if (step.options[i].correct) {
      btn.classList.add('reveal');
    }
  });
}

function revealQuizAnswers(wrap, step) {
  wrap.querySelectorAll('.quiz-option').forEach((btn, i) => {
    btn.disabled = true;
    if (step.options[i].correct) btn.classList.add('reveal');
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

  if (alreadyDone) { enableContinue(); return; }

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

// ─── Feedback helper ──────────────────────────────────────────

function showFeedback(el, correct, text) {
  el.className = 'step-feedback ' + (correct ? 'correct' : 'wrong');
  el.innerHTML = `<strong>${correct ? 'Rätt!' : 'Inte helt rätt.'}</strong> ${text}`;
}

// ─── Attempt recording ────────────────────────────────────────

function recordAttempt(fi, correct) {
  STATE.attempts.push({ fi, correct, ts: Date.now() });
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

function disableContinue() {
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
  // Video and already-done interactive steps allow continue immediately
  if (step.type === 'video' || alreadyDone) {
    enableContinue();
  } else {
    disableContinue();
  }

  // Back button visibility
  document.getElementById('btn-back').style.visibility = (m === 0 && s === 0) ? 'hidden' : 'visible';
}

// Continue button
document.getElementById('btn-continue').addEventListener('click', () => {
  const { m, s } = STATE.pos;
  const mod = COURSE[m];
  if (s + 1 < mod.steps.length) {
    STATE.pos = { m, s: s + 1 };
  } else if (m + 1 < COURSE.length) {
    STATE.pos = { m: m + 1, s: 0 };
  } else {
    STATE.pos = { m: COURSE.length, s: 0 }; // signals completion
  }
  saveState();
  renderCurrentStep();
  renderRoad();
  renderPanelList();
  updateFooter();
  document.getElementById('main-content').scrollTop = 0;
  window.scrollTo(0, 0);
});

// Back button
document.getElementById('btn-back').addEventListener('click', () => {
  const { m, s } = STATE.pos;
  if (s > 0) {
    STATE.pos = { m, s: s - 1 };
  } else if (m > 0) {
    const prevMod = COURSE[m - 1];
    STATE.pos = { m: m - 1, s: prevMod.steps.length - 1 };
  }
  saveState();
  renderCurrentStep();
  renderRoad();
  renderPanelList();
  updateFooter();
  window.scrollTo(0, 0);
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
      code: STATE.user.code,
      startedAt: STATE.user.startedAt,
      completedAt: Date.now(),
      score,
      stepsTotal: total,
      stepsDone: STATE.done.length
    });
    saveState();
  }

  main.innerHTML = `
    <div class="completion-wrap">
      <div class="completion-badge">🏆</div>
      <h2>Utbildningen genomförd!</h2>
      <p>
        Grattis, ${STATE.user.name}! Du har slutfört alla ${COURSE.length} moduler i
        "Bli en säkrare förare i trafiken".<br>
        Ditt resultat på frågorna: <strong>${score} %</strong> rätt (${correct} av ${interactive} frågor).
      </p>
      <div class="completion-actions">
        <button class="btn btn-primary" id="btn-print-cert">Skriv ut kursintyg</button>
        <button class="btn btn-ghost" id="btn-restart">Börja om utbildningen</button>
      </div>
    </div>
  `;

  document.getElementById('btn-print-cert').addEventListener('click', printCertificate);
  document.getElementById('btn-restart').addEventListener('click', () => {
    STATE.pos  = { m: 0, s: 0 };
    STATE.done = [];
    STATE.attempts = [];
    saveState();
    renderApp();
  });

  document.getElementById('linear-footer')?.remove();
  document.getElementById('btn-continue').disabled = true;
  document.getElementById('btn-back').style.visibility = 'hidden';
  document.getElementById('road-fill').style.width = '100%';
  document.getElementById('road-car').style.left   = '99%';
  document.getElementById('road-label').textContent = '100% slutfört';
}

// ─── Certificate ──────────────────────────────────────────────

function printCertificate() {
  const { name, company, startedAt } = STATE.user;
  const interactive = STATE.attempts.length;
  const correct     = STATE.attempts.filter(a => a.correct).length;
  const score       = interactive ? Math.round((correct / interactive) * 100) : 100;
  const dateStr     = new Date().toLocaleDateString('sv-SE', { year: 'numeric', month: 'long', day: 'numeric' });

  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html>
<html lang="sv"><head>
<meta charset="UTF-8">
<title>Kursintyg – ${name}</title>
<style>
  body{font-family:Georgia,serif;max-width:680px;margin:60px auto;color:#1A1F36;text-align:center;}
  .brand{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#582C83;margin-bottom:32px;}
  h1{font-size:36px;margin:0 0 8px;}
  .sub{font-size:16px;color:#6B7280;margin-bottom:40px;}
  .name{font-size:28px;font-weight:bold;border-bottom:2px solid #582C83;display:inline-block;padding-bottom:4px;margin:16px 0;}
  .details{font-size:15px;line-height:2;color:#374151;margin-top:24px;}
  .score{font-size:20px;font-weight:bold;color:#582C83;margin:24px 0;}
  .footer{font-size:12px;color:#9CA3AF;margin-top:48px;}
  @media print{body{margin:40px;}}
</style>
</head><body>
<div class="brand">WTW | Willis Premium Motor</div>
<h1>Kursintyg</h1>
<div class="sub">Bli en säkrare förare i trafiken</div>
<p>Detta intygar att</p>
<div class="name">${name}</div>
<div class="details">
  Företag: <strong>${company}</strong><br>
  Datum: <strong>${dateStr}</strong><br>
  Kursens längd: <strong>10 moduler</strong>
</div>
<div class="score">Resultat: ${score} % rätt (${correct}/${interactive} frågor)</div>
<p style="font-size:14px;color:#6B7280;">har genomfört och godkänts i kursen<br>
<em>"Bli en säkrare förare i trafiken"</em><br>
– en skadeförebyggande utbildning av WTW | Willis Premium Motor.</p>
<div class="footer">Intyget är utfärdat ${dateStr} och gäller som bevis på genomförd utbildning.</div>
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
    const isLocked  = mIdx > m;
    const li = document.createElement('li');
    li.className = 'panel-module-item' + (isActive ? ' active' : '') + (isLocked ? ' locked' : '');

    const statusIcon = isDone ? '✓' : (isActive ? '▶' : '•');
    const statusClass = isDone ? 'done' : (isActive ? 'active' : 'locked');
    const stepCount = mod.steps.length;
    const doneCount = mod.steps.filter((_, si) => STATE.done.includes(flatIdx(mIdx, si))).length;

    li.innerHTML = `
      <span class="pm-icon">${mod.icon}</span>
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

function renderAdminDashboard(container) {
  const sessions   = STATE.sessions || [];
  const attempts   = STATE.attempts || [];
  const total      = totalSteps();
  const interactive = attempts.length;
  const correct     = attempts.filter(a => a.correct).length;
  const score       = interactive ? Math.round((correct / interactive) * 100) : 0;

  // Per-step correctness
  const stepMap = {};
  attempts.forEach(a => {
    if (!stepMap[a.fi]) stepMap[a.fi] = { correct: 0, total: 0, label: stepLabel(a.fi) };
    stepMap[a.fi].total++;
    if (a.correct) stepMap[a.fi].correct++;
  });

  const stepRows = Object.entries(stepMap).map(([fi, d]) => {
    const pct = Math.round((d.correct / d.total) * 100);
    return `<tr>
      <td>${d.label}</td>
      <td>${d.total}</td>
      <td>${d.correct}</td>
      <td>${pct}%</td>
    </tr>`;
  }).join('');

  const sessionRows = sessions.map(s => `<tr>
    <td>${s.name}</td>
    <td>${s.company}</td>
    <td>${new Date(s.completedAt).toLocaleString('sv-SE')}</td>
    <td>${s.score}%</td>
  </tr>`).join('') || '<tr><td colspan="4">Inga genomförda sessioner ännu.</td></tr>';

  container.innerHTML = `
    <div style="max-width:900px;margin:0 auto;padding:40px 24px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:32px;">
        <div class="logo-mark">W</div>
        <div>
          <strong style="font-size:18px;">Admin – WTW Premium Motor</strong>
          <div style="font-size:13px;color:#6B7280;">Statistik sparad lokalt i webbläsaren</div>
        </div>
        <button id="adm-csv" class="btn btn-primary" style="margin-left:auto;">Exportera CSV</button>
        <button id="adm-clear" class="btn btn-ghost" style="margin-left:8px;">Rensa data</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;margin-bottom:32px;">
        ${statCard('Genomförda sessioner', sessions.length)}
        ${statCard('Interaktiva frågor', interactive)}
        ${statCard('Andel rätt', score + '%')}
        ${statCard('Steg i kursen', total)}
      </div>

      <h3 style="margin-bottom:12px;">Genomförda sessioner</h3>
      <div style="overflow-x:auto;margin-bottom:32px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead><tr style="background:#F4F5F8;text-align:left;">
            <th style="padding:10px 12px;">Namn</th>
            <th style="padding:10px 12px;">Företag</th>
            <th style="padding:10px 12px;">Slutförd</th>
            <th style="padding:10px 12px;">Resultat</th>
          </tr></thead>
          <tbody>${sessionRows}</tbody>
        </table>
      </div>

      <h3 style="margin-bottom:12px;">Frågeanalys (aktuell session)</h3>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead><tr style="background:#F4F5F8;text-align:left;">
            <th style="padding:10px 12px;">Steg</th>
            <th style="padding:10px 12px;">Försök</th>
            <th style="padding:10px 12px;">Rätt</th>
            <th style="padding:10px 12px;">Andel rätt</th>
          </tr></thead>
          <tbody>${stepRows || '<tr><td colspan="4">Inga frågesvar ännu.</td></tr>'}</tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('adm-csv').addEventListener('click', exportCSV);
  document.getElementById('adm-clear').addEventListener('click', () => {
    if (!confirm('Rensa all lokal data? Detta går inte att ångra.')) return;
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

function exportCSV() {
  const sessions = STATE.sessions || [];
  const rows = [['Namn', 'Företag', 'Kod', 'Startad', 'Slutförd', 'Resultat']];
  sessions.forEach(s => {
    rows.push([
      s.name, s.company, s.code,
      new Date(s.startedAt).toLocaleString('sv-SE'),
      new Date(s.completedAt).toLocaleString('sv-SE'),
      s.score + '%'
    ]);
  });
  const csv  = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'wtw-statistik.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Helper ───────────────────────────────────────────────────

function makeBtn(text, cls) {
  const b = document.createElement('button');
  b.className = cls;
  b.textContent = text;
  return b;
}

// ─── Boot ─────────────────────────────────────────────────────

loadState();
route();
