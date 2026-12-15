// A Rubik's cube that wobbles while its layers turn: top, bottom, left and right every
// cycle, plus two random ones (front or a middle slice), in a random order. Each 12-second cycle makes six random turns, holds the scramble, then
// undoes them in reverse, so it always ends solved and loops seamlessly. Every cycle
// picks a different set of turns.
export const duration = 12;

const TAU = Math.PI * 2;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const STEPS = 6; // random turns per cycle (then the same number back)
const STEP = 0.8; // seconds between turns
const TURN = 0.62; // seconds a turn takes
const FIRST = 0.35; // pause before the first turn
const HOLD = 1.2; // pause on the scrambled cube before undoing it

// A small seeded random, so cycle n always makes the same turns (stills stay stable).
function random(seed) {
  let a = seed + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each move turns one layer (all cubies whose `axis` coordinate equals `layer`) by `turn` quarter turns.
const cache = new Map();
function movesFor(cycle) {
  if (cache.has(cycle)) return cache.get(cycle);
  const rnd = random(cycle * 7919 + 13);
  // Every cycle turns the four outer layers you can see move (top, bottom, left, right)
  // plus two random ones (front, back or a middle slice), in a random order and direction.
  const pool = [
    { axis: 1, layer: 1 },
    { axis: 1, layer: -1 },
    { axis: 0, layer: -1 },
    { axis: 0, layer: 1 },
  ];
  while (pool.length < STEPS) {
    const extra = [
      { axis: 2, layer: 1 },
      { axis: 0, layer: 0 },
      { axis: 1, layer: 0 },
      { axis: 2, layer: 0 },
    ][Math.floor(rnd() * 4)];
    if (!pool.some((m) => m.axis === extra.axis && m.layer === extra.layer)) pool.push(extra);
  }
  // Shuffle, keeping the same layer from turning twice in a row.
  let scramble;
  do {
    scramble = pool.slice();
    for (let i = scramble.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [scramble[i], scramble[j]] = [scramble[j], scramble[i]];
    }
  } while (scramble.some((m, i) => i && m.axis === scramble[i - 1].axis && m.layer === scramble[i - 1].layer));
  scramble = scramble.map((m) => ({ ...m, turn: rnd() < 0.5 ? 1 : -1 }));
  const undo = scramble.slice().reverse().map((mv) => ({ ...mv, turn: -mv.turn }));
  const moves = [];
  scramble.forEach((mv, i) => moves.push({ ...mv, start: FIRST + i * STEP, end: FIRST + i * STEP + TURN }));
  const back = FIRST + (STEPS - 1) * STEP + TURN + HOLD;
  undo.forEach((mv, i) => moves.push({ ...mv, start: back + i * STEP, end: back + i * STEP + TURN }));
  cache.set(cycle, moves);
  return moves;
}

// Sticker shades: six greys far enough apart to read as different colours once dithered.
const SHADES = {
  '1,0,0': 0.95, // right
  '-1,0,0': 0.5,
  '0,1,0': 1.0, // top
  '0,-1,0': 0.32,
  '0,0,1': 0.72, // front
  '0,0,-1': 0.18,
};

function rot(axis, a) {
  const c = Math.cos(a), s = Math.sin(a);
  if (axis === 0) return [1, 0, 0, 0, c, -s, 0, s, c];
  if (axis === 1) return [c, 0, s, 0, 1, 0, -s, 0, c];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}
const mul = (a, b) => {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
};
const apply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// The six faces of a unit cube: normal, and two in-plane axes.
const FACES = [
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[-1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [1, 0, 0], [0, 1, 0]],
];

// Turn sounds, made in code. They are off until the visitor clicks the cube, and switch
// off again when the cube leaves the screen (see attach below).
let audio = null;
let soundOn = false;

function startAudio() {
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
}

let noise = null;
function noiseBuffer() {
  if (noise) return noise;
  noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.4), audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

// A burst of filtered noise: `length` seconds long, centred on `pitch` Hz.
function burst(length, pitch, volume) {
  const now = audio.currentTime;
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer();
  src.playbackRate.value = 0.9 + Math.random() * 0.2;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = pitch * (0.9 + Math.random() * 0.2);
  filter.Q.value = 1.4;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  src.connect(filter).connect(gain).connect(audio.destination);
  src.start(now, Math.random() * 0.2, length + 0.02);
}

// A short tone: a sine (or other wave) that drops in pitch and fades out.
function tone(freq, length, volume, type = 'sine', delay = 0, drop = 0.5) {
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * drop, now + length);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + length + 0.02);
}

// The sound styles to choose from. Each has a sound for a turn starting and one for it landing.
export const SOUNDS = {
  // Plastic sliding, then a click (the first version).
  plastic: {
    twist: () => burst(0.28, 1800, 0.05),
    click: () => burst(0.05, 3200, 0.12),
  },
  // A quick ratchet of tiny ticks while it turns, like a speed cube's corners catching.
  ratchet: {
    twist: () => {
      for (let i = 0; i < 5; i++) tone(2600 + Math.random() * 600, 0.025, 0.06, 'square', i * 0.07, 0.7);
    },
    click: () => tone(1400, 0.06, 0.12, 'triangle', 0, 0.6),
  },
  // Soft wooden knocks: a low, warm tock that suits the calm dither look.
  wood: {
    twist: () => tone(520 + Math.random() * 60, 0.09, 0.18, 'sine', 0, 0.6),
    click: () => {
      tone(880, 0.07, 0.16, 'sine', 0, 0.7);
      tone(1760, 0.03, 0.05, 'triangle', 0, 0.8);
    },
  },
  // 8-bit blips: square-wave chirps, like an old handheld game. Matches the pixel look.
  blip: {
    twist: () => {
      tone(660, 0.06, 0.05, 'square', 0, 1);
      tone(990, 0.06, 0.05, 'square', 0.06, 1);
    },
    click: () => tone(1320, 0.09, 0.05, 'square', 0, 1),
  },
  // Soft bubble pops: a sine that bends upward, round and playful.
  pop: {
    twist: () => tone(300, 0.12, 0.2, 'sine', 0, 2.4),
    click: () => tone(500, 0.08, 0.16, 'sine', 0, 2),
  },
  // Deep mechanical thunk: a low, heavy knock with a little grit, like a vault dial.
  thunk: {
    twist: () => burst(0.18, 600, 0.08),
    click: () => {
      tone(140, 0.16, 0.35, 'sine', 0, 0.5);
      burst(0.04, 900, 0.1);
    },
  },
  // Glass chimes: each turn rings a random note from a soft pentatonic scale, so it plays a tune.
  chime: {
    twist: () => {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const f = notes[Math.floor(Math.random() * notes.length)];
      tone(f, 0.9, 0.07, 'sine', 0, 1);
      tone(f * 2, 0.5, 0.02, 'sine', 0, 1);
    },
    click: () => {},
  },
};
let style = 'pop';
export function setSound(name) {
  style = name;
}

// Used by the sound picker page (thumbnails/sounds.html).
export function preview(name, kind) {
  startAudio();
  soundOn = true;
  SOUNDS[name][kind]();
}

// Clicking the cube turns its sound on (or off again). Scrolling it off screen turns it off.
export function attach(el) {
  el.style.cursor = 'pointer';
  el.addEventListener('click', () => {
    soundOn = !soundOn;
    if (soundOn) {
      startAudio();
      SOUNDS[style].click();
    }
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) soundOn = false;
  }).observe(el);
}

function play(kind) {
  if (!soundOn || !audio || audio.state !== 'running' || document.hidden) return;
  SOUNDS[style][kind]();
}

export function create(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const cubies = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) cubies.push([x, y, z]);

  const scale = h * 0.155; // one cubie's width on screen
  const light = (() => {
    const v = [-0.45, 0.8, 0.55];
    const l = Math.hypot(...v);
    return v.map((c) => c / l);
  })();

  let last = null;

  return {
    canvas,
    draw(t) {
      const s = ((t % duration) + duration) % duration;
      const cycle = Math.floor(t / duration);
      const MOVES = movesFor(cycle);

      // Play a sound for each turn that started or landed since the last frame.
      if (last && last.cycle === cycle && s > last.s && s - last.s < 0.5) {
        for (const mv of MOVES) {
          if (last.s < mv.start && mv.start <= s) play('twist');
          if (last.s < mv.end && mv.end <= s) play('click');
        }
      }
      last = { cycle, s };
      const p = (s / duration) * TAU;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.5);
      glow.addColorStop(0, 'rgba(255,255,255,0.10)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // The whole cube: tipped toward us, turned to show three faces, and wobbling a little.
      const view = mul(rot(0, 0.52 + 0.06 * Math.sin(p)), rot(1, -0.78 + 0.2 * Math.sin(p)));

      // While a layer turns, the cube is drawn as three slabs along the turning axis,
      // farthest slab first; inside a slab, cubies are drawn back to front.
      const active = MOVES.find((mv) => s >= mv.start && s < mv.end);
      const axisZ = active ? apply(view, [0, 1, 2].map((i) => (i === active.axis ? 1 : 0)))[2] : 0;

      const quads = [];
      for (const home of cubies) {
        // Replay the moves to find where this cubie is and how it is turned.
        let pos = home.slice();
        let m = I;
        let slab = 0;
        for (const mv of MOVES) {
          if (s < mv.start) break;
          if (mv === active) slab = Math.round(pos[mv.axis]) * axisZ;
          if (Math.round(pos[mv.axis]) !== mv.layer) continue;
          const k = s >= mv.end ? 1 : ease((s - mv.start) / (mv.end - mv.start));
          const r = rot(mv.axis, -mv.turn * (Math.PI / 2) * k);
          m = mul(r, m);
          if (k === 1) pos = apply(r, pos).map(Math.round);
          else pos = apply(r, pos);
        }
        const full = mul(view, m);
        const centre = apply(view, apply(m, home));

        for (const [n, u, v] of FACES) {
          const wn = apply(full, n);
          if (wn[2] <= 0.02) continue; // facing away
          const isSticker = home[n.findIndex((c) => c !== 0)] === n.find((c) => c !== 0);
          const shadeLight = 0.45 + 0.55 * Math.max(0, wn[0] * light[0] + wn[1] * light[1] + wn[2] * light[2]);
          const corner = (cu, cv, inset) => {
            const local = [0, 1, 2].map((i) => n[i] * 0.5 + u[i] * cu * inset + v[i] * cv * inset);
            const wv = apply(full, local);
            return [centre[0] + wv[0], centre[1] + wv[1], centre[2] + wv[2]];
          };
          // Whole cubies are drawn back to front; within a cubie, body before sticker.
          const depth = centre[2];
          quads.push({ slab, depth, pts: [corner(-1, -1, 0.5), corner(1, -1, 0.5), corner(1, 1, 0.5), corner(-1, 1, 0.5)], fill: 0.04 * shadeLight });
          if (isSticker) {
            const key = n.join(',');
            quads.push({ slab, depth: depth + 0.0001, pts: [corner(-1, -1, 0.42), corner(1, -1, 0.42), corner(1, 1, 0.42), corner(-1, 1, 0.42)], fill: SHADES[key] * shadeLight });
          }
        }
      }

      quads.sort((a, b) => a.slab - b.slab || a.depth - b.depth);
      const cx = w / 2, cy = h / 2 + 4;
      for (const q of quads) {
        const g = Math.round(Math.min(1, q.fill) * 255);
        ctx.fillStyle = `rgb(${g},${g},${g})`;
        ctx.beginPath();
        q.pts.forEach(([x, y, z], i) => {
          const persp = 1 + z * 0.06;
          const X = cx + x * scale * persp;
          const Y = cy - y * scale * persp;
          i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
        });
        ctx.closePath();
        ctx.fill();
      }
    },
  };
}
