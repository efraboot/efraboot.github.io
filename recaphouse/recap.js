(() => {
  const video = document.getElementById('recap-video');
  if (!video) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = false;

  function play() {
    if (active && video.paused) video.play().catch(() => {});
  }

  window.RecapPlayer = {
    setActive(visible) {
      const shouldPlay = visible && !reduceMotion.matches;
      if (shouldPlay === active) return;
      active = shouldPlay;
      if (active) play();
      else video.pause();
    },
  };

  video.addEventListener('click', play);
})();
