// Drafty Labs — small, dependency-free interactions
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const drawerQuery = window.matchMedia('(max-width: 1023px)');

  // ---------- Sidebar drawer (mobile / tablet) ----------
  const sidebar = $('#sidebar');
  const burger = $('.burger');
  const scrim = $('.scrim');
  const setDrawer = (open) => {
    sidebar.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    scrim.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('#search').focus({ preventScroll: true });
  };
  burger.addEventListener('click', () => setDrawer(true));
  $('.sidebar__close').addEventListener('click', () => setDrawer(false));
  scrim.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) setDrawer(false);
  });
  drawerQuery.addEventListener('change', () => setDrawer(false));
  $$('a', sidebar).forEach((a) =>
    a.addEventListener('click', () => { if (drawerQuery.matches) setDrawer(false); })
  );

  // ---------- Library: filters + search ----------
  const chips = $$('.chip[data-filter]');
  const cards = $$('#grid .card');
  const empty = $('.grid__empty');
  const search = $('#search');
  let filter = 'all';

  const render = () => {
    const q = search.value.trim().toLowerCase();
    chips.forEach((c) => {
      const on = c.dataset.filter === filter;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    let shown = 0;
    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const match =
        (filter === 'all' || card.dataset.cat === filter || card.dataset.tier === filter) &&
        (!q || text.includes(q));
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
    empty.textContent = q
      ? `No templates match “${search.value.trim()}”.`
      : 'Nothing here yet — new drops land every month.';
  };

  const applyFilter = (f) => { filter = f; render(); };
  chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
  $$('[data-jump]').forEach((a) => a.addEventListener('click', () => applyFilter(a.dataset.jump)));

  // Search filters the library live and brings it into view
  let scrolled = false;
  search.addEventListener('input', () => {
    render();
    if (!scrolled && search.value.trim()) {
      $('#library').scrollIntoView({ behavior: 'smooth' });
      scrolled = true;
    }
    if (!search.value.trim()) scrolled = false;
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { $('#library').scrollIntoView({ behavior: 'smooth' }); if (drawerQuery.matches) setDrawer(false); }
  });
  // Press "/" anywhere to jump to search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      if (drawerQuery.matches) setDrawer(true); else search.focus();
    }
  });

  // ---------- Active section in the sidebar ----------
  const sectionLinks = $$('.side-link[data-section]');
  const sections = sectionLinks.map((l) => document.getElementById(l.dataset.section)).filter(Boolean);
  const setActive = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let current = sections[0];
    sections.forEach((s) => { if (s.offsetTop <= y) current = s; });
    sectionLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.section === current.id));
  };
  setActive();
  window.addEventListener('scroll', setActive, { passive: true });
  window.addEventListener('resize', setActive);

  // ---------- Reveal on scroll ----------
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
