(() => {
  const root = document.getElementById('brands-root');
  if (!root) return;

  const configured = Array.isArray(window.MAREA_CONFIG?.brands) ? window.MAREA_CONFIG.brands : [];
  const brands = configured.filter(brand => typeof brand?.name === 'string' && brand.name.trim());
  const isPreview = brands.length === 0;
  const entries = isPreview
    ? ['Marca A', 'Marca B', 'Marca C', 'Marca D', 'Marca E', 'Marca F'].map(name => ({ name }))
    : brands;

  function make(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function makeMark(brand) {
    const name = brand.name.trim();
    const label = make('span', 'brand-orbit__wordmark', name);
    if (!brand.logo || typeof brand.logo !== 'string') return label;

    const logo = make('img', 'brand-orbit__logo');
    if (brand.monochrome) logo.classList.add('brand-orbit__logo--monochrome');
    logo.alt = typeof brand.alt === 'string' && brand.alt.trim() ? brand.alt.trim() : name;
    logo.draggable = false;
    logo.decoding = 'async';
    logo.addEventListener('error', () => logo.replaceWith(label), { once: true });
    logo.src = brand.logo;
    return logo;
  }

  const orbit = make('div', 'brand-orbit');
  if (isPreview) {
    orbit.classList.add('brand-orbit--preview');
    orbit.append(make('p', 'brand-orbit__preview', 'Vista previa con marcas de muestra'));
  }

  const list = make('ul', 'brand-orbit__list');
  list.setAttribute('aria-label', isPreview ? 'Marcas de muestra' : 'Marcas y colaboraciones');
  for (const brand of entries) {
    const item = make('li', 'brand-orbit__list-item');
    item.append(makeMark(brand));
    list.append(item);
  }
  orbit.append(list);
  root.append(orbit);

  if (entries.length === 1) {
    orbit.classList.add('brand-orbit--static');
    return;
  }

  const viewport = make('div', 'brand-orbit__viewport');
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'group');
  viewport.setAttribute('aria-label', 'Órbita de marcas. Usa las flechas del teclado para girarla.');
  const track = make('div', 'brand-orbit__track');
  track.setAttribute('aria-hidden', 'true');
  const marks = entries.map(brand => {
    const mark = make('div', 'brand-orbit__mark');
    mark.append(makeMark(brand));
    track.append(mark);
    return mark;
  });
  viewport.append(track);

  const controls = make('div', 'brand-orbit__controls');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Controles de la órbita');
  const previous = make('button', 'brand-orbit__previous', 'Anterior');
  const toggle = make('button', 'brand-orbit__toggle', 'Pausar giro');
  const next = make('button', 'brand-orbit__next', 'Siguiente');
  previous.setAttribute('aria-label', 'Marca anterior');
  next.setAttribute('aria-label', 'Siguiente marca');
  for (const button of [previous, toggle, next]) button.type = 'button';
  controls.append(previous, toggle, next);
  const help = make('p', 'brand-orbit__help', 'Arrastra para girar');
  const status = make('p', 'brand-orbit__status');
  status.setAttribute('role', 'status');
  orbit.append(viewport, controls, help, status);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fullTurn = 2 * Math.PI;
  const step = fullTurn / entries.length;
  const rotationSpeed = 0.52;
  let angle = 0;
  let targetAngle = null;
  let sceneWidth = 0;
  let sceneHeight = 0;
  let visible = !('IntersectionObserver' in window);
  let paused = false;
  let pointer = null;
  let frameRequest = 0;
  let previousFrame = 0;
  let resumeTimer = 0;

  function paint() {
    const horizontalRadius = sceneWidth * (sceneWidth < 540 ? 0.345 : 0.385);
    marks.forEach((mark, index) => {
      const position = angle + index * step;
      const across = Math.sin(position);
      const depth = Math.cos(position);
      const proximity = (depth + 1) / 2;
      const x = horizontalRadius * across;
      const y = sceneHeight * (0.165 * depth + 0.035 * across);
      const scale = 0.62 + proximity * 0.58;
      const facing = -position * 180 / Math.PI % 360;
      mark.style.transform = `translate(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px)) scale(${scale.toFixed(3)}) perspective(560px) rotateY(${facing.toFixed(2)}deg)`;
      mark.style.opacity = (0.23 + 0.77 * proximity ** 1.35).toFixed(3);
      mark.style.zIndex = String(Math.round(proximity * 100));
    });
  }

  function measure() {
    sceneWidth = viewport.clientWidth;
    sceneHeight = viewport.clientHeight;
    paint();
  }

  function canAnimate() {
    return visible && !document.hidden && !reducedMotion.matches;
  }

  function canSpin() {
    return !paused && !pointer && !resumeTimer;
  }

  function schedule() {
    if (!frameRequest && canAnimate() && (canSpin() || targetAngle !== null)) {
      frameRequest = requestAnimationFrame(animate);
    }
  }

  function animate(now) {
    frameRequest = 0;
    if (!canAnimate()) {
      previousFrame = 0;
      return;
    }
    const seconds = previousFrame ? Math.min(now - previousFrame, 50) / 1000 : 1 / 60;
    previousFrame = now;

    if (targetAngle !== null) {
      const distance = targetAngle - angle;
      if (Math.abs(distance) < 0.002) {
        angle = targetAngle;
        targetAngle = null;
      } else {
        angle += distance * (1 - Math.exp(-11 * seconds));
      }
    } else if (canSpin()) {
      angle -= rotationSpeed * seconds;
    }
    paint();
    schedule();
    if (!frameRequest) previousFrame = 0;
  }

  function delaySpin() {
    clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      resumeTimer = 0;
      schedule();
    }, 4000);
  }

  function select(turn) {
    targetAngle = -turn * step;
    const index = ((turn % entries.length) + entries.length) % entries.length;
    status.textContent = `${entries[index].name.trim()} en primer plano.`;
    delaySpin();
    schedule();
  }

  function move(direction) {
    const current = Math.round(-(targetAngle ?? angle) / step);
    select(current + direction);
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? 'Reanudar giro' : 'Pausar giro';
    clearTimeout(resumeTimer);
    resumeTimer = 0;
    schedule();
  });

  orbit.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });

  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false, start: angle };
  });

  viewport.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragging) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        pointer = null;
        schedule();
        return;
      }
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy)) return;
      targetAngle = null;
      pointer.start = angle;
      pointer.dragging = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('brand-orbit__viewport--dragging');
    }
    angle = pointer.start + dx * fullTurn / Math.max(sceneWidth, 250);
    paint();
  });

  function release(event) {
    if (event.pointerId !== pointer?.id) return;
    const { dragging } = pointer;
    pointer = null;
    viewport.classList.remove('brand-orbit__viewport--dragging');
    if (dragging && event.type === 'pointerup') {
      select(Math.round(-angle / step));
    } else {
      schedule();
    }
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, release);
  }
  viewport.addEventListener('pointerleave', event => {
    if (pointer && !pointer.dragging) release(event);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) previousFrame = 0;
      schedule();
    }, { threshold: 0.15 }).observe(viewport);
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(measure).observe(viewport);
  } else {
    window.addEventListener('resize', measure);
  }
  reducedMotion.addEventListener('change', () => {
    measure();
    schedule();
  });
  document.addEventListener('visibilitychange', () => {
    previousFrame = 0;
    schedule();
  });
  measure();
  schedule();
})();
