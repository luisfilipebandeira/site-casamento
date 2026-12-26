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

const photoViewer = document.querySelector('#foto-ampliada');

if (typeof photoViewer.showModal === 'function') {
  const stage = photoViewer.querySelector('.photo-stage');
  const viewerImage = document.createElement('img');
  stage.append(viewerImage);
  let photoOpener;

  document.querySelectorAll('.photo-link').forEach((link) => {
    const photo = link.querySelector('img');
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', photoViewer.id);
    link.setAttribute('aria-label', `Ampliar foto: ${photo.alt}`);

    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || photoViewer.open) return;

      photoOpener = link;
      viewerImage.alt = photo.alt;
      viewerImage.src = photo.currentSrc || link.href;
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

  let frame;
  function revealSections() {
    frame = undefined;
    const revealThreshold = mobileHeader.matches ? 0.4 : 0.5;
    const top = headerBar.hidden ? 0 : headerBar.getBoundingClientRect().bottom;
    const availableHeight = window.innerHeight - top;
    for (const [section, elements] of sectionsToReveal) {
      const bounds = section.getBoundingClientRect();
      const visibleHeight = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, top);
      if (visibleHeight < revealThreshold * Math.min(bounds.height, availableHeight)) continue;

      for (const element of elements) element.classList.add('is-visible');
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
