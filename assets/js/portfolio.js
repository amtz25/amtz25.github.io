/**
 * Portafolio Alejandra Martínez López — Interactividad UX Artesanal (Vanilla JS)
 * Cero dependencias externas · Compatible con file:// local y GitHub Pages
 */
(() => {
  'use strict';

  /* ==================== 1. MENÚ MÓVIL DESPLEGABLE ==================== */
  const menuBtn = document.querySelector('.menu-toggle');
  const mobileDrawer = document.getElementById('menu-movil');

  const closeMobileMenu = () => {
    if (!menuBtn || !mobileDrawer) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.hidden = true;
  };

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) closeMobileMenu();
    });
  }

  /* ==================== 2. INDICADOR DE SECCIÓN ACTIVA EN NAV ==================== */
  const navLinks = Array.from(document.querySelectorAll('.nav-editorial__link'));
  const trackedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-current', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );

    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ==================== 3. SELECTORES DE ETAPAS DENTRO DE CADA CASO UX/UI ==================== */
  document.querySelectorAll('[data-stage-viewer]').forEach((viewer) => {
    const tabs = Array.from(viewer.querySelectorAll('[data-stage-target]'));
    const panels = Array.from(viewer.querySelectorAll('[data-stage-panel]'));

    const activateStage = (targetKey, focusTab = false) => {
      tabs.forEach((tab) => {
        const isMatch = tab.dataset.stageTarget === targetKey;
        tab.classList.toggle('is-active', isMatch);
        tab.setAttribute('aria-selected', String(isMatch));
        tab.tabIndex = isMatch ? 0 : -1;
        if (isMatch && focusTab) tab.focus();
      });

      panels.forEach((panel) => {
        const isMatch = panel.dataset.stagePanel === targetKey;
        panel.classList.toggle('is-active', isMatch);
        panel.hidden = !isMatch;
      });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateStage(tab.dataset.stageTarget));

      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const nextIdx =
          event.key === 'ArrowRight'
            ? (idx + 1) % tabs.length
            : (idx - 1 + tabs.length) % tabs.length;
        activateStage(tabs[nextIdx].dataset.stageTarget, true);
      });
    });
  });

  /* ==================== 4. MODALES DE ESTUDIOS DE CASO COMPLETOS (<dialog>) ==================== */
  const lockBodyScroll = (locked) => {
    document.body.style.overflow = locked ? 'hidden' : '';
  };

  const openDialogSafely = (dialog) => {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    lockBodyScroll(true);
  };

  const closeDialogSafely = (dialog) => {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    lockBodyScroll(false);
  };

  document.querySelectorAll('[data-open-case]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const modalId = trigger.dataset.openCase;
      const dialog = document.getElementById(modalId);
      openDialogSafely(dialog);
    });
  });

  document.querySelectorAll('.case-dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialogSafely(dialog));
    });

    // Cerrar al hacer clic fuera de la tarjeta contenedora
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialogSafely(dialog);
    });

    dialog.addEventListener('close', () => lockBodyScroll(false));
  });

  /* ==================== 5. LIGHTBOX DE ALTA RESOLUCIÓN ==================== */
  const lightbox = document.getElementById('lightbox-visor');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
      if (el.tagName === 'IMG') {
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
      }

      const launchLightbox = () => {
        const src = el.dataset.lightboxSrc;
        const caption = el.dataset.lightboxCaption || el.getAttribute('alt') || '';
        lightboxImg.src = src;
        lightboxImg.alt = caption;
        lightboxCaption.textContent = caption;
        openDialogSafely(lightbox);
      };

      el.addEventListener('click', launchLightbox);
      el.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          launchLightbox();
        }
      });
    });

    lightbox.querySelectorAll('[data-close-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialogSafely(lightbox));
    });

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeDialogSafely(lightbox);
    });

    lightbox.addEventListener('close', () => {
      lightboxImg.src = '';
      lockBodyScroll(false);
    });
  }

  /* ==================== 6. FILTROS DEL LABORATORIO MULTIDISCIPLINARIO ==================== */
  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const labCards = Array.from(document.querySelectorAll('.lab-card[data-category]'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

      labCards.forEach((card) => {
        const matches = selected === 'todos' || card.dataset.category === selected;
        card.hidden = !matches;
      });
    });
  });

  /* ==================== 7. COPIAR CORREO CON UN CLIC (CON FALLBACK LOCAL) ==================== */
  const copyEmailBtn = document.querySelector('[data-copy-email]');
  if (copyEmailBtn) {
    let copyTimer = null;
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.copyEmail;
      const badge = copyEmailBtn.querySelector('[data-copy-badge]');
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (_) {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand('copy');
        } catch (_) {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      if (copied && badge) {
        copyEmailBtn.classList.add('is-copied');
        badge.textContent = '¡Copiado! ✓';
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyEmailBtn.classList.remove('is-copied');
          badge.textContent = 'Copiar';
        }, 2400);
      }
    });
  }
})();
