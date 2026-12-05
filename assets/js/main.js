/* Mobasher Group site — shared behaviour (no dependencies). */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Starfield ---- */
  var stars = document.getElementById('starsLayer');
  if (stars) {
    var n = window.innerWidth < 700 ? 60 : 130;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'star';
      var size = Math.random() < 0.85 ? 1 + Math.random() : 2 + Math.random() * 1.2;
      s.style.cssText =
        'left:' + (Math.random() * 100).toFixed(2) + '%;' +
        'top:' + (Math.random() * 100).toFixed(2) + '%;' +
        'width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;' +
        'animation-delay:' + (Math.random() * 5).toFixed(2) + 's;' +
        'animation-duration:' + (3 + Math.random() * 4).toFixed(2) + 's';
      frag.appendChild(s);
    }
    stars.appendChild(frag);
  }

  /* ---- Mobile nav ---- */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    var setOpen = function (open) {
      links.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', function () {
      setOpen(!links.classList.contains('is-open'));
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  /* ---- Email chips: address stored base64-encoded to deter scrapers ---- */
  document.querySelectorAll('[data-e]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var addr;
      try { addr = atob(btn.getAttribute('data-e')); } catch (e) { return; }
      var label = btn.querySelector('.label');
      if (label) label.textContent = addr;
      var done = function () {
        btn.classList.add('is-copied');
        btn.setAttribute('title', 'Copied to clipboard');
        setTimeout(function () { btn.classList.remove('is-copied'); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(addr).then(done, function () {});
      }
    });
  });

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Anchor offset: land sections just below the fixed header + sticky subnav ---- */
  var subnav = document.querySelector('.subnav');
  if (subnav) {
    var setPad = function () {
      var top = parseFloat(getComputedStyle(subnav).top) || 0;
      document.documentElement.style.scrollPaddingTop = (top + subnav.offsetHeight) + 'px';
    };
    setPad();
    window.addEventListener('resize', setPad);
  }

  /* ---- In-page sub-navigation scroll-spy ---- */
  var subLinks = document.querySelectorAll('.subnav a[href^="#"]');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    subLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          subLinks.forEach(function (a) { a.classList.remove('is-active'); });
          var a = map[en.target.id];
          a.classList.add('is-active');
          // Scroll only the subnav strip sideways. scrollIntoView would also
          // scroll the page (it honours scroll-padding-top, which the sticky
          // subnav sits inside), making the page jump while scrolling.
          var ul = a.closest('ul');
          if (ul && ul.scrollWidth > ul.clientWidth) {
            ul.scrollTo({
              left: ul.scrollLeft + a.getBoundingClientRect().left - ul.getBoundingClientRect().left
                    - (ul.clientWidth - a.offsetWidth) / 2,
              behavior: reduceMotion ? 'auto' : 'smooth'
            });
          }
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---- Figure lightbox ---- */
  var zoomables = document.querySelectorAll('[data-zoom]');
  if (zoomables.length) {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Enlarged figure');
    box.innerHTML = '<button class="lightbox-close" aria-label="Close">&times;</button><img alt="">';
    document.body.appendChild(box);
    var big = box.querySelector('img');
    var lastFocus = null;
    var close = function () {
      box.classList.remove('is-open');
      if (lastFocus) lastFocus.focus();
    };
    zoomables.forEach(function (el) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      var open = function () {
        var img = el.tagName === 'IMG' ? el : el.querySelector('img');
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        lastFocus = el;
        box.classList.add('is-open');
        box.querySelector('.lightbox-close').focus();
      };
      el.addEventListener('click', open);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box.classList.contains('is-open')) close();
    });
  }

  /* ---- Footer year ---- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
