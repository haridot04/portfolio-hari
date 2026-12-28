import { trackOpen } from './video-tracking';

// A video's own page. It starts by itself, with sound if the browser allows it. Most only allow
// that after a tap, so otherwise it starts silent with a button that turns the sound on.
const stage = document.querySelector<HTMLElement>('[data-video-page]')!;
const player = stage.querySelector('video');
const soundButton = stage.querySelector<HTMLButtonElement>('[data-sound]');
const still =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

trackOpen({ video: stage.dataset.videoPage!, source: player ? 'file' : 'youtube', via: 'link' }, player);

if (player && soundButton) {
  soundButton.addEventListener('click', () => {
    player.muted = false;
    player.currentTime = 0;
    player.play().catch(() => {});
  });
  player.addEventListener('volumechange', () => {
    if (!player.muted) soundButton.hidden = true;
  });
  if (!still) {
    player.play().catch(() => {
      player.muted = true;
      player.play().then(
        () => (soundButton.hidden = false),
        () => (player.muted = false), // can't start at all: the controls are there
      );
    });
  }
}
