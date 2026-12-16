/* Muthaiga Residency (concept): menu, filters, search, enquiry form and reveal. */
(function () {
  'use strict';

  /* Mobile menu */
  var btn = document.querySelector('[data-menu-btn]');
  var nav = document.querySelector('[data-nav]');
  function setNav(open) { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); }
  if (btn && nav) {
    btn.addEventListener('click', function () { setNav(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
  }

  /* Header shadow on scroll */
  var header = document.querySelector('[data-header]');
  window.addEventListener('scroll', function () { header.classList.toggle('is-scrolled', window.scrollY > 8); }, { passive: true });

  /* ---------------- Listings filters ---------------- */
  var grid = document.querySelector('[data-grid]');
  var homes = Array.prototype.slice.call(document.querySelectorAll('[data-home]'));
  var segBtns = Array.prototype.slice.call(document.querySelectorAll('[data-mode]')).filter(function (b) { return b.tagName === 'BUTTON'; });
  var bedsSel = document.querySelector('[data-beds]');
  var areaSel = document.querySelector('[data-area]');
  var sortSel = document.querySelector('[data-sort]');
  var results = document.querySelector('[data-results]');
  var empty = document.querySelector('[data-empty]');
  var state = { mode: 'all', beds: 0, area: '', sort: '' };

  function apply() {
    var shown = 0;
    homes.forEach(function (h) {
      var ok = (state.mode === 'all' || h.dataset.mode === state.mode) &&
        Number(h.dataset.beds) >= state.beds &&
        (!state.area || h.dataset.area === state.area);
      h.hidden = !ok;
      if (ok) { shown++; h.classList.add('is-visible'); }
    });
    var sorted = homes.slice().sort(function (a, b) {
      if (!state.sort) return a.dataset.order - b.dataset.order;
      // Compare sale prices with sale prices and rents with rents: rentals are listed after sales
      var ma = a.dataset.mode === 'rent' ? 1 : 0, mb = b.dataset.mode === 'rent' ? 1 : 0;
      if (state.mode === 'all' && ma !== mb) return ma - mb;
      return state.sort === 'asc' ? a.dataset.price - b.dataset.price : b.dataset.price - a.dataset.price;
    });
    sorted.forEach(function (h) { grid.appendChild(h); });
    segBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)); });
    bedsSel.value = String(state.beds); areaSel.value = state.area; sortSel.value = state.sort;
    var label = state.mode === 'sale' ? ' for sale' : state.mode === 'rent' ? ' for rent' : '';
    results.textContent = shown === 1 ? 'Showing 1 home' + label : 'Showing ' + shown + ' homes' + label;
    empty.hidden = shown > 0;
  }

  if (grid) {
    segBtns.forEach(function (b) { b.addEventListener('click', function () { state.mode = b.dataset.mode; apply(); }); });
    bedsSel.addEventListener('change', function () { state.beds = Number(bedsSel.value); apply(); });
    areaSel.addEventListener('change', function () { state.area = areaSel.value; apply(); });
    sortSel.addEventListener('change', function () { state.sort = sortSel.value; apply(); });
    document.querySelector('[data-reset]').addEventListener('click', function () { state = { mode: 'all', beds: 0, area: '', sort: '' }; apply(); });

    /* "Buy" / "Rent" links in the menu */
    document.querySelectorAll('[data-mode-link]').forEach(function (a) {
      a.addEventListener('click', function () { state.mode = a.dataset.modeLink; apply(); });
    });

    /* Hero search */
    var finder = document.querySelector('[data-finder]');
    if (finder) {
      finder.addEventListener('submit', function (e) {
        e.preventDefault();
        state.mode = finder.elements.fmode.value;
        state.beds = Number(finder.elements.fbeds.value);
        state.area = finder.elements.farea.value;
        apply();
        document.getElementById('homes').scrollIntoView();
      });
    }
    apply();
  }

  /* ---------------- Enquiry form (demo: nothing is sent) ---------------- */
  var form = document.querySelector('[data-enquire]');
  if (form) {
    var status = form.querySelector('[data-status]');

    /* "Enquire about this home" picks that home in the form */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-enquire-home]');
      if (!a) return;
      form.elements.home.value = a.dataset.enquireHome;
      form.classList.remove('highlight'); void form.offsetWidth; form.classList.add('highlight');
      setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 600);
    });

    function fixed(e) {
      var f = e.target;
      if (f.getAttribute('aria-invalid') === 'true' && f.value.trim()) f.setAttribute('aria-invalid', 'false');
      if (status.classList.contains('err') && !form.querySelector('[aria-invalid="true"]')) { status.className = 'form-status'; status.textContent = ''; }
    }
    form.addEventListener('input', fixed);
    form.addEventListener('change', fixed);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      ['name', 'phone'].forEach(function (k) {
        var f = form.elements[k];
        var ok = f.value.trim() !== '' && (k !== 'phone' || f.value.replace(/\D/g, '').length >= 9);
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = f;
      });
      var email = form.elements.email;
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.setAttribute('aria-invalid', 'true'); bad = bad || email;
      }
      if (bad) {
        status.className = 'form-status err';
        status.textContent = 'Please add your full name and a valid phone number' + (email.getAttribute('aria-invalid') === 'true' ? ', and check your email address.' : '.');
        bad.focus();
        return;
      }
      var first = form.elements.name.value.trim().split(' ')[0];
      var sel = form.elements.home;
      var what = sel.value ? sel.options[sel.selectedIndex].text.replace(/ \((for sale|for rent)\)$/, '') : 'finding your next home';
      var ref = 'MR-' + String(Math.floor(10000 + Math.random() * 90000));
      status.className = 'form-status ok';
      status.textContent = 'Thank you, ' + first + '! Your enquiry about ' + what + ' has reference ' + ref +
        '. This is a design sample, so nothing was sent. On a live site, an agent would call you back.';
      form.reset();
    });
  }

  /* Floating photos: move gently at their own speed while scrolling */
  var floaters = document.querySelectorAll('[data-parallax]');
  if (floaters.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      floaters.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        el.style.translate = '0 ' + ((r.top + r.height / 2 - vh / 2) * -speed).toFixed(1) + 'px';
      });
      ticking = false;
    };
    var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }

  /* Scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  items.forEach(function (el) { io.observe(el); });
})();
