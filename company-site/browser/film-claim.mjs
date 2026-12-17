// The end cue sits outside the picture, so it never obstructs replay or captions.
const player = document.querySelector('[data-film]');
const cue = player.querySelector('[data-film-next]');
for (const video of player.querySelectorAll('video')) {
  const frame = video.closest('[data-cut]');
  const sync = () => {
    if (frame.dataset.cut === player.dataset.cut) cue.hidden = !video.ended;
  };
  video.addEventListener('ended', () => {
    sync();
    if (cue.hidden || document.hidden || document.fullscreenElement) return;
    const rect = video.getBoundingClientRect();
    const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
    if (visible > Math.min(innerHeight, rect.height) / 2) {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      cue.scrollIntoView({ block: 'nearest', behavior: reduce ? 'instant' : 'smooth' });
    }
  });
  video.addEventListener('play', sync);
  video.addEventListener('seeked', sync);
}
