/* ═══════════════════════════════════════════
   CONTRATO PEDAGÓGICO — APP.JS
═══════════════════════════════════════════ */

/* ─── Helpers ─── */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

/* ─── Clock ─── */
function updateClock() {
  const now = new Date();
  const d = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const t = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const el = document.getElementById('clockDisplay');
  if (el) el.textContent = `${d} · ${t}`;
}
setInterval(updateClock, 1000);
updateClock();

/* ─── Initialise rings + bars from data attributes ─── */
document.querySelectorAll('.kpi-ring[data-p]').forEach(ring => {
  const p = ring.dataset.p || '0';
  ring.style.setProperty('--p', p);
});
document.querySelectorAll('.kpi-bar-fill[data-w]').forEach(bar => {
  bar.style.width = `${bar.dataset.w || 0}%`;
});


const tl = gsap.timeline({ defaults: { duration: 0.65, ease: 'power2.out' } });
tl.from('header .glass', { y: 20, opacity: 0 })
  .from('#req',    { y: 20, opacity: 0 }, '-=0.4')
  .from('#err',    { y: 20, opacity: 0 }, '-=0.5')
  .from('#dash',   { y: 20, opacity: 0 }, '-=0.55')
  .from('#deploy', { y: 20, opacity: 0 }, '-=0.6');

/* ─── Nav Scroll ─── */
document.getElementById('btnStart').addEventListener('click', () =>
  document.getElementById('req').scrollIntoView({ behavior: 'smooth', block: 'start' })
);

/* ════════════════════════════════════
   REQUIREMENTS SECTION
════════════════════════════════════ */
const reqState = { respeito: false, commit: false, hardware: false, manutencao: false, arquitetura: false };
const reqCards = $$('.reqCard');

function updateReqUI() {
  let active = 0;
  reqCards.forEach(card => {
    const key = card.dataset.key;
    const on = !!reqState[key];
    if (on) {
      active++;
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
  document.getElementById('reqStatus').textContent = `${active}/5 ativos`;
}

reqCards.forEach(card => {
  card.addEventListener('click', () => {
    const key = card.dataset.key;
    reqState[key] = !reqState[key];
    gsap.fromTo(card, { scale: 0.96 }, { scale: 1, duration: 0.2, ease: 'power2.out' });
    updateReqUI();
  });
});
updateReqUI();

/* ════════════════════════════════════
   ERRORS SECTION
════════════════════════════════════ */
const lastErrEl = document.getElementById('lastErr');

$$('.errCard').forEach(btn => {
  const fire = () => {
    const name = btn.dataset.err;
    lastErrEl.textContent = name;
    lastErrEl.style.color = '#FF8FA3';
    setTimeout(() => (lastErrEl.style.color = '#fff'), 1500);
    gsap.fromTo(btn, { x: 0 }, { x: 8, duration: 0.05, yoyo: true, repeat: 5 });
  };
  btn.addEventListener('mouseenter', fire);
  btn.addEventListener('click', fire);
});

/* ════════════════════════════════════
   DASHBOARD — RINGS + BARS
════════════════════════════════════ */
const ringKeys = ['freq', 'part', 'cad', 'trab', 'aval'];
const ringNames = { freq: 'Frequência', part: 'Participação', cad: 'Caderno', trab: 'Trabalhos', aval: 'Avaliações' };

function getRingEl(key) { return $(`[data-ring="${key}"]`); }
function getBarEl(key)  { return $(`[data-bar="${key}"]`); }

function setRingValue(key, value) {
  value = clamp(value, 0, 100);
  const ring = getRingEl(key);
  const bar  = getBarEl(key);
  if (ring) {
    ring.style.setProperty('--p', value);
    const span = ring.querySelector('.ringText');
    if (span) span.textContent = `${value}%`;
  }
  if (bar) bar.style.width = `${value}%`;
}

function animateRing(key, to) {
  const ring = getRingEl(key);
  if (!ring) return;
  const from = parseInt(ring.style.getPropertyValue('--p') || '0');
  const obj = { p: from };
  gsap.to(obj, {
    p: to,
    duration: 0.9,
    ease: 'power2.out',
    onUpdate: () => setRingValue(key, Math.round(obj.p))
  });
}

/* Current metrics state */
let currentMetrics = { freq: 40, part: 55, cad: 62, trab: 48, aval: 70 };

function updateStatBoxes() {
  const vals = Object.values(currentMetrics);
  const avg  = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  const maxKey = ringKeys.reduce((a, b) => currentMetrics[a] > currentMetrics[b] ? a : b);
  const minKey = ringKeys.reduce((a, b) => currentMetrics[a] < currentMetrics[b] ? a : b);
  const trend  = rand(-8, 12);

  const statMedia  = document.getElementById('statMedia');
  const statMelhor = document.getElementById('statMelhor');
  const statPior   = document.getElementById('statPior');
  const statTrend  = document.getElementById('statTrend');

  if (statMedia)  statMedia.textContent  = `${avg}%`;
  if (statMelhor) statMelhor.textContent = ringNames[maxKey];
  if (statPior)   statPior.textContent   = ringNames[minKey];
  if (statTrend) {
    const sign = trend >= 0 ? '+' : '';
    statTrend.textContent = `${trend >= 0 ? '↗' : '↘'} ${sign}${trend}%`;
    statTrend.style.color = trend >= 0 ? '#4ade80' : '#f87171';
  }
}

/* ── KPI Card Hover ── */
$$('.metric').forEach(el => {
  el.addEventListener('mouseenter', () => gsap.to(el, { y: -4, duration: 0.2, ease: 'power2.out' }));
  el.addEventListener('mouseleave', () => gsap.to(el, { y: 0,  duration: 0.2, ease: 'power2.out' }));
});

/* ════════════════════════════════════
   CHART.JS SETUP
════════════════════════════════════ */
const CHART_COLORS = {
  cyan:  'rgba(0, 229, 255, 0.95)',
  cyanFill: 'rgba(0, 229, 255, 0.1)',
  green: 'rgba(0, 255, 163, 0.85)',
  yellow:'rgba(255, 217, 61, 0.85)',
  red:   'rgba(255, 61, 107, 0.85)',
  grid:  'rgba(107, 127, 163, 0.12)',
  tick:  'rgba(107, 127, 163, 0.8)',
};

const labels7 = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'];

/* ── Line Chart ── */
const lineCtx = document.getElementById('perfChart').getContext('2d');
let lineData  = labels7.map(() => rand(40, 80));

const chartDatasets = {
  performance: {
    label: 'Performance Geral',
    color: CHART_COLORS.cyan,
    fill: CHART_COLORS.cyanFill,
  },
  participacao: {
    label: 'Participação',
    color: CHART_COLORS.green,
    fill: 'rgba(0,255,163,0.08)',
  },
  entregas: {
    label: 'Entregas',
    color: CHART_COLORS.yellow,
    fill: 'rgba(255,217,61,0.08)',
  },
};

let activeChart = 'performance';

function makeLineDataset(key) {
  const ds = chartDatasets[key];
  return {
    label: ds.label,
    data: labels7.map(() => rand(38, 95)),
    borderColor: ds.color,
    backgroundColor: ds.fill,
    tension: 0.4,
    fill: true,
    pointRadius: 4,
    pointHoverRadius: 7,
    pointBackgroundColor: '#080C1A',
    pointBorderColor: ds.color,
    pointBorderWidth: 2,
  };
}

const lineChart = new Chart(lineCtx, {
  type: 'line',
  data: { labels: labels7, datasets: [makeLineDataset('performance')] },
  options: {
    responsive: true,
    animation: { duration: 700, easing: 'easeInOutQuart' },
    plugins: { legend: { display: false }, tooltip: { enabled: true, mode: 'index', intersect: false } },
    scales: {
      y: {
        suggestedMin: 0,
        suggestedMax: 100,
        grid: { color: CHART_COLORS.grid },
        ticks: { color: CHART_COLORS.tick, font: { family: "'JetBrains Mono', monospace", size: 11 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: CHART_COLORS.tick, font: { family: "'JetBrains Mono', monospace", size: 11 } }
      }
    }
  }
});

/* Chart Tabs */
$$('.chart-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.chart-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeChart = tab.dataset.chart;
    lineChart.data.datasets[0] = makeLineDataset(activeChart);
    lineChart.update('active');
  });
});

/* ── Radar Chart ── */
const radarCtx = document.getElementById('radarChart').getContext('2d');
const radarLabels = ['Frequência', 'Participação', 'Caderno', 'Trabalhos', 'Avaliações'];
let radarData = [40, 55, 62, 48, 70];

const radarChart = new Chart(radarCtx, {
  type: 'radar',
  data: {
    labels: radarLabels,
    datasets: [{
      label: 'Turma',
      data: radarData,
      borderColor: CHART_COLORS.cyan,
      backgroundColor: 'rgba(0, 229, 255, 0.1)',
      pointBackgroundColor: CHART_COLORS.cyan,
      pointBorderColor: '#080C1A',
      pointBorderWidth: 2,
      pointRadius: 4,
    }]
  },
  options: {
    responsive: true,
    animation: { duration: 800 },
    plugins: { legend: { display: false } },
    scales: {
      r: {
        min: 0, max: 100,
        ticks: {
          color: CHART_COLORS.tick,
          backdropColor: 'transparent',
          font: { family: "'JetBrains Mono', monospace", size: 9 },
          stepSize: 25,
        },
        grid:        { color: CHART_COLORS.grid },
        angleLines:  { color: CHART_COLORS.grid },
        pointLabels: {
          color: CHART_COLORS.tick,
          font: { family: "'Space Grotesk', sans-serif", size: 11 }
        }
      }
    }
  }
});

/* ── Bar Chart ── */
const barCtx = document.getElementById('barChart').getContext('2d');
const barLabels  = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
let barDataArr   = barLabels.map(() => rand(40, 90));

const barChart = new Chart(barCtx, {
  type: 'bar',
  data: {
    labels: barLabels,
    datasets: [
      {
        label: 'Presença',
        data: barDataArr,
        backgroundColor: 'rgba(0, 229, 255, 0.6)',
        borderColor: CHART_COLORS.cyan,
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Participação',
        data: barLabels.map(() => rand(35, 85)),
        backgroundColor: 'rgba(0, 255, 163, 0.4)',
        borderColor: CHART_COLORS.green,
        borderWidth: 1,
        borderRadius: 6,
      }
    ]
  },
  options: {
    responsive: true,
    animation: { duration: 800 },
    plugins: {
      legend: {
        display: true,
        labels: {
          color: CHART_COLORS.tick,
          font: { family: "'JetBrains Mono', monospace", size: 10 },
          boxWidth: 12,
        }
      }
    },
    scales: {
      y: {
        suggestedMin: 0, suggestedMax: 100,
        grid: { color: CHART_COLORS.grid },
        ticks: { color: CHART_COLORS.tick, font: { family: "'JetBrains Mono', monospace", size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: CHART_COLORS.tick, font: { family: "'JetBrains Mono', monospace", size: 10 } }
      }
    }
  }
});

/* ── Randomize Dashboard ── */
function randomizeDashboard() {
  const next = {};
  ringKeys.forEach(k => { next[k] = rand(40, 100); });
  currentMetrics = { ...next };

  ringKeys.forEach(k => animateRing(k, next[k]));

  // Update radar
  radarChart.data.datasets[0].data = [next.freq, next.part, next.cad, next.trab, next.aval];
  radarChart.update();

  // Update bar
  barChart.data.datasets[0].data = barLabels.map(() => rand(40, 95));
  barChart.data.datasets[1].data = barLabels.map(() => rand(35, 90));
  barChart.update();

  // Update line
  lineChart.data.datasets[0] = makeLineDataset(activeChart);
  lineChart.update();

  updateStatBoxes();
}

document.getElementById('btnRandomize').addEventListener('click', randomizeDashboard);
updateStatBoxes();

/* ════════════════════════════════════
   DEPLOY SECTION
════════════════════════════════════ */
const agreeCheck  = document.getElementById('agree');
const nomeInput   = document.getElementById('nomeAluno');
const turmaSelect = document.getElementById('turmaAluno');
const btnDeploy   = document.getElementById('btnDeploy');
const btnReset    = document.getElementById('btnReset');
const pipeStatus  = document.getElementById('pipeStatus');
const bar         = document.getElementById('bar');
const barPct      = document.getElementById('barPct');
const statusLight = document.getElementById('statusLight');
const statusText  = document.getElementById('statusText');
const deployInfo  = document.getElementById('deployInfo');
const successEl   = document.getElementById('success');
const successInfo = document.getElementById('successInfo');
const emailNotice = document.getElementById('emailNotice');

let deploying = false;

function setStatus(state, nome = '', turma = '') {
  const now = new Date().toLocaleString('pt-BR');
  if (state === 'idle') {
    pipeStatus.textContent   = 'idle';
    statusText.textContent   = 'aguardando deploy…';
    deployInfo.textContent   = '—';
    statusLight.style.background  = 'rgba(107,127,163,0.5)';
    statusLight.style.boxShadow   = 'none';
    bar.style.width   = '0%';
    barPct.textContent = '0%';
    successEl.classList.add('hidden');
    emailNotice.classList.add('hidden');
  }
  if (state === 'running') {
    pipeStatus.textContent   = 'running';
    statusText.textContent   = 'deploy em execução…';
    statusLight.style.background  = 'rgba(0,229,255,0.95)';
    statusLight.style.boxShadow   = '0 0 0 5px rgba(0,229,255,0.15)';
    deployInfo.textContent   = `Aluno: ${nome}`;
  }
  if (state === 'success') {
    pipeStatus.textContent   = 'success';
    statusText.textContent   = 'online ✓';
    statusLight.style.background  = 'rgba(0,255,163,0.95)';
    statusLight.style.boxShadow   = '0 0 0 5px rgba(0,255,163,0.15)';
    deployInfo.textContent   = `Assinado por: ${nome} · ${now}`;
    successEl.classList.remove('hidden');
    successInfo.textContent  = `Aluno: ${nome} · Turma: ${turma} · ${now}`;
    gsap.fromTo(successEl, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
    successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (state === 'blocked') {
    pipeStatus.textContent   = 'blocked';
    statusText.textContent   = 'verificação necessária';
    statusLight.style.background  = 'rgba(255,61,107,0.95)';
    statusLight.style.boxShadow   = '0 0 0 5px rgba(255,61,107,0.15)';
    gsap.fromTo(statusText, { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5 });
  }
}

setStatus('idle');

function shakeField(el) {
  gsap.fromTo(el, { x: 0 }, { x: 8, duration: 0.05, yoyo: true, repeat: 5 });
  el.style.borderColor = 'rgba(255,61,107,0.6)';
  setTimeout(() => (el.style.borderColor = ''), 1500);
}

/* ── Send Email via mailto ── */
function sendEmailNotification(nome, turma) {
  const to      = 'manutencaomauricio81@gmail.com';
  const subject = encodeURIComponent(`[Contrato Pedagógico] Assinatura de ${nome}`);
  const now     = new Date().toLocaleString('pt-BR');
  const body    = encodeURIComponent(
    `Olá Professor(a),\n\n` +
    `Um aluno acaba de assinar o Contrato Pedagógico:\n\n` +
    `• Nome: ${nome}\n` +
    `• Turma: ${turma}\n` +
    `• Data/Hora: ${now}\n\n` +
    `---\n` +
    `Enviado automaticamente pelo sistema Contrato Pedagógico v2.0`
  );

  const mailtoLink = `mailto:${to}?subject=${subject}&body=${body}`;
  window.open(mailtoLink, '_blank');

  emailNotice.classList.remove('hidden');
  setTimeout(() => emailNotice.classList.add('hidden'), 6000);
}

/* ── Deploy Button ── */
btnDeploy.addEventListener('click', () => {
  if (deploying) return;

  const nome  = nomeInput.value.trim();
  const turma = turmaSelect.value;
  let valid   = true;

  // Validate name
  if (nome.length < 3 || nome.split(' ').length < 2) {
    shakeField(nomeInput);
    valid = false;
  }

  // Validate class
  if (!turma) {
    shakeField(turmaSelect);
    valid = false;
  }

  // Validate checkbox
  if (!agreeCheck.checked) {
    setStatus('blocked');
    valid = false;
  }

  if (!valid) return;

  // All good — deploy
  deploying = true;
  setStatus('running', nome, turma);
  successEl.classList.add('hidden');

  const obj = { p: 0 };
  gsap.to(obj, {
    p: 100,
    duration: 2.4,
    ease: 'power1.inOut',
    onUpdate: () => {
      const pct = Math.round(obj.p);
      bar.style.width  = `${pct}%`;
      barPct.textContent = `${pct}%`;
    },
    onComplete: () => {
      setStatus('success', nome, turma);
      deploying = false;
      sendEmailNotification(nome, turma);
    }
  });
});

/* ── Reset ── */
btnReset.addEventListener('click', () => {
  deploying        = false;
  agreeCheck.checked = false;
  nomeInput.value  = '';
  turmaSelect.value = '';
  nomeInput.style.borderColor  = '';
  turmaSelect.style.borderColor = '';
  setStatus('idle');
});

/* ════════════════════════════════════
   DEMO BUTTON
════════════════════════════════════ */
document.getElementById('btnDemo').addEventListener('click', () => {
  // Activate all requirements
  Object.keys(reqState).forEach(k => (reqState[k] = true));
  updateReqUI();

  // Randomize dashboard
  randomizeDashboard();

  // Fill deploy fields for demo
  nomeInput.value   = 'Demo Aluno da Silva';
  turmaSelect.value = 'Técnico em ADS - 1º Ano';
  agreeCheck.checked = true;

  // Scroll to deploy
  document.getElementById('deploy').scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => btnDeploy.click(), 700);
});
