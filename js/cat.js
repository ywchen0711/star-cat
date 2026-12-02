// The cats, drawn by hand in pixels (the LPC collections have no cats): a side view (flipped for the other way),
// front and back, each with two steps, and a sitting cat. Xuan is black with a white star on the brow and gold
// eyes; Shuang is white with ice-blue eyes; a plain tabby is for the ordinary cats of the town.
import { fromGrid, flipX, canvas } from './gfx.js';

const SIDE = [[
  '..........................',
  '....................k...k.',
  '...................kbk.kbk',
  '...................kbbkbbk',
  'kk................kbbwbbbk',
  'kbk...............kbbbbebk',
  '.kbk..............kbbbbbbpk',
  '..kbkkkkkkkkkkkkkkbbbbbbkk',
  '...kbbbbbbbbbbbbbbbbbbbk..',
  '...kbhhhhhhhhhhbbbbbbbbk..',
  '...kbbbbbbbbbbbbbbbbbbk...',
  '...kbbbbbbbbbbbbbbbbbbk...',
  '....kbbkbbkkkkkkbbkbbk....',
  '....kbk.kbk....kbk.kbk....',
  '....kbk.kbk....kbk.kbk....',
  '....kk..kk.....kk..kk.....',
], [
  '..........................',
  '....................k...k.',
  '...................kbk.kbk',
  '...................kbbkbbk',
  '.k................kbbwbbbk',
  'kbk...............kbbbbebk',
  'kbk...............kbbbbbbpk',
  '.kbkkkkkkkkkkkkkkkbbbbbbkk',
  '..kkbbbbbbbbbbbbbbbbbbbk..',
  '...kbhhhhhhhhhhbbbbbbbbk..',
  '...kbbbbbbbbbbbbbbbbbbk...',
  '...kbbbbbbbbbbbbbbbbbbk...',
  '...kbbkkkbbkkkkbbkkkbbk...',
  '..kbk....kbk..kbk....kbk..',
  '.kbk......kbkkbk......kbk.',
  '.kk........kkkk........kk.',
]];
const FRONT = [[
  '..k.........k...',
  '.kbk.......kbk..',
  '.kbbk.....kbbk..',
  '.kbbbkkkkkbbbk..',
  '.kbbbbbwbbbbbk..',
  '.kbebbbbbbbebk..',
  '.kbbbbbpbbbbbk..',
  '..kbbbbbbbbbk...',
  '...kkbbbbbkk....',
  '...kbbbbbbbk....',
  '..kbbhbbbhbbk...',
  '..kbbhbbbhbbk..k',
  '..kbbbbbbbbbk.kb',
  '..kbbbbbbbbbkkbk',
  '..kbkbbbbbkbkbk.',
  '..kbk.kkk.kbkk..',
  '..kk.......kk...',
], [
  '..k.........k...',
  '.kbk.......kbk..',
  '.kbbk.....kbbk..',
  '.kbbbkkkkkbbbk..',
  '.kbbbbbwbbbbbk..',
  '.kbebbbbbbbebk..',
  '.kbbbbbpbbbbbk..',
  '..kbbbbbbbbbk...',
  '...kkbbbbbkk....',
  '...kbbbbbbbk....',
  '..kbbhbbbhbbk...',
  '..kbbhbbbhbbk...',
  '..kbbbbbbbbbk.k.',
  '..kbbbbbbbbbkkbk',
  '..kbkbbbbbkbkbk.',
  '..kk.kbbbk.kkk..',
  '......kkk.......',
]];
const BACK = [[
  '.......k........',
  '......kbk.......',
  '.......kbk......',
  '..k....kbk..k...',
  '.kbk...kbk.kbk..',
  '.kbbkkkkbkkbbk..',
  '.kbbbbbbbbbbbk..',
  '.kbbbbbbbbbbbk..',
  '..kbbbbbbbbbk...',
  '...kbbbbbbbk....',
  '..kbbbbbbbbbk...',
  '..kbhbbbbbhbk...',
  '..kbbbbbbbbbk...',
  '..kbbbbbbbbbk...',
  '..kbkbbbbbkbk...',
  '..kbk.kkk.kbk...',
  '..kk.......kk...',
], [
  '........k.......',
  '.......kbk......',
  '.......kbk......',
  '..k....kbk..k...',
  '.kbk...kbk.kbk..',
  '.kbbkkkkbkkbbk..',
  '.kbbbbbbbbbbbk..',
  '.kbbbbbbbbbbbk..',
  '..kbbbbbbbbbk...',
  '...kbbbbbbbk....',
  '..kbbbbbbbbbk...',
  '..kbhbbbbbhbk...',
  '..kbbbbbbbbbk...',
  '..kbbbbbbbbbk...',
  '..kbkbbbbbkbk...',
  '..kk.kbbbk.kk...',
  '......kkk.......',
]];
// sitting, seen from the front, the tail curled round the paws
const SIT = [
  '..k.........k.....',
  '.kbk.......kbk....',
  '.kbbk.....kbbk....',
  '.kbbbkkkkkbbbk....',
  '.kbbbbbwbbbbbk....',
  '.kbebbbbbbbebk....',
  '.kbbbbbpbbbbbk....',
  '..kbbbbbbbbbk.....',
  '...kkbbbbbkk......',
  '..kbbbbbbbbbk.....',
  '.kbbbhbbbhbbbk....',
  '.kbbbhbbbhbbbk....',
  '.kbbbbbbbbbbbk....',
  '.kbbbbbbbbbbbkkk..',
  '.kbbkbbbbbkbbkbbk.',
  '.kkbbbkkkbbbkkkbk.',
  '..kkkkkkkkkkkkkk..',
];

export const CATS = {
  xuan: { k: '#0c0a12', b: '#262232', h: '#423c58', e: '#f8c838', w: '#f4f4f8', p: '#c87088' },
  shuang: { k: '#5a5a74', b: '#eceef6', h: '#ffffff', e: '#58c0ff', w: '#eceef6', p: '#f0a0b0' },
  tabby: { k: '#3a2410', b: '#b07838', h: '#d8a058', e: '#90d040', w: '#b07838', p: '#e090a0' },
  // Xuan's eyes alight, when the voice comes
  xuanlit: { k: '#0c0a12', b: '#262232', h: '#423c58', e: '#ffffff', w: '#a8f0ff', p: '#c87088' },
};
const cache = {};
// the frames of one cat: dir 0 up, 1 left, 2 down, 3 right (the same order as the LPC rows)
export function makeCat(kind) {
  if (cache[kind]) return cache[kind];
  const pal = CATS[kind], g = (rows) => fromGrid(rows, pal);
  const right = SIDE.map(g), left = right.map(flipX);
  return (cache[kind] = { dirs: [BACK.map(g), left, FRONT.map(g), right], sit: g(SIT) });
}
// draws with the feet at x, y
export function drawCat(ctx, kind, dir, frame, x, y, { sit = false, alpha = 1 } = {}) {
  const c = makeCat(kind), img = sit ? c.sit : c.dirs[dir][frame & 1];
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(Math.round(x - img.width / 2) + 2, Math.round(y - 2), img.width - 4, 3);
  ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height));
  ctx.globalAlpha = 1;
}
export function catPortrait(kind) {
  const c = canvas(48, 48), img = makeCat(kind).sit;
  c.x.drawImage(img, 0, 0, img.width, 12, 3, 4, img.width * 2.4, 12 * 2.4);
  return c;
}
