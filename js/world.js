// The town: maps of letters drawn with the LPC tiles, the people and cats standing on them, walking about,
// looking at things, doors between maps, the night with its lanterns, and the watchmen who must not see you.
import { ctx, W, H, T, text, canvas } from './gfx.js';
import { input } from './input.js';
import { frame, clock, view, pushLayer } from './core.js';
import { sfx, playMusic } from './audio.js';
import { renderGround, prop, house, PROPS } from './tiles.js';
import { makeDoll, drawDoll, DIRS } from './doll.js';
import { drawCat } from './cat.js';
import { PEOPLE } from './data.js';
import { MAPS } from './maps.js';
import { takeRecap } from './dom.js';

const DV = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const DIRN = { up: 0, left: 1, down: 2, right: 3 };
export const world = { map: null, id: '', actors: [], spots: [], cam: { x: 0, y: 0 }, night: 0, player: null, hooks: {}, frozen: false };

// ---------- the map ----------
const groundCache = {};
function build(id) {
  const M = MAPS[id];
  if (groundCache[id]) return groundCache[id];
  const h = M.rows.length, w = M.rows[0].length;
  const ground = renderGround(M.rows, M.legend, M.order, M.base);
  const block = new Uint8Array(w * h);
  const solid = M.solid || '#';
  M.rows.forEach((r, y) => [...r].forEach((c, x) => { if (solid.includes(c)) block[y * w + x] = 1; }));
  const things = [];
  // houses: 6 tiles tall from their top-left; everything but the door row's door is solid from the eaves down
  for (const hs of M.houses || []) {
    const img = house(hs.w, { door: hs.door, style: hs.style || 'brick', windows: hs.windows !== false });
    for (let y = hs.y + 2; y < hs.y + 6; y++) for (let x = hs.x; x < hs.x + hs.w; x++) if (y >= 0 && y < h && x >= 0 && x < w) block[y * w + x] = 1;
    const dx = hs.x + img.door, dy = hs.y + 5;
    if (dy < h) block[dy * w + dx] = 0;
    things.push({ img, x: hs.x * T, y: hs.y * T, base: (hs.y + 6) * T, sign: hs.sign, sx: hs.x, sw: hs.w });
  }
  // props: their bottom-left on the bottom-left of the tile given
  for (const [name, tx, ty, opt = {}] of M.props || []) {
    const P = PROPS[name], img = prop(name), x0 = tx * T, y1 = (ty + 1) * T;
    const fp = opt.walk ? null : P[5];
    if (fp) {
      const [fx, fy, fw, fh] = fp, rx0 = x0 + fx, rx1 = rx0 + fw, ry1 = y1 - fy, ry0 = ry1 - fh;
      for (let y = Math.floor(ry0 / T); y <= Math.floor((ry1 - 1) / T); y++) for (let x = Math.floor(rx0 / T); x <= Math.floor((rx1 - 1) / T); x++) {
        const ox = Math.min(rx1, (x + 1) * T) - Math.max(rx0, x * T), oy = Math.min(ry1, (y + 1) * T) - Math.max(ry0, y * T);
        if (ox >= 10 && oy >= 8 && y >= 0 && y < h && x >= 0 && x < w) block[y * w + x] = 1;
      }
    }
    things.push({ img, x: x0, y: y1 - img.height, base: opt.flat ? -1 : y1 - (opt.sink || 0), flat: opt.flat });
  }
  for (const [x, y] of M.block || []) block[y * w + x] = 1;
  for (const [x, y] of M.open || []) block[y * w + x] = 0;
  return (groundCache[id] = { ground, block, things, w, h });
}

// ---------- people and cats ----------
// spec: { id, look (a PEOPLE id; a cat if that person is one), x, y, dir, talk, patrol, lead, ... }
export function makeActor(spec) {
  const look = spec.look || spec.id, P = PEOPLE[look] || {};
  const a = { dir: 2, solid: true, ...spec, look, px: spec.x * T, py: spec.y * T, moving: false, step: 0 };
  if (typeof a.dir === 'string') a.dir = DIRN[a.dir];
  if (P.cat) a.cat = P.cat; else a.doll = makeDoll(P.base || PEOPLE.guard.base);
  return a;
}
export const actor = (id) => world.actors.find((a) => a.id === id);

export function blocked(x, y, self = null) {
  const G = world.g;
  if (x < 0 || y < 0 || x >= G.w || y >= G.h) return true;
  if (G.block[y * G.w + x]) return true;
  return world.actors.some((a) => a !== self && a.solid && !a.hidden && ((a.x === x && a.y === y) || (a.moving && a.tx === x && a.ty === y)));
}

// enter a map: the ground, the people (actors: specs), what can be looked at (spots), the night
export function enter(id, { at = null, actors = [], spots = [], night = MAPS[id].night || 0 } = {}) {
  world.id = id; world.map = MAPS[id]; world.g = build(id); world.night = night;
  world.actors = actors.map(makeActor); world.spots = spots;
  if (at) {
    const p = world.player || makeActor({ id: 'shen', x: 0, y: 0 });
    p.x = at[0]; p.y = at[1]; p.px = p.x * T; p.py = p.y * T; p.moving = false; p.hidden = false;
    if (at[2] !== undefined) p.dir = typeof at[2] === 'string' ? DIRN[at[2]] : at[2];
    world.player = p;
  }
  if (world.player && !world.actors.includes(world.player) && !world.noPlayer) world.actors.push(world.player);
  view.scene = drawWorld;
  snapCam();
}

// ---------- the camera ----------
function camTarget() {
  const p = world.camOn || world.player, G = world.g;
  const cx = p ? p.px + T / 2 - W / 2 : 0, cy = p ? p.py + T / 2 - H / 2 : 0;
  const mx = G.w * T - W, my = G.h * T - H;
  return { x: mx <= 0 ? mx / 2 : Math.max(0, Math.min(mx, cx)), y: my <= 0 ? my / 2 : Math.max(0, Math.min(my, cy)) };
}
export function snapCam() { const t = camTarget(); world.cam.x = t.x; world.cam.y = t.y; }

// ---------- moving ----------
const SPEED = 4.2;
function stepActor(a, dt) {
  if (!a.moving) return;
  const tx = a.tx * T, ty = a.ty * T, sp = (a.speed || SPEED) * T * dt;
  const dx = tx - a.px, dy = ty - a.py, d = Math.hypot(dx, dy);
  if (d <= sp) { a.px = tx; a.py = ty; a.x = a.tx; a.y = a.ty; a.moving = false; }
  else { a.px += (dx / d) * sp; a.py += (dy / d) * sp; }
  a.step += dt * (a.speed || SPEED) * 2.2;
}
// one step in a direction (turns even when the way is shut); true if it moves
export function tryStep(a, dir) {
  a.dir = dir;
  const nx = a.x + DV[dir][0], ny = a.y + DV[dir][1];
  if (blocked(nx, ny, a)) return false;
  a.tx = nx; a.ty = ny; a.moving = true;
  return true;
}
// walks someone to a tile in straight lines (first along one axis, then the other); for the story's scenes
export async function walkTo(a, x, y, { speed = SPEED, yFirst = false, through = false } = {}) {
  if (typeof a === 'string') a = actor(a);
  const was = a.speed, wasSolid = a.solid; a.speed = speed; if (through) a.solid = false;
  let guard = 0;
  while ((a.x !== x || a.y !== y) && guard++ < 400) {
    if (!a.moving) {
      const horiz = yFirst ? a.y === y : a.x !== x;
      const dir = horiz ? (x > a.x ? 3 : 1) : (y > a.y ? 2 : 0);
      a.dir = dir;
      const nx = a.x + DV[dir][0], ny = a.y + DV[dir][1];
      if (through || !blocked(nx, ny, a)) { a.tx = nx; a.ty = ny; a.moving = true; }
    }
    stepActor(a, clock.dt);
    await frame();
  }
  a.speed = was; a.solid = wasSolid;
}
export function face(a, dir) { if (typeof a === 'string') a = actor(a); if (a) a.dir = typeof dir === 'string' ? DIRN[dir] : dir; }
export function faceTo(a, b) { const dx = b.x - a.x, dy = b.y - a.y; a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : (dy > 0 ? 2 : 0); }
export function place(a, x, y, dir) { if (typeof a === 'string') a = actor(a); a.x = x; a.y = y; a.px = x * T; a.py = y * T; a.moving = false; if (dir !== undefined) face(a, dir); }
export function addActor(spec) { const a = makeActor(spec); world.actors.push(a); return a; }
export function removeActor(id) { world.actors = world.actors.filter((a) => a.id !== id); }

// ---------- the watch ----------
// a watchman sees four squares ahead, the cone widening by one each side after the first, walls blocking
export function sight(a) {
  const out = [], [dx, dy] = DV[a.dir], range = a.range || 4;
  for (let d = 1; d <= range; d++) for (let s = -(d > 1 ? 1 : 0); s <= (d > 1 ? 1 : 0); s++) {
    const x = a.x + dx * d + (dy ? s : 0), y = a.y + dy * d + (dx ? s : 0);
    // the line from the watchman to the square must be open
    let open = true;
    for (let k = 1; k <= d; k++) { const t = k / d, cx = Math.round(a.x + (x - a.x) * t), cy = Math.round(a.y + (y - a.y) * t); const G = world.g; if (cx < 0 || cy < 0 || cx >= G.w || cy >= G.h || G.block[cy * G.w + cx]) { open = false; break; } }
    if (open) out.push([x, y]);
  }
  return out;
}
function patrolStep(a) {
  if (a.moving || !a.patrol) return;
  if (a.pause > 0) { a.pause -= clock.dt; return; }
  const [x, y, look] = a.patrol[a.pi || 0];
  if (a.x === x && a.y === y) {
    if (look !== undefined && a.dir !== DIRN[look] && !a.looked) { a.dir = DIRN[look]; a.looked = true; a.pause = 1.4; return; }
    a.looked = false; a.pi = ((a.pi || 0) + 1) % a.patrol.length; return;
  }
  const dir = a.x !== x ? (x > a.x ? 3 : 1) : (y > a.y ? 2 : 0);
  if (!tryStep(a, dir)) a.pause = 0.3;
}

// ---------- drawing ----------
const lightC = canvas(W, H);
export function drawWorld() {
  const G = world.g, cam = world.cam;
  const t = camTarget(); cam.x += (t.x - cam.x) * Math.min(1, clock.dt * 8); cam.y += (t.y - cam.y) * Math.min(1, clock.dt * 8);
  const ox = Math.round(-cam.x), oy = Math.round(-cam.y);
  ctx.fillStyle = world.map.bg || '#0a0a10'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(G.ground, ox, oy);
  for (const th of G.things) if (th.flat) ctx.drawImage(th.img, th.x + ox, th.y + oy);
  // the watchmen's eyes
  if (world.night) for (const a of world.actors) if (a.patrol && !a.hidden) {
    ctx.fillStyle = 'rgba(255,220,120,0.22)';
    for (const [x, y] of sight(a)) ctx.fillRect(x * T + ox, y * T + oy, T, T);
  }
  // marks over what can be looked at
  for (const s of world.spots) if (s.mark && !s.done && !(s.when && !s.when())) {
    const [x, y] = s.at, b = Math.sin(clock.t * 4) * 2;
    ctx.fillStyle = 'rgba(255,230,140,0.9)'; ctx.fillRect(x * T + ox + 14, y * T + oy + 4 + b, 4, 4);
    ctx.fillStyle = 'rgba(255,230,140,0.4)'; ctx.fillRect(x * T + ox + 12, y * T + oy + 6 + b, 8, 1); ctx.fillRect(x * T + ox + 15, y * T + oy + 2 + b, 2, 8);
  }
  const list = [];
  for (const th of G.things) if (!th.flat) list.push({ y: th.base, d: () => { ctx.drawImage(th.img, th.x + ox, th.y + oy); if (th.sign) text(th.sign, th.x + ox + th.sw * T / 2, th.y + oy + 2 * T + 18, '#ffe8a8', { align: 'center', shadow: '#201008' }); } });
  for (const a of world.actors) if (!a.hidden) list.push({ y: a.py + T - 1, d: () => drawActor(a, ox, oy) });
  list.sort((p, q) => p.y - q.y);
  for (const it of list) it.d();
  if (world.map.over) world.map.over(ctx, ox, oy);
  // the night: dark, with the lanterns and a little light round you
  if (world.night) {
    const L = lightC.x;
    L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, W, H);
    L.fillStyle = `rgba(${world.map.nightColor || '6,10,30'},${world.night})`; L.fillRect(0, 0, W, H);
    L.globalCompositeOperation = 'destination-out';
    const glow = (x, y, r, k = 1) => { const g = L.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const [x, y, r] of world.map.lights || []) glow(x * T + T / 2 + ox, y * T + oy, (r || 3) * T * (0.96 + Math.sin(clock.t * 7 + x) * 0.04));
    for (const a of world.actors) if (a.lantern && !a.hidden) glow(a.px + T / 2 + ox, a.py + oy, 2.6 * T, 0.85);
    if (world.player && !world.player.hidden) glow(world.player.px + T / 2 + ox, world.player.py + oy + 8, (world.map.sight || 2.2) * T, world.map.sight ? 0.95 : 0.7);
    ctx.drawImage(lightC, 0, 0, W, H);
  }
  if (world.tint) { ctx.fillStyle = world.tint; ctx.fillRect(0, 0, W, H); }
}
function drawActor(a, ox, oy) {
  const x = a.px + T / 2 + ox, y = a.py + T + oy - 3;
  const fr = a.moving ? 1 + (Math.floor(a.step * 4) % 8) : 0;
  if (a.cat) { drawCat(ctx, a.cat, a.dir, a.moving ? Math.floor(a.step * 2) : 0, x, y + 1, { sit: a.sit && !a.moving, alpha: a.alpha ?? 1 }); return; }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
  drawDoll(ctx, a.doll, a.anim || 'walk', a.dir, a.anim ? a.frame || 0 : fr, x, y - 2, { alpha: a.alpha ?? 1 });
  if (a.lantern) { ctx.fillStyle = '#ffd060'; ctx.fillRect(x + (a.dir === 1 ? -14 : 10), y - 22, 4, 5); }
}

// ---------- walking about ----------
// cfg: { scenes: { mapId: () => ({ actors, spots, night, locked }) }, start: [map, x, y, dir], done: () => bool,
//        onCaught: async () => {}, every: async () => {} }
// Spots: { at: [x, y], fn: async () => {}, step: true (stood on, not looked at), mark: true (a sparkle until done), when }
export async function explore(cfg) {
  const go = (id, at) => {
    const sc = cfg.scenes[id] ? cfg.scenes[id]() : {};
    enter(id, { at, actors: sc.actors || [], spots: sc.spots || [], night: sc.night ?? MAPS[id].night ?? 0 });
    world.locked = sc.locked || {}; world.tint = sc.tint || null;
    // whoever walks with you comes in right behind
    world.followers = (cfg.follow || []).map((fid) => { const f = makeActor({ id: fid, x: world.player.x, y: world.player.y, dir: world.player.dir, solid: false, follower: true }); world.actors.unshift(f); return f; });
    const mus = sc.music || cfg.music || world.map.music; if (mus) playMusic(mus);
    if (sc.enter) sc.enter();
    // a place stepped into counts as arrived at (a spot on the doorway plays straight away)
    world.player.justMoved = true;
  };
  world.go = go;
  if (cfg.start) go(cfg.start[0], cfg.start.slice(1));
  const p = world.player;
  await frame();
  for (;;) {
    if (cfg.done && cfg.done()) return;
    if (world.bot) { await world.bot(cfg); await frame(); continue; }
    // the story mode: the computer walks and looks (cfg.plan), and the watch looks the other way
    const pilot = !!(cfg.plan && world.hooks.auto && world.hooks.auto());
    world.safe = pilot;
    const dt = clock.dt;
    for (const a of world.actors) { if (a !== p) { patrolStep(a); stepActor(a, dt); } }
    // the watch
    if (world.night && !world.safe) for (const a of world.actors) if (a.patrol && !a.hidden && sight(a).some(([x, y]) => x === p.x && y === p.y)) {
      sfx('encounter'); a.dir = (() => { const dx = p.x - a.x, dy = p.y - a.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : (dy > 0 ? 2 : 0); })();
      const r = cfg.onCaught ? await cfg.onCaught(a) : null;
      if (r === 'reset') go(world.id, cfg.resetAt[world.id]);
      break;
    }
    if (cfg.every) { const r = await cfg.every(); if (r === 'end') return; }
    if (!p.moving) {
      const arrived = p.justMoved; p.justMoved = false;
      if (arrived) {
        // doors and stepped-on spots
        const ex = (world.map.exits || []).find((e) => e.at[0] === p.x && e.at[1] === p.y);
        if (ex) {
          if (world.locked[ex.to]) { await world.hooks.say(world.locked[ex.to]); place(p, p.x - DV[p.dir][0], p.y - DV[p.dir][1]); await frame(); }
          else { sfx(ex.sound || 'door'); await world.hooks.blink(() => go(ex.to, ex.pos)); continue; }
        }
        const st = world.spots.find((s) => s.step && !s.done && s.at[0] === p.x && s.at[1] === p.y && (!s.when || s.when()));
        if (st) { await st.fn(st); await frame(); continue; }
      }
      // (after anything done, a frame passes, so the same press is never taken twice)
      if (await takeRecap()) { await frame(); continue; }
      if (input.pressed('menu') && world.hooks.menu) { await world.hooks.menu(); await frame(); continue; }
      if (input.pressed('a')) {
        const fx = p.x + DV[p.dir][0], fy = p.y + DV[p.dir][1];
        const who = world.actors.find((a) => a !== p && !a.hidden && a.talk && ((a.x === fx && a.y === fy) || (a.wide && Math.abs(a.x - fx) + Math.abs(a.y - fy) <= 1 && (a.x === fx || a.y === fy) && Math.abs(a.x - p.x) + Math.abs(a.y - p.y) <= 2)));
        const sp = world.spots.find((s) => !s.step && (!s.when || s.when()) && ((s.at[0] === fx && s.at[1] === fy) || (s.at[0] === p.x && s.at[1] === p.y) || (s.w && fx >= s.at[0] && fx < s.at[0] + s.w && fy >= s.at[1] && fy < s.at[1] + (s.h || 1))));
        if (who) { const was = who.dir; if (!who.cat || who.turn !== false) faceTo(who, p); await who.talk(who); if (who.keepDir) who.dir = was; await frame(); continue; }
        if (sp) { await sp.fn(sp); await frame(); continue; }
      }
      let d = world.autoDir ? world.autoDir() : input.dir();
      if (pilot) { const r = await pilotStep(cfg, p); if (r === 'acted') { await frame(); continue; } d = r; }
      if (d) {
        p.speed = pilot ? 5.5 : input.held('run') ? 7 : SPEED;
        const ox = p.x, oy = p.y;
        if (tryStep(p, DIRN[d])) {
          let px = ox, py = oy;
          for (const f of world.followers || []) { const fx = f.x, fy = f.y; if (fx !== px || fy !== py) { f.tx = px; f.ty = py; f.moving = true; f.speed = p.speed; f.dir = Math.abs(px - fx) > Math.abs(py - fy) ? (px > fx ? 3 : 1) : (py > fy ? 2 : 0); } px = fx; py = fy; }
        }
      }
    }
    if (p.moving) { stepActor(p, dt); if (!p.moving) p.justMoved = true; }
    await frame();
  }
}

// ---------- the story mode's pilot ----------
// plan: ['go', map] walk to the door that leads towards a map; ['stand', x, y] walk to a square; ['spot', x, y] look at
// what lies there; ['talk', id] speak to someone. Returns the direction to step, or 'acted' when it did something.
function hopExit(target) {
  const prev = new Map([[world.id, null]]), q = [world.id];
  while (q.length) { const m = q.shift(); if (m === target) break; for (const e of MAPS[m].exits || []) if (!prev.has(e.to)) { prev.set(e.to, m); q.push(e.to); } }
  if (!prev.has(target)) return null;
  let m = target; while (prev.get(m) !== world.id) m = prev.get(m);
  const p = world.player;
  return (MAPS[world.id].exits || []).filter((e) => e.to === m).sort((a, b) => Math.abs(a.at[0] - p.x) + Math.abs(a.at[1] - p.y) - Math.abs(b.at[0] - p.x) - Math.abs(b.at[1] - p.y))[0];
}
function dirTo(cells, adjacent) {
  const p = world.player, G = world.g, has = (x, y) => cells.some(([cx, cy]) => cx === x && cy === y);
  const exits = MAPS[world.id].exits || [], door = (x, y) => exits.some((e) => e.at[0] === x && e.at[1] === y);
  const avoid = (x, y) => world.spots.some((s) => s.avoid && s.at[0] === x && s.at[1] === y);
  const goal = (x, y) => (adjacent ? !has(x, y) && [0, 1, 2, 3].some((d) => has(x + DV[d][0], y + DV[d][1])) : has(x, y));
  const prev = new Map([[p.x + ',' + p.y, null]]), q = [[p.x, p.y]];
  let end = null;
  while (q.length) {
    const [x, y] = q.shift();
    if (goal(x, y)) { end = [x, y]; break; }
    for (let d = 0; d < 4; d++) {
      const nx = x + DV[d][0], ny = y + DV[d][1], k = nx + ',' + ny;
      if (prev.has(k) || nx < 0 || ny < 0 || nx >= G.w || ny >= G.h) continue;
      if (blocked(nx, ny, p) && !(goal(nx, ny) && !adjacent)) continue;
      if (door(nx, ny) && !goal(nx, ny)) continue;
      if (avoid(nx, ny)) continue;
      prev.set(k, [x, y, d]); q.push([nx, ny]);
    }
  }
  if (!end) return null;
  let k = end[0] + ',' + end[1], first = null;
  while (prev.get(k)) { const [x, y, d] = prev.get(k); first = d; k = x + ',' + y; }
  return first === null ? null : ['up', 'left', 'down', 'right'][first];
}
async function pilotStep(cfg, p) {
  cfg._pi = cfg._pi || 0;
  for (let guard = 0; guard < 50; guard++) {
    const t = cfg.plan[cfg._pi];
    if (!t) return null;
    const [act, a, b] = t;
    if (act === 'go') {
      if (world.id === a) { cfg._pi++; continue; }
      const ex = hopExit(a); if (!ex) { cfg._pi++; continue; }
      return dirTo([ex.at], false);
    }
    if (act === 'stand') { if (p.x === a && p.y === b) { cfg._pi++; continue; } return dirTo([[a, b]], false); }
    let cells, run;
    if (act === 'talk') {
      const who = actor(a); if (!who) { cfg._pi++; continue; }
      cells = [[who.x, who.y]];
      run = async () => { if (!who.cat || who.turn !== false) faceTo(who, p); await who.talk(who); };
    } else {
      const s = world.spots.find((v) => !v.step && v.at[0] === a && v.at[1] === b);
      if (!s || (s.when && !s.when())) { cfg._pi++; continue; }
      cells = []; for (let y = s.at[1]; y < s.at[1] + (s.h || 1); y++) for (let x = s.at[0]; x < s.at[0] + (s.w || 1); x++) cells.push([x, y]);
      run = () => s.fn(s);
    }
    for (let d = 0; d < 4; d++) if (cells.some(([x, y]) => x === p.x + DV[d][0] && y === p.y + DV[d][1])) {
      p.dir = d; cfg._pi++;
      await idle(0.25);
      await run();
      return 'acted';
    }
    return dirTo(cells, true);
  }
  return null;
}

// a short wait with the world still going (patrols walk, the camera eases)
export async function idle(sec) {
  const t0 = clock.t;
  while (clock.t - t0 < sec) { for (const a of world.actors) stepActor(a, clock.dt); await frame(); }
}
export { DIRS, DIRN, pushLayer };
