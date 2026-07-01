/* Loans & SSI Upgrade & Support — script.js */

document.addEventListener('DOMContentLoaded', () => {

  // ── Loading overlay ──────────────────────────────────────────────
  const overlay = document.querySelector('.loading-overlay');
  if (overlay) {
    window.addEventListener('load', () => {
      setTimeout(() => overlay.classList.add('fade-out'), 300);
      setTimeout(() => overlay.remove(), 800);
    });
  }

  // ── Sticky navbar ────────────────────────────────────────────────
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Active nav link ──────────────────────────────────────────────
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ── Hamburger menu ───────────────────────────────────────────────
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      })
    );
    document.addEventListener('click', e => {
      if (!navbar.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });
  }

  // ── Smooth scrolling ─────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── Fade-in on scroll ────────────────────────────────────────────
  const fadeEls = document.querySelectorAll('.fade-in');
  const observer = new IntersectionObserver(
    entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  fadeEls.forEach(el => observer.observe(el));

  // ── Counter animation ────────────────────────────────────────────
  const countEls = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const dec    = el.dataset.dec ? parseInt(el.dataset.dec) : 0;
      let start    = null;
      const duration = 2000;
      const step = ts => {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        el.textContent = prefix + (eased * target).toFixed(dec) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  countEls.forEach(el => countObserver.observe(el));

  // ── Back to top ───────────────────────────────────────────────────
  const btt = document.querySelector('.back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ── FAQ accordion ────────────────────────────────────────────────
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // ── Contact form (contact.html) ───────────────────────────────────
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateForm(contactForm)) return;

      const btn = contactForm.querySelector('.submit-btn');
      btn.disabled = true;
      btn.textContent = 'Sending…';

      // FormSubmit handles the actual email delivery
      const data = new FormData(contactForm);
      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          contactForm.style.display = 'none';
          document.getElementById('successMsg').classList.add('show');
        } else {
          throw new Error();
        }
      } catch {
        btn.disabled = false;
        btn.textContent = 'Send Message';
        alert('There was a problem submitting your form. Please try again or email us directly.');
      }
    });
  }

  // ── Apply form ────────────────────────────────────────────────────
  const applyForm = document.getElementById('applyForm');
  if (applyForm) {
    applyForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateForm(applyForm)) return;

      const btn = applyForm.querySelector('.submit-btn');
      btn.disabled = true;
      btn.textContent = 'Submitting…';

      const data = new FormData(applyForm);
      try {
        const res = await fetch(applyForm.action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          applyForm.style.display = 'none';
          document.getElementById('applySuccessMsg').classList.add('show');
        } else {
          throw new Error();
        }
      } catch {
        btn.disabled = false;
        btn.textContent = 'Submit Application';
        alert('There was a problem submitting your application. Please try again.');
      }
    });
  }

  // ── Form validation helper ────────────────────────────────────────
  function validateForm(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      const errEl = field.parentElement.querySelector('.field-error');
      const isEmpty = field.type === 'radio'
        ? !form.querySelector(`[name="${field.name}"]:checked`)
        : !field.value.trim();

      if (isEmpty) {
        field.classList.add('error');
        if (errEl) errEl.classList.add('show');
        valid = false;
      } else {
        field.classList.remove('error');
        if (errEl) errEl.classList.remove('show');
      }

      if (field.type === 'email' && field.value.trim()) {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        if (!ok) {
          field.classList.add('error');
          if (errEl) { errEl.textContent = 'Please enter a valid email address.'; errEl.classList.add('show'); }
          valid = false;
        }
      }
    });

    if (!valid) {
      const first = form.querySelector('.error');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return valid;
  }

  // ── Clear field errors on input ───────────────────────────────────
  document.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error');
      const errEl = field.parentElement.querySelector('.field-error');
      if (errEl) errEl.classList.remove('show');
    });
  });

});
