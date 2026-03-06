document.addEventListener('DOMContentLoaded', function () {
  const topSection = document.getElementById('top-section');
  const bottomSection = document.getElementById('bottom-section');
  const horizontalTrack = document.getElementById('horizontal-track');
  const horizontalSection = document.getElementById('horizontal-section');

  topSection.addEventListener('click', function () {
    console.log('Top section clicked');
  });

  bottomSection.addEventListener('click', function () {
    console.log('Bottom section clicked');
  });

  if (!horizontalTrack || !horizontalSection) return;

  gsap.registerPlugin(ScrollTrigger);

  const pinWrapper = horizontalSection.querySelector('.horizontal-scroll-pin');
  const claddingIntro = document.getElementById('cladding-intro');
  const cards = horizontalTrack.querySelectorAll('.product-card');
  const viewportWidth = window.innerWidth;

  /* Intro text animation: "Why make it complicated..." fades in + slides up when section enters view */
  if (claddingIntro) {
    gsap.fromTo(
      claddingIntro.querySelectorAll('.cladding-intro__label, .cladding-intro__title, .cladding-intro__desc'),
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: horizontalSection,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      }
    );
  }

  /* Horizontal movement: scroll down → current card moves left, next card moves from right to center.
     We compute exact positions from the actual DOM so the first card starts perfectly centered. */
  if (cards.length > 0) {
    function getXForCardCentered(index) {
      const card = cards[index];
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      return viewportWidth / 2 - cardCenter;
    }

    const n = cards.length;
    const scrollDistance = n * window.innerHeight * 0.9; // total vertical scroll while pinned

    /* Start with 1st card centered in view */
    gsap.set(horizontalTrack, { x: getXForCardCentered(0) });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: horizontalSection,
        start: 'top top',
        end: () => '+=' + scrollDistance,
        scrub: 1,
        pin: pinWrapper || true
      }
    });

    /* On scroll: track moves so current card goes left, next card comes from right to center.
       Use keyframes so each card passes smoothly through the center. */
    const segment = 1 / n;
    const keyframes = [];
    for (let i = 0; i <= n; i++) {
      const index = Math.min(i, n - 1);
      keyframes.push({
        x: getXForCardCentered(index),
        duration: i === 0 ? 0 : segment
      });
    }

    tl.to(horizontalTrack, {
      keyframes: keyframes,
      ease: 'power2.inOut'
    });
  }

  /* Reveal 2nd, 3rd, 4th cards smoothly as they move from right to center (1st is already visible) */
  const tlReveal = gsap.timeline({
    scrollTrigger: {
      trigger: horizontalSection,
      start: 'top top',
      end: () => '+=' + (cards.length * window.innerHeight * 0.9),
      scrub: 1
    }
  });

  /* Start each card's fade earlier so it's visible before/as it reaches center; longer duration for smooth visibility */
  cards.forEach(function (card, i) {
    if (i === 0) return; /* 1st card stays visible from CSS */
    const start = (i - 1) * 0.22; /* start fade earlier */
    const duration = 0.38;         /* longer, smoother fade */
    tlReveal.fromTo(
      card,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: duration, ease: 'power2.out' },
      start
    );
  });
});
