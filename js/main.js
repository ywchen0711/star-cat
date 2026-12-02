// The whole game: the title, then the chapters one after another, a save offered at the end of each, and the
// book of the whole novel to read again once it has been read to the end.
import { ctx, W, H, text } from './gfx.js';
import { setupTouch } from './input.js';
import { start, frame, clock, pushLayer, view } from './core.js';
import { playMusic, stopMusic } from './audio.js';
import { menu, notice, fade, banner } from './ui.js';
import { world, enter } from './world.js';
import { drawCat } from './cat.js';
import { S, reset, LoadSignal, bookScreen, notebook, say, readingSettings } from './script.js';
import { CH_TITLES } from './data.js';
import { CHAPTERS, blink } from './story.js';
import { initSaves, slotScreen, latest } from './saves.js';

setupTouch();
start();
await initSaves();
world.hooks = { say: (s) => say([['#', s]]), blink, menu: notebook };
window.S = S; window.world = world;
if (location.search.includes('bot')) { const ui = await import('./ui.js'), w = await import('./world.js'), d = await import('./data.js'); window.T = { ui, w, d }; while (!window.BOTREADY) await frame(); }

const DONE = 'starcat-finished';
const finished = () => { try { return localStorage.getItem(DONE) === '1'; } catch (e) { return false; } };

// ---------- the title: the town at night, the black cat on the lane ----------
async function title() {
  enter('town', { at: [13, 26, 'down'], actors: [], night: 0.78 });
  world.player.hidden = true;
  world.camOn = null;
  playMusic('title');
  const off = pushLayer(() => {
    world.camOn = { px: 700 + Math.sin(clock.t * 0.05) * 420, py: 30 * 32 };
    ctx.fillStyle = 'rgba(4,6,16,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 62); ctx.scale(3, 3); text('星貓記', 0, -6, '#f4e8c8', { align: 'center', shadow: '#000000' }); ctx.restore();
    text('沈奇異聞錄', W / 2, 92, '#c8a868', { align: 'center' });
    const b = 0.6 + Math.sin(clock.t * 2) * 0.4; ctx.fillStyle = `rgba(200,236,255,${b})`; ctx.fillRect(W / 2 + 62, 34, 3, 3); ctx.fillRect(W / 2 + 60, 35, 7, 1); ctx.fillRect(W / 2 + 63, 31, 1, 9);
    drawCat(ctx, 'xuan', 2, 0, W / 2, 160, { sit: true });
    text('LPC 素材・CC-BY-SA 3.0（見 CREDITS）', W / 2, H - 16, '#605870', { align: 'center' });
  });
  await frame();
  const saved = latest();
  for (;;) {
    const opts = [{ label: '從頭開始', id: 'new' }];
    if (saved && saved.ch < CHAPTERS.length) opts.push({ label: '繼續　' + CH_TITLES[saved.ch].split('　')[0], id: 'go' });
    if (saved) opts.push({ label: '讀取存檔', id: 'load' });
    if (finished()) opts.push({ label: '閱讀全書', id: 'book' });
    opts.push({ label: '閱讀設定', id: 'prefs' });
    const i = await menu(opts, W / 2 - 75, 182, { w: 150, cancel: false, start: saved && saved.ch < CHAPTERS.length ? 1 : 0 });
    const id = opts[i].id;
    if (id === 'new') { off(); world.camOn = null; return {}; }
    if (id === 'go') { off(); world.camOn = null; return saved; }
    if (id === 'load') { const s = await slotScreen('load'); if (s) { off(); world.camOn = null; return s; } }
    if (id === 'book') await bookScreen(true);
    if (id === 'prefs') await readingSettings();
  }
}

// ---------- playing the chapters ----------
async function play() {
  for (; S.ch < CHAPTERS.length; S.ch++, S.step = 0) {
    const steps = CHAPTERS[S.ch];
    if (S.step === 0 && !S.pos) {
      view.scene = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
      const [a, b] = CH_TITLES[S.ch].split('　');
      await banner(b ? a : '', '#c8a868', b || a, 2.6);
    }
    for (; S.step < steps.length; S.step++) await steps[S.step]();
    S.pos = null;
    if (S.ch > 0 && S.ch < CHAPTERS.length - 1) {
      await notice([CH_TITLES[S.ch] + '　完', '要存檔嗎？（讀檔後從下一章開始）']);
      const next = JSON.parse(JSON.stringify({ ...S, ch: S.ch + 1, step: 0, pos: null }));
      await slotScreen('save', next);
      if (next.slot) S.slot = next.slot;
    }
  }
  try { localStorage.setItem(DONE, '1'); } catch (e) { /* private mode */ }
  await credits();
}
async function credits() {
  stopMusic(2);
  const lines = ['星貓記', '沈奇異聞錄', '', '原創小說與遊戲', '', '人物：Universal LPC Spritesheet', '地圖：LPC Tile Atlas 1 & 2', '音樂：Juhani Junkala 等（CC0 / CC-BY）', '字型：Cubic 11', '', '謝謝你讀到最後。', '', '標題畫面已開放「閱讀全書」。'];
  const t0 = clock.t;
  view.scene = () => { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H); lines.forEach((l, i) => text(l, W / 2, H + 20 + i * 22 - (clock.t - t0) * 24, i === 0 ? '#f4e8c8' : '#c8b898', { align: 'center' })); };
  playMusic('village');
  while (clock.t - t0 < 26) await frame();
  (await fade(true, 1))();
}

// ?ch=N&step=M starts there (testing)
const q = new URLSearchParams(location.search);
for (;;) {
  let st = q.has('ch') ? { ch: +q.get('ch'), step: +(q.get('step') || 0) } : await title();
  for (;;) {
    reset(st);
    try { await play(); break; } catch (e) {
      if (e instanceof LoadSignal) { st = e.state; continue; }
      throw e;
    }
  }
  if (q.has('ch')) break;
}
