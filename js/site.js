/* site.js: theme toggle, mobile menu, motion (scroll reveal, count-up,
   hero parallax, home footprint trail) and the home intro video player.
   No libraries.
   The saved theme is applied earlier, by the small inline script in each
   page's <head>, so the page never flashes the wrong colours.
   Motion only ever changes transform and opacity. By the owner's choice
   it runs for every visitor, whatever their reduced-motion setting. */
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

  if (menuBtn && nav) {
    var setOpen = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    };

    menuBtn.addEventListener('click', function () {
      setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- Motion ---------- */
  var mq = function (q) { return window.matchMedia ? window.matchMedia(q).matches : false; };
  var hasIO = 'IntersectionObserver' in window;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* Scroll reveal: sections and cards that start below the first screen
     fade and rise as they enter; cards entering together are staggered.
     Content already on screen is never hidden, so nothing flashes. */
  function reveal() {
    if (!hasIO) return;
    var sel = ['.reveal', '.grid > *', '.numbers > *', '.playbook__row', '.timeline > *', '.contact-grid > *', '.facts > *']
      .map(function (s) { return 'main ' + s; }).join(',');
    var fold = window.innerHeight * 0.92;
    var io = new IntersectionObserver(function (entries) {
      var groups = [];
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var g = null;
        for (var k = 0; k < groups.length; k++) if (groups[k].p === el.parentNode) g = groups[k];
        if (!g) { g = { p: el.parentNode, n: 0 }; groups.push(g); }
        var i = Math.min(g.n++, 5);
        io.unobserve(el);
        el.style.setProperty('--i', i);
        el.classList.remove('rv');
        el.classList.add('rv-in');
        setTimeout(function () {
          el.classList.remove('rv-in');
          el.classList.add('rv-done');
          el.style.removeProperty('--i');
        }, 650 + i * 80);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    each(document.querySelectorAll(sel), function (el) {
      if (el.getBoundingClientRect().top < fold) return;
      el.classList.add('rv');
      io.observe(el);
    });
  }

  /* Count-up: figures marked data-count count up once from zero when they
     come into view. "10,000", "10 000", "$50k+" and "2% to 5%" all keep
     their own separators, prefixes and suffixes. */
  function countUp() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length || !hasIO) return;
    var NUM = /\d{1,3}(?:[,  ]\d{3})+|\d+/g;

    function fmt(n, sep) {
      var s = String(n);
      return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s;
    }

    function run(el) {
      var text = el.getAttribute('data-final');
      var out = el.querySelector('.count__run');
      var nums = [];
      text.replace(NUM, function (m) {
        var sep = (m.match(/[,  ]/) || [''])[0];
        nums.push({ v: parseInt(m.replace(/\D/g, ''), 10), sep: sep });
        return m;
      });
      var start = null;
      var dur = 1400;
      function frame(t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        var k = 0;
        out.textContent = text.replace(NUM, function () {
          var n = nums[k++];
          return fmt(Math.round(n.v * e), n.sep);
        });
        if (p < 1) requestAnimationFrame(frame);
        else {
          el.classList.remove('count');
          out.parentNode.removeChild(out);
        }
      }
      requestAnimationFrame(frame);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: 0.6 });

    each(els, function (el) {
      var text = el.textContent;
      var fin = document.createElement('span');
      var out = document.createElement('span');
      fin.className = 'count__final';
      fin.textContent = text;
      out.className = 'count__run';
      out.setAttribute('aria-hidden', 'true');
      out.textContent = text.replace(NUM, '0');
      el.setAttribute('data-final', text);
      el.textContent = '';
      el.appendChild(fin);
      el.appendChild(out);
      el.classList.add('count');
      io.observe(el);
    });
  }

  /* Hero parallax: on a wide screen with a mouse, the board follows the
     pointer by a few pixels. One update per frame, only while it moves. */
  function parallax() {
    var hero = document.querySelector('.hero');
    var board = hero && hero.querySelector('.board');
    if (!board || !mq('(hover: hover) and (pointer: fine)')) return;
    var x = 0;
    var y = 0;
    var raf = 0;
    function draw() {
      raf = 0;
      board.style.transform = 'translate3d(' + (x * 14).toFixed(1) + 'px,' + (y * 10).toFixed(1) + 'px,0)';
    }
    hero.addEventListener('mousemove', function (e) {
      if (!mq('(min-width: 68.75rem)')) return;
      var r = hero.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(draw);
    });
    hero.addEventListener('mouseleave', function () {
      x = 0;
      y = 0;
      if (!raf) raf = requestAnimationFrame(draw);
    });
  }

  /* Footprint trail (home only): shoe prints along an invisible path from
     the hero board down to the contact band. On desktop the path walks
     down the side margins and crosses the page in the empty gaps before
     Work, the playbook, the blog and the contact band; on a phone it is
     a straight line in the left margin. Prints appear one by one as the
     page scrolls and leave in reverse when it scrolls back. The newest is
     coral; older ones fade into the text colour. */
  function trail() {
    var main = document.querySelector('main.home');
    if (!main || !document.createElementNS || !window.SVGPathElement) return;

    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'trail');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    /* One right sneaker print, toe up, centred on 0,0 and 26 units long:
       the sole (wide at the ball, curving in at the arch on the inner,
       left side) and a separate heel, with thin tread lines cut across
       both. Left prints are the same shape mirrored. */
    svg.innerHTML =
      '<defs><symbol id="trail-print" overflow="visible">' +
      '<path fill-rule="evenodd" d="' +
      'M-0.6 -13C2.8 -13 4.7 -10.3 4.7 -6.8C4.7 -3.4 3.9 -0.4 3.2 3C2.2 4 -0.6 4 -1.4 3' +
      'C-1.8 1.2 -1.8 -0.8 -3 -3C-4.3 -5.4 -4.7 -8.4 -4.2 -10.6C-3.7 -12.4 -2.5 -13 -0.6 -13Z' +
      'M-2.9 -9.6L3.5 -10.3V-9.2L-2.9 -8.5Z M-3.4 -6.2L3.9 -6.9V-5.8L-3.4 -5.1Z M-2.2 -2.6L3.6 -3.2V-2.1L-2.2 -1.5Z' +
      'M0.3 4.8C2.4 4.8 3.3 6.6 3.2 9C3.1 11.6 1.9 13 0.2 13C-1.5 13 -2.9 11.6 -2.9 9C-2.9 6.6 -1.8 4.8 0.3 4.8Z' +
      'M-2 9.5L2.4 8.9V10L-2 10.6Z"/>' +
      '</symbol></defs><path class="trail__path" fill="none" stroke="none"/><g></g>';
    main.appendChild(svg);

    var path = svg.querySelector('.trail__path');
    var group = svg.querySelector('g');
    var prints = [];
    var at = [];
    var shown = 0;
    var mainTop = 0;
    var raf = 0;

    function pos(el) {
      var x = 0;
      var y = 0;
      while (el && el !== main) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent;
      }
      return { x: x, y: y };
    }

    function section(id) {
      return main.querySelector('[aria-labelledby="' + id + '"]');
    }

    /* The empty middle between a section's previous neighbour's last
       content and its own first content. */
    function gapBefore(sec) {
      var prev = sec && sec.previousElementSibling;
      if (!prev || !prev.lastElementChild || !sec.firstElementChild) return null;
      var a = pos(prev.lastElementChild).y + prev.lastElementChild.offsetHeight;
      var b = pos(sec.firstElementChild).y;
      return (a + b) / 2;
    }

    /* A polyline with rounded corners. */
    function rounded(pts, R) {
      var d = 'M' + pts[0][0] + ' ' + pts[0][1];
      for (var i = 1; i < pts.length - 1; i++) {
        var a = pts[i - 1];
        var p = pts[i];
        var c = pts[i + 1];
        var l1 = Math.hypot(p[0] - a[0], p[1] - a[1]);
        var l2 = Math.hypot(c[0] - p[0], c[1] - p[1]);
        if (!l1 || !l2) continue;
        var r = Math.min(R, l1 / 2, l2 / 2);
        d += ' L' + (p[0] - (p[0] - a[0]) / l1 * r) + ' ' + (p[1] - (p[1] - a[1]) / l1 * r) +
          ' Q' + p[0] + ' ' + p[1] + ' ' +
          (p[0] + (c[0] - p[0]) / l2 * r) + ' ' + (p[1] + (c[1] - p[1]) / l2 * r);
      }
      var z = pts[pts.length - 1];
      return d + ' L' + z[0] + ' ' + z[1];
    }

    function build() {
      var W = main.clientWidth;
      var board = main.querySelector('.board');
      var band = main.querySelector('.contact-band');
      var first = main.querySelector('.home > .section');
      if (!board || !band || !first) return;
      /* The layer is sized to the content it walks through (it ends at
         the contact band), never to main's scrollHeight: that would
         include the layer itself, so once the page got shorter (fonts,
         images, the phone toolbar) the old height stayed and left empty
         space to scroll past the footer. */
      var H = pos(band).y + band.offsetHeight;

      var cs = getComputedStyle(first);
      var fx = pos(first).x;
      var left = fx + parseFloat(cs.paddingLeft);
      var right = fx + first.offsetWidth - parseFloat(cs.paddingRight);
      var b = pos(board);
      var bx = b.x + board.offsetWidth / 2;
      var bBottom = b.y + board.offsetHeight;
      var bandPos = pos(band);
      var bandTop = bandPos.y;
      var phone = W < 768;
      var pts;

      if (phone) {
        var x = left / 2;
        pts = [[x, bBottom + 20], [x, bandTop - 12]];
      } else {
        var hero = main.querySelector('.hero');
        var heroBottom = pos(hero).y + hero.offsetHeight;
        var L = left - Math.min(56, left / 2);
        var R = right + Math.min(56, (W - right) / 2);
        var yH = Math.min(bBottom + 32, heroBottom - 20);
        pts = [[bx, bBottom + 6], [bx, yH], [L, yH]];
        var side = L;
        ['work-h', 'playbook-h', 'blog-h'].forEach(function (id) {
          var g = gapBefore(section(id));
          if (g === null) return;
          var to = side === L ? R : L;
          pts.push([side, g], [to, g]);
          side = to;
        });
        var gc = gapBefore(band.closest('section'));
        var cx = bandPos.x + band.offsetWidth / 2;
        if (gc !== null) pts.push([side, gc], [cx, gc]);
        pts.push([cx, bandTop - 12]);
      }

      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      path.setAttribute('d', rounded(pts, 40));

      var len = path.getTotalLength();
      var step = phone ? 34 : 54;
      var size = phone ? 17 : 24;
      var off = phone ? 4.5 : 8;
      var k = size / 26;
      var frag = document.createDocumentFragment();
      var last = -Infinity;
      prints = [];
      at = [];
      shown = 0;
      group.textContent = '';

      for (var s = step / 2, i = 0; s < len; s += step, i++) {
        var p = path.getPointAtLength(s);
        var a = path.getPointAtLength(Math.max(0, s - 1));
        var c = path.getPointAtLength(Math.min(len, s + 1));
        var ang = Math.atan2(c.y - a.y, c.x - a.x);
        var foot = i % 2 ? 1 : -1;
        var px = p.x - Math.sin(ang) * off * foot;
        var py = p.y + Math.cos(ang) * off * foot;
        var g = document.createElementNS(NS, 'g');
        g.setAttribute('transform',
          'translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' +
          (ang * 180 / Math.PI + 90).toFixed(1) + ') scale(' + (k * foot).toFixed(3) + ' ' + k.toFixed(3) + ')');
        var u = document.createElementNS(NS, 'use');
        u.setAttribute('href', '#trail-print');
        u.setAttribute('class', 'trail__print');
        g.appendChild(u);
        frag.appendChild(g);
        prints.push(u);
        /* Steps across a gap share one height; give each its own scroll
           point so they still appear one at a time. */
        last = Math.max(py, last + 8);
        at.push(last);
      }
      group.appendChild(frag);
      mainTop = main.getBoundingClientRect().top + window.pageYOffset;

      update();
    }

    function update() {
      raf = 0;
      var t = window.pageYOffset + window.innerHeight * 0.85 - mainTop;
      var n = shown;
      while (n < prints.length && at[n] <= t) n++;
      while (n > 0 && at[n - 1] > t) n--;
      /* The first steps under the board always show, so the trail is
         there from the top of the page. */
      n = Math.max(n, Math.min(3, prints.length));
      var lo = Math.max(0, Math.min(shown, n) - 10);
      var hi = Math.max(shown, n);
      for (var i = lo; i < hi; i++) {
        var u = prints[i];
        var on = i < n;
        var age = n - 1 - i;
        u.classList.toggle('is-on', on);
        u.classList.toggle('is-new', on && age === 0);
        u.style.opacity = on && age > 0 ? String(Math.max(0.12, 0.42 - age * 0.035)) : '';
      }
      shown = n;
    }

    var timer = 0;
    function rebuild() {
      clearTimeout(timer);
      timer = setTimeout(build, 150);
    }

    if (window.ResizeObserver) new ResizeObserver(rebuild).observe(main);
    else window.addEventListener('resize', rebuild);
    build();

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
  }

  /* ---------- Intro video player (home) ----------
     One <dialog> per home page, opened by every [data-intro] link (the
     hero button and the board polaroid). Without JS those links simply
     open the video file. Nothing loads before the first open: the source
     is chosen then (720p under 900px wide, 1080p above) and it plays with
     sound right away, inside the tap. Closing pauses and keeps the place. */
  function intro() {
    var dlg = document.querySelector('.player');
    var triggers = document.querySelectorAll('[data-intro]');
    if (!dlg || !triggers.length || typeof dlg.showModal !== 'function') return;
    var video = dlg.querySelector('video');
    var box = dlg.querySelector('.player__box');
    var seek = dlg.querySelector('.player__seek');
    var toggleBtn = dlg.querySelector('.player__toggle');
    var fsBtn = dlg.querySelector('.player__fs');
    var closeBtn = dlg.querySelector('.player__close');
    var flash = dlg.querySelector('.player__flash');
    var now = dlg.querySelector('.player__now');
    var total = dlg.querySelector('.player__dur');
    var T = { play: dlg.getAttribute('data-play'), pause: dlg.getAttribute('data-pause'), of: dlg.getAttribute('data-of') };
    var opener = null;
    var closing = 0;
    var dragging = false;
    var raf = 0;

    function clock(s) {
      s = Math.max(0, Math.floor(s || 0));
      return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    }
    function dur() {
      return isFinite(video.duration) && video.duration > 0 ? video.duration : parseFloat(seek.getAttribute('aria-valuemax'));
    }
    function paint() {
      var d = dur();
      var c = video.currentTime || 0;
      seek.style.setProperty('--p', d ? Math.min(1, c / d).toFixed(4) : 0);
      now.textContent = clock(c);
      seek.setAttribute('aria-valuenow', Math.floor(c));
      seek.setAttribute('aria-valuetext', clock(c) + ' ' + T.of + ' ' + clock(d));
    }
    function tick() {
      paint();
      raf = video.paused ? 0 : requestAnimationFrame(tick);
    }
    function state() {
      var on = !video.paused && !video.ended;
      dlg.classList.toggle('is-playing', on);
      toggleBtn.setAttribute('aria-label', on ? T.pause : T.play);
      if (on && !raf) raf = requestAnimationFrame(tick);
    }
    function showFlash(kind) {
      flash.classList.remove('is-play', 'is-pause', 'is-on');
      void flash.offsetWidth;
      flash.classList.add('is-' + kind, 'is-on');
    }
    function play() {
      var p = video.play();
      if (p && p.catch) p.catch(state);
    }
    function togglePlay() {
      if (video.paused || video.ended) { play(); showFlash('play'); }
      else { video.pause(); showFlash('pause'); }
    }
    function seekBy(s) {
      video.currentTime = Math.min(dur(), Math.max(0, (video.currentTime || 0) + s));
      paint();
    }
    function seekAt(clientX) {
      var r = seek.getBoundingClientRect();
      video.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * dur();
      paint();
    }

    function open(e) {
      e.preventDefault();
      opener = e.currentTarget;
      if (closing) { clearTimeout(closing); closing = 0; }
      if (!video.getAttribute('src')) {
        video.src = video.getAttribute(window.innerWidth < 900 ? 'data-sm' : 'data-lg');
      }
      if (!dlg.open) {
        root.classList.add('is-locked');
        dlg.showModal();
        void dlg.offsetWidth;
      }
      dlg.classList.add('is-open');
      toggleBtn.focus();
      play();
    }
    function close() {
      if (!dlg.open || closing) return;
      video.pause();
      dlg.style.opacity = '';
      dlg.classList.remove('is-open');
      closing = setTimeout(function () { closing = 0; dlg.close(); }, 270);
    }

    /* However the dialog closes, tidy up and hand focus back. */
    dlg.addEventListener('close', function () {
      clearTimeout(closing);
      closing = 0;
      video.pause();
      dlg.classList.remove('is-open', 'is-dragging');
      dlg.style.opacity = '';
      box.style.removeProperty('--dy');
      root.classList.remove('is-locked');
      if (opener) opener.focus({ preventScroll: true });
    });

    each(triggers, function (a) { a.addEventListener('click', open); });
    closeBtn.addEventListener('click', close);
    /* Escape */
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    /* A tap on the dark overlay, outside the video and its controls */
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    video.addEventListener('click', togglePlay);
    toggleBtn.addEventListener('click', togglePlay);
    fsBtn.addEventListener('click', function () {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      else if (video.requestFullscreen) video.requestFullscreen();
      else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });

    ['play', 'pause', 'ended'].forEach(function (n) { video.addEventListener(n, state); });
    video.addEventListener('timeupdate', function () { if (!raf) paint(); });
    video.addEventListener('loadedmetadata', function () {
      seek.setAttribute('aria-valuemax', Math.round(dur()));
      total.textContent = clock(dur());
      paint();
    });

    /* Seek: click or drag along the bar */
    seek.addEventListener('pointerdown', function (e) {
      dragging = true;
      if (seek.setPointerCapture) seek.setPointerCapture(e.pointerId);
      seekAt(e.clientX);
    });
    seek.addEventListener('pointermove', function (e) { if (dragging) seekAt(e.clientX); });
    seek.addEventListener('pointerup', function () { dragging = false; });
    seek.addEventListener('pointercancel', function () { dragging = false; });

    /* Keyboard: Space plays or pauses, the arrows seek 5 seconds. A
       focused button keeps its own Space (it is the button's click). */
    dlg.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar') {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        seekBy(e.key === 'ArrowLeft' ? -5 : 5);
      }
    });

    /* Phones: swipe down to close. The video follows the finger. */
    var y0 = null;
    var dy = 0;
    dlg.addEventListener('touchstart', function (e) {
      y0 = e.touches.length === 1 && !e.target.closest('.player__seek') ? e.touches[0].clientY : null;
      dy = 0;
    }, { passive: true });
    dlg.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      dlg.classList.add('is-dragging');
      box.style.setProperty('--dy', dy.toFixed(0) + 'px');
      dlg.style.opacity = String(Math.max(0.4, 1 - dy / 500));
    }, { passive: true });
    dlg.addEventListener('touchend', function () {
      if (y0 === null) return;
      y0 = null;
      dlg.classList.remove('is-dragging');
      if (dy > 90) {
        close();
      } else {
        dlg.style.opacity = '';
        box.style.removeProperty('--dy');
      }
    });
  }

  reveal();
  countUp();
  parallax();
  trail();
  intro();
})();
