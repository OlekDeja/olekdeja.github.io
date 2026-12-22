(() => {
  'use strict';

  const panels = [...document.querySelectorAll('[data-panel]')];
  const navLinks = [...document.querySelectorAll('.nav .nav-link[data-tab]')];

  function showTab(name, { updateHash = true, scroll = true } = {}) {
    const exists = panels.some((panel) => panel.dataset.panel === name);
    if (!exists) return;

    panels.forEach((panel) => {
      const active = panel.dataset.panel === name;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    navLinks.forEach((link) => {
      const active = link.dataset.tab === name;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (updateHash) {
      history.replaceState(null, '', name === 'start' ? '#start' : '#' + name);
    }
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.addEventListener('click', (event) => {
      if (el.tagName === 'A') event.preventDefault();
      showTab(el.dataset.tab);
    });
  });

  function goToContact() {
    showTab('start', { updateHash: false, scroll: false });
    history.replaceState(null, '', '#kontakt');
    const target = document.getElementById('kontakt');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-go-contact]').forEach((el) => {
    el.addEventListener('click', goToContact);
  });

  // Głębokie linki: #realizacje otwiera od razu zakładkę, #kontakt przewija do kontaktu
  if (location.hash === '#realizacje') showTab('realizacje', { updateHash: false, scroll: false });
  if (location.hash === '#kontakt') goToContact();
  window.addEventListener('hashchange', () => {
    if (location.hash === '#realizacje') showTab('realizacje', { updateHash: false });
    else if (location.hash === '#start') showTab('start', { updateHash: false });
  });

  // Suwak porównania przed / po
  document.querySelectorAll('[data-ba]').forEach((box) => {
    const range = box.querySelector('.ba-range');
    if (!range) return;

    function setPos(value) {
      const clamped = Math.max(0, Math.min(100, Number(value)));
      range.value = String(clamped);
      box.style.setProperty('--pos', clamped + '%');
    }

    range.addEventListener('input', () => setPos(range.value));

    function fromPointer(event) {
      const rect = box.getBoundingClientRect();
      setPos(((event.clientX - rect.left) / rect.width) * 100);
    }

    box.addEventListener('pointerdown', (event) => {
      box.setPointerCapture(event.pointerId);
      fromPointer(event);
    });
    box.addEventListener('pointermove', (event) => {
      if (box.hasPointerCapture(event.pointerId)) fromPointer(event);
    });
  });

  // Okno z filmem (YouTube lub Vimeo; puste pole pokazuje przykład do podmiany)
  const modal = document.getElementById('video-modal');
  const modalBody = document.getElementById('modal-body');
  let lastFocused = null;

  function videoEmbed(raw) {
    const url = (raw || '').trim();
    if (!url) return null;

    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    if (yt) {
      return 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1&rel=0';
    }
    const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) {
      return 'https://player.vimeo.com/video/' + vimeo[1] + '?autoplay=1';
    }
    return null;
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modalBody.replaceChildren();
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('[data-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!modal || !modalBody) return;
      lastFocused = btn;
      const src = videoEmbed(btn.dataset.video);

      if (src) {
        const frame = document.createElement('iframe');
        frame.src = src;
        frame.title = 'Film z realizacji';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        frame.allowFullscreen = true;
        modalBody.replaceChildren(frame);
      } else {
        const empty = document.createElement('div');
        empty.className = 'video-empty';
        const strong = document.createElement('strong');
        strong.textContent = 'Tu pojawi się film z realizacji';
        const span = document.createElement('span');
        span.textContent = 'Wklej link do filmu na YouTube lub Vimeo w atrybucie data-video przy tej realizacji, a film uruchomi się w tym oknie.';
        empty.append(strong, span);
        modalBody.replaceChildren(empty);
      }

      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      modal.querySelector('.modal-close')?.focus();
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });

  // Pasek wersji roboczej i rok w stopce
  const notice = document.getElementById('draft-notice');
  document.querySelector('[data-close-notice]')?.addEventListener('click', () => {
    if (notice) notice.hidden = true;
  });
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
