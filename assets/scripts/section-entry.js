// ATTENTION : après toute modification du site ou du contenu de ce fichier JS, avant l'upload final, toujours vérifier que le JavaScript est intact et fonctionne correctement.
(() => {
  'use strict';
  if (window.RzuEntryMotion) return;

  const custom = new Map();
  const completed = new WeakSet();
  let cleanup = () => {};
  let activeRoot = null;
  const script = document.currentScript;
  // These components already manage their own reveal or scrolling.
  const preserved = [
    '.reveal', '.wow', '.hero-scroll-section', '.orchard-scroll', '.welcome-video',
    '.experience', '.carousel', '.reviews-track', '.page-header', '.dashboard',
    '[data-entry-preserve]', script?.dataset.entryPreserve
  ].filter(Boolean).join(',');
  const excluded = 'script, style, template, link, meta, nav, aside, dialog, [hidden], [inert], [aria-hidden="true"], [role="dialog"], .paw-trail, .admin-auth-shell, .rk-admin-main';

  function initialize() {
    const root = document.querySelector('main') || document.body;
    if (activeRoot === root) return;
    cleanup();
    activeRoot = root;
    if (!window.matchMedia || typeof IntersectionObserver !== 'function') return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const duration = getComputedStyle(document.documentElement).getPropertyValue('--entry-duration').trim();
    if (!duration) return;
    const selected = new Map();
    const explicit = new Map();
    custom.forEach((effect, selector) => {
      document.querySelectorAll(selector).forEach(element => explicit.set(element, effect));
    });
    const explicitRoots = [...explicit.keys()];
    const ignored = excluded + ',' + preserved;
    const seen = new Set();
    function collect(element, depth = 0) {
      if (seen.has(element)) return;
      seen.add(element);
      if (explicit.has(element)) {
        selected.set(element, explicit.get(element));
        return;
      }
      if (element.closest(ignored)) return;
      const style = getComputedStyle(element);
      if (style.position === 'fixed' || style.position === 'sticky' || style.display === 'none') return;
      if (!element.textContent.trim() && !element.querySelector('img, video, svg, canvas')) return;
      const children = [...element.children].filter(child => !child.matches(excluded));
      if (element.matches('section, main') || (children.length === 1 && depth < 3) ||
          element.querySelector(preserved) || explicitRoots.some(target => element.contains(target))) {
        children.forEach(child => collect(child, depth + 1));
      } else if (!element.querySelector('canvas, model-viewer')) {
        selected.set(element, 'rise');
      }
    }
    const roots = [...document.querySelectorAll('main, body > section')];
    roots.filter(root => !roots.some(other => other !== root && other.contains(root))).forEach(root => collect(root));
    explicit.forEach((effect, element) => {
      if (!element.closest('[hidden], [inert], dialog, [role="dialog"]')) selected.set(element, effect);
    });
    if (document.documentElement.classList.contains('section-reveal-ready')) {
      [...selected.keys()].forEach(element => { if (!explicit.has(element)) selected.delete(element); });
    }
    if (!selected.size) return;
    const pending = new Set();
    const running = new Set();
    let frame = null;
    const finish = element => {
      pending.delete(element);
      running.delete(element);
      element.removeAttribute('data-entry-state');
      observer.unobserve(element);
      completed.add(element);
    };
    const show = (element, immediate = false) => {
      if (!pending.has(element)) return;
      if (immediate || motion.matches) return finish(element);
      pending.delete(element);
      observer.unobserve(element);
      running.add(element);
      element.dataset.entryState = 'entering';
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) show(entry.target);
        else if (entry.boundingClientRect.bottom <= 0) show(entry.target, true);
      });
    }, { threshold: 0, rootMargin: '0px 0px -16px 0px' });
    // IntersectionObserver handles visible items. Check skipped sections only after a jump.
    const scrollEvent = 'onscrollend' in document ? 'scrollend' : 'scroll';
    let scrollTimer;
    const catchUp = () => {
      if (frame !== null || !pending.size) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const missed = [...pending].filter(el => el.getBoundingClientRect().bottom <= 0);
        missed.forEach(finish);
      });
    };
    const afterScroll = scrollEvent === 'scrollend' ? catchUp : () => {
      if (!pending.size) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(catchUp, 120);
    };
    const focus = event => {
      selected.forEach((_, element) => {
        if (element.contains(event.target)) {
          if (pending.has(element)) show(element, true);
          else if (running.has(element)) finish(element);
        }
      });
    };
    const end = event => { if (!event.pseudoElement && running.has(event.target)) finish(event.target); };
    const reduce = () => {
      if (!motion.matches) return;
      [...pending, ...running].forEach(finish);
      observer.disconnect();
    };
    cleanup = () => {
      document.documentElement.classList.remove('rzu-entry-ready');
      observer.disconnect();
      [...pending, ...running].forEach(finish);
      clearTimeout(scrollTimer);
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener(scrollEvent, afterScroll);
      window.removeEventListener('resize', catchUp);
      window.removeEventListener('pageshow', catchUp);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('animationend', end);
      document.removeEventListener('animationcancel', end);
      if (motion.removeEventListener) motion.removeEventListener('change', reduce);
      else if (motion.removeListener) motion.removeListener(reduce);
    };
    document.documentElement.classList.add('rzu-entry-ready');
    const targets = [...selected].filter(([element]) =>
      !completed.has(element) && element.getBoundingClientRect().bottom > 0);
    targets.forEach(([element, effect]) => {
      element.dataset.entryEffect = effect;
      element.dataset.entryState = 'pending';
      pending.add(element);
      observer.observe(element);
    });
    document.addEventListener('focusin', focus);
    document.addEventListener('animationend', end);
    document.addEventListener('animationcancel', end);
    window.addEventListener(scrollEvent, afterScroll, { passive: true });
    window.addEventListener('resize', catchUp, { passive: true });
    window.addEventListener('pageshow', catchUp);
    if (motion.addEventListener) motion.addEventListener('change', reduce);
    else if (motion.addListener) motion.addListener(reduce);
  }
  window.RzuEntryMotion = {
    register(selector, effect = 'rise') { custom.set(selector, effect); },
    refresh() { activeRoot = null; initialize(); }
  };
  document.addEventListener('turbo:load', () => requestAnimationFrame(initialize));
  document.addEventListener('turbo:before-cache', () => { cleanup(); activeRoot = null; });
  if (document.readyState === 'complete') requestAnimationFrame(initialize);
  else window.addEventListener('load', () => requestAnimationFrame(initialize), { once: true });
})();

// Copyright (c) Rzu-Informatique. Tous droits reserves.