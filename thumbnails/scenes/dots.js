// 4. Coming soon: three dots loading, one after another.
export const duration = 1.8;

export function create(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const gap = 110;
  const r = 30;

  return {
    canvas,
    draw(t) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        // Each dot rises and brightens in turn.
        const phase = ((t / duration) - i * 0.16) % 1;
        const p = phase < 0 ? phase + 1 : phase;
        const lift = p < 0.4 ? Math.sin((p / 0.4) * Math.PI) : 0;
        const x = w / 2 + (i - 1) * gap;
        const y = h / 2 - lift * 46;
        const bright = 0.72 + lift * 0.28;

        const glow = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.2);
        glow.addColorStop(0, `rgba(255,255,255,${0.3 * lift})`);
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);

        const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        const top = Math.round(255 * bright);
        const edge = Math.round(150 * bright);
        body.addColorStop(0, `rgb(${top},${top},${top})`);
        body.addColorStop(1, `rgb(${edge},${edge},${edge})`);
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}
