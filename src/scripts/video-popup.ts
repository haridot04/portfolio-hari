// Clicking a tile opens its video in a popup with sound. Files play in a <video>, and
// YouTube videos in YouTube's own player. Without JavaScript, YouTube tiles stay plain links.
const dialog = document.querySelector<HTMLDialogElement>('dialog[data-video-popup]')!;
const stage = dialog.querySelector<HTMLElement>('[data-stage]')!;
let paused: HTMLVideoElement[] = [];

// PostHog events: video_opened, and video_closed with how long the popup was open. For files,
// watched_percent is how much of the video was seen (replays don't count twice). YouTube's
// player doesn't share that. PostHog only starts on the live site, so nothing is sent locally.
type PostHog = { capture?: (event: string, props: object, options?: object) => void };
const capture = (event: string, props: object, options?: object) =>
  (window as Window & { posthog?: PostHog }).posthog?.capture?.(event, props, options);
let viewing: { video: string; source: 'file' | 'youtube'; openedAt: number } | null = null;

const trackOpen = (video: string, source: 'file' | 'youtube') => {
  viewing = { video, source, openedAt: performance.now() };
  capture('video_opened', { video, source });
};

const trackClose = (options?: object) => {
  if (!viewing) return;
  const { video, source, openedAt } = viewing;
  viewing = null;
  const props: Record<string, string | number> = {
    video,
    source,
    seconds_open: Math.round((performance.now() - openedAt) / 1000),
  };
  const player = stage.querySelector('video');
  if (player) {
    let seen = 0;
    for (let i = 0; i < player.played.length; i++) seen += player.played.end(i) - player.played.start(i);
    props.watched_percent = player.duration ? Math.min(100, Math.round((seen / player.duration) * 100)) : 0;
  }
  capture('video_closed', props, options);
};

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

  trackOpen(label, popupYoutube ? 'youtube' : 'file');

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
  trackClose();
  stage.querySelector('video')?.pause();
  stage.replaceChildren(); // removes the player, so the sound stops
  paused.forEach((v) => v.play().catch(() => {}));
  paused = [];
});

// Leaving the page with the popup open counts as closing it.
window.addEventListener('pagehide', () => trackClose({ send_instantly: true, transport: 'sendBeacon' }));

export {};
