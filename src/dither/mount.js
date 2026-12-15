// Runs the dither thumbnails on the page.
// Every <canvas data-scene> gets its scene once it comes near the screen (so three.js
// is only downloaded when the keyboard is about to show). Until then the still PNG shows.
// Only canvases on screen are drawn, and people who ask for reduced motion get one still frame.
import { createDither } from './dither.js';

const W = 690; // scenes are drawn at 2x the 345x288 card
const H = 576;

const SCENES = {
  keyboard: { load: () => import('./scenes/keyboard.js'), still: 9.5, contrast: 1.15 },
  eye: { load: () => import('./scenes/eye.js'), still: 1.0, contrast: 1.1 },
  phone: { load: () => import('./scenes/phone.js'), still: 4.47, contrast: 1.1 },
  dots: { load: () => import('./scenes/dots.js'), still: 0.65, contrast: 1.1 },
  compass: { load: () => import('./scenes/compass.js'), still: 1.2, contrast: 1.1 },
  rubik: { load: () => import('./scenes/rubik.js'), still: 5.5, contrast: 1.1 },
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const visible = new Set();
let running = false;

function loop(now) {
  if (!visible.size || reduceMotion.matches) {
    running = false;
    return;
  }
  const t = now / 1000;
  for (const item of visible) item.draw(t);
  requestAnimationFrame(loop);
}

function start() {
  if (running || reduceMotion.matches) return;
  running = true;
  requestAnimationFrame(loop);
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const item = entry.target.__dither;
      if (!item) continue;
      if (entry.isIntersecting) visible.add(item);
      else visible.delete(item);
    }
    start();
  },
  { rootMargin: '100px' },
);

async function mount(canvas) {
  if (canvas.__dither) return;
  const settings = SCENES[canvas.dataset.scene];
  if (!settings) return;

  const mod = await settings.load();
  canvas.width = W;
  canvas.height = H;
  const scene = mod.create(W, H);
  const dither = createDither(canvas, { cell: 5, contrast: settings.contrast });
  const item = {
    draw(t) {
      scene.draw(t);
      dither(scene.canvas);
    },
  };
  canvas.__dither = item;
  mod.attach?.(canvas);

  // Draw the still frame first, so the card is never blank.
  item.draw(settings.still);
  canvas.classList.add('is-live');
  observer.observe(canvas);
}

const loader = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      loader.unobserve(entry.target);
      mount(entry.target).catch((err) => console.error('Dither thumbnail failed:', err));
    }
  },
  { rootMargin: '400px 0px' },
);

let listening = false;
export function mountAll() {
  document.querySelectorAll('canvas[data-scene]').forEach((c) => loader.observe(c));
  if (!listening) {
    reduceMotion.addEventListener('change', start);
    listening = true;
  }
}
