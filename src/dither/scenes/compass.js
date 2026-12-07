// 404: a compass that has lost its way. The needle wanders, swings, spins once
// and starts searching again. Loops every 6 seconds.
export const duration = 6;

const TAU = Math.PI * 2;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// Needle angle at time t. Both parts repeat every `duration`, so the loop is seamless.
function needle(t) {
  const s = ((t % duration) + duration) % duration;
  const p = (s / duration) * TAU;
  const wander = 0.85 * Math.sin(p * 2) + 0.35 * Math.sin(p * 5 + 0.6);
  const spin = s < 3.6 ? 0 : s < 4.8 ? ease((s - 3.6) / 1.2) * TAU : TAU;
  return wander + spin;
}

export function create(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const cx = w / 2;
  const cy = h / 2 - 6;
  const R = h * 0.37; // compass radius
  const k = 0.58; // tilt: how much the face is squashed vertically
  const depth = 34; // thickness of the case

  // Draw in the plane of the compass face.
  function onFace(fn) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, k);
    fn();
    ctx.restore();
  }

  function disc(r) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
  }

  return {
    canvas,
    draw(t) {
      const a = needle(t);

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);

      // Soft glow behind.
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.5);
      glow.addColorStop(0, 'rgba(255,255,255,0.10)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Shadow on the ground.
      ctx.save();
      ctx.translate(cx + 18, cy + depth + 26);
      ctx.scale(1, k * 0.55);
      const ground = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 1.15);
      ground.addColorStop(0, 'rgba(255,255,255,0.10)');
      ground.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ground;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.15, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Side of the case.
      ctx.save();
      ctx.translate(cx, cy + depth);
      ctx.scale(1, k);
      const side = ctx.createLinearGradient(-R, 0, R, 0);
      side.addColorStop(0, '#5a5a5a');
      side.addColorStop(0.4, '#b4b4b4');
      side.addColorStop(1, '#3c3c3c');
      ctx.fillStyle = side;
      disc(R);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = side;
      ctx.fillRect(cx - R, cy, R * 2, depth);

      // Rim and face.
      onFace(() => {
        const rim = ctx.createLinearGradient(-R, -R, R, R);
        rim.addColorStop(0, '#ffffff');
        rim.addColorStop(1, '#8c8c8c');
        ctx.fillStyle = rim;
        disc(R);
        ctx.fill();

        ctx.fillStyle = '#0c0c0c';
        disc(R * 0.86);
        ctx.fill();

        // Ticks: long at N, E, S, W.
        ctx.strokeStyle = '#ffffff';
        ctx.lineCap = 'round';
        for (let i = 0; i < 36; i++) {
          if (i % 9 === 0) continue;
          const ang = (i / 36) * TAU;
          const r0 = R * 0.74;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          ctx.lineTo(Math.cos(ang) * R * 0.82, Math.sin(ang) * R * 0.82);
          ctx.stroke();
        }
      });

      // N, E, S, W stand upright on the tilted face.
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 44px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]].forEach(([l, ang]) => {
        const r = R * 0.76;
        ctx.fillText(l, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * k);
      });

      // Needle, with a soft shadow just below it.
      const len = R * 0.56;
      const wid = R * 0.14;
      const needlePath = (half) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-wid, 0);
        ctx.lineTo(0, half * len);
        ctx.lineTo(wid, 0);
        ctx.closePath();
      };
      onFace(() => {
        ctx.save();
        ctx.translate(10, 16);
        ctx.rotate(a);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        needlePath(-1);
        ctx.fill();
        needlePath(1);
        ctx.fill();
        ctx.restore();
      });
      ctx.save();
      ctx.translate(cx, cy - 12); // the needle floats above the face
      ctx.scale(1, k);
      ctx.rotate(a);
      const north = ctx.createLinearGradient(-wid, 0, wid, 0);
      north.addColorStop(0, '#ffffff');
      north.addColorStop(1, '#e6e6e6');
      ctx.fillStyle = north;
      needlePath(-1);
      ctx.fill();
      const south = ctx.createLinearGradient(-wid, 0, wid, 0);
      south.addColorStop(0, '#7a7a7a');
      south.addColorStop(1, '#5a5a5a');
      ctx.fillStyle = south;
      needlePath(1);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      needlePath(1);
      ctx.stroke();
      ctx.restore();

      // Pin in the middle.
      ctx.save();
      ctx.translate(cx, cy - 12);
      ctx.scale(1, k);
      ctx.fillStyle = '#ffffff';
      disc(R * 0.07);
      ctx.fill();
      ctx.restore();

      // Glass: a light catch across the top left.
      onFace(() => {
        ctx.save();
        disc(R * 0.88);
        ctx.clip();
        const shine = ctx.createLinearGradient(-R, -R, R * 0.2, R * 0.2);
        shine.addColorStop(0, 'rgba(255,255,255,0.16)');
        shine.addColorStop(0.45, 'rgba(255,255,255,0.03)');
        shine.addColorStop(0.46, 'rgba(255,255,255,0)');
        ctx.fillStyle = shine;
        ctx.fillRect(-R, -R, R * 2, R * 2);
        ctx.restore();
      });
    },
  };
}
