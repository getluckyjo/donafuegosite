/* Doña Fuego — site JS. No dependencies. */
(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.remove('no-js');

  /* ---- Tracking: one call, sent to Google Analytics (if its ID is set in
     _partials/head.html) and to Vercel Web Analytics. Names and parameters
     are listed in docs/ANALYTICS.md. Nothing here identifies a person. ---- */
  function track(name, params) {
    params = params || {};
    try { if (window.df_ga && window.gtag) window.gtag('event', name, params); } catch (e) {}
    try { if (window.va) window.va('event', { name: name, data: params }); } catch (e) {}
  }
  window.dfTrack = track; /* cart.js sends its events through this */
  function slugOf(href) {
    var m = href.match(/\/cans\/([\w-]+)/) || location.pathname.match(/\/cans\/([\w-]+)/);
    return m ? m[1] : '';
  }
  /* Outbound links: Checkers Sixty60 (which can, which pack), our own Shopify
     shop's buy-now links (which item, which pack), Instagram, anything else
     off-site. One listener, no per-link code. */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/^https?:\/\//.test(href)) return;
    var host = (a.hostname || '').replace(/^www\./, '');
    if (host === location.hostname.replace(/^www\./, '')) return;
    var p = { link_url: href.split('?')[0], link_text: (a.textContent || '').trim().slice(0, 60), page: location.pathname };
    if (host === 'checkers.co.za') {
      var buy = (a.getAttribute('data-buy') || '').split(':');
      p.can = buy[0] || slugOf(href) || 'search';
      p.pack = buy[1] || (a.hasAttribute('data-shop') ? 'search' : '');
      track('sixty60_click', p);
    } else if (host === 'fuegotequila.co.za' || host === 'checkout.donafuego.co.za') {
      /* With the cart drawer on, Buy from us adds to the cart and cart.js sends add_to_cart */
      if ((a.hasAttribute('data-seller') && html.classList.contains('cart-on')) || a.hasAttribute('data-cart-checkout')) return;
      var item = (a.getAttribute('data-buy') || '').split(':');
      p.item = item[0] || '';
      p.pack = item[1] || '';
      var q = (href.match(/\/cart\/\d+:(\d+)/) || [])[1];
      p.quantity = q ? Number(q) : 1;
      track('shop_click', p);
    } else if (host === 'instagram.com') {
      track('instagram_click', p);
    } else {
      track('outbound_click', p);
    }
  });

  /* ---- Quantity: the stepper beside each Buy from us link. It rewrites the
     Shopify buy-now link (/cart/<variant>:<qty>) and shows the total. Without
     JS the stepper stays hidden and the link buys one. ---- */
  function rands(n) { return 'R' + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n))); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-qty]'), function (box) {
    var link = box.parentNode.querySelector('a[data-seller="direct"]');
    var input = box.querySelector('.qty-n');
    if (!link || !input) return;
    box.hidden = false;
    var total = link.querySelector('[data-total]');
    var slug = (link.getAttribute('data-buy') || '').split(':')[0];
    var priceEl = total && total.textContent.trim() ? total : document.querySelector('[data-price="' + slug + '"]');
    var unit = priceEl ? parseFloat(priceEl.textContent.replace(/[^\d.]/g, '')) : NaN;
    var lead = total && !total.textContent.trim() ? ' \u00b7 ' : '';
    var max = Number(input.max) || 12;
    function set(n) {
      n = Math.max(1, Math.min(max, Math.round(Number(n) || 1)));
      input.value = n;
      link.href = link.href.replace(/(\/cart\/\d+):\d+/, '$1:' + n);
      if (total && !isNaN(unit)) total.textContent = lead + (n > 1 ? n + ' for ' : '') + rands(unit * n);
    }
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('.qty-btn');
      if (b) set(Number(input.value) + Number(b.getAttribute('data-step')));
    });
    input.addEventListener('change', function () { set(input.value); });
    set(1);
  });

  /* ---- Age gate ---- */
  var KEY = 'df_age_ok';
  var gate = document.querySelector('.age-gate');
  function remembered() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  if (remembered()) html.classList.add('age-ok');
  if (gate) {
    var yes = gate.querySelector('[data-age="yes"]');
    var no = gate.querySelector('[data-age="no"]');
    if (yes) yes.addEventListener('click', function () { remember(); html.classList.add('age-ok'); track('age_gate', { answer: 'yes' }); document.dispatchEvent(new Event('df:age-ok')); });
    if (no) no.addEventListener('click', function () { track('age_gate', { answer: 'no' }); window.location.href = 'https://aware.org.za/'; });
    if (!html.classList.contains('age-ok') && yes) yes.focus();
  }

  /* ---- Mobile nav ---- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
  }

  /* ---- Current page in the nav ---- */
  var here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  document.querySelectorAll('.site-nav a:not(.btn)').forEach(function (a) {
    var to = a.getAttribute('href').replace(/\/$/, '') || '/';
    if (to.indexOf('#') !== -1) return;
    if (to === here || (to !== '/' && here.indexOf(to + '/') === 0)) a.setAttribute('aria-current', 'page');
  });

  /* ---- Scroll reveal ---- */
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 60px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---- Hero film: desktop only, muted, only once it can play ---- */
  var video = document.querySelector('.hero-media video[data-src]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (video && !reduce && window.innerWidth > 760) {
    video.src = video.getAttribute('data-src');
    video.muted = true;
    video.addEventListener('canplay', function () {
      video.setAttribute('data-ready', '');
      var p = video.play();
      if (p && p.catch) p.catch(function () { video.removeAttribute('data-ready'); });
    }, { once: true });
    video.load();
  }

  /* ---- Forms that post JSON to /api/subscribe ---- */
  document.querySelectorAll('form[data-api]').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data.kind = form.getAttribute('data-kind') || 'subscribe';
      data.page = location.pathname;
      var btn = form.querySelector('button[type=submit]');
      if (btn) btn.disabled = true;
      if (msg) { msg.textContent = 'One sec.'; msg.classList.remove('err'); }
      fetch(form.getAttribute('data-api'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (msg) { msg.textContent = res.body.message || (res.ok ? 'Done.' : 'That did not go through.'); msg.classList.toggle('err', !res.ok); }
          track('form_submit', { kind: data.kind, ok: res.ok ? 'yes' : 'no', page: location.pathname });
          if (res.ok) form.reset();
        })
        .catch(function () { if (msg) { msg.textContent = 'That did not go through. Try again in a minute.'; msg.classList.add('err'); } })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });
  /* ---- Cold open: prints drop onto a pile, then the title card ----
     Plays once per browser session. Reduced motion, a repeat visit or Skip
     go straight to the finished pile and the title. */
  var open = document.querySelector('.cold-open');
  if (open) {
    var prints = Array.prototype.slice.call(open.querySelectorAll('.pile .print'));
    var timers = [];
    var SEEN = 'df_intro_seen';
    var finish = function () {
      timers.forEach(clearTimeout); timers = [];
      prints.forEach(function (p) { p.classList.add('down'); });
      open.classList.add('titled');
      try { sessionStorage.setItem(SEEN, '1'); } catch (e) {}
    };
    var ready = function (p) {
      var img = p.querySelector('img');
      if (!img || img.complete) return Promise.resolve();
      return (img.decode ? img.decode() : Promise.resolve()).catch(function () {});
    };
    var play = function () {
      timers.forEach(clearTimeout); timers = [];
      open.classList.remove('titled');
      prints.forEach(function (p) { p.classList.remove('down'); });
      var i = 0, last = prints.length;
      var step = function () {
        if (i >= last) { timers.push(setTimeout(finish, 450)); return; }
        var p = prints[i++];
        // the last three slow down, like the end of a title sequence
        var wait = i > last - 3 ? 380 + (i - (last - 3)) * 140 : 210;
        ready(p).then(function () { p.classList.add('down'); timers.push(setTimeout(step, wait)); });
      };
      step();
    };
    var skip = open.querySelector('.skip-intro');
    if (skip) skip.addEventListener('click', function () { track('intro_skip'); finish(); });
    document.querySelectorAll('[data-replay]').forEach(function (b) {
      b.addEventListener('click', function () { track('intro_replay'); window.scrollTo({ top: 0, behavior: 'smooth' }); play(); });
    });
    var seen = false;
    try { seen = sessionStorage.getItem(SEEN) === '1'; } catch (e) {}
    if (reduce || seen) finish();
    else if (html.classList.contains('age-ok')) play();
    else document.addEventListener('df:age-ok', play, { once: true });
  }

  /* ---- Fan wall: approved photos from the Drive folder ---- */
  var wall = document.querySelector('[data-fans]');
  if (wall && window.fetch) {
    fetch('/api/fans').then(function (r) { return r.ok ? r.json() : { fans: [] }; }).then(function (d) {
      var invite = wall.querySelector('.print.empty');
      if ((d.fans || []).length) track('fan_wall_view', { photos: d.fans.length });
      (d.fans || []).forEach(function (f, n) {
        var fig = document.createElement('figure');
        fig.className = 'print small';
        fig.style.setProperty('--r', ((n * 37) % 7 - 3) + 'deg');
        var img = document.createElement('img');
        img.src = f.src; img.alt = 'Photo by ' + f.credit; img.loading = 'lazy'; img.decoding = 'async';
        if (f.w && f.h) { img.width = f.w; img.height = f.h; }
        var cap = document.createElement('figcaption');
        var c = document.createElement('span'); c.className = 'cap'; c.textContent = f.credit;
        cap.appendChild(c); fig.appendChild(img); fig.appendChild(cap);
        wall.insertBefore(fig, invite);
      });
      // One joke card makes way for each real fan; "This could be you" always stays
      var jokes = wall.querySelectorAll('.print.empty');
      for (var i = jokes.length - 1; i > 0 && i > jokes.length - 1 - (d.fans || []).length; i--) jokes[i].remove();
    }).catch(function () {});
  }
})();
