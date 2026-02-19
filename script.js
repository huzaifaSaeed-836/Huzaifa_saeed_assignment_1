/**
 * PAF-IAST Website — script.js
 * Handles: Navbar, Hero Slider, Scroll Animations,
 *          Scroll-to-top, Ticker, Contact Form, Counters
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ════════════════════════════════
     1. NAVBAR — Active + Scroll Shrink
  ═══════════════════════════════════ */
  const navbar    = document.getElementById('navbar');
  const navItems  = document.querySelectorAll('.nav-item');
  const sections  = document.querySelectorAll('section[id]');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Toggle mobile menu
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
  });

  // Close mobile menu on link click
  navItems.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    });
  });

  // Highlight active nav link on scroll
  function updateActiveNav() {
    const scrollPos = window.scrollY + 120;
    let current = '';

    sections.forEach(section => {
      if (scrollPos >= section.offsetTop) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  /* ════════════════════════════════
     2. HERO SLIDER
  ═══════════════════════════════════ */
  const slides   = document.querySelectorAll('.slide');
  const slDots   = document.querySelectorAll('.sl-dot');
  let   current  = 0;
  let   sliderInterval;

  function goToSlide(idx) {
    slides[current].classList.remove('active');
    slDots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    slDots[current].classList.add('active');
  }

  function nextSlide() {
    goToSlide(current + 1);
  }

  function startSlider() {
    sliderInterval = setInterval(nextSlide, 5000);
  }

  slDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(sliderInterval);
      goToSlide(i);
      startSlider();
    });
  });

  startSlider();

  /* ════════════════════════════════
     3. SCROLL-TO-TOP BUTTON
  ═══════════════════════════════════ */
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ════════════════════════════════
     4. INTERSECTION OBSERVER — Reveal Animations
  ═══════════════════════════════════ */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        // Stagger siblings slightly
        const siblings = Array.from(entry.target.parentElement.children);
        const order    = siblings.indexOf(entry.target);
        const delay    = Math.min(order * 90, 400); // max 400ms delay

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);

        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold:   0.12,
    rootMargin: '0px 0px -50px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ════════════════════════════════
     5. COUNTER ANIMATION (Hero stats)
  ═══════════════════════════════════ */
  const counters = document.querySelectorAll('.hstat-num');

  const counterTargets = {
    '70+':  { target: 70,   suffix: '+',  prefix: '' },
    '4206': { target: 4206, suffix: '',   prefix: '' },
    '132':  { target: 132,  suffix: '',   prefix: '' },
    '484':  { target: 484,  suffix: '',   prefix: '' },
  };

  function animateCounter(el, target, suffix, prefix, duration = 1800) {
    const startTime = performance.now();
    const easeOut   = t => 1 - Math.pow(1 - t, 3);

    function update(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.floor(easeOut(progress) * target);
      el.textContent = prefix + value.toLocaleString() + (progress === 1 ? suffix : '');
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const original = entry.target.dataset.original;
        const info     = counterTargets[original];
        if (info) {
          animateCounter(entry.target, info.target, info.suffix, info.prefix);
        }
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => {
    const txt = counter.textContent.trim();
    counter.dataset.original = txt;
    statsObserver.observe(counter);
  });

  /* ════════════════════════════════
     6. RESEARCH BANNER — Animate numbers
  ═══════════════════════════════════ */
  const rbNums = document.querySelectorAll('.rb-num');

  const rbTargets = {
    '$10M': { target: 10,  suffix: 'M', prefix: '$' },
    '$50K': { target: 50,  suffix: 'K', prefix: '$' },
    '8+':   { target: 8,   suffix: '+', prefix: '' },
    '100+': { target: 100, suffix: '+', prefix: '' },
  };

  const bannerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const original = entry.target.dataset.original;
        const info     = rbTargets[original];
        if (info) {
          animateCounter(entry.target, info.target, info.suffix, info.prefix, 1400);
        }
        bannerObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  rbNums.forEach(num => {
    const txt = num.textContent.trim();
    num.dataset.original = txt;
    bannerObserver.observe(num);
  });

  /* ════════════════════════════════
     7. CONTACT FORM
  ═══════════════════════════════════ */
  const contactForm = document.getElementById('contactForm');
  const submitBtn   = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Show loading state
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      submitBtn.disabled  = true;
      submitBtn.style.opacity = '0.8';

      // Simulate API call
      setTimeout(() => {
        submitBtn.innerHTML  = originalText;
        submitBtn.disabled   = false;
        submitBtn.style.opacity = '';
        formSuccess.classList.add('show');
        contactForm.reset();

        // Hide success after 5s
        setTimeout(() => {
          formSuccess.classList.remove('show');
        }, 5000);
      }, 1600);
    });
  }

  /* ════════════════════════════════
     8. SMOOTH SCROLL for all anchor links
  ═══════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.scrollY - 74;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    });
  });

  /* ════════════════════════════════
     9. SCROLL EVENT — runs multiple handlers
  ═══════════════════════════════════ */
  function onScroll() {
    const scrollY = window.scrollY;

    // Scroll-to-top visibility
    scrollTopBtn.classList.toggle('visible', scrollY > 500);

    // Active nav link
    updateActiveNav();

    // Navbar background shift
    if (scrollY > 50) {
      navbar.style.boxShadow = '0 4px 30px rgba(0,0,0,0.4)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ════════════════════════════════
     10. PROGRAM CARD — hover shimmer effect
  ═══════════════════════════════════ */
  const progCards = document.querySelectorAll('.prog-card');
  progCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
      const y    = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    });
  });

  /* ════════════════════════════════
     11. GALLERY IMAGE — Lightbox on click
  ═══════════════════════════════════ */
  const galItems  = document.querySelectorAll('.gal-hero, .gal-item');

  function createLightbox(imgSrc, caption) {
    const lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.style.cssText = `
      position:fixed;inset:0;z-index:9999;
      background:rgba(0,0,0,0.92);
      display:flex;align-items:center;justify-content:center;
      flex-direction:column;gap:16px;
      cursor:zoom-out;
      animation:fadeIn 0.3s ease;
    `;
    lb.innerHTML = `
      <style>@keyframes fadeIn{from{opacity:0}to{opacity:1}}</style>
      <img src="${imgSrc}" style="max-width:90vw;max-height:82vh;border-radius:10px;box-shadow:0 30px 80px rgba(0,0,0,0.6);object-fit:contain;" alt="${caption}">
      <p style="color:rgba(255,255,255,0.6);font-size:14px;font-family:Outfit,sans-serif;text-align:center;max-width:600px;">${caption}</p>
      <button style="position:absolute;top:24px;right:28px;background:none;border:none;color:white;font-size:28px;cursor:pointer;opacity:0.6;">✕</button>
    `;
    document.body.appendChild(lb);
    document.body.style.overflow = 'hidden';

    function closeLb() {
      lb.remove();
      document.body.style.overflow = '';
    }

    lb.addEventListener('click', closeLb);
    lb.querySelector('button').addEventListener('click', closeLb);

    // ESC key
    function onKey(e) {
      if (e.key === 'Escape') { closeLb(); document.removeEventListener('keydown', onKey); }
    }
    document.addEventListener('keydown', onKey);
  }

  galItems.forEach(item => {
    item.style.cursor = 'zoom-in';
    item.addEventListener('click', () => {
      const img     = item.querySelector('.gal-img');
      const caption = item.querySelector('.gal-caption, .gal-caption-sm');
      if (img) {
        createLightbox(img.src, caption ? caption.textContent.trim() : '');
      }
    });
  });

  /* ════════════════════════════════
     12. TICKER — Pause on hover
  ═══════════════════════════════════ */
  const tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    tickerTrack.addEventListener('mouseenter', () => {
      tickerTrack.style.animationPlayState = 'paused';
    });
    tickerTrack.addEventListener('mouseleave', () => {
      tickerTrack.style.animationPlayState = 'running';
    });
  }

  /* ════════════════════════════════
     13. Initial call on page load
  ═══════════════════════════════════ */
  updateActiveNav();

  console.log(
    '%c PAF-IAST Website Loaded ✓ ',
    'background:#c8902a;color:#0a1628;font-weight:bold;font-size:14px;padding:4px 10px;border-radius:4px'
  );
});
