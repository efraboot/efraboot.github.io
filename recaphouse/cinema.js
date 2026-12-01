(() => {
  const cinema = document.querySelector('.cinema');
  const stage = document.querySelector('[data-cinema-stage]');
  const portrait = stage.querySelector('.scene-portrait');
  const recap = stage.querySelector('.scene-recap');
  const film = stage.querySelector('.scene-film');
  const stack = stage.querySelector('.scene-stack');
  const video = document.getElementById('studio-video');
  const panels = [...stage.querySelectorAll('.shutter-image canvas')];
  const deck = document.getElementById('stack-deck');
  const indexLabel = document.getElementById('stack-index');
  const next = stage.querySelector('[data-stack-next]');
  const previous = stage.querySelector('[data-stack-prev]');
  const services = document.getElementById('servicios');
  const brands = document.getElementById('marcas');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileLayout = matchMedia('(max-width: 740px)');
  const projects = window.MAREA_CONFIG.projects;
  const recapAnchor = document.getElementById('recap');
  const studyAnchor = document.getElementById('estudio');
  const workAnchor = document.getElementById('proyectos');
  stage.style.setProperty('--film-poster', `url(${JSON.stringify(video.getAttribute('poster'))})`);

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const fraction = (value, start, end) => clamp((value - start) / (end - start), 0, 1);
  const ease = (value) => value * value * (3 - 2 * value);
  const interpolate = (start, end, value) => start + (end - start) * value;
  const pixels = (value) => `${value.toFixed(2)}px`;
  const stages = [
    [.039, 'portrait'], [.138, 'recap-preview'], [.235, 'recap-expanding'], [.313, 'recap'], [.391, 'recap-exit'],
    [.44, 'statement'], [.612, 'expanding'], [.759, 'studio'], [.882, 'split'], [1.01, 'projects'],
  ];

  let frame = 0;
  let easedProgress;
  let lastRenderTime = 0;
  let playbackRequested = false;
  let frozen = false;
  let motion = false;
  let activeIndex = -1;
  let scrollIndex = 0;
  let manualIndex = null;
  const cards = projects.map((project, index) => {
    const card = document.createElement('button');
    const image = document.createElement('img');
    const name = document.createElement('strong');
    const icon = document.createElement('span');
    card.type = 'button';
    card.className = 'stack-card';
    card.setAttribute('aria-haspopup', 'dialog');
    card.style.setProperty('--thumbnail', project.tone);
    image.src = project.image;
    image.alt = '';
    image.width = 1280;
    image.height = 960;
    image.loading = 'lazy';
    image.decoding = 'async';
    name.textContent = project.title;
    icon.className = 'stack-open';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '+';
    card.append(image, name, icon);
    card.addEventListener('click', () => window.MareaCases.open(index, card));
    return card;
  });
  deck.replaceChildren(...cards);
  indexLabel.setAttribute('aria-live', 'polite');

  function showProject(index) {
    if (!cards.length || activeIndex === index) return;
    activeIndex = index;
    cards.forEach((card, order) => {
      const depth = (order - index + cards.length) % cards.length;
      card.dataset.depth = depth;
      card.tabIndex = depth === 0 ? 0 : -1;
      card.setAttribute('aria-hidden', String(depth !== 0));
      card.hidden = depth > 3;
    });
    const pad = (value) => String(value).padStart(2, '0');
    indexLabel.textContent = `${pad(index + 1)} / ${pad(cards.length)}`;
  }

  function stepProject(offset) {
    if (!cards.length) return;
    manualIndex = (activeIndex + offset + cards.length) % cards.length;
    showProject(manualIndex);
  }

  next.addEventListener('click', () => stepProject(1));
  previous.addEventListener('click', () => stepProject(-1));
  if (cards.length < 2) stage.querySelector('.stack-controls').hidden = true;
  showProject(0);

  function playback(play) {
    if (play === playbackRequested) return;
    playbackRequested = play;
    if (play) {
      video.play().catch(() => {
        if (video.paused) playbackRequested = false;
      });
    } else {
      video.pause();
    }
  }

  document.addEventListener('visibilitychange', schedule);

  function freezeFilm() {
    let captured = false;
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      panels.forEach((panel) => {
        const context = panel.getContext('2d');
        context.drawImage(video, 0, 0, panel.width, panel.height);
      });
      captured = true;
    }
    frozen = true;
    stage.style.setProperty('--has-freeze', captured ? 1 : 0);
  }

  function render(time) {
    frame = 0;
    if (!motion) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const run = Math.max(1, cinema.offsetHeight - height);
    const rawProgress = clamp(-cinema.getBoundingClientRect().top / run, 0, 1);
    const elapsed = clamp(time - lastRenderTime, 8, 45);
    lastRenderTime = time;
    if (easedProgress === undefined || Math.abs(rawProgress - easedProgress) < .00055) {
      easedProgress = rawProgress;
    } else {
      // Native scrolling stays in control while the artwork catches up over a few frames.
      easedProgress = interpolate(easedProgress, rawProgress, 1 - Math.exp(-elapsed / 53));
      schedule();
    }
    const p = easedProgress;
    const story = interpolate(.205, 1, fraction(p, .349, 1));
    const mobile = mobileLayout.matches;
    const initialWidth = clamp(width * (mobile ? .28 : .133), 88, 205);
    const initialHeight = initialWidth * 9 / 16;
    const initialLeft = width * (mobile ? .075 : .171);
    const initialTop = mobile ? height * .31 : (height - initialHeight) / 2 - height * .052;
    const grow = ease(fraction(story, .315, .525));
    const open = ease(fraction(story, .705, .855));
    const fadeCurtain = ease(fraction(p, .082, .129));
    const copy = ease(fraction(story, .542, .61));
    const curtain = ease(fraction(p, .024, .109));
    const recapIn = ease(fraction(p, .079, .123));
    const recapGrow = ease(fraction(p, .136, .235));
    const recapOut = ease(fraction(p, .302, .388));
    const thumb = ease(fraction(story, .205, .269));
    const inSplit = story >= .705;
    const recapReady = p >= .094 && p < .35;
    const windowStyle = {
      '--hero-visibility': p < .11 ? 'visible' : 'hidden',
      '--hero-lift': pixels(-height * .066 * curtain),
      '--hero-scale': 1 + .035 * curtain,
      '--curtain-y': `${interpolate(112, -27, curtain)}%`,
      '--curtain-opacity': p <= .024 || p >= .129 ? 0 : 1 - fadeCurtain,
      '--recap-visibility': p > .079 && p < .388 ? 'visible' : 'hidden',
      '--recap-opacity': recapIn * (1 - recapOut),
      '--recap-scale': interpolate(.205, 1, recapGrow) - .17 * recapOut,
      '--recap-lift': pixels(height * (.036 * (1 - recapGrow) - .12 * recapOut)),
      '--statement-left': pixels(mobile ? initialLeft : initialLeft + initialWidth + width * .027),
      '--statement-top': pixels(mobile ? initialTop + initialHeight + height * .144 : height / 2),
      '--statement-shift': pixels(grow * width * .94),
      '--statement-opacity': thumb * (1 - fraction(grow, .35, .86)),
      '--film-left': pixels(interpolate(initialLeft, 0, grow)),
      '--film-top': pixels(interpolate(initialTop, 0, grow)),
      '--film-width': pixels(interpolate(initialWidth, width, grow)),
      '--film-height': pixels(interpolate(initialHeight, height, grow)),
      '--film-round': pixels(interpolate(10, 0, grow)),
      '--film-opacity': thumb,
      '--film-shade': copy,
      '--window-visibility': inSplit ? 'hidden' : 'visible',
      '--split-visibility': inSplit && open < 1 ? 'visible' : 'hidden',
      '--split-separation': `${open * 100}%`,
      '--bio-opacity': copy * (1 - fraction(open, mobile ? .02 : .6, mobile ? .38 : .98)),
      '--bio-shift': pixels(open * width * .5),
      '--stack-opacity': inSplit ? 1 : 0,
    };

    Object.entries(windowStyle).forEach(([key, value]) => stage.style.setProperty(key, value));
    stage.dataset.phase = stages.find(([end]) => p < end)[1];
    stage.dataset.progress = p.toFixed(4);
    stage.dataset.rawProgress = rawProgress.toFixed(4);
    portrait.inert = p >= .11;
    recap.inert = !recapReady;
    film.inert = story < .55 || inSplit;
    stack.inert = story < .84;
    window.RecapPlayer?.setActive(recapReady && rawProgress > .078 && rawProgress < .376 && !document.hidden);

    if (inSplit && !frozen) freezeFilm();
    if (!inSplit) frozen = false;
    playback(!document.hidden && story >= .265 && story < .705 && rawProgress < .785);

    const nextIndex = Math.max(0, Math.min(cards.length - 1, Math.floor(fraction(story, .899, .994) * cards.length)));
    if (nextIndex !== scrollIndex) {
      scrollIndex = nextIndex;
      manualIndex = null;
    }
    showProject(manualIndex ?? scrollIndex);

    const servicesTop = services.getBoundingClientRect().top;
    const expandServices = ease(fraction(1 - servicesTop / height, .08, .78));
    services.style.setProperty('--service-mask-x', `${interpolate(40, 0, expandServices)}%`);
    services.style.setProperty('--service-mask-y', `${interpolate(31, 0, expandServices)}%`);
    const brandEntry = ease(fraction(1 - brands.getBoundingClientRect().top / height, -.08, .53));
    brands.style.setProperty('--brand-cover', `${interpolate(36, 0, brandEntry)}%`);
    brands.style.setProperty('--brand-scale', interpolate(.91, 1, brandEntry));
  }

  function schedule() {
    if (motion && !frame) frame = requestAnimationFrame(render);
  }

  function setMode() {
    motion = !reduceMotion.matches;
    document.documentElement.dataset.cinema = motion ? 'on' : 'off';
    if (motion) {
      easedProgress = undefined;
      cinema.insertBefore(recapAnchor, stage);
      cinema.insertBefore(studyAnchor, stage);
      cinema.insertBefore(workAnchor, stage);
      schedule();
    } else {
      recap.prepend(recapAnchor);
      film.prepend(studyAnchor);
      stack.prepend(workAnchor);
      portrait.inert = false;
      recap.inert = false;
      film.inert = false;
      stack.inert = false;
      window.RecapPlayer?.setActive(false);
      playback(false);
      services.style.removeProperty('--service-mask-x');
      services.style.removeProperty('--service-mask-y');
      brands.style.removeProperty('--brand-cover');
      brands.style.removeProperty('--brand-scale');
      stage.dataset.phase = 'static';
    }
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  reduceMotion.addEventListener('change', setMode);
  setMode();
})();
