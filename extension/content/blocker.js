// FocusGuard — Content Script
// Blocks sites when a focus session is active

(async function () {
  const { blockingActive, blockedDomains } = await chrome.storage.local.get([
    'blockingActive',
    'blockedDomains',
  ]);

  if (!blockingActive || !blockedDomains) return;

  const currentDomain = window.location.hostname.replace('www.', '');
  const isBlocked = blockedDomains.some((d) => currentDomain.includes(d.replace('www.', '')));

  if (isBlocked) {
    // Redirect to blocked page
    window.location.href = chrome.runtime.getURL(
      `blocked-page/blocked.html?site=${encodeURIComponent(currentDomain)}`
    );
  }
})();
