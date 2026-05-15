// FocusGuard — Service Worker (Background)
// Handles: Timer, Site Blocking, API sync, Notifications

const API_BASE = 'http://localhost:3000/api';

// ─── State ───────────────────────────────────────────────
let timerState = {
  isRunning: false,
  isPaused: false,
  sessionId: null,
  durationSeconds: 25 * 60,
  elapsedSeconds: 0,
  pomodoroCount: 0,
  isBreak: false,
};

// ─── Chrome Storage Helpers ───────────────────────────────
async function getStorage(keys) {
  return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
}
async function setStorage(data) {
  return new Promise((resolve) => chrome.storage.local.set(data, resolve));
}

// ─── Auth Token ──────────────────────────────────────────
async function getToken() {
  const { token } = await getStorage(['token']);
  return token;
}

// ─── API Calls ───────────────────────────────────────────
async function apiPost(path, body) {
  const token = await getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function apiPatch(path, body) {
  const token = await getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function apiGet(path) {
  const token = await getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

// ─── Timer Logic ─────────────────────────────────────────
async function startSession(durationMinutes = 25) {
  const session = await apiPost('/sessions', { durationMinutes });
  timerState = {
    isRunning: true,
    isPaused: false,
    sessionId: session.id,
    durationSeconds: durationMinutes * 60,
    elapsedSeconds: 0,
    pomodoroCount: 0,
    isBreak: false,
  };
  await setStorage({ timerState });
  chrome.alarms.create('focusTimer', { periodInMinutes: 1 / 60 }); // every second
  await activateBlocking();
  showNotification('🛡️ Focus Session Started!', `${durationMinutes} min session active. Stay focused!`);
}

async function pauseSession() {
  timerState.isPaused = true;
  timerState.isRunning = false;
  chrome.alarms.clear('focusTimer');
  await setStorage({ timerState });
}

async function resumeSession() {
  timerState.isPaused = false;
  timerState.isRunning = true;
  chrome.alarms.create('focusTimer', { periodInMinutes: 1 / 60 });
  await setStorage({ timerState });
}

async function completeSession() {
  chrome.alarms.clear('focusTimer');
  if (timerState.sessionId) {
    await apiPatch(`/sessions/${timerState.sessionId}`, {
      status: 'completed',
      completedPomodoros: timerState.pomodoroCount + 1,
    });
  }
  await deactivateBlocking();
  showNotification('🎉 Session Complete!', 'Amazing work! Take a 5 min break.');
  timerState = { isRunning: false, isPaused: false, sessionId: null, durationSeconds: 25 * 60, elapsedSeconds: 0, pomodoroCount: 0, isBreak: false };
  await setStorage({ timerState });
}

async function abandonSession() {
  chrome.alarms.clear('focusTimer');
  if (timerState.sessionId) {
    await apiPatch(`/sessions/${timerState.sessionId}`, { status: 'abandoned' });
  }
  await deactivateBlocking();
  timerState = { isRunning: false, isPaused: false, sessionId: null, durationSeconds: 25 * 60, elapsedSeconds: 0, pomodoroCount: 0, isBreak: false };
  await setStorage({ timerState });
}

// ─── Timer Tick ──────────────────────────────────────────
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'focusTimer') return;
  const { timerState: stored } = await getStorage(['timerState']);
  if (!stored || !stored.isRunning) return;

  stored.elapsedSeconds += 1;
  const remaining = stored.durationSeconds - stored.elapsedSeconds;

  if (remaining <= 0) {
    await completeSession();
    return;
  }
  await setStorage({ timerState: stored });
  // Broadcast to popup
  chrome.runtime.sendMessage({ type: 'TIMER_TICK', timerState: stored }).catch(() => {});
});

// ─── Site Blocking ───────────────────────────────────────
async function activateBlocking() {
  const blocked = await apiGet('/blocked-sites');
  const domains = blocked.filter((s) => s.isActive).map((s) => s.domain);
  await setStorage({ blockedDomains: domains, blockingActive: true });
}

async function deactivateBlocking() {
  await setStorage({ blockingActive: false });
}

// ─── Notifications ───────────────────────────────────────
function showNotification(title, message) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'assets/icons/icon128.png',
    title,
    message,
  });
}

// ─── Message Listener (from Popup) ───────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    switch (msg.type) {
      case 'START_SESSION':
        await startSession(msg.duration);
        sendResponse({ success: true, timerState });
        break;
      case 'PAUSE_SESSION':
        await pauseSession();
        sendResponse({ success: true, timerState });
        break;
      case 'RESUME_SESSION':
        await resumeSession();
        sendResponse({ success: true, timerState });
        break;
      case 'STOP_SESSION':
        await abandonSession();
        sendResponse({ success: true, timerState });
        break;
      case 'GET_STATE':
        const { timerState: ts } = await getStorage(['timerState']);
        sendResponse({ timerState: ts || timerState });
        break;
      case 'GET_BLOCKED_SITES':
        const sites = await apiGet('/blocked-sites');
        sendResponse({ sites });
        break;
      case 'GET_STATS':
        const stats = await apiGet('/sessions/stats');
        sendResponse({ stats });
        break;
    }
  })();
  return true; // async response
});
