/* ===========================================================
   App – state, routing, rendering
   Förutsätter att COURSE är definierad via data/course.js
   =========================================================== */

const STORAGE_KEY = 'wtw_motor_training_v1';

const defaultState = () => ({
  user: null,
  moduleProgress: {},
  attempts: [],
  sessions: []
});

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed);
  } catch (e) {
    return defaultState();
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ===========================================================
   Narration (Web Speech API)
   =========================================================== */

const synth = window.speechSynthesis;
let availableVoices = [];

function loadVoices() {
  if (synth) availableVoices = synth.getVoices();
}
loadVoices();
if (synth && synth.onvoiceschanged !== undefined) {
  synth.onvoiceschanged = loadVoices;
}

function getSwedishVoice() {
  if (!availableVoices.length) availableVoices = synth ? synth.getVoices() : [];
  return availableVoices.find(v => v.lang === 'sv-SE')
      || availableVoices.find(v => v.lang && v.lang.startsWith('sv'))
      || availableVoices.find(v => v.default)
      || availableVoices[0]
      || null;
}

function stopAllNarration() {
  if (synth) synth.cancel();
}

/* ===========================================================
   HTML helpers
   =========================================================== */

function htmlAttr(s) {
  return String(s ?? '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function renderHero(hero) {
  if (!hero) return '';
  const isVideo = hero.type === 'video';
  const icon = isVideo ? '🎬' : '🖼️';
  const label = isVideo ? 'Video att lägga till' : 'Bild att lägga till';
  const mediaTag = isVideo
    ? `<video src="${htmlAttr(hero.src)}" controls preload="metadata" ${hero.poster ? `poster="${htmlAttr(hero.poster)}"` : ''}
         onloadeddata="this.previousElementSibling.style.display='none'"
         onerror="this.style.display='none'"></video>`
    : `<img src="${htmlAttr(hero.src)}" alt="${htmlAttr(hero.alt || '')}"
         onload="this.previousElementSibling.style.display='none'"
         onerror="this.style.display='none'">`;
  return `<div class="lesson-hero">
      <div class="media-placeholder">
        <div class="ph-icon">${icon}</div>
        <div class="ph-label">${label}</div>
        <div class="ph-path">${htmlAttr(hero.src)}</div>
        ${hero.suggestion ? `<div class="ph-hint">${htmlAttr(hero.suggestion)}</div>` : ''}
      </div>
      ${mediaTag}
      ${hero.caption ? `<div class="media-caption">${htmlAttr(hero.caption)}</div>` : ''}
    </div>`;
}

function renderNarrationPlayer(narrationText, label) {
  if (!narrationText) return '';
  const lbl = label || '🔊 Lyssna på avsnittet';
  return `<div class="narration-player" data-text="${htmlAttr(narrationText)}">
    <button class="np-btn primary" data-action="play" title="Spela upp">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
    </button>
    <button class="np-btn" data-action="stop" title="Stoppa">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12"/></svg>
    </button>
    <div class="np-info">
      <div class="label">${htmlAttr(lbl)}</div>
      <div class="status">Klicka på play för att starta uppläsning</div>
      <div class="np-progress"><div></div></div>
    </div>
    <select class="np-speed" title="Uppläsningshastighet">
      <option value="0.85">0.85x</option>
      <option value="1" selected>1.0x</option>
      <option value="1.15">1.15x</option>
      <option value="1.3">1.3x</option>
    </select>
  </div>`;
}

function renderTakeaways(items) {
  return `<div class="takeaway-box">
    <h3>★ Att ta med sig</h3>
    <ul>${items.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>`;
}

function renderTranscript(transcriptHtml) {
  return `<button class="transcript-toggle" data-transcript-toggle>
    <span class="arrow">▶</span> Visa transkript
  </button>
  <div class="video-transcript" data-transcript hidden>${transcriptHtml}</div>`;
}

function attachNarrationHandlers() {
  document.querySelectorAll('.narration-player').forEach(player => {
    if (player._wired) return;
    player._wired = true;
    const text = player.dataset.text;
    const playBtn = player.querySelector('[data-action="play"]');
    const stopBtn = player.querySelector('[data-action="stop"]');
    const status = player.querySelector('.status');
    const progress = player.querySelector('.np-progress > div');
    const speedSel = player.querySelector('.np-speed');
    let utterance = null;
    let isPlaying = false;
    let isPaused = false;
    let startTime = 0;
    let totalDuration = 0;
    let progressTimer = null;

    function setIcon(playing) {
      playBtn.innerHTML = playing
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
    }

    function tickProgress() {
      if (!isPlaying) return;
      const elapsed = Date.now() - startTime;
      const pct = Math.min(98, (elapsed / totalDuration) * 100);
      progress.style.width = pct + '%';
      progressTimer = requestAnimationFrame(tickProgress);
    }

    function play() {
      if (!synth) {
        status.textContent = 'Talsyntes stöds inte i denna webbläsare.';
        return;
      }
      if (isPaused && utterance) {
        synth.resume();
        isPaused = false;
        isPlaying = true;
        setIcon(true);
        status.textContent = 'Spelar upp…';
        startTime = Date.now() - (parseFloat(progress.style.width) || 0) * totalDuration / 100;
        tickProgress();
        return;
      }
      synth.cancel();
      utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'sv-SE';
      utterance.rate = parseFloat(speedSel.value);
      utterance.pitch = 1;
      const voice = getSwedishVoice();
      if (voice) utterance.voice = voice;
      totalDuration = (text.length / (13 * utterance.rate)) * 1000;
      startTime = Date.now();
      utterance.onstart = () => {
        isPlaying = true; isPaused = false;
        setIcon(true);
        status.textContent = 'Spelar upp…';
        tickProgress();
      };
      utterance.onend = () => {
        isPlaying = false; isPaused = false;
        setIcon(false);
        status.textContent = 'Klar – klicka för att spela igen';
        progress.style.width = '100%';
        if (progressTimer) cancelAnimationFrame(progressTimer);
      };
      utterance.onerror = () => {
        isPlaying = false; isPaused = false;
        setIcon(false);
        status.textContent = 'Uppläsning misslyckades. Försök i Chrome eller Edge.';
        if (progressTimer) cancelAnimationFrame(progressTimer);
      };
      synth.speak(utterance);
      setTimeout(() => {
        if (!isPlaying && synth.speaking) {
          isPlaying = true;
          setIcon(true);
          status.textContent = 'Spelar upp…';
          startTime = Date.now();
          tickProgress();
        }
      }, 250);
    }

    function pause() {
      if (synth && isPlaying) {
        synth.pause();
        isPaused = true;
        isPlaying = false;
        setIcon(false);
        status.textContent = 'Pausad – klicka för att fortsätta';
        if (progressTimer) cancelAnimationFrame(progressTimer);
      }
    }

    function stop() {
      if (synth) synth.cancel();
      isPlaying = false; isPaused = false;
      setIcon(false);
      status.textContent = 'Stoppad';
      progress.style.width = '0%';
      if (progressTimer) cancelAnimationFrame(progressTimer);
    }

    playBtn.addEventListener('click', () => { if (isPlaying) pause(); else play(); });
    stopBtn.addEventListener('click', stop);
    speedSel.addEventListener('change', () => {
      if (isPlaying || isPaused) { stop(); play(); }
    });
  });
}

function attachTranscriptToggle() {
  document.querySelectorAll('[data-transcript-toggle]').forEach(btn => {
    if (btn._wired) return;
    btn._wired = true;
    const target = btn.parentElement.querySelector('[data-transcript]');
    btn.addEventListener('click', () => {
      const isOpen = !target.hidden;
      if (isOpen) {
        target.hidden = true;
        btn.classList.remove('open');
        btn.firstElementChild.nextSibling.textContent = ' Visa transkript';
      } else {
        target.hidden = false;
        btn.classList.add('open');
        btn.firstElementChild.nextSibling.textContent = ' Dölj transkript';
      }
    });
  });
}

/* ===========================================================
   Routing
   =========================================================== */

function init() {
  const params = new URLSearchParams(location.search);
  if (params.get('admin') === '1') {
    showAdmin();
    return;
  }
  if (state.user) {
    showApp();
    renderOverview();
  } else {
    showLogin();
  }
}

function showLogin() {
  document.getElementById('view-login').classList.remove('hidden');
  document.getElementById('view-app').classList.add('hidden');
  document.getElementById('view-admin').classList.add('hidden');
}
function showApp() {
  document.getElementById('view-login').classList.add('hidden');
  document.getElementById('view-app').classList.remove('hidden');
  document.getElementById('view-admin').classList.add('hidden');
  document.getElementById('user-greeting').textContent = state.user.name + ' – ' + state.user.company;
  buildSidebar();
  updateProgressMeter();
}
function showAdmin() {
  document.getElementById('view-login').classList.add('hidden');
  document.getElementById('view-app').classList.add('hidden');
  document.getElementById('view-admin').classList.remove('hidden');
}

/* ===========================================================
   Login / logout
   =========================================================== */

document.getElementById('login-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('lf-name').value.trim();
  const company = document.getElementById('lf-company').value.trim();
  const code = document.getElementById('lf-code').value.trim();
  if (!name || !company || !code) return;
  state.user = { name, company, code };
  state.sessions.push({
    user: name, company, code,
    startedAt: new Date().toISOString(),
    completedAt: null,
    score: null
  });
  saveState();
  showApp();
  renderOverview();
});

document.getElementById('btn-logout').addEventListener('click', () => {
  state.user = null;
  saveState();
  showLogin();
});

/* ===========================================================
   Admin login
   =========================================================== */

document.getElementById('admin-login-form').addEventListener('submit', e => {
  e.preventDefault();
  const pw = document.getElementById('adm-pw').value;
  if (pw === 'wtw-admin') {
    document.getElementById('admin-login').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.remove('hidden');
    renderAdmin();
  } else {
    alert('Fel lösenord');
  }
});

/* ===========================================================
   Sidebar + overview
   =========================================================== */

function buildSidebar() {
  const list = document.getElementById('module-list');
  list.innerHTML = '';
  COURSE.forEach((m, idx) => {
    const li = document.createElement('li');
    li.className = 'module-item';
    const prog = state.moduleProgress[m.id];
    if (prog && prog.completed) li.classList.add('completed');
    li.innerHTML = `
      <span class="check">${prog && prog.completed ? '✓' : (idx + 1)}</span>
      <span>${m.title}</span>
    `;
    li.addEventListener('click', () => renderModule(m.id, prog ? prog.stepIndex : 0));
    list.appendChild(li);
  });

  const liHome = document.createElement('li');
  liHome.className = 'module-item';
  liHome.style.marginTop = '12px';
  liHome.innerHTML = `<span class="check" style="background:rgba(255,255,255,.1); border-color:rgba(255,255,255,.1)">⌂</span><span>Översikt</span>`;
  liHome.addEventListener('click', renderOverview);
  list.insertBefore(liHome, list.firstChild);
}

function updateSidebarActive(moduleId) {
  document.querySelectorAll('.module-item').forEach(el => el.classList.remove('active'));
  const idx = COURSE.findIndex(m => m.id === moduleId);
  if (idx >= 0) {
    const items = document.querySelectorAll('#module-list .module-item');
    if (items[idx + 1]) items[idx + 1].classList.add('active');
  }
}

function updateProgressMeter() {
  const total = COURSE.length;
  const done = COURSE.filter(m => state.moduleProgress[m.id]?.completed).length;
  const pct = Math.round((done / total) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = pct + '% slutfört';
  document.getElementById('progress-count').textContent = done + ' / ' + total;
}

function renderOverview() {
  stopAllNarration();
  updateSidebarActive(null);
  const main = document.getElementById('main-content');
  const total = COURSE.length;
  const done = COURSE.filter(m => state.moduleProgress[m.id]?.completed).length;

  main.innerHTML = `
    <div class="topbar">
      <div class="crumbs">Onlineutbildning · Trafiksäkerhet</div>
    </div>
    <h1 class="page-title">Bli en säkrare förare i trafiken</h1>
    <p class="page-subtitle">
      En interaktiv skadeförebyggande utbildning från WTW | Willis – framtagen för dig som hanterar fordon i en yrkesroll.
      Klicka på en modul för att börja.
    </p>
    <div class="module-grid" id="overview-grid"></div>
    ${done === total ? `
      <div style="margin-top:32px; text-align:center;">
        <button class="btn btn-primary btn-lg" id="btn-go-complete">Visa kursintyg</button>
      </div>
    ` : ''}
  `;

  const grid = document.getElementById('overview-grid');
  COURSE.forEach((m, idx) => {
    const prog = state.moduleProgress[m.id];
    const card = document.createElement('div');
    card.className = 'module-card' + (prog?.completed ? ' completed' : '');
    card.innerHTML = `
      <div class="module-card-cover">
        <span style="font-size:46px">${m.icon}</span>
      </div>
      <div class="module-card-body">
        <div class="module-card-eyebrow">Modul ${idx+1}</div>
        <h3>${m.title}</h3>
        <p>${m.summary}</p>
        <div class="module-card-foot">
          <span>${m.steps.length} avsnitt</span>
          ${prog?.completed
            ? '<span class="badge success">✓ Slutförd</span>'
            : prog
              ? '<span class="badge warning">Påbörjad</span>'
              : '<span class="badge">Ej påbörjad</span>'}
        </div>
      </div>
    `;
    card.addEventListener('click', () => renderModule(m.id, prog ? prog.stepIndex : 0));
    grid.appendChild(card);
  });

  if (done === total) {
    document.getElementById('btn-go-complete').addEventListener('click', renderCompletion);
  }
}

/* ===========================================================
   Module step rendering
   =========================================================== */

function renderModule(moduleId, stepIndex = 0) {
  stopAllNarration();
  const m = COURSE.find(x => x.id === moduleId);
  if (!m) return;
  if (stepIndex >= m.steps.length) {
    state.moduleProgress[moduleId] = {
      stepIndex: m.steps.length - 1,
      completed: true,
      answers: state.moduleProgress[moduleId]?.answers || {}
    };
    saveState();
    buildSidebar();
    updateProgressMeter();
    const allDone = COURSE.every(mm => state.moduleProgress[mm.id]?.completed);
    if (allDone) renderCompletion();
    else renderOverview();
    return;
  }

  if (!state.moduleProgress[moduleId]) state.moduleProgress[moduleId] = { stepIndex: 0, completed: false, answers: {} };
  state.moduleProgress[moduleId].stepIndex = stepIndex;
  saveState();
  updateSidebarActive(moduleId);

  const step = m.steps[stepIndex];
  const main = document.getElementById('main-content');
  const moduleIdx = COURSE.findIndex(x => x.id === moduleId);

  let body = `
    <div class="topbar">
      <div class="crumbs">
        <a id="crumb-home">Översikt</a> ·
        <span>Modul ${moduleIdx+1}: ${m.title}</span>
      </div>
    </div>
    <div class="content-card">
      <div class="step-progress">
        ${m.steps.map((_, i) => `<div class="step-pip ${i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''}"></div>`).join('')}
      </div>
      <div class="step-info">Avsnitt ${stepIndex+1} av ${m.steps.length}</div>
  `;

  if (step.type === 'intro') {
    body += `<h2>${step.heading}</h2>${step.body}`;
  } else if (step.type === 'lesson') {
    body += `<h2>${step.heading}</h2>`;
    if (step.hero) body += renderHero(step.hero);
    if (step.narration) body += renderNarrationPlayer(step.narration);
    if (step.body) body += step.body;
    if (step.takeaways && step.takeaways.length) body += renderTakeaways(step.takeaways);
  } else if (step.type === 'video') {
    body += `<h2>${step.heading}</h2>`;
    if (step.video) body += renderHero({ type: 'video', src: step.video.src, poster: step.video.poster, suggestion: step.video.suggestion });
    if (step.narration) body += renderNarrationPlayer(step.narration, 'Lyssna på berättarröst');
    if (step.transcript) body += renderTranscript(step.transcript);
  } else if (step.type === 'quiz') {
    body += `
      <h2>Kontrollfråga</h2>
      <div class="quiz-question">${step.question}</div>
      <div class="quiz-options" id="quiz-options"></div>
      <div id="quiz-feedback"></div>
    `;
  } else if (step.type === 'dragdrop') {
    body += `
      <h2>Interaktiv övning</h2>
      <p style="color:var(--wtw-text-muted); margin-top:0">${step.instruction}</p>
      <div id="dd-host"></div>
      <div id="dd-feedback"></div>
    `;
  } else if (step.type === 'scenario') {
    body += `
      <h2>${step.title}</h2>
      <p style="color:var(--wtw-text-muted); margin-top:0">${step.intro}</p>
      <div class="scenario-stage" id="scn-stage"></div>
      <div class="quiz-question">${step.question}</div>
      <div class="scenario-actions" id="scn-actions"></div>
      <div id="scn-feedback"></div>
    `;
  }

  body += `
      <div class="nav-row">
        <button class="btn btn-secondary" id="btn-prev" ${stepIndex === 0 ? 'disabled' : ''}>← Föregående</button>
        <button class="btn btn-primary" id="btn-next">${stepIndex === m.steps.length - 1 ? 'Slutför modul →' : 'Nästa →'}</button>
      </div>
    </div>
  `;

  main.innerHTML = body;

  document.getElementById('crumb-home').addEventListener('click', renderOverview);

  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');

  prevBtn.addEventListener('click', () => renderModule(moduleId, stepIndex - 1));

  const setNextEnabled = (enabled) => {
    nextBtn.disabled = !enabled;
    if (enabled) nextBtn.classList.add('btn-primary');
  };

  if (step.type === 'intro' || step.type === 'lesson' || step.type === 'video') {
    nextBtn.addEventListener('click', () => renderModule(moduleId, stepIndex + 1));
    attachNarrationHandlers();
    attachTranscriptToggle();
  } else if (step.type === 'quiz') {
    setNextEnabled(false);
    setupQuiz(moduleId, stepIndex, step, () => setNextEnabled(true));
    nextBtn.addEventListener('click', () => renderModule(moduleId, stepIndex + 1));
  } else if (step.type === 'dragdrop') {
    setNextEnabled(false);
    setupDragDrop(moduleId, stepIndex, step, () => setNextEnabled(true));
    nextBtn.addEventListener('click', () => renderModule(moduleId, stepIndex + 1));
  } else if (step.type === 'scenario') {
    setNextEnabled(false);
    setupScenario(moduleId, stepIndex, step, () => setNextEnabled(true));
    nextBtn.addEventListener('click', () => renderModule(moduleId, stepIndex + 1));
  }

  scrollToTop();
}

function scrollToTop() {
  document.getElementById('main-content').scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}

/* ===========================================================
   Quiz
   =========================================================== */

function setupQuiz(moduleId, stepIndex, step, onAnswered) {
  const host = document.getElementById('quiz-options');
  const fb = document.getElementById('quiz-feedback');

  step.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `
      <span class="marker">${String.fromCharCode(65 + i)}</span>
      <span>${opt.text}</span>
    `;
    btn.addEventListener('click', () => answerQuiz(i));
    host.appendChild(btn);
  });

  function answerQuiz(idx) {
    const opts = host.querySelectorAll('.quiz-option');
    opts.forEach((o, i) => {
      o.classList.add('disabled');
      o.style.pointerEvents = 'none';
      if (i === idx) {
        o.classList.add(step.options[i].correct ? 'correct' : 'wrong');
      } else if (step.options[i].correct) {
        o.classList.add('correct');
      }
    });
    const correct = step.options[idx].correct;
    fb.innerHTML = `
      <div class="feedback-box ${correct ? 'correct' : 'wrong'}">
        <div class="fb-title">${correct ? '✓ Rätt svar' : '✗ Inte riktigt'}</div>
        ${step.options[idx].fb}
      </div>
    `;
    if (!state.moduleProgress[moduleId]) state.moduleProgress[moduleId] = { stepIndex, completed: false, answers: {} };
    state.moduleProgress[moduleId].answers[stepIndex] = idx;
    state.attempts.push({
      user: state.user.name,
      company: state.user.company,
      ts: new Date().toISOString(),
      moduleId, stepIndex,
      question: step.question,
      optionIndex: idx,
      optionText: step.options[idx].text,
      correct
    });
    saveState();
    onAnswered();
  }
}

/* ===========================================================
   Drag & drop
   =========================================================== */

function setupDragDrop(moduleId, stepIndex, step, onAnswered) {
  const host = document.getElementById('dd-host');
  const fb = document.getElementById('dd-feedback');

  host.innerHTML = `
    <div class="drop-zone drag-pool" data-zone="pool" style="margin-bottom:14px">
      <div class="dd-title">Att placera</div>
      <div class="dd-items" data-zone="pool" style="display:flex; flex-wrap:wrap; gap:8px;"></div>
    </div>
    <div class="dragdrop-wrap" id="dd-zones"></div>
    <div style="margin-top:14px; display:flex; justify-content:flex-end; gap:8px;">
      <button class="btn btn-secondary" id="dd-reset">Nollställ</button>
      <button class="btn btn-primary" id="dd-check">Kontrollera</button>
    </div>
  `;
  const zonesHost = document.getElementById('dd-zones');
  step.zones.forEach(z => {
    const zEl = document.createElement('div');
    zEl.className = 'drop-zone';
    zEl.dataset.zone = z.id;
    zEl.innerHTML = `<div class="dd-title">${z.label}</div><div class="dd-items" data-zone="${z.id}"></div>`;
    zonesHost.appendChild(zEl);
  });

  let placement = {};
  step.items.forEach(it => placement[it.id] = 'pool');

  function render() {
    document.querySelectorAll('.dd-items').forEach(el => el.innerHTML = '');
    step.items.forEach(it => {
      const zone = placement[it.id];
      const target = document.querySelector(`.dd-items[data-zone="${zone}"]`);
      const el = document.createElement('div');
      el.className = 'drag-item';
      el.draggable = true;
      el.dataset.id = it.id;
      el.textContent = it.label;
      el.addEventListener('dragstart', e => {
        el.classList.add('dragging');
        e.dataTransfer.setData('text/plain', it.id);
        e.dataTransfer.effectAllowed = 'move';
      });
      el.addEventListener('dragend', () => el.classList.remove('dragging'));
      target.appendChild(el);
    });
  }

  document.querySelectorAll('.drop-zone').forEach(zone => {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      placement[id] = zone.dataset.zone;
      render();
    });
  });

  document.getElementById('dd-reset').addEventListener('click', () => {
    step.items.forEach(it => placement[it.id] = 'pool');
    fb.innerHTML = '';
    render();
  });

  document.getElementById('dd-check').addEventListener('click', () => {
    let placedCount = 0;
    let correctCount = 0;
    const total = step.items.length;
    document.querySelectorAll('.drag-item').forEach(el => {
      el.classList.remove('matched-correct', 'matched-wrong');
      const id = el.dataset.id;
      const item = step.items.find(i => i.id === id);
      if (placement[id] !== 'pool') {
        placedCount++;
        if (placement[id] === item.correct) {
          el.classList.add('matched-correct');
          correctCount++;
        } else {
          el.classList.add('matched-wrong');
        }
      }
    });
    if (placedCount < total) {
      fb.innerHTML = `<div class="feedback-box">Du har inte placerat alla objekt än. Försök placera samtliga ${total} alternativ i en av zonerna.</div>`;
      return;
    }
    const allCorrect = correctCount === total;
    fb.innerHTML = `
      <div class="feedback-box ${allCorrect ? 'correct' : 'wrong'}">
        <div class="fb-title">${allCorrect ? '✓ Allt rätt!' : `${correctCount} av ${total} rätt`}</div>
        ${allCorrect ? step.successFb : 'Försök igen – tänk på vad som verkligen ger ett konkret skydd eller en mätbar effekt.'}
      </div>
    `;
    state.attempts.push({
      user: state.user.name,
      company: state.user.company,
      ts: new Date().toISOString(),
      moduleId, stepIndex,
      question: '[Drag-och-släpp] ' + step.instruction,
      optionIndex: -1,
      optionText: `${correctCount}/${total} rätt`,
      correct: allCorrect
    });
    saveState();
    onAnswered();
  });

  render();
}

/* ===========================================================
   Scenario – animated decision
   =========================================================== */

function setupScenario(moduleId, stepIndex, step, onAnswered) {
  const stage = document.getElementById('scn-stage');
  const actions = document.getElementById('scn-actions');
  const fb = document.getElementById('scn-feedback');

  stage.innerHTML = `
    <div class="scn-road"></div>
    <div class="scn-tree" style="left:8%; bottom:78px">
      <svg viewBox="0 0 32 50" width="32" height="50">
        <rect x="13" y="32" width="6" height="18" fill="#5C3A21"/>
        <ellipse cx="16" cy="22" rx="16" ry="22" fill="#2E7D32"/>
      </svg>
    </div>
    <div class="scn-tree" style="right:50%; bottom:78px; opacity:.7; transform:scale(.85)">
      <svg viewBox="0 0 32 50" width="32" height="50">
        <rect x="13" y="32" width="6" height="18" fill="#5C3A21"/>
        <ellipse cx="16" cy="22" rx="16" ry="22" fill="#388E3C"/>
      </svg>
    </div>
    <div class="scn-deer" id="scn-deer">
      <svg viewBox="0 0 50 50" width="50" height="50">
        <ellipse cx="25" cy="34" rx="14" ry="9" fill="#8B5A2B"/>
        <rect x="15" y="36" width="3" height="11" fill="#6B3F1A"/>
        <rect x="22" y="36" width="3" height="11" fill="#6B3F1A"/>
        <rect x="28" y="36" width="3" height="11" fill="#6B3F1A"/>
        <rect x="35" y="36" width="3" height="11" fill="#6B3F1A"/>
        <ellipse cx="40" cy="22" rx="6" ry="7" fill="#8B5A2B"/>
        <path d="M37 16 L34 8 M43 16 L46 8 M40 14 L40 6" stroke="#3E2412" stroke-width="1.5" fill="none"/>
        <circle cx="42" cy="20" r="1" fill="black"/>
      </svg>
    </div>
    <div class="scn-car" id="scn-car">
      <svg viewBox="0 0 70 30" width="70" height="30">
        <rect x="5" y="14" width="60" height="11" rx="3" fill="#582C83"/>
        <path d="M14 14 L20 6 L46 6 L52 14 Z" fill="#7B3FA8"/>
        <rect x="20" y="8" width="13" height="6" fill="#B6E0F2" opacity=".8"/>
        <rect x="34" y="8" width="13" height="6" fill="#B6E0F2" opacity=".8"/>
        <circle cx="17" cy="26" r="4" fill="#1A1F36"/>
        <circle cx="53" cy="26" r="4" fill="#1A1F36"/>
        <circle cx="63" cy="18" r="2" fill="#FFEEAA"/>
      </svg>
    </div>
    <div class="scn-prompt" id="scn-prompt">Bilen kör 70 km/h på landsvägen...</div>
  `;

  const car = document.getElementById('scn-car');
  setTimeout(() => car.style.left = '40%', 200);
  setTimeout(() => {
    document.getElementById('scn-deer').classList.add('appear');
    document.getElementById('scn-prompt').textContent = '⚠️ En älg på vägen!';
  }, 1300);

  step.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'scenario-btn';
    btn.textContent = opt.text;
    btn.addEventListener('click', () => answerScenario(i));
    actions.appendChild(btn);
  });

  function answerScenario(idx) {
    const btns = actions.querySelectorAll('.scenario-btn');
    btns.forEach((b, i) => {
      b.disabled = true;
      b.classList.add('disabled');
      if (i === idx) b.classList.add(step.options[i].correct ? 'correct' : 'wrong');
      else if (step.options[i].correct) b.classList.add('correct');
    });
    const correct = step.options[idx].correct;

    if (correct) {
      car.style.transition = 'left 1.4s ease-out';
      car.style.left = '52%';
    } else {
      car.style.transition = 'left .4s, transform .4s';
      car.style.transform = 'rotate(-12deg) translateY(-6px)';
      car.style.left = '60%';
    }

    document.getElementById('scn-prompt').textContent = correct ? '✓ Bilen stannar kontrollerat' : '✗ Föraren tappar kontrollen';

    fb.innerHTML = `
      <div class="feedback-box ${correct ? 'correct' : 'wrong'}">
        <div class="fb-title">${correct ? '✓ Bra val' : '✗ Inte optimalt'}</div>
        ${step.options[idx].fb}
      </div>
    `;
    state.attempts.push({
      user: state.user.name,
      company: state.user.company,
      ts: new Date().toISOString(),
      moduleId, stepIndex,
      question: '[Scenario] ' + step.title + ' – ' + step.question,
      optionIndex: idx,
      optionText: step.options[idx].text,
      correct
    });
    if (!state.moduleProgress[moduleId]) state.moduleProgress[moduleId] = { stepIndex, completed: false, answers: {} };
    state.moduleProgress[moduleId].answers[stepIndex] = idx;
    saveState();
    onAnswered();
  }
}

/* ===========================================================
   Completion + certificate
   =========================================================== */

function renderCompletion() {
  stopAllNarration();
  const session = [...state.sessions].reverse().find(s => s.user === state.user.name && s.completedAt === null);
  if (session) {
    session.completedAt = new Date().toISOString();
    const myAttempts = state.attempts.filter(a => a.user === state.user.name);
    const correct = myAttempts.filter(a => a.correct).length;
    session.score = myAttempts.length > 0 ? Math.round((correct / myAttempts.length) * 100) : 0;
    saveState();
  }

  const myAttempts = state.attempts.filter(a => a.user === state.user.name);
  const correct = myAttempts.filter(a => a.correct).length;
  const total = myAttempts.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  document.getElementById('main-content').innerHTML = `
    <div class="complete-card">
      <div class="check-bubble">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <h1>Grattis, ${state.user.name.split(' ')[0]}!</h1>
      <p>Du har slutfört utbildningen <strong>"Bli en säkrare förare i trafiken"</strong>.<br>Bra jobbat – och tack för att du bidrar till en säkrare trafikmiljö.</p>
      <div class="score-pill">⭐ Resultat: ${correct} av ${total} rätt (${pct}%)</div>
      <div style="margin-top:14px; color:var(--wtw-text-muted); font-size:14px;">Vad vill du göra nu?</div>
      <div class="next-actions">
        <div class="next-action" id="na-cert">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
          <div class="label">Visa kursintyg</div>
        </div>
        <div class="next-action" id="na-overview">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12l2-2m0 0l7-7 7 7m-9 2v8m4-8v8"/></svg>
          <div class="label">Tillbaka till översikt</div>
        </div>
        <div class="next-action" id="na-restart">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          <div class="label">Starta om utbildningen</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('na-cert').addEventListener('click', renderCertificate);
  document.getElementById('na-overview').addEventListener('click', renderOverview);
  document.getElementById('na-restart').addEventListener('click', () => {
    if (confirm('Detta nollställer dina framsteg. Fortsätta?')) {
      state.moduleProgress = {};
      saveState();
      buildSidebar();
      updateProgressMeter();
      renderOverview();
    }
  });
  scrollToTop();
}

function renderCertificate() {
  const today = new Date().toLocaleDateString('sv-SE');
  document.getElementById('main-content').innerHTML = `
    <div style="max-width:780px; margin: 24px auto;">
      <div class="topbar">
        <a class="crumbs" id="crumb-back-complete" style="cursor:pointer;color:var(--wtw-purple)">← Tillbaka</a>
        <button class="btn btn-secondary" onclick="window.print()">🖨 Skriv ut</button>
      </div>
      <div style="background:white; border-radius:var(--radius-lg); padding:48px 56px; box-shadow:var(--shadow-md); border:1px solid var(--wtw-border); position:relative; overflow:hidden;">
        <div style="position:absolute; top:0; right:0; width:140px; height:140px; background:linear-gradient(135deg, var(--wtw-purple), var(--wtw-magenta)); transform: rotate(45deg) translate(40px,-90px); opacity:.18;"></div>
        <div style="display:flex; align-items:center; gap:14px; margin-bottom:30px;">
          <div class="logo-mark" style="width:54px; height:54px; font-size:22px;">W</div>
          <div>
            <div style="font-weight:700; font-size:18px; color:var(--wtw-navy)">WTW | Willis</div>
            <div style="font-size:13px; color:var(--wtw-text-muted)">Premium Motor Academy</div>
          </div>
        </div>
        <div style="text-transform:uppercase; letter-spacing:2px; color:var(--wtw-purple); font-size:12px; font-weight:700;">Kursintyg</div>
        <h1 style="font-size:32px; color:var(--wtw-navy); margin:8px 0 20px;">Bli en säkrare förare i trafiken</h1>
        <p style="color:var(--wtw-text-muted); font-size:15px; margin:0 0 30px;">Härmed intygas att</p>
        <div style="font-size:28px; font-weight:700; color:var(--wtw-navy); border-bottom:2px solid var(--wtw-purple); padding-bottom:8px; display:inline-block; margin-bottom:8px;">${state.user.name}</div>
        <p style="color:var(--wtw-text-muted); font-size:14px;">${state.user.company}</p>
        <p style="margin:24px 0; font-size:15px; line-height:1.6;">har genomfört och slutfört den skadeförebyggande utbildningen "Bli en säkrare förare i trafiken" framtagen av WTW Premium Motor.</p>
        <div style="display:flex; justify-content:space-between; margin-top:48px; font-size:13px; color:var(--wtw-text-muted)">
          <div>
            <div style="border-top:1px solid var(--wtw-border); padding-top:6px; min-width:160px;">Datum</div>
            <div style="color:var(--wtw-navy); font-weight:600; margin-top:2px;">${today}</div>
          </div>
          <div>
            <div style="border-top:1px solid var(--wtw-border); padding-top:6px; min-width:200px;">WTW Premium Motor</div>
            <div style="color:var(--wtw-navy); font-weight:600; margin-top:2px;">wtwpremiummotors@wtwco.com</div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('crumb-back-complete').addEventListener('click', renderCompletion);
  scrollToTop();
}

/* ===========================================================
   Admin dashboard
   =========================================================== */

function renderAdmin() {
  const dash = document.getElementById('admin-dashboard');
  const sessions = state.sessions;
  const attempts = state.attempts;

  const totalUsers = new Set(sessions.map(s => s.user + '|' + s.company)).size;
  const totalCompletions = sessions.filter(s => s.completedAt).length;
  const totalAttempts = attempts.length;
  const avgScore = (() => {
    const scores = sessions.filter(s => s.score != null).map(s => s.score);
    return scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
  })();

  const allQuestions = [];
  COURSE.forEach(m => {
    m.steps.forEach((s, idx) => {
      if (s.type === 'quiz' || s.type === 'scenario' || s.type === 'dragdrop') {
        allQuestions.push({ moduleId: m.id, moduleTitle: m.title, stepIndex: idx, type: s.type, label: s.question || s.title || s.instruction });
      }
    });
  });

  const questionRows = allQuestions.map(q => {
    const qAttempts = attempts.filter(a => a.moduleId === q.moduleId && a.stepIndex === q.stepIndex);
    const correct = qAttempts.filter(a => a.correct).length;
    const total = qAttempts.length;
    const pct = total > 0 ? Math.round((correct/total)*100) : null;
    return { ...q, total, correct, pct };
  });

  dash.innerHTML = `
    <div class="admin-wrap">
      <div class="admin-head">
        <div>
          <div style="display:flex; align-items:center; gap:12px;">
            <div class="logo-mark" style="background:var(--wtw-purple); color:white;">W</div>
            <div>
              <h1>Admin – Statistik</h1>
              <div style="color:var(--wtw-text-muted); font-size:13px;">WTW Premium Motor – Skadeförebyggande utbildning</div>
            </div>
          </div>
        </div>
        <div class="admin-actions">
          <button class="btn btn-secondary" id="adm-export">⬇ Exportera CSV</button>
          <button class="btn btn-secondary" id="adm-clear">Töm data</button>
          <a href="?" class="btn btn-secondary" style="text-decoration:none;">← Lämna admin</a>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="lbl">Unika deltagare</div>
          <div class="val">${totalUsers}</div>
          <div class="sub">Räknat per (namn + företag)</div>
        </div>
        <div class="stat-card">
          <div class="lbl">Slutförda kurser</div>
          <div class="val">${totalCompletions}</div>
          <div class="sub">Av ${sessions.length} påbörjade sessioner</div>
        </div>
        <div class="stat-card">
          <div class="lbl">Genomsnittligt resultat</div>
          <div class="val">${avgScore}%</div>
          <div class="sub">Bland slutförda kurser</div>
        </div>
        <div class="stat-card">
          <div class="lbl">Antal svar</div>
          <div class="val">${totalAttempts}</div>
          <div class="sub">Quiz, scenarios & övningar</div>
        </div>
      </div>

      <div class="admin-section">
        <h2>Sessioner</h2>
        ${sessions.length === 0 ? '<p style="color:var(--wtw-text-muted)">Inga sessioner registrerade ännu.</p>' :
        `<div style="overflow-x:auto"><table>
          <thead><tr><th>Deltagare</th><th>Företag</th><th>Kod</th><th>Startad</th><th>Slutförd</th><th>Resultat</th></tr></thead>
          <tbody>
            ${sessions.slice().reverse().map(s => `
              <tr>
                <td>${escapeHtml(s.user)}</td>
                <td>${escapeHtml(s.company)}</td>
                <td><code style="background:#F0F1F4; padding:2px 6px; border-radius:4px; font-size:12px;">${escapeHtml(s.code)}</code></td>
                <td>${formatDate(s.startedAt)}</td>
                <td>${s.completedAt ? formatDate(s.completedAt) : '<span style="color:var(--wtw-text-muted)">— ej slutförd</span>'}</td>
                <td>${s.score != null ? `<strong>${s.score}%</strong>` : '—'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>`}
      </div>

      <div class="admin-section">
        <h2>Frågestatistik – var svarar deltagare fel?</h2>
        ${questionRows.length === 0 ? '<p style="color:var(--wtw-text-muted)">Inga frågor besvarade ännu.</p>' :
        `<div style="overflow-x:auto"><table>
          <thead><tr><th>Modul</th><th>Fråga</th><th>Antal svar</th><th>Andel rätt</th></tr></thead>
          <tbody>
            ${questionRows.sort((a,b) => (a.pct ?? 101) - (b.pct ?? 101)).map(q => `
              <tr>
                <td>${escapeHtml(q.moduleTitle)}</td>
                <td style="max-width:480px; line-height:1.4;">${escapeHtml(truncate(q.label, 110))}</td>
                <td>${q.total}</td>
                <td>
                  ${q.pct == null ? '<span style="color:var(--wtw-text-muted)">—</span>' : `
                    <div class="pct-bar ${q.pct >= 75 ? 'ok' : q.pct < 40 ? 'bad' : ''}">
                      <div class="bar"><span style="width:${q.pct}%"></span></div>
                      <div class="num">${q.pct}%</div>
                    </div>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>`}
      </div>

      <div class="admin-section">
        <h2>Senaste svar (50)</h2>
        ${attempts.length === 0 ? '<p style="color:var(--wtw-text-muted)">Inga svar registrerade ännu.</p>' :
        `<div style="overflow-x:auto"><table>
          <thead><tr><th>Tid</th><th>Deltagare</th><th>Modul</th><th>Fråga</th><th>Svar</th><th>Rätt?</th></tr></thead>
          <tbody>
            ${attempts.slice(-50).reverse().map(a => `
              <tr>
                <td>${formatDate(a.ts)}</td>
                <td>${escapeHtml(a.user)}<br><small style="color:var(--wtw-text-muted)">${escapeHtml(a.company || '')}</small></td>
                <td>${escapeHtml(COURSE.find(m=>m.id===a.moduleId)?.title || a.moduleId)}</td>
                <td style="max-width:300px; line-height:1.4;"><small>${escapeHtml(truncate(a.question, 80))}</small></td>
                <td style="max-width:240px; line-height:1.4;"><small>${escapeHtml(truncate(a.optionText, 80))}</small></td>
                <td>${a.correct ? '<span style="color:var(--wtw-success); font-weight:700">✓</span>' : '<span style="color:var(--wtw-error); font-weight:700">✗</span>'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>`}
      </div>
    </div>
  `;

  document.getElementById('adm-export').addEventListener('click', exportCSV);
  document.getElementById('adm-clear').addEventListener('click', () => {
    if (confirm('Ta bort all sparad statistik och alla deltagardata? Detta går inte att ångra.')) {
      state = defaultState();
      saveState();
      renderAdmin();
    }
  });
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function truncate(s, n) {
  s = String(s ?? '');
  return s.length > n ? s.slice(0, n-1) + '…' : s;
}
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('sv-SE') + ' ' + d.toLocaleTimeString('sv-SE',{hour:'2-digit', minute:'2-digit'});
}

function exportCSV() {
  const rows = [['Tid','Deltagare','Företag','Modul','Fråga','Svar','Rätt']];
  state.attempts.forEach(a => {
    rows.push([
      a.ts, a.user, a.company || '',
      COURSE.find(m=>m.id===a.moduleId)?.title || a.moduleId,
      (a.question || '').replace(/\s+/g,' '),
      (a.optionText || '').replace(/\s+/g,' '),
      a.correct ? 'Ja' : 'Nej'
    ]);
  });
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob(["﻿" + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'wtw-utbildning-statistik.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ===========================================================
   Boot
   =========================================================== */
init();
