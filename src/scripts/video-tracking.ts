// PostHog events: video_opened, and video_closed with how long it was open. `via` says whether it
// was opened from the videos page (popup) or from its own link (link). For files, watched_percent
// is how much of the video was seen (replays don't count twice). YouTube's player doesn't share
// that. PostHog only starts on the live site, so nothing is sent locally.
type PostHog = { capture?: (event: string, props: object, options?: object) => void };
type Viewing = { video: string; source: 'file' | 'youtube'; via: 'popup' | 'link' };

const capture = (event: string, props: object, options?: object) =>
  (window as Window & { posthog?: PostHog }).posthog?.capture?.(event, props, options);
let viewing: (Viewing & { openedAt: number; player: HTMLVideoElement | null }) | null = null;

export const trackOpen = (video: Viewing, player: HTMLVideoElement | null) => {
  viewing = { ...video, player, openedAt: performance.now() };
  capture('video_opened', video);
};

export const trackClose = (options?: object) => {
  if (!viewing) return;
  const { openedAt, player, ...video } = viewing;
  viewing = null;
  const props: Record<string, string | number> = {
    ...video,
    seconds_open: Math.round((performance.now() - openedAt) / 1000),
  };
  if (player) {
    let seen = 0;
    for (let i = 0; i < player.played.length; i++) seen += player.played.end(i) - player.played.start(i);
    props.watched_percent = player.duration ? Math.min(100, Math.round((seen / player.duration) * 100)) : 0;
  }
  capture('video_closed', props, options);
};

// Leaving the page with a video open counts as closing it.
window.addEventListener('pagehide', () => trackClose({ send_instantly: true, transport: 'sendBeacon' }));
