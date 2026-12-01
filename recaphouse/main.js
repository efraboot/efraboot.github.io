(() => {
  const config = window.MAREA_CONFIG;
  const find = (selector) => document.querySelector(selector);
  const create = (tag, content, className) => {
    const element = document.createElement(tag);
    if (content) element.textContent = content;
    if (className) element.className = className;
    return element;
  };

  document.title = `${config.brand} — ${config.studioBrand}`;
  const heading = find('#hero-title');
  const period = create('span', '.');
  period.setAttribute('aria-hidden', 'true');
  const [firstName, ...names] = config.brand.split(' ');
  heading.replaceChildren(firstName, document.createElement('br'), names.join(' '), period);
  find('[data-hero-role]').textContent = config.heroRole;
  find('.portrait-description').textContent = config.heroDescription;
  const heroImage = find('.hero-image');
  if (heroImage.getAttribute('src') !== config.heroImage.path) heroImage.src = config.heroImage.path;
  heroImage.alt = config.heroImage.alt;
  find('[data-location]').textContent = config.location;
  const studioVideo = find('#studio-video');
  if (studioVideo.getAttribute('src') !== config.studioVideo.path) studioVideo.src = config.studioVideo.path;
  studioVideo.poster = config.studioVideo.poster;
  studioVideo.setAttribute('aria-label', config.studioVideo.label);
  find('.film-description').textContent = config.studioDescription;
  find('[data-footer-note]').textContent = config.footerNote;

  const menuButton = find('.screen-menu-toggle');
  const menu = find('#screen-menu');
  function setMenu(open, restoreFocus = false) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    if (restoreFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => setMenu(menu.hidden));
  find('.top-contact').addEventListener('click', () => setMenu(false));
  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    setMenu(false);
    const section = document.getElementById(link.hash.slice(1));
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) setMenu(false, true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !event.target.closest('.screen-nav')) setMenu(false);
  });

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const projectGrid = find('#project-grid');
  const projectCount = find('#project-count');
  const dialog = find('#case-dialog');
  const caseTitle = find('#case-title');
  const caseImage = find('#case-image');
  const casePrev = find('#case-prev');
  const caseNext = find('#case-next');
  let visibleProjects = [];
  let caseProjects = [];
  let caseIndex = 0;
  let caseOpener;

  function renderProjects(filter) {
    visibleProjects = config.projects.filter((project) => filter === 'todos' || project.category === filter);
    const cards = visibleProjects.map((project, index) => {
      const button = create('button', '', 'project-card');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      const art = create('span', '', 'project-art');
      art.style.setProperty('--thumbnail', project.tone);
      const image = create('img');
      image.src = project.image;
      image.alt = '';
      image.width = 1280;
      image.height = 960;
      image.loading = 'lazy';
      image.decoding = 'async';
      art.append(image);
      const details = create('span', '', 'project-meta');
      const icon = create('span', '+', 'card-open-icon');
      icon.setAttribute('aria-hidden', 'true');
      details.append(create('strong', project.title), create('small', project.label), icon);
      button.append(art, details);
      button.addEventListener('click', () => openCase(visibleProjects, index, button));
      return button;
    });
    projectGrid.replaceChildren(...cards);
    projectCount.textContent = `${cards.length} ${cards.length === 1 ? 'proyecto' : 'proyectos'}`;
  }

  function openCase(projects, index, opener) {
    caseProjects = projects;
    caseOpener = opener;
    renderCase(index);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function renderCase(index, focusHeading = false) {
    caseIndex = (index + caseProjects.length) % caseProjects.length;
    const project = caseProjects[caseIndex];
    caseTitle.textContent = project.title;
    caseImage.src = project.image;
    caseImage.alt = project.alt;
    find('#case-category').textContent = [project.label, config.caseNote].filter(Boolean).join(' / ');
    find('#case-description').textContent = project.description;
    find('#case-idea').textContent = project.idea;
    find('#case-deliverables').replaceChildren(...project.deliverables.map((item) => create('li', item)));
    find('.case-navigation').hidden = caseProjects.length < 2;
    dialog.scrollTop = 0;
    if (focusHeading) {
      caseTitle.tabIndex = -1;
      caseTitle.focus({ preventScroll: true });
    }
  }

  filterButtons.forEach((button) => button.addEventListener('click', () => {
    filterButtons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
    renderProjects(button.dataset.filter);
  }));
  find('.case-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => caseOpener?.focus({ preventScroll: true }));
  casePrev.addEventListener('click', () => renderCase(caseIndex - 1, true));
  caseNext.addEventListener('click', () => renderCase(caseIndex + 1, true));
  window.MareaCases = { open: (index, opener) => openCase(config.projects, index, opener) };
  renderProjects('todos');

  const serviceTabs = [...document.querySelectorAll('.service-list [role="tab"]')];
  const servicePanel = find('#service-panel');
  function showService(tab) {
    const service = config.services[tab.dataset.service];
    serviceTabs.forEach((item) => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    servicePanel.setAttribute('aria-labelledby', tab.id);
    servicePanel.querySelector('.section-tag').replaceChildren(create('span'), service.label);
    servicePanel.querySelector('h3').textContent = service.title;
    servicePanel.querySelector('p:not(.section-tag)').textContent = service.description;
    servicePanel.querySelector('ul').replaceChildren(...service.deliverables.map((item) => create('li', item)));
    const action = servicePanel.querySelector('[data-book]');
    action.dataset.book = service.meeting;
    action.textContent = service.action;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      servicePanel.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 230, easing: 'ease-out' });
    }
  }
  serviceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showService(tab));
    tab.addEventListener('keydown', (event) => {
      const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: serviceTabs.length - 1 };
      if (!Object.hasOwn(moves, event.key)) return;
      event.preventDefault();
      const next = serviceTabs[(moves[event.key] + serviceTabs.length) % serviceTabs.length];
      showService(next);
      next.focus();
    });
  });
  showService(serviceTabs[0]);

  servicePanel.addEventListener('click', (event) => {
    const link = event.target.closest('[data-book]');
    if (link) window.MareaBooking?.open(link.dataset.book);
  });
})();
