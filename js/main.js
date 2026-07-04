/**
 * HOTFIT — Luxury Women's Wellness Studio
 * Vanilla JavaScript interactions
 */

(function () {
  'use strict';

  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = navMenu?.querySelectorAll('a, .nav-cta, .nav-schedule') ?? [];

  let scrollLockCount = 0;

  function lockScroll() {
    scrollLockCount += 1;
    if (scrollLockCount === 1) {
      document.body.style.overflow = 'hidden';
    }
  }

  function unlockScroll() {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.body.style.overflow = '';
    }
  }

  function setMobileNavOpen(isOpen) {
    navMenu?.classList.toggle('active', isOpen);
    navToggle?.classList.toggle('active', isOpen);
    navToggle?.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('nav-open', isOpen);

    if (isOpen) {
      lockScroll();
    } else {
      unlockScroll();
    }
  }

  function closeMobileNav() {
    if (!navMenu?.classList.contains('active')) return;
    setMobileNavOpen(false);
  }

  /* Header scroll state */
  function updateHeader() {
    if (window.scrollY > 40) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* Mobile navigation */
  navToggle?.addEventListener('click', () => {
    setMobileNavOpen(!navMenu?.classList.contains('active'));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileNav();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu?.classList.contains('active')) {
      closeMobileNav();
    }
  });

  window.addEventListener('resize', () => {
    if (window.matchMedia('(min-width: 1200px)').matches) {
      closeMobileNav();
    }
  }, { passive: true });

  /* Scroll reveal animations */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* Hero: reveal immediately on load */
  document.querySelectorAll('.hero .reveal').forEach((el) => {
    setTimeout(() => el.classList.add('visible'), 200);
  });

  /* Touch swipe helper */
  function bindSwipe(element, onSwipeLeft, onSwipeRight) {
    if (!element) return;

    let touchStartX = 0;
    let touchStartY = 0;

    element.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      },
      { passive: true }
    );

    element.addEventListener(
      'touchend',
      (e) => {
        const diffX = e.changedTouches[0].screenX - touchStartX;
        const diffY = e.changedTouches[0].screenY - touchStartY;

        if (Math.abs(diffX) < 50 || Math.abs(diffX) < Math.abs(diffY)) return;

        if (diffX > 0) {
          onSwipeRight?.();
        } else {
          onSwipeLeft?.();
        }
      },
      { passive: true }
    );
  }

  /* Gallery lightbox */
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const galleryImages = Array.from(galleryItems).map((item) => {
    const img = item.querySelector('img');
    return { src: img?.src ?? '', alt: img?.alt ?? '' };
  });

  let currentGalleryIndex = 0;

  function openLightbox(index) {
    currentGalleryIndex = index;
    const { src, alt } = galleryImages[currentGalleryIndex];
    if (!lightbox || !lightboxImage) return;

    lightboxImage.src = src;
    lightboxImage.alt = alt;
    lightbox.removeAttribute('hidden');
    lightbox.classList.add('is-open');
    lockScroll();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    unlockScroll();
    setTimeout(() => {
      lightbox.setAttribute('hidden', '');
      if (lightboxImage) lightboxImage.src = '';
    }, 400);
  }

  function showGalleryImage(direction) {
    currentGalleryIndex =
      (currentGalleryIndex + direction + galleryImages.length) % galleryImages.length;
    const { src, alt } = galleryImages[currentGalleryIndex];
    lightboxImage.src = src;
    lightboxImage.alt = alt;
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => showGalleryImage(-1));
  lightboxNext?.addEventListener('click', () => showGalleryImage(1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  bindSwipe(lightbox, () => showGalleryImage(1), () => showGalleryImage(-1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showGalleryImage(-1);
    if (e.key === 'ArrowRight') showGalleryImage(1);
  });

  /* Testimonials slider */
  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialCards = testimonialTrack?.querySelectorAll('.testimonial-card') ?? [];
  const testimonialPrev = document.getElementById('testimonialPrev');
  const testimonialNext = document.getElementById('testimonialNext');
  const testimonialDots = document.getElementById('testimonialDots');

  let currentTestimonial = 0;
  let testimonialInterval;

  function syncTestimonialTrackHeight() {
    if (!testimonialTrack) return;
    const active = testimonialTrack.querySelector('.testimonial-card.active');
    if (!active) return;
    testimonialTrack.style.minHeight = `${active.offsetHeight}px`;
  }

  function setTestimonial(index) {
    currentTestimonial = (index + testimonialCards.length) % testimonialCards.length;

    testimonialCards.forEach((card, i) => {
      card.classList.toggle('active', i === currentTestimonial);
    });

    const dots = testimonialDots?.querySelectorAll('.testimonial-dot');
    dots?.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentTestimonial);
    });

    syncTestimonialTrackHeight();
  }

  function createTestimonialDots() {
    if (!testimonialDots) return;
    testimonialDots.innerHTML = '';
    testimonialCards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'testimonial-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Перейти к отзыву ${i + 1}`);
      dot.addEventListener('click', () => {
        setTestimonial(i);
        resetTestimonialAutoplay();
      });
      testimonialDots.appendChild(dot);
    });
  }

  function resetTestimonialAutoplay() {
    clearInterval(testimonialInterval);
    testimonialInterval = setInterval(() => {
      setTestimonial(currentTestimonial + 1);
    }, 6000);
  }

  testimonialPrev?.addEventListener('click', () => {
    setTestimonial(currentTestimonial - 1);
    resetTestimonialAutoplay();
  });

  testimonialNext?.addEventListener('click', () => {
    setTestimonial(currentTestimonial + 1);
    resetTestimonialAutoplay();
  });

  bindSwipe(
    testimonialTrack,
    () => {
      setTestimonial(currentTestimonial + 1);
      resetTestimonialAutoplay();
    },
    () => {
      setTestimonial(currentTestimonial - 1);
      resetTestimonialAutoplay();
    }
  );

  if (testimonialCards.length > 0) {
    createTestimonialDots();
    setTestimonial(0);
    syncTestimonialTrackHeight();
    resetTestimonialAutoplay();
    window.addEventListener('resize', syncTestimonialTrackHeight, { passive: true });
  }

  /* FAQ accordion */
  const faqItems = document.querySelectorAll('.faq-item');

  function closeFaqItem(item) {
    item.classList.remove('open');
    item.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
    const answer = item.querySelector('.faq-answer');
    if (answer) answer.style.maxHeight = '0';
  }

  function openFaqItem(item) {
    const answer = item.querySelector('.faq-answer');
    item.classList.add('open');
    item.querySelector('.faq-question')?.setAttribute('aria-expanded', 'true');
    if (answer) answer.style.maxHeight = `${answer.scrollHeight}px`;
  }

  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    question?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        if (other !== item) closeFaqItem(other);
      });

      if (isOpen) {
        closeFaqItem(item);
      } else {
        openFaqItem(item);
      }
    });
  });

  window.addEventListener(
    'resize',
    () => {
      faqItems.forEach((item) => {
        if (!item.classList.contains('open')) return;
        const answer = item.querySelector('.faq-answer');
        if (answer) answer.style.maxHeight = `${answer.scrollHeight}px`;
      });
    },
    { passive: true }
  );

  /* Contact form */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = contactForm.querySelector('#name');
    const email = contactForm.querySelector('#email');
    const message = contactForm.querySelector('#message');

    if (!name?.value.trim() || !email?.value.trim() || !message?.value.trim()) {
      return;
    }

    contactForm.reset();
    if (formSuccess) {
      formSuccess.hidden = false;
      setTimeout(() => {
        formSuccess.hidden = true;
      }, 5000);
    }
  });

  /* Footer year */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Schedule modal */
  const scheduleModal = document.getElementById('scheduleModal');
  const scheduleModalBackdrop = document.getElementById('scheduleModalBackdrop');
  const scheduleModalClose = document.getElementById('scheduleModalClose');
  const scheduleTriggers = document.querySelectorAll('.js-schedule-open');

  function closeScheduleModal() {
    if (!scheduleModal?.classList.contains('is-open')) return;
    scheduleModal.classList.remove('is-open');
    scheduleModal.setAttribute('hidden', '');
    unlockScroll();
  }

  function openScheduleModal() {
    if (!scheduleModal) return;

    closeMobileNav();
    scheduleModal.removeAttribute('hidden');
    requestAnimationFrame(() => scheduleModal.classList.add('is-open'));
    lockScroll();
  }

  scheduleTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openScheduleModal();
    });
  });

  scheduleModalClose?.addEventListener('click', closeScheduleModal);
  scheduleModalBackdrop?.addEventListener('click', closeScheduleModal);

  /* Booking modal */
  const bookingModal = document.getElementById('bookingModal');
  const bookingModalBackdrop = document.getElementById('bookingModalBackdrop');
  const bookingModalClose = document.getElementById('bookingModalClose');
  const bookingModalForm = document.getElementById('bookingModalForm');
  const bookingModalSuccess = document.getElementById('bookingModalSuccess');
  const modalInterest = document.getElementById('modalInterest');
  const bookingTriggers = document.querySelectorAll('.js-booking-open');

  function closeBookingModal() {
    if (!bookingModal?.classList.contains('is-open')) return;
    bookingModal.classList.remove('is-open');
    bookingModal.setAttribute('hidden', '');
    unlockScroll();
  }

  function openBookingModal(interest) {
    if (!bookingModal) return;

    closeMobileNav();
    closeScheduleModal();

    if (modalInterest && interest) {
      modalInterest.value = interest;
    }

    if (bookingModalSuccess) bookingModalSuccess.hidden = true;

    bookingModal.removeAttribute('hidden');
    requestAnimationFrame(() => bookingModal.classList.add('is-open'));
    lockScroll();

    const firstInput = bookingModalForm?.querySelector('#modalName');
    setTimeout(() => firstInput?.focus(), 100);
  }

  bookingTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const interest = trigger.getAttribute('data-booking-interest') || '';
      openBookingModal(interest);
    });
  });

  bookingModalClose?.addEventListener('click', closeBookingModal);
  bookingModalBackdrop?.addEventListener('click', closeBookingModal);

  bookingModalForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = bookingModalForm.querySelector('#modalName');
    const phone = bookingModalForm.querySelector('#modalPhone');
    const studio = bookingModalForm.querySelector('#modalStudio');

    if (!name?.value.trim() || !phone?.value.trim() || !studio?.value) return;

    bookingModalForm.reset();
    if (bookingModalSuccess) {
      bookingModalSuccess.hidden = false;
      setTimeout(() => {
        bookingModalSuccess.hidden = true;
        closeBookingModal();
      }, 2800);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (bookingModal?.classList.contains('is-open')) closeBookingModal();
    else if (scheduleModal?.classList.contains('is-open')) closeScheduleModal();
  });
})();
