(() => {
  'use strict';
  function update(root = document) {
    const year = String(new Date().getFullYear());
    const nodes = root.querySelectorAll('[data-copyright-year]');
    if (root.matches?.('[data-copyright-year]') && root.textContent !== year) root.textContent = year;
    nodes.forEach(node => { if (node.textContent !== year) node.textContent = year; });
  }
  function refresh() { update(); }
  refresh();
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType === 1) update(node);
  }))).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('includes:ready', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('pageshow', refresh);
  window.setInterval(refresh, 86400000);
})();

// Site créé par RZD Informatique — © 2026
