// What the story's scenes are made of: the state carried through the game (S), reading a passage of the novel,
// clues and the notebook, deductions, fights told in choices, and the duel of minds at the end.
import { ctx, W, H, text, textW, windowBox, HAND } from './gfx.js';
import { input } from './input.js';
import { frame, clock, pushLayer, view } from './core.js';
import { sfx, playMusic } from './audio.js';
import { CLUES, PEOPLE, CAST, CH_TITLES } from './data.js';
import { novel, talk, menu, notice, choose, wrap, fade, faceOf, FAST, auto } from './ui.js';
import { world, enter, explore, place, makeActor } from './world.js';
import { TEXT1 } from './text1.js';
import { TEXT2 } from './text2.js';
import { TEXT3 } from './text3.js';
import { slotScreen } from './saves.js';

export const TEXT = { ...TEXT1, ...TEXT2, ...TEXT3 };
// which chapter a passage belongs to, from its name (p_ the prologue, c1_ .. c8_, e_ the epilogue)
export const chapterOf = (id) => (id.startsWith('p_') ? 0 : id.startsWith('e_') ? 9 : +id.slice(1, id.indexOf('_')));

// the state of a game: chapter, step, flags, clues, passages read, where you stood when it was saved
export const S = { ch: 0, step: 0, flags: {}, clues: [], read: [], pos: null };
export const F = new Proxy({}, { get: (_, k) => S.flags[k], set: (_, k, v) => { S.flags[k] = v; return true; } });
export function reset(from = {}) {
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, { ch: 0, step: 0, flags: {}, clues: [], read: [], pos: null }, JSON.parse(JSON.stringify(from)));
}

// ---------- the novel ----------
export async function read(id) {
  if (!S.read.includes(id)) S.read.push(id);
  await novel(TEXT[id], { title: CH_TITLES[chapterOf(id)] });
}
// a map shown behind the pages (and the people standing on it)
export function stage(map, at, actors = [], opts = {}) {
  enter(map, { at, actors, night: opts.night });
  world.tint = opts.tint || null;
}
export const say = talk;

// ---------- clues ----------
export const has = (id) => S.clues.includes(id);
export async function clue(id) {
  if (has(id)) return;
  S.clues.push(id);
  sfx('chest');
  await notice(['記下線索', '「' + CLUES[id].name + '」'], '#a8e0ff');
}
// picks one of the clues in the notebook; returns its id or null
export async function pickClue(title) {
  const ids = S.clues;
  if (!ids.length) { await notice(['筆記', '還沒有記下任何線索。']); return null; }
  let cur = 0;
  const off = pushLayer(() => {
    const c = CLUES[ids[cur]]; if (!c) return;
    const rows = wrap(c.text, 250);
    windowBox(206, 34, 266, rows.length * 16 + 34);
    text(c.name, 218, 42, '#a8e0ff');
    rows.forEach((r, i) => text(r, 218, 62 + i * 16, '#e8e8f0'));
  });
  const i = await menu(ids.map((id) => ({ label: CLUES[id].name })), 8, 34, { w: 192, title, onMove: (k) => { cur = k; } });
  off();
  return i < 0 ? null : ids[i];
}
// a question answered with a clue: tries until the right one is shown (a wrong one gets a nudge)
export async function deduce(q, answer, { hint = '再想想看……', right = null } = {}) {
  await say([['#', q]]);
  for (;;) {
    auto.want = answer;
    const id = await pickClue('推理：' + (q.length > 12 ? q.slice(0, 11) + '…' : q));
    if (id === answer) { sfx('special'); if (right) await say(right); return; }
    sfx('buzz');
    await say([['shen', id ? '不對，和「' + CLUES[id].name + '」沒有關係。' + hint : hint]]);
  }
}

// ---------- the notebook (C / the 筆記 button) ----------
export class LoadSignal { constructor(state) { this.state = state; } }
export async function notebook() {
  for (;;) {
    const i = await menu([{ label: '線索' }, { label: '人物' }, { label: '書冊（重讀小說）' }, { label: '存檔' }, { label: '讀取存檔' }, { label: '返回' }], W - 170, 8, { w: 160, title: CH_TITLES[S.ch] });
    if (i < 0 || i === 5) return;
    if (i === 0) { if (S.clues.length) await pickClue('線索（' + S.clues.length + '）'); else await notice(['筆記', '還沒有記下任何線索。']); }
    if (i === 1) await peopleBook();
    if (i === 2) await bookScreen();
    if (i === 3) { const snap = JSON.parse(JSON.stringify({ ...S, pos: world.player ? [world.id, world.player.x, world.player.y, world.player.dir] : null })); await slotScreen('save', snap); if (snap.slot) S.slot = snap.slot; }
    if (i === 4) { const s = await slotScreen('load'); if (s) throw new LoadSignal(s); }
  }
}
export async function peopleBook() {
  const who = CAST.filter((id) => id === 'shen' || F['met_' + id]);
  let cur = 0;
  const off = pushLayer(() => {
    const P = PEOPLE[who[cur]], rows = wrap(P.about || '', 250), f = faceOf(who[cur]);
    windowBox(206, 34, 266, rows.length * 16 + 92);
    if (f) { ctx.fillStyle = '#0c1020'; ctx.fillRect(218, 44, 52, 52); ctx.drawImage(f, 220, 46); }
    text(P.name, 282, 48, '#ffe8a8');
    rows.forEach((r, i) => text(r, 218, 104 + i * 16, '#e8e8f0'));
  });
  await menu(who.map((id) => ({ label: PEOPLE[id].name })), 8, 34, { w: 192, title: '人物', onMove: (k) => { cur = k; } });
  off();
}
// every passage read so far, by chapter, to read again
export async function bookScreen(all = false) {
  const ids = Object.keys(TEXT).filter((id) => all || S.read.includes(id));
  if (!ids.length) { await notice(['書冊', '還沒有讀過任何一頁。']); return; }
  const chs = [...new Set(ids.map(chapterOf))];
  let c = 0;
  for (;;) {
    c = await menu(chs.map((n) => ({ label: CH_TITLES[n], right: ids.filter((id) => chapterOf(id) === n).length + ' 節' })), W / 2 - 120, 20, { w: 240, title: '書冊　' + (all ? '全書' : '已讀的章節'), start: Math.max(0, c) });
    if (c < 0) return;
    const list = ids.filter((id) => chapterOf(id) === chs[c]);
    for (const id of list) await novel(TEXT[id], { title: CH_TITLES[chs[c]] });
  }
}

// ---------- a walk about, resumable from a save ----------
export async function walk(cfg) {
  if (S.pos) { cfg = { ...cfg, start: S.pos }; S.pos = null; }
  world.hooks.menu = notebook;
  await explore(cfg);
}

// ---------- fights told in choices ----------
// beats: [{ say: text, opts: [...], right: index, ok: text, bad: text }]; three blows and you go down (and try again)
export async function fight(beats, { hp = 3, lose = '眼前一黑，我重重地摔在地上……再來一次！' } = {}) {
  playMusic('battle');
  for (;;) {
    let life = hp, dead = false;
    const off = pushLayer(() => { windowBox(8, 8, 96, 24); text('氣力', 16, 14, '#ffd0a0'); for (let i = 0; i < hp; i++) text(i < life ? '●' : '○', 52 + i * 14, 14, i < life ? '#ff7060' : '#605058'); });
    for (const b of beats) {
      await say([['#', b.say]]);
      auto.right = b.right;
      const k = await choose('怎麼辦？', b.opts);
      if (k === b.right) { sfx('hit'); flash('#ffffff'); await say([['#', b.ok]]); }
      else {
        sfx('hurt'); flash('#ff3030'); life--;
        await say([['#', b.bad]]);
        if (life <= 0) { dead = true; break; }
      }
    }
    off();
    if (!dead) return;
    await say([['#', lose]]);
  }
}
function flash(col) {
  const t0 = clock.t;
  const off = pushLayer(() => { const k = 1 - (clock.t - t0) / 0.35; if (k <= 0) { off(); return; } ctx.globalAlpha = k * 0.5; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; });
}

// ---------- the duel of minds: Shuang's claims, each answered with a clue ----------
const STARS = [...Array(160)].map((_, i) => [(i * 97.3) % W, (i * 57.7 + (i % 7) * 13) % H, (i % 5) / 4]);
export function voidScene() {
  return () => {
    ctx.fillStyle = '#020208'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, b] of STARS) { const tw = 0.5 + 0.5 * Math.sin(clock.t * (1 + b * 2) + x); ctx.fillStyle = `rgba(${200 + b * 55},${210 + b * 45},255,${0.25 + tw * 0.6 * (0.4 + b)})`; ctx.fillRect(x, y, b > 0.7 ? 2 : 1, b > 0.7 ? 2 : 1); }
    // the frost shape: crystals growing from a centre
    const cx = W / 2, cy = 100;
    ctx.strokeStyle = 'rgba(200,236,255,0.75)'; ctx.lineWidth = 1;
    for (let a = 0; a < 6; a++) {
      const ang = a * Math.PI / 3 + clock.t * 0.1, L = 46 + Math.sin(clock.t * 1.3 + a) * 4;
      const ex = cx + Math.cos(ang) * L, ey = cy + Math.sin(ang) * L;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      for (const t of [0.4, 0.7]) { const bx = cx + Math.cos(ang) * L * t, by = cy + Math.sin(ang) * L * t; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang + s * 0.7) * 12, by + Math.sin(ang + s * 0.7) * 12); ctx.stroke(); } }
    }
    ctx.fillStyle = 'rgba(220,244,255,0.9)'; ctx.fillRect(cx - 2, cy - 2, 4, 4);
  };
}
// rounds: [{ claim: [lines], answer: clueId | { choices, right }, reply: [lines] }]
export async function duel(rounds, { will = 3 } = {}) {
  const was = view.scene;
  view.scene = voidScene();
  playMusic('boss');
  for (;;) {
    let left = will, lost = false;
    const off = pushLayer(() => { windowBox(8, 8, 120, 24); text('心神', 16, 14, '#a8e0ff'); for (let i = 0; i < will; i++) text(i < left ? '◆' : '◇', 52 + i * 14, 14, i < left ? '#a8e0ff' : '#404860'); });
    for (const r of rounds) {
      for (;;) {
        await say(r.claim);
        let ok;
        if (typeof r.answer === 'string') { await say([['#', '（用哪一條線索反駁牠？）']]); auto.want = r.answer; ok = (await pickClue('反駁')) === r.answer; }
        else { auto.right = r.answer.right; ok = (await choose(r.answer.q, r.answer.choices)) === r.answer.right; }
        if (ok) { sfx('special'); await say(r.reply); break; }
        sfx('hurt'); flash('#a0d8ff'); left--;
        await say([['shuang', r.taunt || '呵……你連自己在說什麼都不知道。']]);
        if (left <= 0) { lost = true; break; }
      }
      if (lost) break;
    }
    off();
    if (!lost) { view.scene = was; return; }
    await say([['#', '冰冷的念頭像潮水一樣淹了過來，我幾乎要忘了自己是誰……不，不能就這樣認輸。我咬緊牙關，把散掉的念頭一個一個地撿回來。'], ['#', '（重新開始心戰）']]);
  }
}
export { place, makeActor, world, fade, FAST, CH_TITLES, auto };
