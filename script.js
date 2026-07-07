/* =========================================================================
   Deccan College — interactions (vanilla JS, no dependencies)
   ========================================================================= */
(function () {
  'use strict';
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     0. Graceful image fallback — never show a broken-image icon.
        If an Unsplash photo fails (offline / blocked), swap in a
        sandstone SVG "artifact plate" so layout stays intact.
     --------------------------------------------------------------------- */
  var PLATE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#D7CCC8"/><stop offset="1" stop-color="#b8a89f"/></linearGradient></defs>' +
    '<rect width="600" height="600" fill="url(#g)"/>' +
    '<g fill="none" stroke="#4E342E" stroke-opacity="0.25" stroke-width="2">' +
    '<circle cx="300" cy="300" r="120"/><circle cx="300" cy="300" r="80"/>' +
    '<path d="M300 60 L340 260 L540 300 L340 340 L300 540 L260 340 L60 300 L260 260 Z" fill="#C9A227" fill-opacity="0.35" stroke="none"/>' +
    '</g><text x="300" y="565" text-anchor="middle" font-family="serif" font-size="26" fill="#4E342E" fill-opacity="0.5">artefact plate</text></svg>'
  );
  $$('img').forEach(function (img) {
    img.addEventListener('error', function handle() {
      img.removeEventListener('error', handle);
      img.src = PLATE;
    });
  });

  /* ---------------------------------------------------------------------
     1. Navigation: sticky state, mobile toggle, active link, smooth scroll
     --------------------------------------------------------------------- */
  var nav = $('#nav'), navToggle = $('#navToggle'), navLinks = $('#navLinks');

  navToggle.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#navLinks a').forEach(function (a) {
    a.addEventListener('click', function () {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* smooth-scroll for any in-page anchor (accounts for reduced motion) */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.getElementById(id.slice(1));
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });

  /* ---------------------------------------------------------------------
     2. Scroll progress bar + depth gauge (stratigraphy signature)
     --------------------------------------------------------------------- */
  var progress = $('#scrollProgress');
  var depthValue = $('#depthValue'), depthName = $('#depthName'), depthFill = $('#depthFill');
  // strata names mapped to scroll depth for the gauge
  var strata = [
    [0.00, 'surface'], [0.12, 'topsoil'], [0.24, 'occupation'], [0.38, 'chalcolithic'],
    [0.52, 'neolithic'], [0.66, 'microlithic'], [0.80, 'palaeolithic'], [0.92, 'bedrock']
  ];

  function onScroll() {
    var st = window.scrollY;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? st / h : 0;
    progress.style.width = (p * 100) + '%';

    // depth gauge
    var idx = 0;
    for (var i = 0; i < strata.length; i++) { if (p >= strata[i][0]) idx = i; }
    depthValue.textContent = ('0' + idx).slice(-2);
    depthName.textContent = strata[idx][1];
    depthFill.style.height = (p * 100) + '%';

    nav.classList.toggle('scrolled', st > 40);
    toTop.classList.toggle('show', st > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------------------
     3. Reveal-on-scroll via IntersectionObserver
     --------------------------------------------------------------------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .tl').forEach(function (el) { io.observe(el); });

  /* ---------------------------------------------------------------------
     4. Animated counters (fire once when visible)
     --------------------------------------------------------------------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target.toLocaleString('en-IN') + suffix; return; }
    var dur = 1600, start = performance.now();
    function tick(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN') + (t === 1 ? suffix : '');
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { animateCount(en.target); countIO.unobserve(en.target); }
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(function (el) { countIO.observe(el); });

  /* ---------------------------------------------------------------------
     5. Hero parallax + floating glyphs
     --------------------------------------------------------------------- */
  var parallaxEls = $$('[data-parallax]');
  if (!reduceMotion && parallaxEls.length) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y > window.innerHeight) return; // only while hero visible
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax'));
        el.style.transform = 'translateY(' + (y * speed) + 'px)';
      });
    }, { passive: true });
  }

  // scatter floating archaeological glyphs
  var floaters = $('#floaters');
  if (floaters && !reduceMotion) {
    var glyphs = ['\u0950', '\u16A0', '\u2698', '\u26CF', '\u0905', '\u2699'];
    for (var g = 0; g < 9; g++) {
      var s = document.createElement('span');
      s.textContent = glyphs[g % glyphs.length];
      s.style.left = Math.random() * 92 + 4 + '%';
      s.style.top = Math.random() * 80 + 8 + '%';
      s.style.fontSize = (18 + Math.random() * 30) + 'px';
      s.style.animationDelay = (Math.random() * 6) + 's';
      s.style.animationDuration = (9 + Math.random() * 8) + 's';
      floaters.appendChild(s);
    }
  }

  /* ---------------------------------------------------------------------
     6. Research: interactive dig timeline
     --------------------------------------------------------------------- */
  var digData = [
    ['Nevasa — the type-site of the Deccan', 'Excavations on the Pravara river established a cultural sequence from the Lower Palaeolithic through the historic period, giving Indian prehistory one of its first stratified benchmarks.'],
    ['Inamgaon — a Chalcolithic village revealed', 'Fifteen field seasons uncovered houses, granaries, a public building and a large burial series, reconstructing an entire farming economy of the second millennium BCE.'],
    ['Chandoli — megalithic and Chalcolithic layers', 'Work here extended the Deccan Chalcolithic map and documented distinctive ceramic traditions and copper objects.'],
    ['Walki — a small settlement in fine detail', 'A focused excavation used to test micro-stratigraphic methods and refine the region\u2019s ceramic chronology.'],
    ['Gilund survey — regional landscape archaeology', 'A collaborative survey linking settlement patterns across the Banas basin to the wider Chalcolithic world.'],
    ['Digital Deccan — legacy data, new methods', 'Photogrammetry, GIS and open archives bring decades of field records into a searchable digital corpus.']
  ];
  var digBtns = $$('#digTimeline .dig'), digTitle = $('#digTitle'), digText = $('#digText'), digDetail = $('#digDetail');
  digBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      digBtns.forEach(function (x) { x.setAttribute('data-active', 'false'); });
      b.setAttribute('data-active', 'true');
      digDetail.style.opacity = 0;
      setTimeout(function () {
        digTitle.textContent = digData[i][0];
        digText.textContent = digData[i][1];
        digDetail.style.opacity = 1;
      }, 180);
    });
  });

  /* ---------------------------------------------------------------------
     7. Museum rail: drag-to-scroll
     --------------------------------------------------------------------- */
  var rail = $('#museumRail');
  if (rail) {
    var down = false, startX, scrollLeft;
    rail.addEventListener('mousedown', function (e) {
      down = true; rail.classList.add('dragging');
      startX = e.pageX - rail.offsetLeft; scrollLeft = rail.scrollLeft;
    });
    ['mouseleave', 'mouseup'].forEach(function (ev) {
      rail.addEventListener(ev, function () { down = false; rail.classList.remove('dragging'); });
    });
    rail.addEventListener('mousemove', function (e) {
      if (!down) return;
      e.preventDefault();
      rail.scrollLeft = scrollLeft - ((e.pageX - rail.offsetLeft) - startX) * 1.5;
    });
    // keyboard support
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') rail.scrollBy({ left: 320, behavior: 'smooth' });
      if (e.key === 'ArrowLeft')  rail.scrollBy({ left: -320, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------------------
     8. Programs: filter chips + expandable cards
     --------------------------------------------------------------------- */
  var progFilters = $('#programFilters');
  if (progFilters) {
    var progCards = $$('#progGrid .prog');
    progFilters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip'); if (!chip) return;
      $$('.chip', progFilters).forEach(function (c) { c.classList.remove('is-on'); });
      chip.classList.add('is-on');
      var f = chip.getAttribute('data-filter');
      progCards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        card.classList.toggle('hide', !show);
      });
    });
    progCards.forEach(function (card) {
      var t = $('.prog__toggle', card);
      t.addEventListener('click', function () {
        var open = card.classList.toggle('open');
        t.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* ---------------------------------------------------------------------
     9. Heritage project map hotspots
     --------------------------------------------------------------------- */
  var projData = [
    ['Excavation', 'Inamgaon, Maharashtra', 'A completely excavated Chalcolithic village \u2014 houses, granaries, burials and a reconstructed farming economy of the second millennium BCE.', 'Seasons: 1968\u20131983 \u00b7 Structures recorded: 130+'],
    ['Type-site', 'Nevasa, Maharashtra', 'The stratified sequence that anchored Deccan prehistory, from Palaeolithic tools to early historic occupation.', 'Cultural phases documented: 6'],
    ['Survey', 'Gangetic & Central plains', 'Landscape survey correlating settlement patterns with river systems and raw-material sources.', 'Transects walked: 400+ km'],
    ['Documentation', 'Coastal heritage corridor', 'Condition survey and photogrammetric recording of monuments at risk from erosion and development.', 'Monuments recorded: 210'],
    ['Survey', 'Central India uplands', 'Rock-art and microlithic scatter survey feeding the Institute\u2019s prehistory database.', 'New sites logged: 58']
  ];
  var pins = $$('#projectMap .pin');
  var pcKind = $('#pcTitle') ? $('.project-card__kind') : null;
  var pcTitle = $('#pcTitle'), pcText = $('#pcText'), pcStat = $('#pcStat'), pcard = $('#projectCard');
  pins.forEach(function (pin) {
    pin.addEventListener('click', function () {
      pins.forEach(function (p) { p.classList.remove('active'); });
      pin.classList.add('active');
      var d = projData[+pin.getAttribute('data-i')];
      pcard.style.opacity = 0;
      setTimeout(function () {
        if (pcKind) pcKind.textContent = d[0];
        pcTitle.textContent = d[1]; pcText.textContent = d[2]; pcStat.textContent = d[3];
        pcard.style.opacity = 1;
      }, 160);
    });
  });
  if (pins[0]) pins[0].classList.add('active');

  /* ---------------------------------------------------------------------
     10. Testimonial slider (auto + dots)
     --------------------------------------------------------------------- */
  var track = $('#sliderTrack'), dotsWrap = $('#sliderDots');
  if (track) {
    var quotes = $$('.quote', track), idx = 0, timer;
    quotes.forEach(function (_, i) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Go to quote ' + (i + 1));
      if (i === 0) b.classList.add('on');
      b.addEventListener('click', function () { go(i); reset(); });
      dotsWrap.appendChild(b);
    });
    var dots = $$('button', dotsWrap);
    function go(i) {
      idx = (i + quotes.length) % quotes.length;
      track.style.transform = 'translateX(' + (-idx * 100) + '%)';
      dots.forEach(function (d, k) { d.classList.toggle('on', k === idx); });
    }
    function reset() { if (timer) clearInterval(timer); if (!reduceMotion) timer = setInterval(function () { go(idx + 1); }, 6000); }
    reset();
  }

  /* ---------------------------------------------------------------------
     11. Virtual heritage: hotspots + tilt
     --------------------------------------------------------------------- */
  var vaultData = [
    ['Rim & painted band', 'A slipped rim carries a fugitive red-and-black band \u2014 the mineral pigment survives only in shadow, telling us the vessel was decorated after firing.'],
    ['Carination', 'The sharp carination is diagnostic of Malwa-ware and helped date the layer without laboratory methods.'],
    ['Base & wear', 'Abrasion on the base shows the vessel stood and was used, not made purely for burial \u2014 evidence of daily household life.']
  ];
  var hotspots = $$('#artifactStage .hotspot'), vTitle = $('#vaultTitle'), vText = $('#vaultText');
  var vaultDefault = [vTitle ? vTitle.textContent : '', vText ? vText.textContent : ''];
  hotspots.forEach(function (h) {
    var i = +h.getAttribute('data-h');
    function show() {
      hotspots.forEach(function (x) { x.classList.remove('active'); });
      h.classList.add('active');
      vTitle.textContent = vaultData[i][0]; vText.textContent = vaultData[i][1];
    }
    h.addEventListener('mouseenter', show);
    h.addEventListener('click', show);
    h.addEventListener('focus', show);
  });

  var tilt = $('#artifactTilt'), stage = $('#artifactStage');
  if (tilt && stage && !reduceMotion) {
    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'rotateY(' + (x * 16) + 'deg) rotateX(' + (-y * 16) + 'deg)';
    });
    stage.addEventListener('mouseleave', function () {
      tilt.style.transform = 'rotateY(0) rotateX(0)';
    });
  }

  /* ---------------------------------------------------------------------
     12. Gallery filter
     --------------------------------------------------------------------- */
  var galleryFilters = $('#galleryFilters');
  if (galleryFilters) {
    var gtiles = $$('#galleryGrid .gtile');
    galleryFilters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip'); if (!chip) return;
      $$('.chip', galleryFilters).forEach(function (c) { c.classList.remove('is-on'); });
      chip.classList.add('is-on');
      var f = chip.getAttribute('data-filter');
      gtiles.forEach(function (t) {
        t.classList.toggle('hide', !(f === 'all' || t.getAttribute('data-cat') === f));
      });
    });
  }

  /* ---------------------------------------------------------------------
     13. FAQ accordion (single-open)
     --------------------------------------------------------------------- */
  $$('#accordion .acc').forEach(function (acc) {
    var q = $('.acc__q', acc), a = $('.acc__a', acc);
    q.addEventListener('click', function () {
      var isOpen = acc.classList.contains('open');
      $$('#accordion .acc').forEach(function (other) {
        other.classList.remove('open');
        $('.acc__q', other).setAttribute('aria-expanded', 'false');
        $('.acc__a', other).style.maxHeight = null;
      });
      if (!isOpen) {
        acc.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------------------------------------------------------------------
     14. Lightbox (shared by research / campus / gallery)
     --------------------------------------------------------------------- */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  var lbItems = [], lbIndex = 0;
  function collectLb() { return $$('[data-lb]'); }
  function openLb(i) {
    lbItems = collectLb(); lbIndex = i;
    render();
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function render() {
    var node = lbItems[lbIndex];
    var img = $('img', node);
    lbImg.src = img ? img.src : '';
    lbImg.alt = img ? img.alt : '';
    lbCap.textContent = node.getAttribute('data-caption') || (img ? img.alt : '');
  }
  function closeLb() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function step(n) { lbIndex = (lbIndex + n + lbItems.length) % lbItems.length; render(); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lb]');
    if (t) { e.preventDefault(); openLb(collectLb().indexOf(t)); }
  });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { step(-1); });
  $('#lbNext').addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  /* ---------------------------------------------------------------------
     15. Forms (contact + newsletter) — client-side feedback only
     --------------------------------------------------------------------- */
  var cform = $('#contactForm'), note = $('#formNote');
  if (cform) {
    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['cname', 'cemail', 'cmsg'].forEach(function (id) {
        var input = document.getElementById(id);
        var valid = input.value.trim() !== '' && (input.type !== 'email' || /.+@.+\..+/.test(input.value));
        input.parentElement.classList.toggle('err', !valid);
        if (!valid) ok = false;
      });
      if (!ok) { note.textContent = 'Please complete the highlighted fields.'; note.style.color = '#e0908a'; return; }
      note.textContent = 'Thank you — your message has reached the Institute. We reply within two working days.';
      note.style.color = 'var(--gold)';
      cform.reset();
    });
  }
  var newsForm = $('#newsForm'), newsNote = $('#newsNote');
  if (newsForm) {
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#news').value.trim();
      if (!/.+@.+\..+/.test(v)) { newsNote.textContent = 'Enter a valid email address.'; return; }
      newsNote.textContent = 'Subscribed. Watch for the next Bulletin.';
      newsForm.reset();
    });
  }

  /* ---------------------------------------------------------------------
     16. Back to top + active nav highlight (section spy)
     --------------------------------------------------------------------- */
  var toTop = $('#toTop');
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  var sections = $$('section[id]');
  var linkMap = {};
  $$('#navLinks a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href && href.charAt(0) === '#') linkMap[href.slice(1)] = a;
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        var id = en.target.id;
        Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.toggle('active', k === id); });
      }
    });
  }, { threshold: 0.4, rootMargin: '-20% 0px -55% 0px' });
  sections.forEach(function (s) { spy.observe(s); });

  /* ---------------------------------------------------------------------
     17. Footer year + first paint
     --------------------------------------------------------------------- */
  $('#year').textContent = new Date().getFullYear();
  onScroll();
})();
