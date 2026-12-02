// The places of the story: the river town of Linjiang and the rooms inside it, the north hill and its ruined
// observatory. Each map is rows of letters (drawn by tiles.js from its legend), houses, things standing about,
// and doors to other maps (exits: stepping on one goes there).

// ---------- drawing a map out of rectangles ----------
function grid(w, h, ch = '.') { return [...Array(h)].map(() => Array(w).fill(ch)); }
function rect(g, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < g[0].length) g[j][i] = ch; }
const rows = (g) => g.map((r) => r.join(''));
// a room: walls round it, two rows of wall at the top (the dark top and the face), a door gap at the bottom
function room(w, h, door = Math.floor(w / 2)) {
  const g = grid(w, h);
  rect(g, 0, 0, w, 2, '#'); rect(g, 0, 0, 1, h, '#'); rect(g, w - 1, 0, 1, h, '#'); rect(g, 0, h - 1, w, 1, '#');
  g[h - 1][door] = 'D';
  return g;
}
const INSIDE = (floor = 'plank', wall = 'wood') => ({ legend: { '#': 'wall:' + wall, D: 'floor:' + floor, s: 'floor:slate', c: 'floor:cobble' }, order: ['floor:slate', 'floor:cobble', 'wall:' + wall], base: 'floor:' + floor, bg: '#06050a' });
// stairs drawn over a square: steps going up into the dark
const stairs = (sx, sy, up = true) => (g, ox, oy) => {
  for (let i = 0; i < 5; i++) { const y = sy * 32 + oy + (up ? i : 4 - i) * 6 + 2; g.fillStyle = i % 2 ? '#5a4030' : '#7a5a40'; g.fillRect(sx * 32 + ox + 2, y, 28, 6); g.fillStyle = '#2a1a10'; g.fillRect(sx * 32 + ox + 2, y + 5, 28, 1); }
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(sx * 32 + ox + 2, sy * 32 + oy + (up ? 0 : 26), 28, 6);
};

// ---------- the town ----------
const town = grid(44, 34);
rect(town, 0, 30, 44, 1, 's'); rect(town, 0, 31, 44, 3, 'w');
rect(town, 1, 26, 31, 2, 'r');
rect(town, 30, 0, 3, 28, 'k');
rect(town, 13, 10, 17, 6, 'k');
rect(town, 33, 15, 9, 2, 'k'); rect(town, 33, 24, 9, 2, 'k');
rect(town, 37, 14, 1, 1, 'k'); rect(town, 37, 23, 1, 1, 'k');
// the east road out of town, to the graves on the north hill's east slope
rect(town, 42, 15, 2, 2, 'k');
// the town wall along the top, the north gate in it
rect(town, 0, 0, 44, 1, '#'); rect(town, 30, 0, 3, 1, 'k');
// the Jin house behind its own wall
rect(town, 1, 1, 11, 12, '#'); rect(town, 2, 2, 9, 10, 'k'); town[12][6] = 'k';
rect(town, 6, 13, 1, 3, 'r'); rect(town, 6, 15, 7, 1, 'r');
// a lane down from the plaza to Willow Lane
rect(town, 16, 16, 2, 4, 'r');

export const MAPS = {
  town: {
    name: '臨江城', rows: rows(town), base: 'grass', music: 'village', bg: '#0a1008',
    legend: { r: 'dirt', k: 'floor:stone', s: 'sand', w: 'water', '#': 'wall:stone' }, order: ['sand', 'dirt', 'floor:stone', 'water', 'wall:stone'],
    solid: '#w',
    houses: [
      { x: 3, y: 20, w: 5, door: 2, sign: '沈宅' }, { x: 10, y: 20, w: 6, door: 3, sign: '賀記南北貨' }, { x: 19, y: 20, w: 5, door: 2 }, { x: 24, y: 20, w: 5, door: 2 },
      { x: 14, y: 4, w: 6, door: 3, sign: '博古齋' }, { x: 22, y: 4, w: 6, door: 3, sign: '醉仙酒肆' },
      { x: 34, y: 9, w: 7, door: 3, style: 'stone', sign: '臨江縣衙' }, { x: 34, y: 18, w: 7, door: 3, style: 'stone', sign: '城隍廟' },
      { x: 3, y: 4, w: 7, door: 3, sign: '金府' },
    ],
    props: [
      ['torch', 29, 11], ['torch', 29, 15], ['torch', 33, 8], ['torch', 33, 17], ['torch', 12, 25], ['torch', 22, 25], ['torch', 29, 25], ['torch', 5, 13],
      ['well', 21, 13], ['stall', 14, 15, { sink: 0 }], ['cart', 26, 13], ['bigbarrels', 9, 25],
      ['oak', 35, 3], ['oak', 39, 6], ['pine', 41, 13], ['pine', 42, 20], ['oak', 38, 28], ['cherry', 22, 17],
      ['fence', 2, 29], ['fence', 5, 29], ['fence', 8, 29], ['fence', 11, 29], ['fence', 14, 29], ['fence', 17, 29], ['fence', 20, 29], ['fence', 23, 29], ['fence', 26, 29],
      ['flowers', 2, 18, { walk: true, flat: true }], ['flowers', 25, 18, { walk: true, flat: true }], ['komainu', 34, 22], ['komainu', 39, 22],
      ['bush', 13, 17], ['bush2', 1, 16], ['sapling', 42, 9], ['boat', 5, 32, { walk: true, flat: true }], ['boat', 24, 33, { walk: true, flat: true }], ['reeds', 33, 30, { walk: true }], ['reeds', 36, 30, { walk: true }],
    ],
    lights: [[29, 10, 3], [29, 14, 3], [33, 7, 3], [33, 16, 3], [12, 24, 3], [22, 24, 3], [29, 24, 3], [5, 12, 3], [17, 8, 2], [25, 8, 2], [37, 13, 2], [37, 22, 2]],
    exits: [
      { at: [5, 25], to: 'shen', pos: [5, 6, 'up'] }, { at: [13, 25], to: 'shop', pos: [6, 7, 'up'] }, { at: [21, 25], to: 'wen', pos: [5, 6, 'up'] },
      { at: [17, 9], to: 'curio', pos: [6, 7, 'up'] }, { at: [25, 9], to: 'tavern', pos: [6, 7, 'up'] },
      { at: [37, 14], to: 'archive', pos: [7, 8, 'up'] }, { at: [37, 23], to: 'temple', pos: [7, 9, 'up'] },
      { at: [6, 12], to: 'jinfu', pos: [11, 15, 'up'], sound: 'gate' },
      { at: [43, 15], to: 'slope', pos: [1, 8, 'right'], sound: 'step' }, { at: [43, 16], to: 'slope', pos: [1, 9, 'right'], sound: 'step' },
      { at: [30, 0], to: 'hill', pos: [9, 28, 'up'], sound: 'step' }, { at: [31, 0], to: 'hill', pos: [9, 28, 'up'], sound: 'step' }, { at: [32, 0], to: 'hill', pos: [9, 28, 'up'], sound: 'step' },
    ],
  },
};

// ---------- the rooms ----------
const shenR = room(11, 8, 5);
MAPS.shen = { name: '沈宅', rows: rows(shenR), ...INSIDE(), solid: '#',
  props: [['books', 1, 2], ['shelf', 3, 2], ['bed', 8, 4], ['table', 1, 6], ['plant', 9, 6], ['vase', 6, 2]],
  exits: [{ at: [5, 7], to: 'town', pos: [5, 26, 'down'] }] };

const shopR = room(13, 9, 6);
MAPS.shop = { name: '賀記南北貨', rows: rows(shopR), ...INSIDE(), solid: '#',
  props: [['bigbarrels', 1, 4], ['crates', 1, 7, { sink: 0 }], ['table', 4, 4], ['barrel', 9, 3], ['barrel', 10, 3], ['vase', 11, 6]],
  block: [[8, 7], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]].filter(([x]) => x < 6 || x === 8).slice(0, 0),
  over: stairs(11, 2), exits: [{ at: [6, 8], to: 'town', pos: [13, 26, 'down'] }, { at: [11, 2], to: 'study', pos: [10, 6, 'left'], sound: 'stairs' }] };
// the shop's crates leave the way to the door open
MAPS.shop.props = MAPS.shop.props.filter((p) => p[0] !== 'crates');

const studyR = room(13, 9, 11);
studyR[8][11] = '#'; studyR[7][11] = '.';
MAPS.study = { name: '書樓', rows: rows(studyR), ...INSIDE(), solid: '#',
  props: [['bed', 1, 4], ['books', 4, 2], ['shelf', 6, 2], ['table', 4, 6], ['stool', 8, 5, { walk: true }], ['plant', 1, 7], ['vase', 9, 2]],
  over: stairs(11, 7, false), exits: [{ at: [11, 7], to: 'shop', pos: [10, 2, 'left'], sound: 'stairs' }] };

const curioR = room(13, 9, 6);
MAPS.curio = { name: '博古齋', rows: rows(curioR), ...INSIDE(), solid: '#',
  props: [['shelf', 1, 2], ['books', 9, 2], ['vase', 3, 2], ['vase', 8, 2], ['table', 4, 4], ['plant', 1, 7], ['plant', 11, 7], ['vase', 11, 4]],
  exits: [{ at: [6, 8], to: 'town', pos: [17, 10, 'down'] }] };

const tavernR = room(13, 9, 6);
MAPS.tavern = { name: '醉仙酒肆', rows: rows(tavernR), ...INSIDE(), solid: '#',
  props: [['bigbarrels', 1, 2], ['barrel', 10, 2], ['barrel', 11, 2], ['table', 2, 5], ['table', 7, 5], ['stool', 2, 6, { walk: true }], ['stool', 9, 6, { walk: true }], ['stove', 5, 2]],
  exits: [{ at: [6, 8], to: 'town', pos: [25, 10, 'down'] }] };

const archR = room(15, 10, 7);
MAPS.archive = { name: '縣衙架閣庫', rows: rows(archR), ...INSIDE('flag', 'stone'), solid: '#',
  props: [['books', 1, 2], ['books', 3, 2], ['shelf', 5, 2], ['books', 9, 2], ['books', 11, 2], ['books', 1, 5], ['books', 11, 5], ['table', 5, 6], ['lamp', 13, 8]],
  exits: [{ at: [7, 9], to: 'town', pos: [37, 15, 'down'] }] };

const templeR = room(15, 11, 7);
MAPS.temple = { name: '城隍廟', rows: rows(templeR), ...INSIDE('slab', 'stone'), solid: '#', bg: '#08060a',
  props: [['shrine', 6, 3], ['steps', 6, 4], ['redlamp', 4, 2, { flat: true }], ['redlamp', 10, 2, { flat: true }], ['komainu', 3, 4], ['komainu', 10, 4], ['pillar', 1, 4], ['pillar', 13, 4], ['pillar', 1, 8], ['pillar', 13, 8], ['grave', 12, 9]],
  exits: [{ at: [7, 10], to: 'town', pos: [37, 24, 'down'] }] };

// ---------- the Jin house: a walled garden, the house at the top ----------
const jin = grid(24, 18, 'k');
rect(jin, 0, 0, 24, 1, '#'); rect(jin, 0, 0, 1, 18, '#'); rect(jin, 23, 0, 1, 18, '#'); rect(jin, 0, 17, 24, 1, '#'); jin[17][11] = 'D';
rect(jin, 2, 9, 7, 5, 'g'); rect(jin, 15, 9, 7, 5, 'g'); rect(jin, 4, 11, 3, 2, 'w');
MAPS.jinfu = { name: '金府', rows: rows(jin), base: 'floor:stone', legend: { '#': 'wall:brick', g: 'grass', w: 'water', D: 'floor:stone' }, order: ['grass', 'water', 'wall:brick'], solid: '#w', bg: '#06060c',
  houses: [{ x: 7, y: 1, w: 9, door: 4 }],
  props: [['oak', 15, 12], ['cherry', 1, 13], ['torch', 9, 7], ['torch', 14, 7], ['torch', 3, 15], ['torch', 19, 15], ['bush', 18, 4], ['bush2', 2, 4], ['rock', 21, 9], ['tent', 17, 16, { sink: 0 }]],
  lights: [[9, 6, 2.5], [14, 6, 2.5], [3, 14, 2.5], [19, 14, 2.5]],
  exits: [{ at: [11, 17], to: 'town', pos: [6, 13, 'down'], sound: 'gate' }, { at: [11, 6], to: 'jinstudy', pos: [7, 8, 'up'] }] };
MAPS.jinfu.props = MAPS.jinfu.props.filter((p) => p[0] !== 'tent');

const jsR = room(15, 10, 7);
MAPS.jinstudy = { name: '金府書房', rows: rows(jsR), ...INSIDE('tiles', 'brick'), solid: '#',
  props: [['books', 1, 2], ['books', 3, 2], ['shelf', 11, 2], ['table', 5, 4], ['chest', 12, 7], ['vase', 9, 2], ['plant', 1, 8], ['lamp', 13, 4]],
  exits: [{ at: [7, 9], to: 'jinfu', pos: [11, 7, 'down'] }] };

// ---------- the north hill and the old observatory ----------
const hill = grid(20, 30, '.');
rect(hill, 8, 6, 3, 24, 'r'); rect(hill, 4, 1, 12, 7, 't'); rect(hill, 6, 2, 8, 4, 'p');
rect(hill, 0, 0, 20, 1, 'm'); rect(hill, 0, 0, 1, 30, 'm'); rect(hill, 19, 0, 1, 30, 'm');
MAPS.hill = { name: '北山・觀星台', rows: rows(hill), base: 'grass', legend: { r: 'dirt', t: 'floor:slab', p: 'floor:stone', m: 'rock' }, order: ['dirt', 'rock', 'floor:slab', 'floor:stone'], solid: 'm', bg: '#05060c',
  props: [
    ['ruincol', 4, 2], ['ruincol2', 15, 2], ['ruincol', 4, 6], ['ruincol2', 15, 6], ['ruinwall', 5, 0], ['ruinwall2', 12, 0], ['bigrock', 2, 10],
    ['pine', 2, 14], ['pine', 14, 13], ['pine', 4, 20], ['pine', 13, 21], ['pine', 1, 25], ['pine', 15, 26], ['tallpine', 5, 17], ['rock', 12, 17], ['rock2', 5, 24], ['deadtree', 14, 9], ['stump', 11, 25], ['shrooms', 7, 19, { walk: true }],
  ],
  exits: [{ at: [8, 29], to: 'town', pos: [31, 1, 'down'], sound: 'step' }, { at: [9, 29], to: 'town', pos: [31, 1, 'down'], sound: 'step' }, { at: [10, 29], to: 'town', pos: [31, 1, 'down'], sound: 'step' }] };

// ---------- 《三日之後》: the boatman's house, the bay in the fog, the silver tower ----------
const wenR = room(11, 8, 5);
MAPS.wen = { name: '溫家', rows: rows(wenR), ...INSIDE(), solid: '#',
  props: [['bed2', 1, 4], ['table', 4, 5], ['barrel', 9, 2], ['stove', 7, 2], ['plant', 9, 6]],
  exits: [{ at: [5, 7], to: 'town', pos: [21, 26, 'down'] }] };

// sandbars winding through the water to the tower; the fog hides all but a little round you
const bay = grid(30, 24, 'w');
for (const [x, y, w, h] of [
  [14, 20, 1, 4], [14, 13, 1, 1], [8, 19, 15, 1], [8, 16, 1, 4], [21, 16, 1, 4], [8, 16, 14, 1], [14, 14, 1, 3], [3, 14, 12, 1], [3, 11, 1, 4],
  [3, 11, 7, 1], [9, 9, 1, 3], [4, 9, 6, 1], [4, 5, 1, 5], [13, 12, 13, 1], [25, 5, 1, 8], [14, 7, 1, 4], [14, 10, 7, 1], [19, 8, 1, 3],
  [19, 8, 7, 1], [8, 7, 7, 1], [8, 7, 1, 3], [4, 5, 22, 1], [14, 4, 2, 2], [11, 0, 8, 5],
]) rect(bay, x, y, w, h, 's');
MAPS.bay = { name: '回水灣', rows: rows(bay), base: 'water', legend: { s: 'sand', w: 'water' }, order: ['sand'], solid: 'w', bg: '#dfe4ea',
  night: 0.94, nightColor: '214,220,228', sight: 2.6,
  props: [['spirecone', 12, 3, { sink: 0 }], ['reeds', 9, 19, { walk: true }], ['reeds', 20, 16, { walk: true }], ['reeds', 3, 13, { walk: true }], ['rock2', 22, 18], ['darkrock', 1, 8], ['rock', 26, 2]],
  block: [[12, 2], [13, 2], [14, 2], [12, 3], [13, 3], [14, 3]],
  exits: [{ at: [13, 4], to: 'tower', pos: [7, 9, 'up'] }] };

const towerR = room(15, 11, 7);
MAPS.tower = { name: '銀塔', rows: rows(towerR), ...INSIDE('slate', 'white'), solid: '#', bg: '#0c1018',
  props: [['well', 3, 7]],
  block: [[6, 3], [7, 3], [8, 3], [6, 4], [7, 4], [8, 4]],
  exits: [{ at: [7, 10], to: 'bay', pos: [13, 5, 'down'] }] };

// ---------- 《長明燈》: the graves on the north hill's east slope, and the nameless tomb under them ----------
const slope = grid(22, 16, '.');
rect(slope, 0, 8, 12, 2, 'r'); rect(slope, 11, 2, 2, 8, 'r'); rect(slope, 0, 0, 22, 1, 'm'); rect(slope, 21, 0, 1, 16, 'm'); rect(slope, 0, 15, 22, 1, 'm');
rect(slope, 0, 0, 1, 8, 'm'); rect(slope, 0, 10, 1, 5, 'm'); slope[4][16] = 'h'; slope[4][17] = 'h';
MAPS.slope = { name: '北山東坡', rows: rows(slope), base: 'grass', legend: { r: 'dirt', m: 'rock', h: 'hole' }, order: ['dirt', 'rock', 'hole'], solid: 'mh', bg: '#08080c',
  houses: [{ x: 2, y: 1, w: 4, door: 1, windows: false }],
  props: [
    ['grave', 7, 4], ['grave2', 9, 5], ['grave', 14, 7], ['grave2', 16, 9], ['grave', 7, 11], ['grave2', 10, 12], ['grave', 14, 12], ['grave2', 18, 6], ['grave', 18, 12],
    ['deadtree', 14, 2], ['pine', 19, 2], ['pine', 1, 12], ['stump', 5, 13], ['darkrock', 18, 3], ['rock2', 3, 7], ['bush2', 16, 13],
  ],
  block: [[11, 3]],
  lights: [[11, 3, 2]],
  exits: [{ at: [0, 8], to: 'town', pos: [42, 15, 'left'], sound: 'step' }, { at: [0, 9], to: 'town', pos: [42, 16, 'left'], sound: 'step' }, { at: [11, 2], to: 'tomb', pos: [2, 15, 'up'], sound: 'stairs' }] };
// the stele with no words, at the top of the path (its words drawn when the cold lamp shines on it: storyM.js)
MAPS.slope.over = (g, ox, oy) => {
  const x = 11 * 32 + ox + 6, y = 3 * 32 + oy - 34;
  g.fillStyle = '#1a1c22'; g.fillRect(x - 2, y + 62, 24, 6);
  g.fillStyle = '#2c3038'; g.fillRect(x, y, 20, 64); g.fillStyle = '#3c424c'; g.fillRect(x + 2, y + 2, 4, 60);
  if (MAPS.slope.steleLit) { g.fillStyle = 'rgba(160,220,255,0.75)'; for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) if ((r * 7 + c * 3) % 5) g.fillRect(x + 4 + c * 5, y + 6 + r * 6, 3, 3); }
};

// the tomb: stairs down from behind the stele, a corridor of cold lamps with trap stones between them, a side room,
// the hall where the robbers search, and the round chamber of the coffin at the top
const tomb = grid(22, 18, '#');
rect(tomb, 1, 13, 19, 3, '.'); rect(tomb, 1, 16, 2, 1, '.'); rect(tomb, 2, 8, 5, 4, '.'); rect(tomb, 4, 12, 1, 1, '.');
rect(tomb, 8, 6, 12, 5, '.'); rect(tomb, 17, 11, 2, 2, '.'); rect(tomb, 13, 5, 1, 1, '.'); rect(tomb, 9, 1, 9, 4, '.');
MAPS.tomb = { name: '無名陵', rows: rows(tomb), legend: { '#': 'wall:cave', '.': 'floor:flag' }, order: ['wall:cave'], base: 'floor:flag', solid: '#', bg: '#020306',
  night: 0.88, nightColor: '2,6,16',
  props: [['vase', 2, 9], ['vase', 6, 9], ['pillar', 8, 7], ['pillar', 19, 7], ['chest', 18, 9], ['vase', 9, 10], ['ruincol', 9, 2], ['ruincol2', 17, 2]],
  block: [[12, 2], [13, 2], [14, 2], [12, 3], [13, 3], [14, 3]],
  // the cold lamps on the walls (their light shows where the floor is safe)
  lights: [[3, 13, 1.6], [6, 13, 1.4], [10, 16, 1.4], [14, 13, 1.4], [18, 13, 1.6], [4, 8, 2], [10, 6, 2.2], [17, 6, 2.2], [11, 1, 2.4], [15, 1, 2.4], [13, 2, 2]],
  exits: [{ at: [1, 16], to: 'slope', pos: [12, 2, 'down'], sound: 'stairs' }, { at: [2, 16], to: 'slope', pos: [12, 2, 'down'], sound: 'stairs' }] };
