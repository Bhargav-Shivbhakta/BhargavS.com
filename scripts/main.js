/* ==========================================================
   main.js — Premium Tech UI
   - Theme toggle (persist)
   - Year auto-fill
   - Page fade-in
   - Reveal on scroll
   - Expand cards:
     - Work: hover + click open
     - Experience: click open only
   - Dark-mode cursor spotlight ("mouse light")
   ========================================================== */

(() => {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* Year */
  const y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* Page ready transition */
  requestAnimationFrame(() => {
    const page = $('.page');
    if (page) page.classList.add('is-ready');
  });

  /* Theme toggle (persist) */
  const root = document.documentElement;
  const themeBtn = $('[data-theme-toggle]');

  const sysTheme = () =>
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const applyTheme = (t) => {
    if (t === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    themeBtn?.setAttribute('aria-pressed', String(t === 'dark'));
  };

  let stored = null;
  try { stored = localStorage.getItem('theme'); } catch {}
  applyTheme(stored || sysTheme());

  if (!stored && window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', () => applyTheme(sysTheme()));
  }

  themeBtn?.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch {}
  });

  /* Reveal on scroll */
  const revealEls = $$('.reveal');
  if (!prefersReduced && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });

    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* Expandable cards: click + keyboard */
  const makeExpandable = (selector) => {
    const cards = $$(selector);
    if (!cards.length) return;

    cards.forEach((card) => {
      const toggle = () => card.classList.toggle('is-open');

      card.addEventListener('click', (e) => {
        const t = e.target;
        if (t.closest('a,button,input,textarea,select,label')) return;
        toggle();
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  };

  // Work pillars: click-to-toggle (hover handled in CSS)
  makeExpandable('.pillarCard');

  // Experience: click-to-toggle only (hover disabled in CSS)
  makeExpandable('.xpCard');

  /* Dark-mode cursor spotlight: update CSS vars --cx/--cy */
  if (!prefersReduced) {
    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        root.style.setProperty('--cx', `${e.clientX}px`);
        root.style.setProperty('--cy', `${e.clientY}px`);
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
  }

  /* ==========================================================
     Work & Research tabs + filters (optional)
     ========================================================== */
  const tabBtns = $$('[data-tab]');
  const tabPanels = $$('[data-tab-panel]');
  if (tabBtns.length && tabPanels.length){
    const setTab = (name) => {
      tabBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
      tabPanels.forEach(p => p.hidden = (p.dataset.tabPanel !== name));
      try { sessionStorage.setItem('activeTab', name); } catch {}
    };
    const saved = (() => { try { return sessionStorage.getItem('activeTab'); } catch { return null; } })();
    setTab(saved || tabBtns[0].dataset.tab);

    tabBtns.forEach(btn => btn.addEventListener('click', () => setTab(btn.dataset.tab)));
  }

  // Generic filter: buttons [data-filter] + items [data-tags] + search input [data-search]
  const filterRoot = $('[data-filter-root]');
  if (filterRoot){
    const pills = $$('[data-filter]', filterRoot);
    const items = $$('[data-item]', filterRoot);
    const searchInput = $('[data-search]', filterRoot);

    let active = 'all';
    let q = '';

    const apply = () => {
      const query = q.trim().toLowerCase();
      items.forEach(it => {
        const tags = (it.dataset.tags || '').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
        const text = (it.textContent || '').toLowerCase();
        const okTag = (active === 'all') || tags.includes(active);
        const okQ = !query || text.includes(query);
        it.style.display = (okTag && okQ) ? '' : 'none';
      });
    };

    pills.forEach(p => {
      p.addEventListener('click', () => {
        active = (p.dataset.filter || 'all').toLowerCase();
        pills.forEach(x => x.classList.toggle('is-active', x === p));
        apply();
      });
    });

    searchInput?.addEventListener('input', () => { q = searchInput.value || ''; apply(); });

    // Default active pill = first .pill.is-active else first pill
    const initial = pills.find(p => p.classList.contains('is-active')) || pills[0];
    if (initial){
      active = (initial.dataset.filter || 'all').toLowerCase();
      pills.forEach(x => x.classList.toggle('is-active', x === initial));
    }
    apply();
  }
})();