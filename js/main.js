// Drafty Labs — small, dependency-free interactions
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Sticky nav gets a frosted background once you scroll
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const burger = $('.nav__burger');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  };
  burger.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // Library filters
  const chips = $$('.chip[data-filter]');
  const cards = $$('#grid .card');
  const empty = $('.grid__empty');
  const applyFilter = (f) => {
    chips.forEach((c) => {
      const on = c.dataset.filter === f;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    let shown = 0;
    cards.forEach((card) => {
      const match = f === 'all' || card.dataset.cat === f || card.dataset.tier === f;
      card.hidden = !match;
      if (match) {
        card.style.animation = 'none';
        void card.offsetWidth; // restart the entrance animation
        card.style.animation = '';
        card.style.animationDelay = `${shown * 40}ms`;
        shown++;
      }
    });
    empty.hidden = shown > 0;
  };
  chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

  // Links like "Free" or "Mockups" jump to the library with that filter on
  $$('[data-jump]').forEach((a) =>
    a.addEventListener('click', () => applyFilter(a.dataset.jump))
  );

  // Reveal on scroll
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
    io ? io.observe(el) : el.classList.add('is-in');
  });

  $('#year').textContent = new Date().getFullYear();
})();
