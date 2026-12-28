// Videos load and play only while they are on screen, so a phone never downloads
// all of them at once. With reduced motion or data saver on, they stay on the still
// frame until tapped.
// Phones get the 480px file, bigger screens the 720px one. The file is picked once,
// the first time a video is needed.
const videos = [...document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
const small = window.matchMedia('(max-width: 640px)').matches;
const wanted = new WeakSet<HTMLVideoElement>();

const play = (v: HTMLVideoElement) => {
  wanted.add(v);
  if (!v.getAttribute('src')) v.src = (small ? v.dataset.small : v.dataset.large)!;
  v.play().catch(() => {});
};
const pause = (v: HTMLVideoElement) => {
  wanted.delete(v);
  v.pause();
};

videos.forEach((v) => {
  // If a play was cut short while the file was still loading, try again once it can play.
  v.addEventListener('canplay', () => {
    if (wanted.has(v) && v.paused) v.play().catch(() => {});
  });
});

if (reduceMotion || saveData) {
  videos.forEach((v) => {
    v.style.cursor = 'pointer';
    v.addEventListener('click', () => (v.paused ? play(v) : pause(v)));
  });
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) play(target as HTMLVideoElement);
        else pause(target as HTMLVideoElement);
      }
    },
    { rootMargin: '200px 0px' },
  );
  videos.forEach((v) => io.observe(v));
}

export {};
