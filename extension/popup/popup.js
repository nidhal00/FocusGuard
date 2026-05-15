// FocusGuard — Popup Controller
const API = 'http://localhost:3000/api';

// ── Helpers ──────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const show = (el) => el.classList.remove('hidden');
const hide = (el) => el.classList.add('hidden');
let selectedDuration = 25;
let currentPage = 'timer';
let timerInterval = null;
let socket = null;

// ── Auth Helpers ──────────────────────────────────────────
function getToken() { return localStorage.getItem('fg_token'); }
function saveToken(t) { localStorage.setItem('fg_token', t); }
function clearToken() { localStorage.removeItem('fg_token'); localStorage.removeItem('fg_user'); }

async function apiFetch(path, opts = {}) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...opts,
  });
  return res.json();
}

// ── Init ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  initSocket();
  if (getToken()) {
    showApp();
    await loadTimerState();
    await loadStats();
  } else {
    show($('auth-screen'));
  }
});

function initSocket() {
  if (typeof io === 'undefined') return;
  socket = io('http://localhost:3000');
  socket.on('connect', () => {
    const dot = $('sync-status');
    if (dot) dot.style.background = '#22c55e';
  });
  socket.on('disconnect', () => {
    const dot = $('sync-status');
    if (dot) dot.style.background = '#475569';
  });
}

// ── Auth ──────────────────────────────────────────────────
function showTab(tab) {
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  event.target.classList.add('active');
  tab === 'login' ? (show($('login-form')), hide($('register-form'))) : (hide($('login-form')), show($('register-form')));
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  btn.textContent = 'Signing in…';
  try {
    const data = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email: $('login-email').value, password: $('login-password').value }) });
    if (data.access_token) { saveToken(data.access_token); localStorage.setItem('fg_user', JSON.stringify(data.user)); showApp(); }
    else showError('auth-error', data.message || 'Login failed');
  } catch { showError('auth-error', 'Connection error. Is the API running?'); }
  btn.textContent = 'Sign In';
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  btn.textContent = 'Creating…';
  try {
    const data = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ name: $('reg-name').value, email: $('reg-email').value, password: $('reg-password').value }) });
    if (data.access_token) { saveToken(data.access_token); localStorage.setItem('fg_user', JSON.stringify(data.user)); showApp(); }
    else showError('reg-error', data.message || 'Registration failed');
  } catch { showError('reg-error', 'Connection error.'); }
  btn.textContent = 'Create Account';
}

function showError(id, msg) { const el = $(id); el.textContent = msg; show(el); setTimeout(() => hide(el), 4000); }

function showApp() {
  hide($('auth-screen'));
  show($('app-screen'));
  const user = JSON.parse(localStorage.getItem('fg_user') || '{}');
  if (user.plan) $('user-plan').textContent = user.plan.toUpperCase();
  // Also sync token to chrome storage for service worker
  chrome.storage.local.set({ token: getToken() });
  loadPage('timer');
}

function logout() {
  clearToken();
  chrome.storage.local.remove(['token', 'timerState', 'blockingActive', 'blockedDomains']);
  hide($('app-screen'));
  show($('auth-screen'));
}

// ── Navigation ────────────────────────────────────────────
function showPage(page, navId) {
  document.querySelectorAll('.page').forEach((p) => p.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
  show($('page-' + page));
  if (navId) $('nav-' + page)?.classList.add('active');
  currentPage = page;
  loadPage(page);
}

async function loadPage(page) {
  if (page === 'timer') { await loadTimerState(); await loadStats(); }
  else if (page === 'tasks') loadTasks();
  else if (page === 'block') loadBlockedSites();
  else if (page === 'stats') loadFullStats();
}

// ── Timer ─────────────────────────────────────────────────
function setDuration(btn, min) {
  document.querySelectorAll('.dur-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  selectedDuration = min;
  if (!$('secondary-controls').classList.contains('hidden')) return;
  updateTimerDisplay(min * 60, min * 60);
}

async function startFocus() {
  $('btn-start').textContent = '⏳ Starting…';
  chrome.runtime.sendMessage({ type: 'START_SESSION', duration: selectedDuration }, (res) => {
    if (res?.success) {
      hide($('btn-start'));
      hide($('duration-selector'));
      show($('secondary-controls'));
      startLocalTimer(res.timerState);
    }
    $('btn-start').textContent = '🚀 Start Focus';
  });
}

function startLocalTimer(state) {
  clearInterval(timerInterval);
  timerInterval = setInterval(async () => {
    chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => {
      if (!res?.timerState?.isRunning) { clearInterval(timerInterval); resetTimerUI(); return; }
      const ts = res.timerState;
      const remaining = ts.durationSeconds - ts.elapsedSeconds;
      updateTimerDisplay(remaining, ts.durationSeconds);
      if (socket && socket.connected) {
        socket.emit('syncTimer', {
          minutes: Math.floor(remaining / 60),
          seconds: remaining % 60,
          task: $('task-title')?.value || 'Focus Session'
        });
      }
    });
  }, 1000);
}

async function loadTimerState() {
  chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => {
    if (!res) return;
    const ts = res.timerState;
    if (ts?.isRunning && !ts?.isPaused) {
      hide($('btn-start'));
      hide($('duration-selector'));
      show($('secondary-controls'));
      startLocalTimer(ts);
    } else if (ts?.isPaused) {
      hide($('btn-start'));
      hide($('duration-selector'));
      show($('secondary-controls'));
      $('btn-pause').textContent = '▶ Resume';
      const remaining = ts.durationSeconds - ts.elapsedSeconds;
      updateTimerDisplay(remaining, ts.durationSeconds);
    } else {
      resetTimerUI();
    }
  });
}

function updateTimerDisplay(remaining, total) {
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  $('timer-minutes').textContent = String(mins).padStart(2, '0');
  $('timer-seconds').textContent = String(secs).padStart(2, '0');
  const circumference = 553;
  const offset = circumference - (remaining / total) * circumference;
  $('ring-progress').style.strokeDashoffset = offset;
}

function resetTimerUI() {
  clearInterval(timerInterval);
  show($('btn-start'));
  show($('duration-selector'));
  hide($('secondary-controls'));
  updateTimerDisplay(selectedDuration * 60, selectedDuration * 60);
}

let isPaused = false;
function togglePause() {
  if (!isPaused) {
    chrome.runtime.sendMessage({ type: 'PAUSE_SESSION' }, () => {
      isPaused = true;
      $('btn-pause').textContent = '▶ Resume';
      clearInterval(timerInterval);
    });
  } else {
    chrome.runtime.sendMessage({ type: 'RESUME_SESSION' }, (res) => {
      isPaused = false;
      $('btn-pause').textContent = '⏸ Pause';
      startLocalTimer(res.timerState);
    });
  }
}

function stopFocus() {
  if (!confirm('Stop current session?')) return;
  chrome.runtime.sendMessage({ type: 'STOP_SESSION' }, () => { resetTimerUI(); loadStats(); });
}

async function loadStats() {
  try {
    const stats = await apiFetch('/sessions/stats');
    $('stat-sessions').textContent = stats.completed ?? 0;
    $('stat-minutes').textContent = stats.totalFocusMinutes ?? 0;
    $('stat-score').textContent = stats.completed > 0 ? `${Math.min(100, stats.completed * 12)}%` : '—';
  } catch {}
}

// ── Tasks ─────────────────────────────────────────────────
let tasks = [];
async function loadTasks() {
  try {
    tasks = await apiFetch('/tasks');
    renderTasks();
  } catch { $('tasks-list').innerHTML = '<p class="empty-state">⚠️ API offline</p>'; }
}

function renderTasks() {
  const list = $('tasks-list');
  if (!tasks.length) { list.innerHTML = '<p class="empty-state">📋 No tasks yet.</p>'; return; }
  list.innerHTML = tasks.map((t) => `
    <div class="task-item">
      <div class="task-check ${t.isCompleted ? 'done' : ''}" onclick="completeTask('${t.id}')">${t.isCompleted ? '✓' : ''}</div>
      <span class="task-text ${t.isCompleted ? 'done' : ''}">${t.title}</span>
      <span class="priority-dot priority-${t.priority}"></span>
      <button class="task-del" onclick="deleteTask('${t.id}')">✕</button>
    </div>`).join('');
}

function toggleAddTask() { $('add-task-form').classList.toggle('hidden'); }

async function addTask(e) {
  e.preventDefault();
  const task = await apiFetch('/tasks', { method: 'POST', body: JSON.stringify({ title: $('task-title').value, priority: $('task-priority').value }) });
  tasks.unshift(task);
  renderTasks();
  $('add-task-form').reset();
  hide($('add-task-form'));
}

async function completeTask(id) {
  await apiFetch(`/tasks/${id}/complete`, { method: 'PATCH' });
  tasks = tasks.map((t) => t.id === id ? { ...t, isCompleted: true } : t);
  renderTasks();
}

async function deleteTask(id) {
  await apiFetch(`/tasks/${id}`, { method: 'DELETE' });
  tasks = tasks.filter((t) => t.id !== id);
  renderTasks();
}

// ── Blocked Sites ─────────────────────────────────────────
let sites = [];
async function loadBlockedSites() {
  try {
    sites = await apiFetch('/blocked-sites');
    renderSites();
  } catch { $('blocked-list').innerHTML = '<p class="empty-state">⚠️ API offline</p>'; }
}

function renderSites() {
  const list = $('blocked-list');
  if (!sites.length) { list.innerHTML = '<p class="empty-state">🚫 No blocked sites.</p>'; return; }
  list.innerHTML = sites.map((s) => `
    <div class="site-item">
      <span class="site-domain">${s.domain}</span>
      <span class="site-cat">${s.category}</span>
      <button class="toggle-btn" onclick="toggleSite('${s.id}')" title="${s.isActive ? 'Disable' : 'Enable'}">${s.isActive ? '🟢' : '⚪'}</button>
      <button class="site-del" onclick="deleteSite('${s.id}')">✕</button>
    </div>`).join('');
}

function toggleAddSite() { $('add-site-form').classList.toggle('hidden'); }

async function addSite(e) {
  e.preventDefault();
  const site = await apiFetch('/blocked-sites', { method: 'POST', body: JSON.stringify({ domain: $('site-domain').value, category: $('site-category').value }) });
  sites.unshift(site);
  renderSites();
  $('add-site-form').reset();
  hide($('add-site-form'));
}

async function toggleSite(id) {
  const updated = await apiFetch(`/blocked-sites/${id}/toggle`, { method: 'PATCH' });
  sites = sites.map((s) => s.id === id ? updated : s);
  renderSites();
}

async function deleteSite(id) {
  await apiFetch(`/blocked-sites/${id}`, { method: 'DELETE' });
  sites = sites.filter((s) => s.id !== id);
  renderSites();
}

const PRESET_SITES = {
  social: [{ domain: 'facebook.com', category: 'social' }, { domain: 'instagram.com', category: 'social' }, { domain: 'twitter.com', category: 'social' }, { domain: 'tiktok.com', category: 'social' }],
  entertainment: [{ domain: 'youtube.com', category: 'entertainment' }, { domain: 'netflix.com', category: 'entertainment' }, { domain: 'twitch.tv', category: 'entertainment' }],
  news: [{ domain: 'bbc.com', category: 'news' }, { domain: 'cnn.com', category: 'news' }],
};

async function addPreset(cat) {
  const added = await apiFetch('/blocked-sites/bulk', { method: 'POST', body: JSON.stringify({ sites: PRESET_SITES[cat] }) });
  sites = [...added, ...sites];
  renderSites();
}

// ── Full Stats ────────────────────────────────────────────
async function loadFullStats() {
  try {
    const [stats, weekly] = await Promise.all([apiFetch('/sessions/stats'), apiFetch('/stats/weekly')]);
    $('sc-hours').textContent = `${Math.floor((stats.totalFocusMinutes || 0) / 60)}h`;
    $('sc-done').textContent = stats.completed || 0;
    $('sc-score').textContent = stats.completed > 0 ? `${Math.min(100, stats.completed * 12)}%` : '—';
    $('sc-streak').textContent = weekly.length;
    renderWeeklyBars(weekly);
  } catch {}
}

function renderWeeklyBars(data) {
  const container = $('weekly-bars');
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const max = Math.max(...data.map((d) => d.totalFocusMinutes || 0), 1);
  container.innerHTML = days.map((d, i) => {
    const stat = data[i] || {};
    const h = Math.round(((stat.totalFocusMinutes || 0) / max) * 52);
    return `<div class="bar-wrap"><div class="bar" style="height:${h}px"></div><span class="bar-label">${d}</span></div>`;
  }).join('');
}
