/* site.js: theme toggle and mobile menu. Nothing else lives here.
   The saved theme is applied earlier, by the small inline script in each
   page's <head>, so the page never flashes the wrong colours. */
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'theme';

  /* ---------- Theme ---------- */
  var toggle = document.querySelector('.theme-toggle');
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    if (toggle) toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }

  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode */ }
    });
  }

  /* No saved choice yet: keep following the system setting live. */
  if (media) {
    var onSystemChange = function (e) {
      var s = saved();
      if (s !== 'light' && s !== 'dark') apply(e.matches ? 'dark' : 'light');
    };
    if (media.addEventListener) media.addEventListener('change', onSystemChange);
    else if (media.addListener) media.addListener(onSystemChange);
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!menuBtn || !nav) return;

  function setOpen(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
  }

  menuBtn.addEventListener('click', function () {
    setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menuBtn.focus();
    }
  });
})();
