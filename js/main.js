/* ============================================
   Personal Link Hub — Ozodbek
   AntiGravity / Glassmorphism Platform
   JavaScript — Interaktivlik & Animatsiyalar
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initThemeToggle();
  initStaggerAnimation();
  initTiltEffect();
  initCopyToClipboard();
  initPortfolioSlider();
  initModal();
  initClickTracking();
  initLanguageSwitcher();
});

/* ── Particle Background (Lightweight Canvas Stars) ── */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;
  const PARTICLE_COUNT = 45;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        opacity: Math.random() * 0.4 + 0.1,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    // Use gold & light-gold for particles matching the new palette
    const colors = isDark
      ? [[212, 175, 55], [243, 229, 171]]   // gold & light gold
      : [[154, 52, 18], [212, 175, 55]];    // rust & gold

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.008;

      // Wrap around screen
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      const opacity = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));
      const color = colors[i % 2]; // Alternate between violet and cyan
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${opacity})`;
      ctx.fill();
    });

    animId = requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      resize();
      createParticles();
    }, 150);
  });
}

/* ── Theme Toggle (Dark / Light) ── */
function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  // Check system preference first, then saved preference
  const saved = localStorage.getItem('linkhub-theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    document.documentElement.setAttribute('data-theme', 'light');
  }

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('linkhub-theme', next);

    // Small scale animation on toggle
    toggle.style.transform = 'scale(0.85)';
    setTimeout(() => { toggle.style.transform = ''; }, 200);
  });
}

/* ── Stagger Animation (IntersectionObserver) ── */
function initStaggerAnimation() {
  const items = document.querySelectorAll('.stagger-item');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = (el.dataset.stagger || 0) * 100;
        setTimeout(() => {
          el.classList.add('visible');
        }, delay);
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -20px 0px'
  });

  items.forEach((item, index) => {
    item.dataset.stagger = index;
    observer.observe(item);
  });
}

/* ── 3D Tilt Effect on Cards ── */
function initTiltEffect() {
  // Only apply tilt on non-touch devices for better UX
  if ('ontouchstart' in window) return;

  const cards = document.querySelectorAll('.card, .card-featured');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -3;
      const rotateY = ((x - centerX) / centerX) * 3;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      setTimeout(() => {
        card.style.transition = '';
      }, 500);
    });
  });
}

/* ── Copy to Clipboard ── */
function initCopyToClipboard() {
  const copyBtns = document.querySelectorAll('[data-copy]');

  copyBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const value = btn.getAttribute('data-copy');

      try {
        await navigator.clipboard.writeText(value);
        btn.classList.add('copied');

        // Change icon to checkmark
        const originalSVG = btn.innerHTML;
        btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

        const lang = localStorage.getItem('linkhub-lang') || 'uz';
        showToast(TRANSLATIONS[lang].copied);

        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = originalSVG;
        }, 2000);

        // Track copy event
        trackEvent('copy', value);
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        const lang = localStorage.getItem('linkhub-lang') || 'uz';
        showToast(TRANSLATIONS[lang].copied);
      }
    });
  });
}

/* ── Toast Notification ── */
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  const textEl = toast.querySelector('.toast-text');
  if (textEl) textEl.textContent = message;

  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2200);
}

/* ── Portfolio Slider ── */
function initPortfolioSlider() {
  const slider = document.querySelector('.portfolio-slider');
  if (!slider) return;

  let isDown = false;
  let startX;
  let scrollLeft;

  slider.addEventListener('mousedown', (e) => {
    isDown = true;
    slider.style.cursor = 'grabbing';
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
  });

  slider.addEventListener('mouseleave', () => {
    isDown = false;
    slider.style.cursor = '';
  });

  slider.addEventListener('mouseup', () => {
    isDown = false;
    slider.style.cursor = '';
  });

  slider.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startX) * 1.5;
    slider.scrollLeft = scrollLeft - walk;
  });
}

/* ── Modal (Portfolio Image Lightbox) ── */
function initModal() {
  const overlay = document.getElementById('modal-overlay');
  const modalImg = document.getElementById('modal-image');
  const closeBtn = document.getElementById('modal-close');

  if (!overlay || !modalImg) return;

  // Open modal on portfolio item click
  document.querySelectorAll('.portfolio-item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) {
        modalImg.src = img.src;
        modalImg.alt = img.alt;
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        trackEvent('portfolio_view', img.alt || 'portfolio_item');
      }
    });
  });

  // Close modal
  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ── Click Tracking (GA4 + Console Fallback) ── */
function initClickTracking() {
  document.querySelectorAll('[data-track]').forEach(el => {
    el.addEventListener('click', () => {
      const label = el.getAttribute('data-track');
      trackEvent('link_click', label);
    });
  });
}

function trackEvent(action, label) {
  // Google Analytics 4
  if (typeof gtag === 'function') {
    gtag('event', action, {
      event_category: 'engagement',
      event_label: label
    });
  }

  // Meta Pixel
  if (typeof fbq === 'function') {
    fbq('trackCustom', action, { label: label });
  }

  // Console log for development
  console.log(`[Track] ${action}: ${label}`);
}

/* ── Smooth link opening ── */
document.querySelectorAll('a[href^="http"]').forEach(link => {
  if (!link.hasAttribute('target')) {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  }
});

/* ── Multilingual Translation Dictionary ── */
const TRANSLATIONS = {
  uz: {
    bio: "Sun'iy intellekt va kreativ kontent orqali kelajak texnologiyalarini bugundan yarataman. Kurslar, mentorlik va hamkorlik uchun — quyidagi havolalardan foydalaning.",
    status: "Hamkorlik uchun ochiq",
    specProjects: "⭐ Maxsus Loyihalar",
    courseTitle: "AI Master Course — To'liq Kurs",
    courseDesc: "Sun'iy intellekt yordamida professional darajadagi kontentlarni yarating. 40+ dars, amaliy loyihalar va sertifikat bilan.",
    courseCta: "Kursni ko'rish",
    socialLabel: "📱 Ijtimoiy Tarmoqlar",
    instaDesc: "Reels & Stories portfolio",
    tgDesc: "AI Mastercommunity",
    ytDesc: "Video darsliklar",
    liDesc: "Professional profil",
    quickCopy: "📋 Tezkor Nusxalash",
    tgLabel: "Telegram",
    emailLabel: "Email",
    footerContact: "Telegram orqali aloqa",
    copyright: "Barcha huquqlar himoyalangan.",
    copied: "Nusxalandi! ✓"
  },
  ru: {
    bio: "Я создаю технологии будущего уже сегодня с помощью искусственного интеллекта и креативного контента. Для курсов, менторства и сотрудничества — используйте ссылки ниже.",
    status: "Открыт для сотрудничества",
    specProjects: "⭐ Особые Проекты",
    courseTitle: "AI Master Course — Полный Курс",
    courseDesc: "Создавайте профессиональный контент с помощью искусственного интеллекта. Более 40 уроков, практические проекты и сертификат.",
    courseCta: "Смотреть курс",
    socialLabel: "📱 Социальные Сети",
    instaDesc: "Портфолио Reels и Stories",
    tgDesc: "AI Мастер-сообщество",
    ytDesc: "Видео-уроки",
    liDesc: "Профессиональный профиль",
    quickCopy: "📋 Быстрое Копирование",
    tgLabel: "Телеграм",
    emailLabel: "Эл. почта",
    footerContact: "Связаться через Telegram",
    copyright: "Все права защищены.",
    copied: "Скопировано! ✓"
  },
  en: {
    bio: "I create the technologies of the future today through artificial intelligence and creative content. For courses, mentorship, and collaboration — use the links below.",
    status: "Open to collaboration",
    specProjects: "⭐ Special Projects",
    courseTitle: "AI Master Course — Full Course",
    courseDesc: "Create professional-level content using artificial intelligence. 40+ lessons, practical projects, and certificate included.",
    courseCta: "View Course",
    socialLabel: "📱 Social Networks",
    instaDesc: "Reels & Stories portfolio",
    tgDesc: "AI Mastercommunity",
    ytDesc: "Video tutorials",
    liDesc: "Professional profile",
    quickCopy: "📋 Quick Copy",
    tgLabel: "Telegram",
    emailLabel: "Email",
    footerContact: "Contact via Telegram",
    copyright: "All rights reserved.",
    copied: "Copied! ✓"
  }
};

/* ── Language Switcher Engine ── */
function initLanguageSwitcher() {
  const langBtns = document.querySelectorAll('.lang-btn');
  if (!langBtns.length) return;

  const elements = {
    bio: document.querySelector('[data-i18n="bio"]'),
    status: document.querySelector('[data-i18n="status"]'),
    specProjects: document.querySelector('[data-i18n="specProjects"]'),
    courseTitle: document.querySelector('[data-i18n="courseTitle"]'),
    courseDesc: document.querySelector('[data-i18n="courseDesc"]'),
    courseCta: document.querySelector('[data-i18n="courseCta"]'),
    socialLabel: document.querySelector('[data-i18n="socialLabel"]'),
    instaDesc: document.querySelector('[data-i18n="instaDesc"]'),
    tgDesc: document.querySelector('[data-i18n="tgDesc"]'),
    ytDesc: document.querySelector('[data-i18n="ytDesc"]'),
    liDesc: document.querySelector('[data-i18n="liDesc"]'),
    quickCopy: document.querySelector('[data-i18n="quickCopy"]'),
    tgLabel: document.querySelector('[data-i18n="tgLabel"]'),
    emailLabel: document.querySelector('[data-i18n="emailLabel"]'),
    footerContact: document.querySelector('[data-i18n="footerContact"]'),
    copyright: document.querySelector('[data-i18n="copyright"]')
  };

  function setLanguage(lang) {
    localStorage.setItem('linkhub-lang', lang);
    document.documentElement.setAttribute('lang', lang);

    langBtns.forEach(btn => {
      if (btn.getAttribute('data-lang') === lang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    Object.keys(elements).forEach(key => {
      const el = elements[key];
      if (el) {
        el.textContent = TRANSLATIONS[lang][key];
      }
    });
  }

  // Check saved lang or default to uz
  const savedLang = localStorage.getItem('linkhub-lang') || 'uz';
  setLanguage(savedLang);

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      setLanguage(lang);
    });
  });
}
