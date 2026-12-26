const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
if (isReload && (!location.hash || location.hash === '#inicio')) {
  const previousRestoration = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    history.scrollRestoration = previousRestoration;
  }, { once: true });
}

const form = document.querySelector('.rsvp-form');
const guestName = document.querySelector('#guest-name');
const status = form.querySelector('.form-status');
const submit = form.querySelector('button[type="submit"]');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navegacao');
const mobileHeader = window.matchMedia('(max-width: 40rem)');

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
});

menuToggle.closest('.site-header').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mobileHeader.matches || menuToggle.getAttribute('aria-expanded') !== 'true') return;

  event.preventDefault();
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.focus();
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !mobileHeader.matches || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  menuToggle.setAttribute('aria-expanded', 'false');
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
});

mobileHeader.addEventListener('change', (event) => {
  if (!event.matches) menuToggle.setAttribute('aria-expanded', 'false');
  if (event.matches && navigation.contains(document.activeElement)) menuToggle.focus();
});

menuToggle.hidden = false;

form.addEventListener('input', () => {
  guestName.setCustomValidity('');
  status.textContent = '';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!guestName.value.trim()) {
    guestName.setCustomValidity('Informe um nome para testar o formulário.');
    guestName.reportValidity();
    return;
  }

  status.textContent = 'Teste concluído. Nenhuma resposta foi enviada ou salva.';
});

submit.disabled = false;

const countdown = document.querySelector('.countdown');
const weddingTime = Date.parse(document.querySelector('#data-casamento').dateTime);
const countdownUnits = [
  ['days', 86400],
  ['hours', 3600],
  ['minutes', 60],
  ['seconds', 1],
].map(([unit, seconds]) => [countdown.querySelector(`[data-countdown="${unit}"]`), seconds]);

function updateCountdown() {
  let remaining = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
  const active = remaining > 0;
  for (const [element, unit] of countdownUnits) {
    element.textContent = String(Math.floor(remaining / unit)).padStart(2, '0');
    remaining %= unit;
  }
  return active;
}

if (Number.isFinite(weddingTime)) {
  const active = updateCountdown();
  countdown.hidden = false;
  if (active) {
    const timer = setInterval(() => {
      if (!updateCountdown()) clearInterval(timer);
    }, 1000);
  }
}

const photoViewer = document.querySelector('#foto-ampliada');
const galleryStrip = document.querySelector('#faixa-galeria');
const galleryControls = document.querySelector('.gallery-controls');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

galleryControls.addEventListener('click', (event) => {
  const button = event.target.closest('[data-gallery-step]');
  if (!button) return;
  galleryStrip.scrollBy({
    left: Number(button.dataset.galleryStep) * galleryStrip.clientWidth * 0.8,
    behavior: reducedMotion.matches ? 'auto' : 'smooth',
  });
});
galleryControls.hidden = false;

if (typeof photoViewer.showModal === 'function') {
  const stage = photoViewer.querySelector('.photo-stage');
  const viewerImage = document.createElement('img');
  stage.append(viewerImage);
  const photoNavigation = photoViewer.querySelector('.photo-navigation');
  const photoCount = photoNavigation.querySelector('p');
  const galleryLinks = Array.from(document.querySelectorAll('#galeria .photo-link'));
  let photoOpener;
  let galleryIndex = -1;

  function displayPhoto(link) {
    const image = link.querySelector('img');
    viewerImage.alt = image.alt;
    viewerImage.src = image.currentSrc || link.href;
  }

  function moveGallery(step) {
    if (galleryIndex < 0) return;
    galleryIndex = (galleryIndex + step + galleryLinks.length) % galleryLinks.length;
    displayPhoto(galleryLinks[galleryIndex]);
    photoCount.textContent = `${galleryIndex + 1} de ${galleryLinks.length}`;
  }

  photoNavigation.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => moveGallery(Number(button.dataset.step)));
  });

  photoViewer.addEventListener('keydown', (event) => {
    if (galleryIndex < 0 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
  });

  document.querySelectorAll('.photo-link').forEach((link) => {
    const photo = link.querySelector('img');
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', photoViewer.id);
    link.setAttribute('aria-label', `Ampliar foto: ${photo.alt}`);

    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || photoViewer.open) return;

      photoOpener = link;
      galleryIndex = galleryLinks.indexOf(link);
      photoNavigation.hidden = galleryIndex < 0;
      photoCount.textContent = galleryIndex < 0 ? '' : `${galleryIndex + 1} de ${galleryLinks.length}`;
      displayPhoto(link);
      photoViewer.showModal();
      event.preventDefault();
    });
  });

  photoViewer.addEventListener('click', (event) => {
    if (event.target === photoViewer || event.target === stage) photoViewer.close();
  });

  photoViewer.addEventListener('close', () => {
    photoOpener?.focus({ preventScroll: true });
    photoOpener = undefined;
  });
}

if ('IntersectionObserver' in window) {
  const hero = document.querySelector('.hero');
  const headerBar = document.querySelector('.site-header-bar');
  const updateHeader = () => {
    const pastHero = hero.getBoundingClientRect().bottom <= 0;
    if (!pastHero) {
      if (headerBar.contains(document.activeElement)) {
        hero.focus({ preventScroll: true });
      }
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    headerBar.hidden = !pastHero;
  };

  headerBar.classList.add('is-floating');
  updateHeader();
  new IntersectionObserver(updateHeader).observe(hero);

  const sectionsToReveal = new Map();
  for (const element of document.querySelectorAll('[data-reveal]')) {
    const section = element.closest('main > section');
    if (!section) continue;
    if (!sectionsToReveal.has(section)) sectionsToReveal.set(section, []);
    sectionsToReveal.get(section).push(element);
  }
  sectionsToReveal.set(document.querySelector('.site-footer'), []);

  let frame;
  function revealSections() {
    frame = undefined;
    const revealThreshold = mobileHeader.matches ? 0.3 : 0.5;
    const top = headerBar.hidden ? 0 : headerBar.getBoundingClientRect().bottom;
    const availableHeight = window.innerHeight - top;
    for (const [section, elements] of sectionsToReveal) {
      const bounds = section.getBoundingClientRect();
      const visibleHeight = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, top);
      if (visibleHeight < revealThreshold * Math.min(bounds.height, availableHeight)) continue;

      for (const element of elements) element.classList.add('is-visible');
      section.classList.add('flowers-visible');
      sectionsToReveal.delete(section);
    }
  }

  const scheduleReveal = () => {
    if (frame === undefined) frame = requestAnimationFrame(revealSections);
  };
  window.addEventListener('scroll', scheduleReveal, { passive: true });
  window.addEventListener('resize', scheduleReveal);
  document.documentElement.classList.add('scroll-reveal-ready');
  revealSections();
}
