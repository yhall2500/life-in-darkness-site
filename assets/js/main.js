/**
 * Life in Darkness — Main JavaScript (adapted for the redesigned site)
 * Mobile navigation, dropdowns and their ARIA state live in lid-nav.js.
 */
(function () {
  'use strict';
  var cfg = window.LID_CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* NAV — scroll state */
  var nav = document.getElementById('mainNav');
  function handleScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 60); }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* SMOOTH SCROLL for same-page anchors (skips links handled by page scripts) */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      var id = a.getAttribute('href');
      if (id.length <= 1) return;
      var t = document.getElementById(id.slice(1));
      if (!t) return;
      e.preventDefault();
      var navH = nav ? nav.getBoundingClientRect().height : 0;
      window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - navH - 16, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
    });
  });

  /* SCROLL REVEAL — skipped when the visitor prefers reduced motion */
  var revealTargets = document.querySelectorAll('.pillar-card, .program-card, .process-step, .testimonial, .transparency-card');
  if (!reduceMotion && revealTargets.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.opacity = '1';
        en.target.style.transform = 'none';
        io.unobserve(en.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    revealTargets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: no flash
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      el.style.transition = 'opacity .5s ease, transform .5s ease';
      io.observe(el);
    });
  }

  /* FORMS — Netlify submission. Success is shown ONLY after an HTTP 2xx response.
     On failure, entered information is preserved and an accessible error is announced. */
  function statusEl(form) {
    var s = form.querySelector('.lid-form-status');
    if (!s) {
      s = document.createElement('p');
      s.className = 'lid-form-status';
      s.setAttribute('role', 'status');
      s.setAttribute('aria-live', 'polite');
      form.appendChild(s);
    }
    return s;
  }
  function post(form) {
    return fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res;
    });
  }
  function firstInvalid(form) {
    var bad = form.querySelector(':invalid:not(fieldset):not(form)');
    if (bad) {
      form.querySelectorAll('[aria-invalid="true"]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      bad.setAttribute('aria-invalid', 'true');
      bad.focus();
      if (bad.reportValidity) bad.reportValidity();
    }
    return bad;
  }

  document.querySelectorAll('form.newsletter-form').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (firstInvalid(form)) return;
      var btn = form.querySelector('button[type="submit"], button');
      var label = btn ? btn.textContent : '';
      var s = statusEl(form);
      if (btn) { btn.disabled = true; btn.textContent = 'Subscribing…'; }
      s.className = 'lid-form-status';
      s.textContent = '';
      post(form).then(function () {
        var input = form.querySelector('input[type="email"]');
        if (input) input.value = '';
        s.classList.add('is-success');
        s.textContent = 'Thank you. You are subscribed.';
      }).catch(function () {
        s.classList.add('is-error');
        s.textContent = 'We could not complete your subscription. Please check your connection and try again.';
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });

  document.querySelectorAll('form[data-netlify="true"]:not(.newsletter-form)').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (firstInvalid(form)) return;
      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.textContent : '';
      var s = statusEl(form);
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      s.className = 'lid-form-status';
      s.textContent = '';
      post(form).then(function () {
        var done = document.createElement('div');
        done.className = 'lid-form-success';
        done.setAttribute('role', 'status');
        done.setAttribute('tabindex', '-1');
        done.innerHTML = '<h3>Thank you</h3><p>Your message has been received. A member of our team will respond within two business days.</p><p class="lid-form-note">This form is not monitored for emergencies. In crisis, call or text <a href="tel:988">988</a>; for immediate danger, call <a href="tel:911">911</a>.</p>';
        form.replaceWith(done);
        done.focus();
      }).catch(function () {
        s.classList.add('is-error');
        s.textContent = 'Your message was not sent. Your information has been kept — please try again, or email contact@lifeindarkness.org.';
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') && e.target.checkValidity()) e.target.removeAttribute('aria-invalid'); });
  });

  /* SOLICITATION GATE: preview is visual only; active checkout is production-only. */
  var host = location.hostname.toLowerCase().replace(/^www\./, '');
  var isProd = host === 'lifeindarkness.org';
  var preview = !isProd && new URLSearchParams(location.search).get('giving-preview') === '1';
  var liveGiving = isProd && cfg.SOLICITATION_ENABLED === true &&
    typeof cfg.DONATION_URL === 'string' && /^https:\/\/www\.zeffy\.com\/en-US\/donation-form\/[a-z0-9-]+$/.test(cfg.DONATION_URL);
  /* Header Give goes directly to the secure campaign when live giving is enabled.
     Otherwise retain the informational page; never expose a payment link in preview. */
  document.querySelectorAll('a.nav-give').forEach(function (a) {
    if (!liveGiving) return;
    a.href = cfg.DONATION_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', 'Give — secure Zeffy donation form (opens in a new tab)');
  });
  document.querySelectorAll('[data-giving]').forEach(function (el) {
    if (!liveGiving && !preview) { el.remove(); return; }
    el.hidden = false;
    if (!liveGiving) {
      el.setAttribute('data-giving-preview', '');
      el.querySelectorAll('[data-preview-note]').forEach(function (note) { note.hidden = false; });
      return;
    }
    el.querySelectorAll('button[data-donation-action]').forEach(function (btn) {
      var a = document.createElement('a');
      a.className = btn.className;
      a.href = cfg.DONATION_URL;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = btn.textContent;
      var hint = document.createElement('span');
      hint.className = 'sr-only';
      hint.textContent = ' (opens secure Zeffy form in a new tab)';
      a.appendChild(hint);
      btn.replaceWith(a);
    });
  });
  document.querySelectorAll('[data-giving-off]').forEach(function (el) { if (liveGiving) el.remove(); });
  if (!liveGiving) {
    document.querySelectorAll('a[href*="zeffy.com"], a[href*="paypal.com"], a[href*="qgiv.com"], a[href*="givebutter"], a[href*="donorbox"], a[href*="stripe.com"], a[href*="checkout"]').forEach(function (a) {
      (a.closest('li') || a).remove();
    });
  }

  /* ANALYTICS — intentionally none. ANALYTICS_ENABLED must remain false. */
})();
