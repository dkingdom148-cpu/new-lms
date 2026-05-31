/**
 * EduElite Academy — LMS Landing Page
 * script.js  |  Vanilla JavaScript
 *
 * Sections:
 *  1.  Navbar — scroll-spy, sticky shrink, mobile hamburger
 *  2.  Hero Slider — autoplay, prev/next, dots, swipe, progress bar
 *  3.  Stats — animated count-up
 *  4.  Branch Tabs — timetable filter
 *  5.  Scroll animations — IntersectionObserver fade-in
 *  6.  Scroll-to-top button
 *  7.  Dark / Light Mode Toggle
 *  8.  Smooth anchor scroll
 *  9.  Login Modal → live login_api.php
 *  10. Forgot Password Modal → live reset_api.php
 */

/* ============================================================
   LIVE API ENDPOINTS  (update these if the URLs change)
============================================================ */
const API = {
  LOGIN : 'http://lmstny.free.nf/moodle/login_api.php',
  RESET : 'http://lmstny.free.nf/moodle/reset_api.php',
  DASHBOARD : 'https://lmstny.free.nf/my/index.php',  // post-login redirect
};


/* ============================================================
   1–8  MAIN PAGE BEHAVIOUR
============================================================ */
(function () {
  'use strict';

  /* ──────────────────────────────────────────────────────────
     1. NAVBAR
  ────────────────────────────────────────────────────────── */
  const navbar     = document.getElementById('navbar');
  const hamburger  = document.getElementById('hamburger');
  const navLinks   = document.getElementById('nav-links');
  const navLinkEls = document.querySelectorAll('.nav-link');
  const sections   = document.querySelectorAll('section[id], footer[id]');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateScrollTop();
    highlightActiveNav();
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinkEls.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  function highlightActiveNav() {
    let current = '';
    sections.forEach(sec => { if (sec.getBoundingClientRect().top <= 100) current = sec.id; });
    navLinkEls.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }


  /* ──────────────────────────────────────────────────────────
     2. HERO SLIDER
  ────────────────────────────────────────────────────────── */
  const SLIDE_COUNT = 5;
  const AUTOPLAY_MS = 4000;

  const track       = document.getElementById('slides-track');
  const slides      = document.querySelectorAll('.slide');
  const dots        = document.querySelectorAll('.dot');
  const prevBtn     = document.getElementById('slider-prev');
  const nextBtn     = document.getElementById('slider-next');
  const progressBar = document.getElementById('slider-progress-bar');

  let currentSlide  = 0;
  let autoPlayTimer = null;
  let progressAnim  = null;

  function goToSlide(index) {
    index = ((index % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT;
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    dots[currentSlide].setAttribute('aria-selected', 'false');
    currentSlide = index;
    track.style.transform = `translateX(-${currentSlide * 20}%)`;
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    dots[currentSlide].setAttribute('aria-selected', 'true');
    resetProgress();
    startProgress();
  }

  function resetProgress() {
    if (progressAnim) clearInterval(progressAnim);
    progressBar.style.transition = 'none';
    progressBar.style.width      = '0%';
    void progressBar.offsetWidth;
  }
  function startProgress() {
    progressBar.style.transition = `width ${AUTOPLAY_MS}ms linear`;
    progressBar.style.width      = '100%';
  }
  function startAutoPlay() {
    stopAutoPlay();
    autoPlayTimer = setInterval(() => goToSlide(currentSlide + 1), AUTOPLAY_MS);
  }
  function stopAutoPlay() {
    if (autoPlayTimer) clearInterval(autoPlayTimer);
    if (progressAnim)  clearInterval(progressAnim);
  }

  prevBtn.addEventListener('click', () => { stopAutoPlay(); goToSlide(currentSlide - 1); startAutoPlay(); });
  nextBtn.addEventListener('click', () => { stopAutoPlay(); goToSlide(currentSlide + 1); startAutoPlay(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      if (i === currentSlide) return;
      stopAutoPlay(); goToSlide(i); startAutoPlay();
    });
  });

  // Touch / swipe
  let touchStartX = 0;
  const sliderEl  = document.getElementById('hero');
  sliderEl.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  sliderEl.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { stopAutoPlay(); goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1); startAutoPlay(); }
  }, { passive: true });

  sliderEl.addEventListener('mouseenter', stopAutoPlay);
  sliderEl.addEventListener('mouseleave', startAutoPlay);
  sliderEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { stopAutoPlay(); goToSlide(currentSlide + 1); startAutoPlay(); }
    if (e.key === 'ArrowLeft')  { stopAutoPlay(); goToSlide(currentSlide - 1); startAutoPlay(); }
  });

  slides[0].classList.add('active');
  dots[0].classList.add('active');
  startProgress();
  startAutoPlay();


  /* ──────────────────────────────────────────────────────────
     3. STATS COUNT-UP
  ────────────────────────────────────────────────────────── */
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsAnimated = false;

  function animateCountUp(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const steps  = 60;
    const stepMs = 1800 / steps;
    let current  = 0;
    const inc    = target / steps;
    const timer  = setInterval(() => {
      current += inc;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current).toLocaleString();
    }, stepMs);
  }

  const statsSection  = document.getElementById('stats');
  const statsObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !statsAnimated) {
      statsAnimated = true;
      statNumbers.forEach(animateCountUp);
    }
  }, { threshold: 0.4 });
  if (statsSection) statsObserver.observe(statsSection);


  /* ──────────────────────────────────────────────────────────
     4. BRANCH TABS — TIMETABLE FILTER
  ────────────────────────────────────────────────────────── */
  const branchTabs = document.querySelectorAll('.branch-tab');
  const classCards = document.querySelectorAll('.timetable-card');

  // Ensure cards start visible
  classCards.forEach(card => {
    card.style.opacity   = '1';
    card.style.transform = 'translateY(0)';
    card.style.transition = '';
  });

  branchTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      branchTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const branch = tab.getAttribute('data-branch');
      classCards.forEach((card, i) => {
        const match = branch === 'all' || card.getAttribute('data-branch') === branch;
        if (match) {
          card.classList.remove('hidden');
          card.style.opacity   = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            card.style.opacity    = '1';
            card.style.transform  = 'translateY(0)';
          }, i * 60);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });


  /* ──────────────────────────────────────────────────────────
     5. SCROLL ANIMATIONS (IntersectionObserver fade-in-up)
  ────────────────────────────────────────────────────────── */
  const animatableSelectors = [
    '.testimonial-card', '.timetable-card', '.stat-item', '.section-header',
    '.teacher-image-wrap', '.teacher-content', '.highlight-item',
    '.footer-brand', '.footer-col',
  ];
  const animatables = document.querySelectorAll(animatableSelectors.join(','));
  animatables.forEach(el => {
    el.setAttribute('data-anim', '');
    const siblings = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-anim'));
    el.style.transitionDelay = `${siblings.indexOf(el) * 0.07}s`;
  });

  const scrollObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  animatables.forEach(el => scrollObserver.observe(el));


  /* ──────────────────────────────────────────────────────────
     6. SCROLL-TO-TOP BUTTON
  ────────────────────────────────────────────────────────── */
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  function updateScrollTop() {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  }
  scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


  /* ──────────────────────────────────────────────────────────
     7. DARK / LIGHT MODE TOGGLE
  ────────────────────────────────────────────────────────── */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const THEME_KEY      = 'eduelite-theme';

  function applyTheme(theme) {
    document.body.classList.toggle('light', theme === 'light');
    themeToggleBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    themeToggleBtn.setAttribute('title',      theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  }

  themeToggleBtn.addEventListener('click', () => {
    const next = document.body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  });

  (function initTheme() {
    let saved = 'dark';
    try { saved = localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) {}
    applyTheme(saved);
  })();


  /* ──────────────────────────────────────────────────────────
     8. SMOOTH ANCHOR SCROLL (offset for fixed navbar)
  ────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      const navbarH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--navbar-h'), 10) || 72;
      window.scrollTo({ top: targetEl.getBoundingClientRect().top + window.scrollY - navbarH, behavior: 'smooth' });
    });
  });

})();


/* ============================================================
   9. LOGIN MODAL
   Sends POST JSON to: http://lmstny.free.nf/moodle/login_api.php
   Accepts email OR username. Redirects to Moodle on success.
============================================================ */
(function () {
  'use strict';

  /* ── Elements ─────────────────────────────────────────── */
  const overlay     = document.getElementById('lm-overlay');
  const closeBtn    = document.getElementById('lm-close-btn');
  const lmThemeBtn  = document.getElementById('lm-theme-btn');
  const navLoginBtn = document.getElementById('nav-login-btn');

  const form        = document.getElementById('lm-form');
  const usernameInp = document.getElementById('lm-username');
  const passwordInp = document.getElementById('lm-password');
  const pwToggle    = document.getElementById('lm-pw-toggle');
  const eyeOpen     = pwToggle.querySelector('.lm-eye-open');
  const eyeClosed   = pwToggle.querySelector('.lm-eye-closed');

  const submitBtn   = document.getElementById('lm-submit');
  const btnText     = submitBtn.querySelector('.lm-btn-text');
  const btnSpinner  = submitBtn.querySelector('.lm-btn-spinner');

  const errorBox    = document.getElementById('lm-error');
  const errorText   = document.getElementById('lm-error-text');
  const successBox  = document.getElementById('lm-success');

  const fieldUser   = document.getElementById('lm-field-username');
  const fieldPass   = document.getElementById('lm-field-password');
  const userErr     = document.getElementById('lm-username-err');
  const passErr     = document.getElementById('lm-password-err');

  const THEME_KEY   = 'eduelite-theme';

  /* ── Open / Close ─────────────────────────────────────── */
  function openModal() {
    overlay.removeAttribute('aria-hidden');
    overlay.classList.add('lm-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => usernameInp.focus(), 350);
  }

  function closeModal() {
    overlay.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('lm-open');
    document.body.style.overflow = '';
    resetForm();
  }

  if (navLoginBtn) navLoginBtn.addEventListener('click', e => { e.preventDefault(); openModal(); });
  document.querySelectorAll('a[href="#login"]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); openModal(); }));
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  closeBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('lm-open')) closeModal(); });

  /* ── Theme Toggle (synced with main page) ─────────────── */
  function syncModalTheme() {
    const isLight = document.body.classList.contains('light');
    lmThemeBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  }
  syncModalTheme();

  lmThemeBtn.addEventListener('click', () => {
    const next = document.body.classList.contains('light') ? 'dark' : 'light';
    document.body.classList.toggle('light', next === 'light');
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    syncModalTheme();
    const mainToggle = document.getElementById('theme-toggle');
    if (mainToggle) mainToggle.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  });

  /* ── Password Show/Hide ───────────────────────────────── */
  pwToggle.addEventListener('click', () => {
    const show = passwordInp.type === 'password';
    passwordInp.type            = show ? 'text' : 'password';
    eyeOpen.style.display       = show ? 'none' : '';
    eyeClosed.style.display     = show ? ''     : 'none';
    pwToggle.setAttribute('aria-label',   show ? 'Hide password' : 'Show password');
    pwToggle.setAttribute('aria-pressed', show ? 'true'          : 'false');
  });

  /* ── Validation helpers ───────────────────────────────── */
  function setErr(fieldEl, errEl, msg) { fieldEl.classList.add('lm-field--error'); errEl.textContent = msg; }
  function clrErr(fieldEl, errEl)      { fieldEl.classList.remove('lm-field--error'); errEl.textContent = ''; }

  function validateForm() {
    let ok = true;
    clrErr(fieldUser, userErr); clrErr(fieldPass, passErr); hideAlerts();
    if (!usernameInp.value.trim()) { setErr(fieldUser, userErr, 'Username or email is required.'); ok = false; }
    if (!passwordInp.value)        { setErr(fieldPass, passErr, 'Password is required.'); ok = false; }
    return ok;
  }

  /* ── Alert helpers ────────────────────────────────────── */
  function showError(msg) {
    errorText.textContent = msg;
    errorBox.hidden = false; successBox.hidden = true;
    errorBox.style.animation = 'none'; void errorBox.offsetWidth; errorBox.style.animation = '';
  }
  function showSuccess(msg) {
    successBox.querySelector('#lm-success-text').textContent = msg;
    successBox.hidden = false; errorBox.hidden = true;
  }
  function hideAlerts() { errorBox.hidden = true; successBox.hidden = true; }

  /* ── Loading state ────────────────────────────────────── */
  function setLoading(on) {
    submitBtn.disabled = usernameInp.disabled = passwordInp.disabled = on;
    btnText.hidden = on; btnSpinner.hidden = !on;
  }

  /* ── Reset form ───────────────────────────────────────── */
  function resetForm() {
    form.reset(); hideAlerts();
    clrErr(fieldUser, userErr); clrErr(fieldPass, passErr); setLoading(false);
    passwordInp.type = 'password'; eyeOpen.style.display = ''; eyeClosed.style.display = 'none';
  }

  /* ── SUBMIT → POST to live Login API ─────────────────────
     Endpoint : http://lmstny.free.nf/moodle/login_api.php
     Body     : JSON { email|username, password }
     Success  : { success: true, user: { id, username, firstname, lastname } }
     Failure  : { success: false, message: "..." }
     On OK    : redirect to https://lmstny.free.nf/my/index.php
  ────────────────────────────────────────────────────────── */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm()) return;

    const credential = usernameInp.value.trim();
    const password   = passwordInp.value;

    // Detect email vs username so the PHP API gets the right field
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credential);
    const payload  = isEmail
      ? { email: credential, password }
      : { username: credential, password };

    setLoading(true); hideAlerts();

    try {
      const resp = await fetch(API.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await resp.json().catch(() => ({}));

      if (data.success) {
        showSuccess(`Welcome back, ${data.user?.firstname || credential}! Redirecting to your dashboard…`);
        // Cache non-sensitive info for UI display
        try {
          localStorage.setItem('lms_user', JSON.stringify({
            id: data.user.id, username: data.user.username,
            firstname: data.user.firstname, lastname: data.user.lastname,
          }));
        } catch (_) {}
        // Redirect to Moodle dashboard after 1.8 s
        setTimeout(() => { window.location.href = API.DASHBOARD; }, 1800);

      } else {
        showError(data.message || 'Invalid credentials. Please check and try again.');
        setLoading(false);
        passwordInp.value = '';
        passwordInp.focus();
      }

    } catch (err) {
      showError('Could not reach the server. Check your internet connection and try again.');
      console.error('[EduElite] Login fetch error:', err);
      setLoading(false);
    }
  });

  usernameInp.addEventListener('input', () => clrErr(fieldUser, userErr));
  passwordInp.addEventListener('input', () => clrErr(fieldPass, passErr));

})();


/* ============================================================
   10. FORGOT PASSWORD MODAL
   Injected into <body> at runtime. Sends POST JSON to:
   http://lmstny.free.nf/moodle/reset_api.php
   { action: "request", email: "user@example.com" }
============================================================ */
(function () {
  'use strict';

  /* ── Inject modal HTML ────────────────────────────────── */
  document.body.insertAdjacentHTML('beforeend', `
  <div class="lm-overlay fp-overlay" id="fp-overlay" role="dialog"
       aria-modal="true" aria-labelledby="fp-heading" aria-hidden="true">
    <div class="lm-card fp-card" id="fp-card">

      <div class="lm-header">
        <div class="lm-brand">
          <div class="lm-brand-icon" aria-hidden="true">🔑</div>
          <span class="lm-brand-name">Reset Password</span>
        </div>
        <button class="lm-close-btn" id="fp-close-btn" aria-label="Close reset dialog">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <div class="lm-body">
        <h2 class="lm-heading" id="fp-heading">Forgot Your Password?</h2>
        <p class="lm-sub">Enter your registered email address and we&rsquo;ll send you a secure reset link.</p>

        <div class="lm-alert lm-alert--error" id="fp-error" role="alert" aria-live="polite" hidden>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.6"/>
            <path d="M10 6v4M10 13.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span id="fp-error-text">Something went wrong. Please try again.</span>
        </div>

        <div class="lm-alert lm-alert--success" id="fp-success" role="status" aria-live="polite" hidden>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.6"/>
            <path d="M6.5 10l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span id="fp-success-text">Reset link sent! Check your inbox (and spam folder).</span>
        </div>

        <form id="fp-form" novalidate autocomplete="off">
          <div class="lm-field" id="fp-field-email">
            <label for="fp-email" class="lm-label">Registered Email Address</label>
            <div class="lm-input-wrap">
              <span class="lm-input-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <rect x="2" y="4" width="16" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M2 7l8 5 8-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </span>
              <input type="email" id="fp-email" name="fp-email" class="lm-input"
                     placeholder="you@example.com" autocomplete="email" required />
            </div>
            <span class="lm-field-error" id="fp-email-err" role="alert"></span>
          </div>

          <button type="submit" class="lm-submit-btn" id="fp-submit">
            <span class="lm-btn-text" id="fp-btn-text">Send Reset Link</span>
            <span class="lm-btn-spinner" hidden aria-hidden="true" id="fp-spinner">
              <svg class="lm-spinner-svg" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3"
                        stroke-dasharray="28" stroke-dashoffset="7" stroke-linecap="round"/>
              </svg>
            </span>
          </button>
        </form>

        <p class="lm-register-line" style="margin-top:1rem">
          Remembered it?
          <a href="#" class="lm-register-link" id="fp-back-login">Back to Sign In</a>
        </p>
      </div>

    </div>
  </div>`);

  /* ── Wire elements ────────────────────────────────────── */
  const fpOverlay    = document.getElementById('fp-overlay');
  const fpCloseBtn   = document.getElementById('fp-close-btn');
  const fpBackLogin  = document.getElementById('fp-back-login');
  const fpForm       = document.getElementById('fp-form');
  const fpEmailInp   = document.getElementById('fp-email');
  const fpEmailErr   = document.getElementById('fp-email-err');
  const fpFieldEmail = document.getElementById('fp-field-email');
  const fpSubmitBtn  = document.getElementById('fp-submit');
  const fpBtnText    = document.getElementById('fp-btn-text');
  const fpSpinner    = document.getElementById('fp-spinner');
  const fpErrorBox   = document.getElementById('fp-error');
  const fpErrorText  = document.getElementById('fp-error-text');
  const fpSuccessBox = document.getElementById('fp-success');
  const fpSuccessTxt = document.getElementById('fp-success-text');

  /* ── Open / Close ─────────────────────────────────────── */
  function openFP() {
    fpOverlay.removeAttribute('aria-hidden');
    fpOverlay.classList.add('lm-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => fpEmailInp.focus(), 300);
  }
  function closeFP() {
    fpOverlay.setAttribute('aria-hidden', 'true');
    fpOverlay.classList.remove('lm-open');
    document.body.style.overflow = '';
    resetFPForm();
  }

  fpCloseBtn.addEventListener('click', closeFP);
  fpOverlay.addEventListener('click', e => { if (e.target === fpOverlay) closeFP(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && fpOverlay.classList.contains('lm-open')) closeFP(); });

  /* ── "Forgot password?" link in the login modal ────────── */
  const forgotLink = document.querySelector('.lm-forgot');
  if (forgotLink) {
    forgotLink.addEventListener('click', e => {
      e.preventDefault();
      const loginOverlay = document.getElementById('lm-overlay');
      if (loginOverlay) { loginOverlay.setAttribute('aria-hidden', 'true'); loginOverlay.classList.remove('lm-open'); }
      openFP();
    });
  }

  /* ── "Back to Sign In" link ─────────────────────────────── */
  fpBackLogin.addEventListener('click', e => {
    e.preventDefault();
    closeFP();
    const loginOverlay = document.getElementById('lm-overlay');
    if (loginOverlay) {
      loginOverlay.removeAttribute('aria-hidden');
      loginOverlay.classList.add('lm-open');
      setTimeout(() => document.getElementById('lm-username')?.focus(), 350);
    }
  });

  /* ── Alert helpers ────────────────────────────────────── */
  function showFPError(msg)   { fpErrorText.textContent = msg; fpErrorBox.hidden = false; fpSuccessBox.hidden = true; }
  function showFPSuccess(msg) { fpSuccessTxt.textContent = msg; fpSuccessBox.hidden = false; fpErrorBox.hidden = true; }
  function hideFPAlerts()     { fpErrorBox.hidden = true; fpSuccessBox.hidden = true; }

  function setFPLoading(on) {
    fpSubmitBtn.disabled = fpEmailInp.disabled = on;
    fpBtnText.hidden = on; fpSpinner.hidden = !on;
  }

  function resetFPForm() {
    fpForm.reset(); hideFPAlerts();
    fpFieldEmail.classList.remove('lm-field--error');
    fpEmailErr.textContent = '';
    setFPLoading(false);
    fpBtnText.textContent = 'Send Reset Link';
  }

  /* ── SUBMIT → POST to live Reset API ─────────────────────
     Endpoint: http://lmstny.free.nf/moodle/reset_api.php
     Body    : JSON { action: "request", email: "user@example.com" }
     Success : { success: true, message: "If that email..." }
     Failure : { success: false, message: "..." }

     NOTE: The API always returns success:true for valid emails
     (even if the email doesn't exist) to prevent enumeration attacks.
  ────────────────────────────────────────────────────────── */
  fpForm.addEventListener('submit', async e => {
    e.preventDefault();
    hideFPAlerts();

    const email = fpEmailInp.value.trim();

    // Client-side validation
    if (!email) {
      fpFieldEmail.classList.add('lm-field--error');
      fpEmailErr.textContent = 'Email address is required.';
      fpEmailInp.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fpFieldEmail.classList.add('lm-field--error');
      fpEmailErr.textContent = 'Please enter a valid email address (e.g. name@example.com).';
      fpEmailInp.focus();
      return;
    }
    fpFieldEmail.classList.remove('lm-field--error');
    fpEmailErr.textContent = '';

    setFPLoading(true);

    try {
      const resp = await fetch(API.RESET, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request', email }),
      });

      const data = await resp.json().catch(() => ({}));

      if (data.success) {
        showFPSuccess(
          data.message ||
          'If that email is registered, a reset link has been sent. Check your inbox (and spam folder).'
        );
        // Disable form so user can't spam submit
        fpEmailInp.disabled  = true;
        fpSubmitBtn.disabled = true;
        fpBtnText.hidden     = false;
        fpSpinner.hidden     = true;
        fpBtnText.textContent = '✓ Link Sent';

      } else {
        showFPError(data.message || 'Could not send reset link. Please try again.');
        setFPLoading(false);
      }

    } catch (err) {
      showFPError('Could not reach the server. Check your connection and try again.');
      console.error('[EduElite] Reset request fetch error:', err);
      setFPLoading(false);
    }
  });

  fpEmailInp.addEventListener('input', () => {
    fpFieldEmail.classList.remove('lm-field--error');
    fpEmailErr.textContent = '';
  });

})();
