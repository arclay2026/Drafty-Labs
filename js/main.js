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

  // ---------- Saved list (kept in this browser) ----------
  const KEY = 'drafty-saved';
  let saved;
  try { saved = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { saved = new Set(); }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch {} };
  const slugOf = (card) => new URL(card.querySelector('.card__media').href).searchParams.get('t');

  // ---------- Library filters ----------
  const chips = $$('.chip[data-filter]');
  const cards = $$('#grid .card');
  const empty = $('.grid__empty');
  const emptySaved = $('.grid__empty-saved');
  let filter = 'all';

  const render = () => {
    chips.forEach((c) => {
      const on = c.dataset.filter === filter;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    let shown = 0;
    cards.forEach((card) => {
      const match = filter === 'saved' ? saved.has(slugOf(card))
        : filter === 'all' || card.dataset.cat === filter || card.dataset.tier === filter;
      card.hidden = !match;
      if (match) {
        card.style.animation = 'none';
        void card.offsetWidth; // restart the entrance animation
        card.style.animation = '';
        card.style.animationDelay = `${shown * 40}ms`;
        shown++;
      }
    });
    if (empty) empty.hidden = shown > 0;
    if (emptySaved) emptySaved.hidden = !(filter === 'saved' && shown === 0);
    if (empty && filter === 'saved') empty.hidden = true;
  };

  const applyFilter = (f) => { filter = f; render(); };
  chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
  $$('[data-jump]').forEach((a) => a.addEventListener('click', () => applyFilter(a.dataset.jump)));
  // arriving from another page with ?show=saved (or free, effects…)
  const show = new URLSearchParams(location.search).get('show');
  if (show && cards.length) applyFilter(show);

  // save buttons on the cards
  const paintSave = (btn, on) => {
    const name = btn.closest('.card').querySelector('h3').textContent;
    btn.classList.toggle('is-saved', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? `Remove ${name} from saved` : `Save ${name}`);
  };
  $$('.card .save').forEach((btn) => {
    const slug = slugOf(btn.closest('.card'));
    paintSave(btn, saved.has(slug));
    btn.addEventListener('click', () => {
      saved.has(slug) ? saved.delete(slug) : saved.add(slug);
      store();
      paintSave(btn, saved.has(slug));
      if (filter === 'saved') render();
    });
  });

  // ---------- Active section in the sidebar ----------
  const sectionLinks = $$('.side-link[data-section]');
  const sections = sectionLinks.map((l) => document.getElementById(l.dataset.section)).filter(Boolean);
  // On desktop the page scrolls inside its floating panel; on mobile the window scrolls.
  const page = $('.page');
  const setActive = () => {
    if (!sections.length) return;
    const line = window.innerHeight * 0.35;
    let current = sections[0];
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
    sectionLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.section === current.id));
  };
  setActive();
  page.addEventListener('scroll', setActive, { passive: true });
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

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
