// Windows over the scene: the pages of the novel, talk, menus, choices and small notes.
import { ctx, W, H, text, textW, windowBox, HAND } from './gfx.js';
import { input } from './input.js';
import { frame, clock, pushLayer } from './core.js';
import { sfx } from './audio.js';
import { PEOPLE } from './data.js';
import { makeDoll, portrait } from './doll.js';
import { catPortrait } from './cat.js';
import { readerPages, talkBox, listBox, noteBox, prefs } from './dom.js';

// ?fast in the address shows each line at once (for testing)
export const FAST = typeof location !== 'undefined' && location.search.includes('fast');
// a test bot plays the game: every page and line is skipped, and it picks the answers (auto.pick)
export const auto = { on: false, pick: null, right: null };

// ---------- faces ----------
const faceCache = {};
export function faceOf(id) {
  if (faceCache[id]) return faceCache[id];
  const P = PEOPLE[id];
  if (!P) return null;
  return (faceCache[id] = P.cat ? catPortrait(P.cat) : portrait(makeDoll(P.base), 48));
}
// breaks a line of Chinese (or mixed) text to a width; no line starts with closing punctuation
const NOSTART = '，。、；：？！」』）…—';
export function wrap(s, w) {
  const out = []; let cur = '';
  for (const ch of s) {
    if (textW(cur + ch) > w) {
      if (NOSTART.includes(ch) && cur.length > 1) { out.push(cur.slice(0, -1)); cur = cur.slice(-1) + ch; } else { out.push(cur); cur = ch === ' ' ? '' : ch; }
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

// ---------- the novel ----------
// A passage of the story as pages of a book laid over the scene: paragraphs (split by blank lines) indented, the
// words appearing as if being written, A for the next page, up for the page before. Returns when the last page is read.
const PW = 404, LH = 18, ROWS = 14;
export function paginate(src) {
  const rows = [];
  const paras = src.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ''));
  for (const p of paras) {
    if (rows.length) rows.push('');
    if (p.startsWith('＊')) { rows.push('\u0001' + p); continue; }
    for (const r of wrap('　　' + p, PW)) rows.push(r);
  }
  const pages = [];
  let cur = [];
  for (const r of rows) {
    if (cur.length === 0 && r === '') continue;
    cur.push(r);
    if (cur.length >= ROWS) { pages.push(cur); cur = []; }
  }
  if (cur.length) pages.push(cur);
  return pages;
}
export const book = { shade: 0.9 };
export async function novel(src, { title = '', fadeIn = true, id = null } = {}) {
  const pages = paginate(src);
  if (auto.on) { auto.pages = (auto.pages || 0) + pages.length; await frame(); return; }
  // the pages are read in the reading layer (dom.js): a book face, sized for the screen
  if (!FAST) { await readerPages(src, title, id); return; }
  let p = 0, shown = FAST ? 1e9 : 0, alpha = fadeIn ? 0 : 1;
  const len = (pg) => pg.reduce((n, r) => n + r.length, 0);
  const off = pushLayer(() => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgba(14,11,8,${book.shade})`; ctx.fillRect(0, 0, W, H);
    // the paper's edges
    ctx.fillStyle = 'rgba(200,170,110,0.35)'; ctx.fillRect(28, 14, W - 56, 1); ctx.fillRect(28, H - 22, W - 56, 1);
    if (title) text(title, W / 2, 18, '#c8a868', { align: 'center' });
    let n = Math.floor(shown);
    pages[p].forEach((r, i) => {
      const y = (title ? 38 : 26) + i * LH;
      if (r.startsWith('\u0001')) { const s = r.slice(1); text(s.slice(0, Math.max(0, n)), W / 2, y, '#c8a868', { align: 'center' }); n -= s.length; return; }
      text(r.slice(0, Math.max(0, n)), 38, y, '#ece2cc', { shadow: '#000000' }); n -= r.length;
    });
    text((p + 1) + ' / ' + pages.length, W - 34, H - 18, '#806c50', { align: 'right' });
    if (shown >= len(pages[p]) && Math.floor(clock.t * 2.5) % 2) text(p < pages.length - 1 ? '▼' : '■', W / 2, H - 18, '#c8a868', { align: 'center' });
    if (p > 0) text('↑ 上一頁', 34, H - 18, '#5c4c38');
    ctx.globalAlpha = 1;
  });
  while (alpha < 1) { alpha = Math.min(1, alpha + clock.dt * 4); await frame(); }
  await frame();
  for (;;) {
    const L = len(pages[p]);
    if (shown < L) { shown += clock.dt * 70; if (input.pressed('a') || input.pressed('b')) shown = L; if (Math.floor(shown) % 4 === 0) sfx('text'); }
    else if (input.pressed('a') || input.pressed('b') || input.pressed('down')) {
      sfx('cursor');
      if (p === pages.length - 1) break;
      p++; shown = FAST ? 1e9 : 0;
    } else if (input.pressed('up') && p > 0) { sfx('cursor'); p--; shown = 1e9; }
    await frame();
  }
  while (alpha > 0) { alpha = Math.max(0, alpha - clock.dt * 5); await frame(); }
  off();
}

// ---------- talk ----------
// lines: [speaker id, text] | ['#', narration] | ['@', name, text]
export async function talk(lines) {
  if (auto.on) { auto.lines = (auto.lines || []).concat(lines.map((l) => l[l.length - 1])).slice(-30); await frame(); return; }
  for (const L of lines) {
    const narr = L[0] === '#', anon = L[0] === '@';
    const name = narr ? '' : anon ? L[1] : (PEOPLE[L[0]] || { name: L[0] }).name, str = anon ? L[2] : L[1];
    // who is speaking, for the voice: a woman, a man, or Xuan in the mind
    const P = PEOPLE[L[0]] || {}, who = narr ? '' : P.cat ? (L[0] === 'voice' || P.cat === 'xuanlit' ? 'cat' : 'cat') : (P.base || []).some((b) => /female/.test(b)) ? 'f' : 'm';
    if (!FAST) { await talkBox(name, narr || anon ? null : faceOf(L[0]), str, narr, who); continue; }
    const face = narr || anon ? null : faceOf(L[0]), rows = wrap(str, face ? 362 : 430);
    let shown = FAST ? str.length : 0;
    const off = pushLayer(() => {
      const h = Math.max(70, rows.length * 16 + 22), y = H - h - 8;
      windowBox(8, y, W - 16, h);
      if (face) { ctx.fillStyle = '#0c1020'; ctx.fillRect(18, y + 10, 56, 56); ctx.drawImage(face, 22, y + 14); }
      const tx = face ? 86 : 22;
      if (name) { windowBox(tx - 6, y - 16, textW(name) + 20, 22); text(name, tx + 4, y - 11, '#ffe8a8'); }
      let n = Math.floor(shown);
      rows.forEach((r, i) => { const part = r.slice(0, Math.max(0, n)); n -= r.length; text(part, tx, y + 12 + i * 16, narr ? '#e8dcc0' : '#f8f8f8'); });
      if (shown >= str.length && Math.floor(clock.t * 3) % 2) text('▼', W - 30, y + h - 18, '#ffd870');
    });
    await frame();
    while (shown < str.length) {
      shown += clock.dt * 45;
      if (input.pressed('a') || input.pressed('b')) shown = str.length;
      if (Math.floor(shown) % 3 === 0) sfx('text');
      await frame();
    }
    await frame();
    while (!input.pressed('a') && !input.pressed('b')) await frame();
    sfx('cursor');
    off();
  }
}

// ---------- menus ----------
// options: [{ label, disabled?, right?, color? }]; returns the index chosen, or -1 for back
export async function menu(options, x, y, { w = 0, title = '', start = 0, onMove = null, cancel = true, low = false } = {}) {
  if (auto.on && auto.pick) { await frame(); return auto.pick(options.map((o) => o.label), title); }
  if (!FAST) return listBox(options, { title, start, cancel, onMove, low, autoPick: (arguments[4] || {}).autoPick });
  let i = start;
  const width = w || Math.max(textW(title), ...options.map((o) => textW(o.label) + (o.right ? textW(o.right) + 16 : 0))) + 40, h = options.length * 16 + 14 + (title ? 16 : 0);
  if (x + width > W - 4) x = W - 4 - width;
  if (y + h > H - 4) y = H - 4 - h;
  x = Math.max(4, x); y = Math.max(4, y);
  const off = pushLayer(() => {
    windowBox(x, y, width, h);
    let yy = y + 8;
    if (title) { text(title, x + 12, yy, '#ffe8a8'); yy += 16; }
    options.forEach((o, k) => {
      text(o.label, x + 22, yy + k * 16, o.disabled ? '#707080' : o.color || '#f8f8f8');
      if (o.right) text(o.right, x + width - 12, yy + k * 16, o.disabled ? '#707080' : '#c8d0ff', { align: 'right' });
    });
    ctx.drawImage(HAND, x + 6 + Math.round(Math.sin(clock.t * 8)), yy + i * 16 + 1);
  });
  if (onMove) onMove(i);
  await frame();
  for (;;) {
    if (input.repeat('down')) { i = (i + 1) % options.length; sfx('cursor'); if (onMove) onMove(i); }
    if (input.repeat('up')) { i = (i + options.length - 1) % options.length; sfx('cursor'); if (onMove) onMove(i); }
    if (input.pressed('a')) { if (options[i].disabled) sfx('buzz'); else { sfx('ok'); off(); return i; } }
    if (cancel && input.pressed('b')) { sfx('cancel'); off(); return -1; }
    await frame();
  }
}
// a question with its answers in the middle of the screen; returns the index chosen
// right: the answer the story mode gives
export async function choose(q, answers, right = null) {
  if (!FAST && !auto.on) return listBox(answers.map((a) => ({ label: a })), { question: q, cancel: false, autoPick: prefs.auto && right != null ? right : null });
  const qs = wrap(q, 400), w = Math.max(...qs.map(textW), ...answers.map((a) => textW(a) + 30)) + 40;
  const off = pushLayer(() => { windowBox(W / 2 - w / 2, 40, w, qs.length * 16 + 18); qs.forEach((r, i) => text(r, W / 2, 49 + i * 16, '#ffe8a8', { align: 'center' })); });
  const i = await menu(answers.map((a) => ({ label: a })), W / 2 - w / 2, 64 + qs.length * 16, { w, cancel: false });
  off();
  return i;
}

// ---------- a big band of words across the middle ----------
export async function banner(s, col = '#c8a868', sub = '', len = 2.2) {
  if (auto.on) { await frame(); return; }
  const t0 = clock.t;
  const off = pushLayer(() => {
    const k = (clock.t - t0) / len;
    ctx.globalAlpha = Math.max(0, Math.min(1, k < 0.2 ? k / 0.2 : k > 0.8 ? (1 - k) / 0.2 : 1));
    ctx.fillStyle = 'rgba(8,6,4,0.8)'; ctx.fillRect(0, H / 2 - 28, W, 56);
    ctx.fillStyle = col; ctx.fillRect(40, H / 2 - 28, W - 80, 1); ctx.fillRect(40, H / 2 + 27, W - 80, 1);
    ctx.save(); ctx.translate(W / 2, H / 2 - (sub ? 18 : 10)); ctx.scale(2, 2); text(s, 0, -1, '#f4ead0', { align: 'center' }); ctx.restore();
    if (sub) text(sub, W / 2, H / 2 + 10, col, { align: 'center' });
    ctx.globalAlpha = 1;
  });
  while (clock.t - t0 < len) { if (clock.t - t0 > 0.6 && input.pressed('a')) break; await frame(); }
  off();
}

// a note in the middle until A is pressed
export async function notice(lines, col = '#ffe8a8') {
  if (auto.on) { await frame(); return; }
  if (!FAST) return noteBox(lines, col);
  const w = Math.max(...lines.map((l) => textW(l))) + 40, h = lines.length * 16 + 20;
  const off = pushLayer(() => { windowBox(W / 2 - w / 2, H / 2 - h / 2, w, h); lines.forEach((l, i) => text(l, W / 2, H / 2 - h / 2 + 10 + i * 16, i ? '#f8f8f8' : col, { align: 'center' })); });
  await frame();
  while (!input.pressed('a') && !input.pressed('b')) await frame();
  sfx('ok'); off();
}

export async function fade(out, sec = 0.5) {
  let k = 0;
  const off = pushLayer(() => { ctx.fillStyle = `rgba(0,0,0,${out ? k : 1 - k})`; ctx.fillRect(0, 0, W, H); });
  while (k < 1) { k = Math.min(1, k + clock.dt / sec); await frame(); }
  if (!out) off();
  return off;
}
