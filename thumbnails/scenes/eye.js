// 2. AI creatives: an eye that closes and opens.
export const duration = 4;

const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

// How open the eye is (1 = open, 0 = shut) at time t.
function openness(t) {
  const s = t % duration;
  if (s < 2.4) return 1;
  if (s < 2.7) return 1 - ease((s - 2.4) / 0.3);
  if (s < 2.85) return 0;
  if (s < 3.25) return ease((s - 2.85) / 0.4);
  return 1;
}

export function create(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const cx = w / 2;
  const cy = h / 2 + 52;
  const half = w * 0.34; // half the eye's width
  const lowerC = cy + h * 0.27; // lower lid control point
  const upperOpen = cy - h * 0.62;

  function lids(o) {
    const upperC = Math.min(lowerC - 4, upperOpen + (lowerC - 4 - upperOpen) * (1 - o));
    return { upperC, lowerC };
  }

  function almond(upperC) {
    ctx.beginPath();
    ctx.moveTo(cx - half, cy);
    ctx.quadraticCurveTo(cx, upperC, cx + half, cy);
    ctx.quadraticCurveTo(cx, lowerC, cx - half, cy);
    ctx.closePath();
  }

  // Point on the upper lid curve at u in [0,1].
  function upperPoint(u, upperC) {
    const x0 = cx - half, x2 = cx + half;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x2;
    const y = (1 - u) * (1 - u) * cy + 2 * (1 - u) * u * upperC + u * u * cy;
    return { x, y };
  }

  return {
    canvas,
    draw(t) {
      const o = openness(t);
      const { upperC } = lids(o);
      const gaze = Math.sin((t / duration) * Math.PI * 2) * 14;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);

      // Soft glow behind the eye.
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.5);
      glow.addColorStop(0, 'rgba(255,255,255,0.10)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Crease above the eye.
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - half * 0.82, cy - h * 0.1);
      ctx.quadraticCurveTo(cx, cy - h * 0.62 - 26 + (1 - o) * 30, cx + half * 0.82, cy - h * 0.1);
      ctx.stroke();

      // Inside of the eye.
      ctx.save();
      almond(upperC);
      ctx.clip();

      const sclera = ctx.createRadialGradient(cx, cy, 20, cx, cy, half);
      sclera.addColorStop(0, '#e4e4e4');
      sclera.addColorStop(1, '#5a5a5a');
      ctx.fillStyle = sclera;
      ctx.fillRect(cx - half, cy - h, half * 2, h * 2);

      const ix = cx + gaze;
      const ir = h * 0.24;
      const iris = ctx.createRadialGradient(ix, cy, ir * 0.3, ix, cy, ir);
      iris.addColorStop(0, '#b0b0b0');
      iris.addColorStop(0.75, '#707070');
      iris.addColorStop(1, '#262626');
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.arc(ix, cy, ir, 0, Math.PI * 2);
      ctx.fill();

      // Iris fibres.
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(ix + Math.cos(ang) * ir * 0.45, cy + Math.sin(ang) * ir * 0.45);
        ctx.lineTo(ix + Math.cos(ang) * ir * 0.95, cy + Math.sin(ang) * ir * 0.95);
        ctx.stroke();
      }

      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(ix, cy, ir * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ix - ir * 0.32, cy - ir * 0.34, ir * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix + ir * 0.28, cy + ir * 0.26, ir * 0.07, 0, Math.PI * 2);
      ctx.fill();

      // Shadow cast by the upper lid.
      const shade = ctx.createLinearGradient(0, Math.min(cy, upperC + h * 0.3), 0, cy + h * 0.1);
      shade.addColorStop(0, 'rgba(0,0,0,0.55)');
      shade.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - half, cy - h, half * 2, h * 1.2);
      ctx.restore();

      // Lid outline.
      ctx.strokeStyle = '#f0f0f0';
      ctx.lineWidth = 6;
      almond(upperC);
      ctx.stroke();

      // Lashes along the upper lid: point up when open, down when shut.
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      const n = 11;
      for (let i = 0; i < n; i++) {
        const u = 0.14 + (i / (n - 1)) * 0.72;
        const p = upperPoint(u, upperC);
        const side = (u - 0.5) * 2;
        const len = 26 * (1 - Math.abs(side) * 0.35);
        const dir = o > 0.35 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + side * len * 0.8, p.y + dir * len);
        ctx.stroke();
      }
    },
  };
}
