// Builds the tilted three-column collages used as project thumbnails.
// Usage (from the repo root): node thumbnails/collage.cjs creatives | ai-characters
// Each collage is 1640 x 920: twice the 820 x 460 box on the page.
const path = require('path');
const sharp = require('sharp');

const W = 1640, H = 920;
const GAP = 24, R = 24;

// One frame of the character sheet: 7 across, 3 down, 200 x 356 each.
const sheet = 'thumbnails/source/ai-characters-sheet.jpg';
const frame = (col, row) => ({ file: sheet, crop: { left: col * 200, top: row * 356, width: 200, height: 356 } });

const COLLAGES = {
  // The first six pieces at the top of the Design/Video/AI gallery.
  creatives: {
    out: 'src/assets/projects/creatives-collage.jpg',
    angle: -8,
    tileW: 330,
    columns: [
      { dy: 110, items: [{ file: 'src/assets/work/1AnnapurnaBaseCamp.jpg' }, { file: 'src/assets/work/2dp-hrkrsn.png' }] },
      { dy: -70, items: [{ file: 'public/videos/output-final-still.webp' }, { file: 'src/assets/work/6.jpg' }] },
      { dy: 40, items: [{ file: 'src/assets/work/7.jpg' }, { file: 'src/assets/work/4internet-cltr.png' }] },
    ],
  },
  // The X profile screenshot on its own, tilted like the others.
  'x-profile': {
    out: 'src/assets/projects/x-profile-tilted.jpg',
    angle: -8,
    tileW: 1080,
    columns: [{ dy: 0, items: [{ file: 'src/assets/projects/x-profile.png' }] }],
  },
  // Frames from the AI characters episode, ending on the "send this to a friend" card.
  'ai-characters': {
    out: 'src/assets/projects/ai-characters-collage.jpg',
    angle: -8,
    tileW: 250,
    columns: [
      { dy: 150, items: [frame(0, 0), frame(0, 1)] },
      { dy: -40, items: [frame(2, 0), frame(3, 1)] },
      { dy: 90, items: [frame(5, 0), frame(4, 2)] },
    ],
  },
};

async function tile(item, tileW) {
  let img = sharp(item.file);
  if (item.crop) img = img.extract(item.crop);
  const buf = await img.resize({ width: tileW * 2 }).jpeg({ quality: 92 }).toBuffer();
  const m = await sharp(buf).metadata();
  return { buf, h: Math.round((tileW * m.height) / m.width) };
}

async function build(name) {
  const c = COLLAGES[name];
  if (!c) throw new Error(`Unknown collage "${name}". Try: ${Object.keys(COLLAGES).join(', ')}`);
  const gridW = c.columns.length * c.tileW + (c.columns.length - 1) * GAP;
  let defs = '', body = '', n = 0;
  for (const [ci, col] of c.columns.entries()) {
    const x = ci * (c.tileW + GAP);
    const tiles = await Promise.all(col.items.map((it) => tile(it, c.tileW)));
    const colH = tiles.reduce((a, t) => a + t.h, 0) + GAP * (tiles.length - 1);
    // Each column is centred, then nudged by dy so the columns are staggered.
    let y = -colH / 2 + col.dy;
    for (const t of tiles) {
      const id = `c${n++}`;
      defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${c.tileW}" height="${t.h}" rx="${R}"/></clipPath>`;
      body += `<image href="data:image/jpeg;base64,${t.buf.toString('base64')}" x="${x}" y="${y}" width="${c.tileW}" height="${t.h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
      body += `<rect x="${x + 1}" y="${y + 1}" width="${c.tileW - 2}" height="${t.h - 2}" rx="${R - 1}" fill="none" stroke="rgba(243,243,243,0.10)" stroke-width="2"/>`;
      y += t.h + GAP;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>${defs}</defs>
    <rect width="${W}" height="${H}" fill="#181818"/>
    <g transform="translate(${W / 2} ${H / 2}) rotate(${c.angle}) translate(${-gridW / 2} 0)">${body}</g>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.resolve(c.out));
  console.log('wrote', c.out);
}

build(process.argv[2]).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
