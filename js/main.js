/* =========================================================
   Study in Romania - main.js
   All interactive functionality for the site
   ========================================================= */

(function () {
  'use strict';

  /* ----------------------------------------
     Helper: $ / $$ shortcuts
  ---------------------------------------- */
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  /* ----------------------------------------
     Page loader hide on load
  ---------------------------------------- */
  window.addEventListener('load', () => {
    const loader = $('.page-loader');
    if (loader) {
      setTimeout(() => loader.classList.add('hidden'), 400);
    }
  });

  /* ----------------------------------------
     Set current year in footer
  ---------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    $$('.js-year').forEach(el => el.textContent = new Date().getFullYear());
  });

  /* ----------------------------------------
     Sticky navbar with scroll effect
  ---------------------------------------- */
  const navbar = $('.navbar');
  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 24) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* ----------------------------------------
     Highlight active nav link based on current page
  ---------------------------------------- */
  function setActiveNav() {
    const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    $$('.nav-links a').forEach(link => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href === path || (path === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }
  setActiveNav();

  /* ----------------------------------------
     Mobile hamburger menu
  ---------------------------------------- */
  const hamburger = $('.hamburger');
  const navLinks = $('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
      const expanded = hamburger.classList.contains('active');
      hamburger.setAttribute('aria-expanded', expanded);
    });
    // Close menu when a link is clicked
    $$('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
      }
    });
  }

  /* ----------------------------------------
     Smooth scroll for in-page anchors
  ---------------------------------------- */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = this.getAttribute('href');
      if (target.length > 1 && document.querySelector(target)) {
        e.preventDefault();
        const el = document.querySelector(target);
        const top = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ----------------------------------------
     Back-to-top button
  ---------------------------------------- */
  const backToTop = $('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    }, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------
     Scroll-reveal animations using IntersectionObserver
  ---------------------------------------- */
  const reveals = $$('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in-view'));
  }

  /* ----------------------------------------
     Animated counters (data-count="5000")
  ---------------------------------------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      let formatted;
      if (Number.isInteger(target)) formatted = Math.floor(value).toLocaleString();
      else formatted = value.toFixed(1);
      el.textContent = formatted + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = (Number.isInteger(target) ? target.toLocaleString() : target.toFixed(1)) + suffix;
    }
    requestAnimationFrame(tick);
  }

  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const cIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(el => cIo.observe(el));
  }

  /* ----------------------------------------
     FAQ accordion
  ---------------------------------------- */
  $$('.faq-item').forEach(item => {
    const q = $('.faq-q', item);
    if (!q) return;
    q.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      // Close siblings within same list
      const list = item.closest('.faq-list');
      if (list) {
        $$('.faq-item', list).forEach(s => {
          if (s !== item) {
            s.classList.remove('active');
            const sq = $('.faq-q', s);
            if (sq) sq.setAttribute('aria-expanded', 'false');
          }
        });
      }
      item.classList.toggle('active', !isActive);
      q.setAttribute('aria-expanded', !isActive);
    });
  });

  /* ----------------------------------------
     Testimonial slider
  ---------------------------------------- */
  function initSlider(root) {
    const track = $('.testimonial-track', root);
    const slides = $$('.testimonial-card', root);
    const prevBtn = $('.slider-prev', root);
    const nextBtn = $('.slider-next', root);
    const dotsWrap = $('.slider-dots', root);
    if (!track || !slides.length) return;

    let index = 0;
    let autoplayTimer;

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      });
    }

    function update() {
      track.style.transform = `translateX(-${index * 100}%)`;
      if (dotsWrap) {
        $$('.slider-dot', dotsWrap).forEach((d, i) => {
          d.classList.toggle('active', i === index);
        });
      }
    }
    function goTo(i) {
      index = (i + slides.length) % slides.length;
      update();
      restartAutoplay();
    }
    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    function startAutoplay() {
      autoplayTimer = setInterval(next, 6000);
    }
    function restartAutoplay() {
      clearInterval(autoplayTimer);
      startAutoplay();
    }
    root.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
    root.addEventListener('mouseleave', startAutoplay);

    // Touch swipe support
    let startX = 0, deltaX = 0;
    track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; deltaX = 0; }, { passive: true });
    track.addEventListener('touchmove', (e) => { deltaX = e.touches[0].clientX - startX; }, { passive: true });
    track.addEventListener('touchend', () => {
      if (Math.abs(deltaX) > 50) {
        if (deltaX < 0) next();
        else prev();
      }
    });

    update();
    startAutoplay();
  }
  $$('.testimonial-slider').forEach(initSlider);

  /* ----------------------------------------
     University search + filter
  ---------------------------------------- */
  const uniSearch = $('#uniSearch');
  const uniGrid = $('#uniGrid');
  const filterChips = $$('.chip[data-filter]');

  function applyUniFilter() {
    if (!uniGrid) return;
    const term = (uniSearch && uniSearch.value || '').trim().toLowerCase();
    const activeChip = $('.chip.active[data-filter]');
    const filter = activeChip ? activeChip.dataset.filter : 'all';
    const cards = $$('.uni-card', uniGrid);
    let visibleCount = 0;
    cards.forEach(card => {
      const name = (card.dataset.name || '').toLowerCase();
      const location = (card.dataset.location || '').toLowerCase();
      const programs = (card.dataset.programs || '').toLowerCase();
      const category = (card.dataset.category || '').toLowerCase();
      const matchesSearch = !term || name.includes(term) || location.includes(term) || programs.includes(term);
      const matchesFilter = filter === 'all' || category === filter;
      if (matchesSearch && matchesFilter) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });
    const empty = $('#uniEmpty');
    if (empty) empty.style.display = visibleCount === 0 ? 'block' : 'none';
  }
  if (uniSearch) uniSearch.addEventListener('input', applyUniFilter);
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      applyUniFilter();
    });
  });

  /* ----------------------------------------
     Contact form validation
  ---------------------------------------- */
  const contactForm = $('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const name = $('#cf-name', contactForm);
      const email = $('#cf-email', contactForm);
      const phone = $('#cf-phone', contactForm);
      const message = $('#cf-message', contactForm);

      function setError(input, hasError) {
        const group = input.closest('.form-group');
        if (group) group.classList.toggle('has-error', hasError);
      }

      // Name
      if (!name.value.trim() || name.value.trim().length < 2) { setError(name, true); valid = false; }
      else setError(name, false);

      // Email
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(email.value.trim())) { setError(email, true); valid = false; }
      else setError(email, false);

      // Phone (optional but if provided must be valid)
      if (phone && phone.value.trim()) {
        const phoneRe = /^[+0-9\s\-()]{7,}$/;
        if (!phoneRe.test(phone.value.trim())) { setError(phone, true); valid = false; }
        else setError(phone, false);
      } else if (phone) {
        setError(phone, false);
      }

      // Message
      if (!message.value.trim() || message.value.trim().length < 10) { setError(message, true); valid = false; }
      else setError(message, false);

      const successMsg = $('.form-msg.js-success', contactForm);
      const errorMsg = $('.form-msg.js-error', contactForm);
      if (successMsg) successMsg.style.display = 'none';
      if (errorMsg) errorMsg.style.display = 'none';

      if (!valid) {
        if (errorMsg) {
          errorMsg.style.display = 'block';
          errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Simulated success — in production, replace with fetch() to a backend.
      if (successMsg) {
        successMsg.style.display = 'block';
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      contactForm.reset();
    });

    // Clear error on input
    $$('.form-control', contactForm).forEach(input => {
      input.addEventListener('input', () => {
        const group = input.closest('.form-group');
        if (group) group.classList.remove('has-error');
      });
    });
  }

  /* ----------------------------------------
     Newsletter form (footer)
  ---------------------------------------- */
  $$('.newsletter-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input) return;
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(input.value.trim())) {
        input.style.borderColor = '#e74c3c';
        return;
      }
      input.style.borderColor = '';
      const btn = form.querySelector('button');
      const originalText = btn.textContent;
      btn.textContent = 'Subscribed ✓';
      btn.disabled = true;
      input.value = '';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 3000);
    });
  });

  /* ----------------------------------------
     Parallax-like hero on scroll (subtle)
  ---------------------------------------- */
  const hero = $('.hero');
  if (hero && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        hero.style.backgroundPositionY = `${y * 0.3}px`;
      }
    }, { passive: true });
  }

})();
