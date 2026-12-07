// 3. Social media experiments: a phone feed of photos and videos that never ends.
export const duration = 6;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Little pictures inside each post.
const ART = {
  landscape(ctx, x, y, w, h) {
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#a8a8a8');
    sky.addColorStop(1, '#3a3a3a');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.arc(x + w * 0.7, y + h * 0.32, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.3, y + h * 0.45);
    ctx.lineTo(x + w * 0.55, y + h * 0.8);
    ctx.lineTo(x + w * 0.78, y + h * 0.55);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
  },
  video(ctx, x, y, w, h) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 5, x + w / 2, y + h / 2, w * 0.7);
    g.addColorStop(0, '#5c5c5c');
    g.addColorStop(1, '#121212');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 9, y + h / 2 - 14);
    ctx.lineTo(x + w / 2 + 15, y + h / 2);
    ctx.lineTo(x + w / 2 - 9, y + h / 2 + 14);
    ctx.fill();
    ctx.fillStyle = '#555';
    ctx.fillRect(x + 14, y + h - 16, w - 28, 5);
    ctx.fillStyle = '#eee';
    ctx.fillRect(x + 14, y + h - 16, (w - 28) * 0.4, 5);
  },
  portrait(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#9c9c9c');
    g.addColorStop(1, '#3c3c3c');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.42, h * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 1.02, w * 0.34, h * 0.36, 0, Math.PI, 0);
    ctx.fill();
  },
  waves(ctx, x, y, w, h) {
    ctx.fillStyle = '#262626';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#d0d0d0';
    ctx.lineWidth = 4;
    for (let k = 0; k < 6; k++) {
      ctx.globalAlpha = 0.25 + k * 0.13;
      ctx.beginPath();
      for (let i = 0; i <= w; i += 6) {
        const yy = y + h * 0.2 + k * (h * 0.13) + Math.sin(i / 22 + k) * 8;
        i === 0 ? ctx.moveTo(x + i, yy) : ctx.lineTo(x + i, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
};

const POSTS = ['landscape', 'video', 'portrait', 'waves', 'video'];

export function create(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const pw = 210; // phone width
  const ph = 400; // phone height
  const px = (w - pw) / 2;
  const py = (h - ph) / 2;
  const bezel = 12;
  const sx = px + bezel;
  const sw = pw - bezel * 2;

  const imgH = 140;
  const postH = 36 + imgH + 44;
  const period = POSTS.length * postH;

  function post(type, y) {
    // Header: avatar and name.
    ctx.fillStyle = '#bdbdbd';
    ctx.beginPath();
    ctx.arc(sx + 18, y + 18, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(sx + 36, y + 12, 70, 6);
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(sx + 36, y + 22, 44, 5);
    // Picture.
    ART[type](ctx, sx, y + 36, sw, imgH);
    // Footer: like and comment, caption.
    const fy = y + 36 + imgH + 12;
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    const hx = sx + 18, hy = fy + 6;
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 10, hy - 2, hx - 4, hy - 9, hx, hy - 3);
    ctx.bezierCurveTo(hx + 4, hy - 9, hx + 10, hy - 2, hx, hy + 6);
    ctx.fill();
    ctx.strokeStyle = '#9a9a9a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx + 42, fy + 5, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(sx + 8, fy + 20, sw * 0.6, 5);
  }

  function feed(offset) {
    const start = -((offset % period) + period) % period - postH;
    for (let y = start, i = 0; y < h + postH; y += postH, i++) {
      const idx = (((Math.round((y - start) / postH)) % POSTS.length) + POSTS.length) % POSTS.length;
      post(POSTS[idx], y);
    }
  }

  return {
    canvas,
    draw(t) {
      const offset = ((t % duration) / duration) * period;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);

      // The feed continues past the phone, fading out: it goes on forever.
      ctx.save();
      ctx.globalAlpha = 1;
      feed(offset);
      ctx.restore();
      const fade = ctx.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0, 'rgba(0,0,0,0.6)');
      fade.addColorStop(0.16, 'rgba(0,0,0,0)');
      fade.addColorStop(0.84, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, h);

      // Phone body.
      ctx.fillStyle = '#000';
      roundRect(ctx, px, py, pw, ph, 38);
      ctx.fill();
      ctx.strokeStyle = '#e6e6e6';
      ctx.lineWidth = 5;
      roundRect(ctx, px, py, pw, ph, 38);
      ctx.stroke();

      // Screen, full brightness.
      ctx.save();
      roundRect(ctx, sx, py + bezel, sw, ph - bezel * 2, 28);
      ctx.clip();
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(sx, py, sw, ph);
      feed(offset);
      ctx.restore();

      // Dynamic island.
      ctx.fillStyle = '#000';
      roundRect(ctx, px + pw / 2 - 34, py + bezel + 8, 68, 20, 10);
      ctx.fill();
    },
  };
}
