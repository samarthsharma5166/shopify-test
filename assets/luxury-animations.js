/**
 * LUXURY FASHION SHOPIFY THEME - ANIMATIONS & INTERACTIONS
 * Uses GSAP 3, ScrollTrigger, Lenis Smooth Scroll, and IntersectionObserver fallbacks
 */

document.addEventListener('DOMContentLoaded', () => {
  initLenisSmoothScroll();
  initGSAPScrollTrigger();
  initMagneticButtons();
  initScrollFallback();
  initParallaxEffects();
});

/**
 * 1. Lenis Smooth Scroll Initialization
 */
function initLenisSmoothScroll() {
  if (typeof window.Lenis !== 'undefined') {
    const lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Integrate with GSAP ScrollTrigger if available
    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0, 0);
    }
    window.lenis = lenis;
  }
}

/**
 * 2. GSAP ScrollTrigger Reveals
 */
function initGSAPScrollTrigger() {
  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    return;
  }

  window.gsap.registerPlugin(window.ScrollTrigger);

  // Stagger reveal for product cards in grids
  const grids = document.querySelectorAll('.luxury-product-grid, .luxury-category-grid');
  grids.forEach((grid) => {
    const cards = grid.querySelectorAll('.luxury-product-card, .luxury-category-card');
    if (cards.length > 0) {
      window.gsap.from(cards, {
        scrollTrigger: {
          trigger: grid,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }
  });

  // Editorial section headings reveal
  const headings = document.querySelectorAll('.heading-luxury-display, .heading-luxury-xl, .heading-luxury-lg');
  headings.forEach((heading) => {
    window.gsap.from(heading, {
      scrollTrigger: {
        trigger: heading,
        start: 'top 90%',
        toggleActions: 'play none none none',
      },
      y: 30,
      opacity: 0,
      duration: 1,
      ease: 'power4.out',
    });
  });
}

/**
 * 3. Magnetic Hover Effect on Buttons
 */
function initMagneticButtons() {
  const buttons = document.querySelectorAll('.btn-luxury-primary, .btn-luxury-secondary, .btn-luxury-gold');
  buttons.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
    });
  });
}

/**
 * 4. Fallback for browsers that don't support scroll-driven animations
 * (Modern Web Guidance standard)
 */
function initScrollFallback() {
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
    const reveals = document.querySelectorAll('.luxury-reveal-on-scroll');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
              entry.target.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );

      reveals.forEach((el) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        observer.observe(el);
      });
    }
  }
}

/**
 * 5. Parallax Scroll Effects
 */
function initParallaxEffects() {
  const parallaxImages = document.querySelectorAll('[data-luxury-parallax]');
  if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
    parallaxImages.forEach((img) => {
      window.gsap.to(img, {
        scrollTrigger: {
          trigger: img.parentElement || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
        yPercent: 15,
        ease: 'none',
      });
    });
  }
}
