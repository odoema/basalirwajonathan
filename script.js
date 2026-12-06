(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav');
  var bar = document.querySelector('.progress');
  var toTop = document.querySelector('.to-top');

  /* Scroll progress, sticky nav state, back-to-top */
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var y = h.scrollTop || document.body.scrollTop;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (toTop) toTop.classList.toggle('show', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var links = document.querySelector('.links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Reveal on scroll, with stagger inside groups */
  var revealEls = document.querySelectorAll('[data-reveal]');
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.setAttribute('data-reveal', child.getAttribute('data-reveal') || 'up');
      child.style.setProperty('--d', (i * 90) + 'ms');
    });
  });
  revealEls = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Count-up numbers */
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduce) { el.textContent = target; return; }
    var start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCount);
  }

  /* Active section highlight in nav */
  var navLinks = document.querySelectorAll('.links a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { so.observe(s); });
  }

  /* Portrait tilt */
  var tilt = document.querySelector('.portrait-wrap');
  if (tilt && !reduce && window.matchMedia('(pointer: fine)').matches) {
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    tilt.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  /* Card spotlight follows the pointer */
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Gallery lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery figure'));
  var box = document.querySelector('.lightbox');
  if (box && items.length) {
    var img = box.querySelector('img');
    var cap = box.querySelector('.lb-caption');
    var idx = 0, lastFocus = null;
    function show(i) {
      idx = (i + items.length) % items.length;
      var src = items[idx].querySelector('img');
      img.src = src.getAttribute('data-full') || src.getAttribute('src');
      img.alt = src.getAttribute('alt');
      cap.textContent = items[idx].querySelector('figcaption').textContent;
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      box.hidden = false;
      requestAnimationFrame(function () { box.classList.add('open'); });
      document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    }
    function close() {
      box.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(function () { box.hidden = true; }, reduce ? 0 : 250);
      if (lastFocus) lastFocus.focus();
    }
    items.forEach(function (f, i) {
      var b = f.querySelector('button');
      b.addEventListener('click', function () { open(i); });
    });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    box.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* Enquiry form opens an email to Jonathan */
  var form = document.getElementById('enquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var body = 'Name: ' + f.name.value + '\nOrganisation: ' + f.org.value + '\nEmail: ' + f.email.value +
        '\nService: ' + f.service.value + '\n\n' + f.message.value;
      window.location.href = 'mailto:basalirwajonathan247@gmail.com?subject=' + encodeURIComponent('Enquiry: ' + f.service.value) +
        '&body=' + encodeURIComponent(body);
    });
  }

  /* Footer year */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();

/* Clickable cards with detail panel */
(function () {
  var modal = document.querySelector('.modal');
  if (!modal) return;
  var body = modal.querySelector('.modal-body');
  var enquire = modal.querySelector('.modal-enquire');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastFocus = null, currentService = '';
  var arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function openDetail(id) {
    var tpl = document.getElementById('d-' + id);
    if (!tpl) return;
    lastFocus = document.activeElement;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    currentService = tpl.getAttribute('data-service') || '';
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add('open'); });
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal-panel').scrollTop = 0;
    modal.querySelector('.modal-close').focus();
  }
  function closeDetail() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { modal.hidden = true; }, reduce ? 0 : 260);
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('[data-detail]').forEach(function (card) {
    var id = card.getAttribute('data-detail');
    var isPkg = card.classList.contains('pkg');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'more';
    btn.innerHTML = (isPkg ? 'See what’s included ' : 'View services &amp; fees ') + arrow;
    var enquireLink = card.querySelector('a.btn');
    if (enquireLink) card.insertBefore(btn, enquireLink); else card.appendChild(btn);
    btn.addEventListener('click', function (e) { e.stopPropagation(); openDetail(id); });
    card.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      openDetail(id);
    });
  });

  modal.querySelector('.modal-close').addEventListener('click', closeDetail);
  modal.querySelector('.modal-dismiss').addEventListener('click', closeDetail);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeDetail(); });
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDetail();
    if (e.key === 'Tab') {
      var f = modal.querySelectorAll('a[href], button:not([disabled])');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  enquire.addEventListener('click', function () {
    closeDetail();
    var sel = document.querySelector('#enquiry select[name="service"]');
    if (sel && currentService) {
      var txt = document.createElement('textarea'); txt.innerHTML = currentService;
      Array.prototype.forEach.call(sel.options, function (o) { if (o.text === txt.value) sel.value = o.value; });
    }
  });
})();
