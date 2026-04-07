let observer = null;

function unblur() {
  document.querySelectorAll('.blurred-graph').forEach(el => {
    el.classList.remove('blurred-graph');
  });

  document.querySelectorAll('button.unlock-button').forEach(el => {
    el.remove();
  });
}

function startObserver() {
  if (observer) return;
  observer = new MutationObserver(unblur);
  observer.observe(document.body, { childList: true, subtree: true });
}

function stopObserver() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

chrome.storage.local.get({ enabled: true }, ({ enabled }) => {
  if (enabled) {
    unblur();
    startObserver();
  }
});

chrome.storage.onChanged.addListener((changes) => {
  if ('enabled' in changes) {
    if (changes.enabled.newValue) {
      unblur();
      startObserver();
    } else {
      stopObserver();
    }
  }
});
