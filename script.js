(() => {
  'use strict';

  const root = document.documentElement;
  const THEME_KEY = 'savithri_studio_theme';
  const VALID_PAGES = new Set(['about', 'work', 'expertise', 'journey']);

  /* ------------------------------------------------------------------------
     1. Adaptive Theme (Dark / Light)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeToggle?.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
    );
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
      return;
    }
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    applyTheme(prefersLight ? 'light' : 'dark');
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  initTheme();

  /* ------------------------------------------------------------------------
     2. Mobile Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  }

  mobileMenuBtn?.addEventListener('click', () => {
    const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    setDrawerOpen(!isOpen);
  });

  /* ------------------------------------------------------------------------
     3. Smooth Multi-Page Transition Router
     ------------------------------------------------------------------------ */
  const pageViews = Array.from(document.querySelectorAll('.page-view'));
  const navPills = Array.from(document.querySelectorAll('.nav-pill, .mobile-pill'));
  const curtain = document.getElementById('page-curtain');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let currentPage = 'about';
  let isTransitioning = false;

  function syncNavActive(targetPage) {
    navPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.navTarget === targetPage);
    });
  }

  function showPageImmediate(targetPage) {
    pageViews.forEach((view) => {
      const match = view.dataset.page === targetPage;
      view.hidden = !match;
      view.classList.toggle('is-active', match);
      view.classList.remove('is-leaving');
    });
    currentPage = targetPage;
    syncNavActive(targetPage);
  }

  function navigateTo(targetPage, updateHash = true) {
    if (!VALID_PAGES.has(targetPage) || targetPage === currentPage || isTransitioning) {
      setDrawerOpen(false);
      return;
    }

    setDrawerOpen(false);

    if (updateHash) {
      history.pushState(null, '', `#${targetPage}`);
    }

    if (reducedMotion) {
      showPageImmediate(targetPage);
      window.scrollTo({ top: 0 });
      return;
    }

    isTransitioning = true;
    const outgoing = document.getElementById(`page-${currentPage}`);
    const incoming = document.getElementById(`page-${targetPage}`);

    curtain?.classList.add('is-transitioning');
    outgoing?.classList.add('is-leaving');
    syncNavActive(targetPage);

    setTimeout(() => {
      if (outgoing) {
        outgoing.hidden = true;
        outgoing.classList.remove('is-active', 'is-leaving');
      }

      window.scrollTo({ top: 0, behavior: 'instant' });

      if (incoming) {
        incoming.hidden = false;
        // Force reflow so stagger-in animations replay cleanly on every visit
        void incoming.offsetWidth;
        incoming.classList.add('is-active');
      }

      curtain?.classList.remove('is-transitioning');
      currentPage = targetPage;

      setTimeout(() => {
        isTransitioning = false;
      }, 260);
    }, 230);
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-nav-target]');
    if (!trigger) return;
    navigateTo(trigger.dataset.navTarget);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setDrawerOpen(false);
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[role="button"][data-nav-target]')) {
      event.preventDefault();
      navigateTo(event.target.dataset.navTarget);
    }
  });

  window.addEventListener('hashchange', () => {
    const hashPage = window.location.hash.replace('#', '');
    if (VALID_PAGES.has(hashPage)) {
      navigateTo(hashPage, false);
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  showPageImmediate(VALID_PAGES.has(initialHash) ? initialHash : 'about');

  /* ------------------------------------------------------------------------
     4. Cursor Spotlight & Subtle 3D Visual Tilt
     ------------------------------------------------------------------------ */
  const cursorGlow = document.getElementById('cursor-glow');
  const tiltStage = document.getElementById('tilt-stage');

  if (!reducedMotion) {
    window.addEventListener('pointermove', (event) => {
      if (cursorGlow) {
        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
      }

      const card = event.target.closest('.spotlight-card');
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
      }
    });

    if (tiltStage) {
      tiltStage.addEventListener('pointermove', (event) => {
        const rect = tiltStage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        tiltStage.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });

      tiltStage.addEventListener('pointerleave', () => {
        tiltStage.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Interactive Aqua Vista Concept Simulator (Work Page)
     ------------------------------------------------------------------------ */
  const SPECIES_DATA = {
    clownfish: {
      name: 'Ocellaris Clownfish',
      zone: 'Coral Reef Pavilion',
      desc: 'Vibrant reef-dwelling species known for its symbiotic relationship with sea anemones and lively coral habitat interactions.',
      habitat: 'Warm Coral Reefs',
      diet: 'Omnivore',
    },
    bluetang: {
      name: 'Palette Surgeonfish',
      zone: 'Indo-Pacific Lagoon',
      desc: 'Recognized for its striking royal blue coloration and bright yellow tail, thriving in sunlit reef currents.',
      habitat: 'Coastal Coral Lagoons',
      diet: 'Herbivore (Algae)',
    },
    reefshark: {
      name: 'Blacktip Reef Shark',
      zone: 'Deep Ocean Tunnel',
      desc: 'Graceful, fast-moving predator distinguished by dark fin tips, patrolling deeper reef drop-offs and open channels.',
      habitat: 'Deep Reef Drop-Offs',
      diet: 'Carnivore',
    },
    seaturtle: {
      name: 'Green Sea Turtle',
      zone: 'Pelagic Sanctuary',
      desc: 'Long-distance ocean navigator essential to healthy seagrass meadows and balanced marine ecosystems.',
      habitat: 'Seagrass & Open Sea',
      diet: 'Herbivore',
    },
  };

  const zoneTabs = document.querySelectorAll('.zone-tab');
  const speciesButtons = document.querySelectorAll('.species-btn');
  const detailName = document.getElementById('aqua-detail-name');
  const detailZone = document.getElementById('aqua-detail-zone');
  const detailDesc = document.getElementById('aqua-detail-desc');
  const detailHabitat = document.getElementById('aqua-detail-habitat');
  const detailDiet = document.getElementById('aqua-detail-diet');

  function selectSpecies(key) {
    const info = SPECIES_DATA[key];
    if (!info) return;
    speciesButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.species === key);
    });
    if (detailName) detailName.textContent = info.name;
    if (detailZone) detailZone.textContent = info.zone;
    if (detailDesc) detailDesc.textContent = info.desc;
    if (detailHabitat) detailHabitat.textContent = info.habitat;
    if (detailDiet) detailDiet.textContent = info.diet;
  }

  speciesButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectSpecies(btn.dataset.species));
  });

  zoneTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const zone = tab.dataset.zone;
      zoneTabs.forEach((t) => t.classList.toggle('active', t === tab));

      let firstVisible = null;
      speciesButtons.forEach((btn) => {
        const match = zone === 'all' || btn.dataset.zone === zone;
        btn.hidden = !match;
        if (match && !firstVisible) {
          firstVisible = btn;
        }
      });

      const activeBtn = document.querySelector('.species-btn.active');
      if (activeBtn?.hidden && firstVisible) {
        selectSpecies(firstVisible.dataset.species);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Expertise Category Filtering
     ------------------------------------------------------------------------ */
  const filterPills = document.querySelectorAll('.filter-pill');
  const skillTiles = document.querySelectorAll('.skill-tile');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const category = pill.dataset.filter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-selected', String(active));
      });

      skillTiles.forEach((tile) => {
        tile.hidden = !(category === 'all' || tile.dataset.category === category);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Resume Modal Viewer
     ------------------------------------------------------------------------ */
  const resumeModal = document.getElementById('resume-modal');

  function setResumeModal(open) {
    if (!resumeModal) return;
    resumeModal.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setDrawerOpen(false);
      setResumeModal(true);
    });
  });

  document.querySelectorAll('[data-close-modal="resume-modal"]').forEach((btn) => {
    btn.addEventListener('click', () => setResumeModal(false));
  });

  resumeModal?.addEventListener('click', (event) => {
    if (event.target === resumeModal) {
      setResumeModal(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && resumeModal && !resumeModal.hidden) {
      setResumeModal(false);
    }
  });
})();
