/* ==========================================================================
   BeHealth — Landing Page Interactions (Customer-Focused Experience)
   ========================================================================== */

(function () {
  'use strict';

  const state = {
    waterGlasses: 5,
    eyeSeconds: 20,
    eyeTimer: null,
    toastTimer: null
  };

  // --- Toast Helper ---
  const toastEl = document.getElementById('toast');
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  // --- Hero Center Peek Card (4-Pillar Daily Rhythm Checklist) ---
  const peekPillars = document.querySelectorAll('[data-peek-pillar]');
  const heroPeekBadge = document.getElementById('heroPeekBadge');
  const heroPeekBar = document.getElementById('heroPeekBar');

  function syncHeroPeekCard() {
    if (!peekPillars.length) return;
    let activeCount = 0;
    peekPillars.forEach((btn) => {
      if (btn.classList.contains('active')) activeCount += 1;
    });

    if (heroPeekBar) {
      heroPeekBar.style.width = `${activeCount * 25}%`;
      heroPeekBar.classList.toggle('fill-amber', activeCount === 4);
      heroPeekBar.classList.toggle('fill-emerald', activeCount < 4);
    }

    if (heroPeekBadge) {
      heroPeekBadge.classList.remove('badge-paper', 'badge-emerald', 'badge-amber');
      if (activeCount >= 4) {
        heroPeekBadge.textContent = '4/4 Sempurna!';
        heroPeekBadge.classList.add('badge-amber');
      } else if (activeCount >= 2) {
        heroPeekBadge.textContent = `${activeCount}/4 Aman`;
        heroPeekBadge.classList.add('badge-emerald');
      } else {
        heroPeekBadge.textContent = 'Mode Santai';
        heroPeekBadge.classList.add('badge-paper');
      }
    }
  }

  peekPillars.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !btn.classList.contains('active');
      btn.classList.toggle('active', next);
      btn.setAttribute('aria-pressed', String(next));
      syncHeroPeekCard();
    });
  });

  syncHeroPeekCard();

  // --- Announcement Bar ---
  const announceBar = document.getElementById('announceBar');
  const closeAnnounce = document.getElementById('closeAnnounce');
  if (announceBar && closeAnnounce) {
    closeAnnounce.addEventListener('click', () => {
      announceBar.setAttribute('hidden', '');
    });
  }

  // --- Mobile Hamburger Drawer ---
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (hamburgerBtn && mobileDrawer) {
    hamburgerBtn.addEventListener('click', () => {
      const open = !mobileDrawer.hasAttribute('hidden');
      if (open) {
        mobileDrawer.setAttribute('hidden', '');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      } else {
        mobileDrawer.removeAttribute('hidden');
        hamburgerBtn.setAttribute('aria-expanded', 'true');
      }
    });

    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileDrawer.setAttribute('hidden', '');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Tabbed Core Product Pillars Showcase ---
  const tabButtons = document.querySelectorAll('[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function activateTab(key) {
    tabButtons.forEach((b) => {
      const active = b.getAttribute('data-tab') === key;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${key}`);
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTab(btn.getAttribute('data-tab'));
    });
  });

  // Hero Floating Cubes -> Activate Matching Pillar Tab & Scroll to #fitur
  document.querySelectorAll('[data-jump-tab]').forEach((cube) => {
    cube.addEventListener('click', () => {
      const key = cube.getAttribute('data-jump-tab');
      activateTab(key);
      document.getElementById('fitur')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // --- Interactive Body Activity Chips ---
  const bodyChipGroup = document.getElementById('bodyChipGroup');
  const bodyChoiceLabel = document.getElementById('bodyChoiceLabel');
  const bodyChoicePctLabel = document.getElementById('bodyChoicePctLabel');
  const bodyProgressFill = document.getElementById('bodyProgressFill');

  if (bodyChipGroup) {
    bodyChipGroup.querySelectorAll('[data-body-choice]').forEach((chip) => {
      chip.addEventListener('click', () => {
        bodyChipGroup.querySelectorAll('.select-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');

        const label = chip.getAttribute('data-body-choice');
        const pct = chip.getAttribute('data-body-pct');
        if (bodyChoiceLabel) bodyChoiceLabel.textContent = label;
        if (bodyChoicePctLabel) bodyChoicePctLabel.textContent = `${pct}% Target`;
        if (bodyProgressFill) bodyProgressFill.style.width = `${pct}%`;
      });
    });
  }

  // --- Interactive Hydration Counter ---
  const waterBadge = document.getElementById('waterBadge');
  const waterPercentText = document.getElementById('waterPercentText');
  const waterProgressFill = document.getElementById('waterProgressFill');
  const addWaterBtn = document.getElementById('addWaterBtn');
  const heroHydrateTrigger = document.getElementById('heroHydrateTrigger');

  function incrementWater() {
    state.waterGlasses = state.waterGlasses >= 8 ? 1 : state.waterGlasses + 1;
    const pct = Math.round((state.waterGlasses / 8) * 100);
    if (waterBadge) waterBadge.textContent = `${state.waterGlasses} / 8 Gelas`;
    if (waterPercentText) waterPercentText.textContent = `${pct}% Selesai`;
    if (waterProgressFill) waterProgressFill.style.width = `${pct}%`;

    if (state.waterGlasses === 8) {
      showToast('Keren! Target minum 2 liter air hari ini tercapai.');
    }
  }

  if (addWaterBtn) addWaterBtn.addEventListener('click', incrementWater);
  if (heroHydrateTrigger) heroHydrateTrigger.addEventListener('click', incrementWater);

  // --- Share Studio Switcher & Privacy Toggle ---
  const previewSticker = document.getElementById('previewSticker');
  const previewReceipt = document.getElementById('previewReceipt');

  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-share');
      document.querySelectorAll('[data-share]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      if (previewSticker) previewSticker.classList.toggle('active', mode === 'sticker');
      if (previewReceipt) previewReceipt.classList.toggle('active', mode === 'receipt');
    });
  });

  const privacyCheck = document.getElementById('privacyCheck');
  if (privacyCheck) {
    privacyCheck.addEventListener('change', () => {
      const hide = privacyCheck.checked;
      document.querySelectorAll('[data-secret-note]').forEach((el) => {
        el.classList.toggle('hidden-note', hide);
      });
      showToast(hide ? 'Catatan pribadi disembunyikan dari pratinjau.' : 'Catatan pribadi ditampilkan kembali.');
    });
  }

  // --- FAQ Accordion ---
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const answer = item.querySelector('.faq-answer');
    if (!trigger || !answer) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');

      faqItems.forEach((other) => {
        const otherTrigger = other.querySelector('.faq-trigger');
        const otherAnswer = other.querySelector('.faq-answer');
        other.classList.remove('open');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
        if (otherAnswer) otherAnswer.setAttribute('hidden', '');
      });

      if (willOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        answer.removeAttribute('hidden');
      }
    });
  });

  // --- Modals & 20-Second Eye Rest Timer ---
  const eyeSecondsEl = document.getElementById('eyeSeconds');
  const eyeProgressFill = document.getElementById('eyeProgressFill');
  const eyeHintText = document.getElementById('eyeHintText');
  const restartEyeBtn = document.getElementById('restartEyeBtn');

  function stopEyeTimer() {
    if (state.eyeTimer) {
      clearInterval(state.eyeTimer);
      state.eyeTimer = null;
    }
  }

  function startEyeTimer() {
    stopEyeTimer();
    state.eyeSeconds = 20;
    if (eyeSecondsEl) eyeSecondsEl.textContent = '20';
    if (eyeProgressFill) eyeProgressFill.style.width = '100%';
    if (eyeHintText) {
      eyeHintText.textContent = 'Tarik napas pelan... lihat ke luar jendela atau sudut terjauh ruangan.';
    }

    state.eyeTimer = setInterval(() => {
      state.eyeSeconds -= 1;
      const safeSec = Math.max(0, state.eyeSeconds);
      if (eyeSecondsEl) eyeSecondsEl.textContent = String(safeSec);
      if (eyeProgressFill) eyeProgressFill.style.width = `${(safeSec / 20) * 100}%`;

      if (safeSec === 10 && eyeHintText) {
        eyeHintText.textContent = 'Bagus! Berkedip perlahan supaya mata kembali lembap dan rileks.';
      }
      if (safeSec <= 0) {
        stopEyeTimer();
        if (eyeHintText) {
          eyeHintText.textContent = 'Selesai! Matamu lebih segar dan siap melanjutkan aktivitas.';
        }
        showToast('Jeda mata 20 detik selesai!');
      }
    }, 1000);
  }

  if (restartEyeBtn) restartEyeBtn.addEventListener('click', startEyeTimer);

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    if (id === 'eyeModal') startEyeTimer();
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => m.setAttribute('hidden', ''));
    document.body.style.overflow = '';
    stopEyeTimer();
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-open-modal')));
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  // Onboarding Choices
  document.querySelectorAll('[data-choice-group]').forEach((group) => {
    group.querySelectorAll('.choice-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        group.querySelectorAll('.choice-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  });

  const saveOnboardBtn = document.getElementById('saveOnboardBtn');
  if (saveOnboardBtn) {
    saveOnboardBtn.addEventListener('click', () => {
      closeAllModals();
      showToast('Kebiasaan harianmu tersimpan! Selamat memulai hari yang seimbang.');
    });
  }

  const authForm = document.getElementById('authForm');
  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeAllModals();
      showToast('Berhasil masuk! Progres harianmu siap dilanjutkan.');
    });
  }

  // --- Interactive 3D Dotted Earth Hero Backdrop ---
  const heroGlobeCanvas = document.getElementById('heroGlobeCanvas');
  if (heroGlobeCanvas && typeof window.HalfGlobeRenderer === 'function') {
    new window.HalfGlobeRenderer(heroGlobeCanvas);
  }
})();
