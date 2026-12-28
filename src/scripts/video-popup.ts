// Clicking a tile opens its video in a popup with sound. Files play in a <video>, and
// YouTube videos in YouTube's own player. Without JavaScript, YouTube tiles stay plain links.
const dialog = document.querySelector<HTMLDialogElement>('dialog[data-video-popup]')!;
const stage = dialog.querySelector<HTMLElement>('[data-stage]')!;
let paused: HTMLVideoElement[] = [];

const openPopup = (tile: HTMLElement) => {
  const { popupSrc, popupYoutube, popupPoster, popupWidth, popupHeight, popupLabel } = tile.dataset;
  const label = popupLabel ?? 'Video';
  const width = Number(popupWidth);
  const height = Number(popupHeight);
  // Fit the video to the screen, and don't stretch small files until they look soft.
  stage.style.setProperty('--ratio', String(width / height));
  stage.style.setProperty('--max', `${Math.min(1280, Math.round(width * 1.35))}px`);
  dialog.setAttribute('aria-label', label);

  // The page behind goes quiet while the popup is open.
  paused = [...document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]')].filter((v) => !v.paused);
  paused.forEach((v) => v.pause());

  if (popupYoutube) {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube.com/embed/${popupYoutube}?autoplay=1&playsinline=1&rel=0`;
    frame.title = label;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    stage.replaceChildren(frame);
    dialog.showModal();
    return;
  }

  const video = document.createElement('video');
  video.controls = true;
  video.loop = true;
  video.playsInline = true;
  video.poster = popupPoster ?? '';
  video.src = popupSrc!;
  video.setAttribute('aria-label', label);
  stage.replaceChildren(video);
  dialog.showModal();
  // If the browser refuses to start it with sound, the controls are there to press play.
  video.play().catch(() => {});
};

document.querySelectorAll<HTMLElement>('[data-popup]').forEach((tile) => {
  tile.addEventListener('click', (e) => {
    // Cmd, Ctrl or Shift click on a YouTube tile still opens a new tab.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openPopup(tile);
  });
});

// A click outside the video closes the popup. Escape already does.
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());

// A tile that was still loading can start once the popup is open. Hold it until the popup closes.
document.addEventListener(
  'play',
  ({ target }) => {
    if (dialog.open && target instanceof HTMLVideoElement && target.matches('[data-autoplay]')) {
      target.pause();
      if (!paused.includes(target)) paused.push(target);
    }
  },
  true,
);

dialog.addEventListener('close', () => {
  stage.querySelector('video')?.pause();
  stage.replaceChildren(); // removes the player, so the sound stops
  paused.forEach((v) => v.play().catch(() => {}));
  paused = [];
});

export {};
