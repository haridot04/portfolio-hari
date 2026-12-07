// Ordered (Bayer 8x8) dither: turns any canvas into two-colour dots.
// Each scene draws in greyscale; this maps light to dots and dark to background.

function bayer(n) {
  if (n === 1) return [[0]];
  const m = bayer(n / 2);
  const size = n;
  const out = Array.from({ length: size }, () => new Array(size));
  for (let y = 0; y < size / 2; y++) {
    for (let x = 0; x < size / 2; x++) {
      const v = m[y][x] * 4;
      out[y][x] = v;
      out[y][x + size / 2] = v + 2;
      out[y + size / 2][x] = v + 3;
      out[y + size / 2][x + size / 2] = v + 1;
    }
  }
  return out;
}

const B8 = bayer(8).flat().map((v) => (v + 0.5) / 64);

function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function createDither(target, { cell = 5, fg = '#F3F3F3', bg = '#0E0E0E', contrast = 1, black = 0.08 } = {}) {
  const ctx = target.getContext('2d');
  const gw = Math.ceil(target.width / cell);
  const gh = Math.ceil(target.height / cell);

  const sample = document.createElement('canvas');
  sample.width = gw;
  sample.height = gh;
  const sctx = sample.getContext('2d', { willReadFrequently: true });

  const out = document.createElement('canvas');
  out.width = gw;
  out.height = gh;
  const octx = out.getContext('2d');
  const img = octx.createImageData(gw, gh);

  const [fr, fgG, fb] = hex(fg);
  const [br, bgG, bb] = hex(bg);

  return function render(source) {
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.fillStyle = '#000';
    sctx.fillRect(0, 0, gw, gh);
    sctx.drawImage(source, 0, 0, gw, gh);
    const d = sctx.getImageData(0, 0, gw, gh).data;
    const o = img.data;
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const i = (y * gw + x) * 4;
        let l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        l = Math.max(0, (l - black) / (1 - black)); // darkest greys become pure background
        l = Math.min(1, Math.max(0, (l - 0.5) * contrast + 0.5));
        const on = l > B8[(y & 7) * 8 + (x & 7)];
        o[i] = on ? fr : br;
        o[i + 1] = on ? fgG : bgG;
        o[i + 2] = on ? fb : bb;
        o[i + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(out, 0, 0, target.width, target.height);
  };
}
