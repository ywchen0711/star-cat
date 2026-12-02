// The reading layer: the novel's pages, talk, questions, menus and notes drawn as web text over the game picture,
// in a comfortable book face at a size that suits the screen (a phone's text is as big as any book app's, not shrunk
// with the 480x320 picture). Taps work on everything: the right of a page turns it, the left turns back.
import { input } from './input.js';
import { frame, clock } from './core.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const KEY = 'starcat-reading';
// the reader's settings: face (serif 明體 / sans 黑體), size (0 small .. 3 largest), and auto: the story mode, where the
// computer walks, looks, answers and fights, and the player only reads
export const prefs = { face: 'serif', size: 1, auto: false };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* private mode */ }
export function applyPrefs() {
  document.body.dataset.face = prefs.face; document.body.dataset.size = prefs.size;
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* private mode */ }
}
applyPrefs();

// the 回顧 button (or R): the story so far, at any moment of play; the scripts look for the wish and call show
export const recap = { want: false, show: null, busy: false };
$('recapBtn').addEventListener('click', (e) => { e.stopPropagation(); if (!recap.busy) recap.want = true; });
addEventListener('keydown', (e) => { if (e.code === 'KeyR' && document.body.classList.contains('playing') && !recap.busy) recap.want = true; });
export async function takeRecap() {
  if (!recap.want || !recap.show || recap.busy) return false;
  recap.want = false; recap.busy = true;
  try { await recap.show(); } finally { recap.busy = false; }
  return true;
}

// taps on the layer, read by the scripts each frame
let taps = [];
const tapAt = (e, kind) => { const t = e.changedTouches ? e.changedTouches[0] : e; taps.push({ kind, x: t.clientX / innerWidth, target: e.target }); };
for (const id of ['reader', 'talkbox', 'listbox', 'notebox']) {
  const el = $(id);
  el.addEventListener('click', (e) => { e.stopPropagation(); tapAt(e, id); });
}
// a tap anywhere else (the picture, the dark round it) also moves talk, pages and notes on: the pad is hidden then
document.addEventListener('click', (e) => { if (open && !e.target.closest('#listbox, #musicBtn, #recapBtn')) tapAt(e, 'any'); });
const takeTap = (kind) => { const i = taps.findIndex((t) => t.kind === kind || (kind !== 'listbox' && t.kind === 'any')); return i < 0 ? null : taps.splice(i, 1)[0]; };
// while a window is up the on-screen pad steps aside (everything is tapped instead)
let open = 0;
const show = (el) => { el.hidden = false; open++; document.body.classList.add('overlay'); taps = []; };
const hide = (el) => { el.hidden = true; open = Math.max(0, open - 1); if (!open) document.body.classList.remove('overlay'); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- the novel ----------
function parse(src) {
  return src.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, '')).map((t) => (t.startsWith('＊') ? { t: t.slice(1).trim() || '＊', c: true } : { t }));
}
// fills pages to the height of the page body, splitting paragraphs where a page ends
function paginate(paras, body) {
  const pages = []; let cur = [];
  body.innerHTML = '';
  const H = body.clientHeight;
  const mk = (q) => { const p = document.createElement('p'); if (q.c) p.className = 'c'; if (q.cont) p.classList.add('cont'); p.textContent = q.t; return p; };
  for (const para of paras) {
    let rest = { ...para };
    for (;;) {
      const p = mk(rest); body.appendChild(p);
      if (body.scrollHeight <= H + 1) { cur.push(rest); break; }
      let lo = 0, hi = rest.t.length;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; p.textContent = rest.t.slice(0, mid); if (body.scrollHeight <= H + 1) lo = mid; else hi = mid - 1; }
      // no line ends a page on an opening quote, nor starts one on closing punctuation
      while (lo > 0 && lo < rest.t.length && '，。、；：？！」』）…—'.includes(rest.t[lo])) lo--;
      // an empty page always takes something, however little room there is, so the layout always moves on
      if (lo === 0 && !cur.length) lo = Math.max(1, Math.min(rest.t.length, hi));
      if (lo > 0) cur.push({ ...rest, t: rest.t.slice(0, lo) });
      // a heading left alone at the foot of a page goes over with what follows it
      const carry = lo === 0 && cur.length > 1 && cur[cur.length - 1].c ? cur.pop() : null;
      if (cur.length) pages.push(cur);
      cur = []; body.innerHTML = '';
      if (carry) { cur.push(carry); body.appendChild(mk(carry)); }
      if (lo >= rest.t.length) break;
      rest = { ...rest, t: rest.t.slice(lo), cont: true };
    }
  }
  if (cur.length) pages.push(cur);
  return pages;
}
export async function readerPages(src, title) {
  const el = $('reader'), body = el.querySelector('.rbody');
  el.querySelector('.rhead').textContent = title;
  show(el);
  const paras = parse(src);
  let pages = paginate(paras, body), p = 0, w = innerWidth, h = innerHeight;
  const draw = () => {
    body.innerHTML = '';
    for (const q of pages[p]) { const e = document.createElement('p'); if (q.c) e.className = 'c'; if (q.cont) e.classList.add('cont'); e.textContent = q.t; body.appendChild(e); }
    body.classList.remove('turn'); void body.offsetWidth; body.classList.add('turn');
    el.querySelector('.rnum').textContent = (p + 1) + ' / ' + pages.length;
    el.querySelector('.rprev').style.visibility = p ? 'visible' : 'hidden';
    el.querySelector('.rnext').textContent = p < pages.length - 1 ? '下一頁 ›' : '繼續 ›';
  };
  draw();
  await frame();
  for (;;) {
    // turned sideways or resized: the pages are laid out again, keeping the place
    if (innerWidth !== w || innerHeight !== h) {
      w = innerWidth; h = innerHeight;
      const at = pages.slice(0, p).reduce((n, pg) => n + pg.reduce((m, q) => m + q.t.length, 0), 0);
      pages = paginate(paras, body); let n = 0; p = 0;
      while (p < pages.length - 1 && n + pages[p].reduce((m, q) => m + q.t.length, 0) <= at) { n += pages[p].reduce((m, q) => m + q.t.length, 0); p++; }
      draw();
    }
    if (await takeRecap()) { el.hidden = false; document.body.classList.add('overlay'); el.querySelector('.rhead').textContent = title; draw(); taps = []; await frame(); continue; }
    const t = takeTap('reader');
    const next = input.pressed('a') || input.pressed('b') || input.pressed('down') || input.pressed('right') || (t && t.x >= 0.35);
    const prev = input.pressed('up') || input.pressed('left') || (t && t.x < 0.35);
    if (next) { sfx('cursor'); if (p === pages.length - 1) break; p++; draw(); }
    else if (prev && p > 0) { sfx('cursor'); p--; draw(); }
    await frame();
  }
  hide(el);
  return pages.length;
}

// ---------- talk ----------
export async function talkBox(name, faceCanvas, str, narr) {
  const el = $('talkbox'), nm = el.querySelector('.tname'), tx = el.querySelector('.ttext'), fc = el.querySelector('.tface');
  nm.textContent = name; nm.hidden = !name; el.classList.toggle('narr', !!narr);
  fc.hidden = !faceCanvas;
  if (faceCanvas) { const g = fc.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 48, 48); g.drawImage(faceCanvas, 0, 0, 48, 48); }
  place(el);
  show(el);
  let shown = 0;
  tx.textContent = '';
  el.classList.remove('done');
  await frame();
  const recapHere = async () => { el.hidden = true; await takeRecap(); el.hidden = false; document.body.classList.add('overlay'); taps = []; };
  while (shown < str.length) {
    if (recap.want) await recapHere();
    shown += clock.dt * 50;
    if (input.pressed('a') || input.pressed('b') || takeTap('talkbox')) shown = str.length;
    tx.textContent = str.slice(0, Math.floor(shown));
    if (Math.floor(shown) % 3 === 0) sfx('text');
    await frame();
  }
  tx.textContent = str; el.classList.add('done');
  await frame();
  for (;;) {
    if (recap.want) { await recapHere(); await frame(); continue; }
    if (input.pressed('a') || input.pressed('b') || takeTap('talkbox')) break;
    await frame();
  }
  sfx('cursor');
  hide(el);
}
// held upright, the talk sits under the picture where the pad was; sideways, over the bottom of the picture
function place(el) {
  const r = $('screen').getBoundingClientRect(), room = innerHeight - r.bottom;
  el.classList.toggle('below', room > 150);
  if (room > 150) el.style.top = Math.round(r.bottom + 10) + 'px'; else el.style.top = '';
}

// ---------- lists: menus, questions, the clues ----------
// options: [{ label, right?, desc?, disabled? }]; returns the index chosen, or -1 for back
// autoPick: the story mode answers by itself (the answer lit, then taken after a moment)
export async function listBox(options, { title = '', question = '', cancel = true, start = 0, onMove = null, autoPick = null, low = false } = {}) {
  const el = $('listbox');
  // low: at the foot of the screen, leaving the picture above it to be seen (the title)
  el.classList.toggle('low', low);
  el.querySelector('.lq').innerHTML = (title ? '<div class="lt">' + esc(title) + '</div>' : '') + (question ? '<div class="lqq">' + esc(question) + '</div>' : '');
  const ul = el.querySelector('.lopts');
  ul.innerHTML = options.map((o, i) => `<button data-i="${i}" class="${o.disabled ? 'dis' : ''}"><span class="ll">${esc(o.label)}</span>${o.right ? `<span class="lr">${esc(o.right)}</span>` : ''}${o.desc ? `<span class="ld">${esc(o.desc)}</span>` : ''}</button>`).join('');
  // a list that ends with its own way back needs no second one
  document.body.classList.add('listing');
  el.querySelector('.lback').hidden = !cancel || /^(返回|完成)$/.test((options[options.length - 1] || {}).label || '');
  show(el);
  let i = Math.min(start, options.length - 1);
  const mark = () => { [...ul.children].forEach((b, k) => b.classList.toggle('on', k === i)); ul.children[i].scrollIntoView({ block: 'nearest' }); if (onMove) onMove(i); };
  if (autoPick != null) i = autoPick;
  mark();
  await frame();
  let r = null;
  const t0 = clock.t;
  if (autoPick != null) el.querySelector('.lq').insertAdjacentHTML('beforeend', '<div class="lauto">劇情模式：自動選擇</div>');
  for (;;) {
    if (autoPick != null && clock.t - t0 > 1.3) { sfx('ok'); r = autoPick; break; }
    const t = takeTap('listbox');
    if (t) {
      const b = t.target.closest && t.target.closest('button');
      if (b && b.dataset.i !== undefined) { const k = +b.dataset.i; if (options[k].disabled) sfx('buzz'); else { i = k; mark(); sfx('ok'); r = k; break; } }
      else if (b && b.classList.contains('lback') && cancel) { sfx('cancel'); r = -1; break; }
    }
    if (input.repeat('down')) { i = (i + 1) % options.length; sfx('cursor'); mark(); }
    if (input.repeat('up')) { i = (i + options.length - 1) % options.length; sfx('cursor'); mark(); }
    if (input.pressed('a')) { if (options[i].disabled) sfx('buzz'); else { sfx('ok'); r = i; break; } }
    if (cancel && input.pressed('b')) { sfx('cancel'); r = -1; break; }
    await frame();
  }
  hide(el);
  if (!document.querySelector('#listbox:not([hidden])')) document.body.classList.remove('listing');
  return r;
}

// ---------- a note ----------
export async function noteBox(lines, col) {
  const el = $('notebox');
  el.innerHTML = lines.map((l, i) => `<div class="${i ? '' : 'nt'}" ${!i && col ? `style="color:${col}"` : ''}>${esc(l)}</div>`).join('');
  show(el);
  await frame();
  while (!input.pressed('a') && !input.pressed('b') && !takeTap('notebox')) await frame();
  sfx('ok');
  hide(el);
}
