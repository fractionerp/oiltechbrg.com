(() => {
  const panel = document.querySelector('#privacy-panel');
  const opener = document.querySelector('[data-privacy-open]');
  const container = panel.dataset.container;
  const key = 'oiltech-analytics-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  let loaded = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && saved.expires > Date.now() && ['accept', 'reject'].includes(saved.choice)) {
        return saved.choice;
      }
      if (saved) localStorage.removeItem(key);
    } catch {
      // Storage may be disabled or contain an unreadable value.
    }
    return null;
  }

  function applyChoice(choice) {
    if (choice === 'accept') {
      if (!container || loaded) return;
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const script = document.createElement('script');
      script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(container);
      document.head.appendChild(script);
      return;
    }

    if (!container) return;
    let cookies;
    try {
      cookies = document.cookie;
    } catch {
      cookies = '';
    }
    for (const cookie of cookies.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^_ga($|_)/.test(name)) continue;
      const expired = name + '=; Max-Age=0; Path=/';
      document.cookie = expired;
      document.cookie = expired + '; Domain=oiltechbrg.com';
    }
    // Unload the running tag as well as preventing future loads.
    if (loaded) location.reload();
  }

  function closePanel() {
    panel.hidden = true;
    if (panel.contains(document.activeElement)) opener.focus({ preventScroll: true });
  }

  opener.hidden = false;
  opener.addEventListener('click', () => {
    const choice = readChoice();
    panel.querySelector('[data-current]').textContent = choice
      ? 'Analytics is currently ' + (choice === 'accept' ? 'on.' : 'off.')
      : '';
    panel.hidden = false;
    panel.querySelector('h2').focus({ preventScroll: true });
  });
  panel.querySelector('[data-close]').addEventListener('click', closePanel);
  panel.querySelector('a').addEventListener('click', closePanel);
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') closePanel();
  });
  panel.querySelectorAll('[data-choice]').forEach(button => {
    button.addEventListener('click', () => {
      const choice = button.dataset.choice;
      try {
        localStorage.setItem(key, JSON.stringify({ choice, expires: Date.now() + lifetime }));
      } catch {
        panel.querySelector('[data-current]').textContent = 'Your browser blocked saving this choice. Analytics will stay off on this page.';
        applyChoice(null);
        return;
      }
      closePanel();
      applyChoice(choice);
    });
  });

  function syncChoice() {
    const choice = readChoice();
    panel.hidden = Boolean(choice) || location.hash === '#cookies';
    applyChoice(choice);
  }

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) syncChoice();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) syncChoice();
  });
  syncChoice();
})();
