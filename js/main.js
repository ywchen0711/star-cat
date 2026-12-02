// The whole game: the title, then the chapters one after another, a save offered at the end of each, and the
// book of the whole novel to read again once it has been read to the end.
import { ctx, W, H, text } from './gfx.js';
import { setupTouch } from './input.js';
import { start, frame, clock, pushLayer, view } from './core.js';
import { playMusic, stopMusic } from './audio.js';
import { menu, notice, fade, banner } from './ui.js';
import { world, enter } from './world.js';
import { drawCat } from './cat.js';
import { S, reset, LoadSignal, bookScreen, notebook, say, readingSettings, summaryScreen } from './script.js';
import { prefs, applyPrefs, speak, listening } from './dom.js';
import { TITLES, BOOKS } from './data.js';
import { CHAPTERS, blink } from './story.js';
import { CHAPTERS_L } from './storyL.js';
import { CHAPTERS_M } from './storyM.js';

// the books: each its chapters (story.js, storyL.js) and titles (data.js)
const CH = { starcat: CHAPTERS, letters: CHAPTERS_L, lamp: CHAPTERS_M };
const bookOfSave = (s) => (s && s.book) || 'starcat';
const chaptersOf = (s) => CH[bookOfSave(s)];
const titlesOf = (s) => TITLES[bookOfSave(s)];
import { initSaves, slotScreen, latest } from './saves.js';

setupTouch();
start();
await initSaves();
world.hooks = { say: (s) => say([['#', s]]), blink, menu: notebook };
window.S = S; window.world = world;
if (location.search.includes('bot')) { const ui = await import('./ui.js'), w = await import('./world.js'), d = await import('./data.js'); window.T = { ui, w, d }; while (!window.BOTREADY) await frame(); }

// the books read to the end (the whole of each can then be read from the title)
const DONE = (b) => 'starcat-finished' + (b === 'starcat' ? '' : '-' + b);
const finished = (b) => { try { return localStorage.getItem(DONE(b)) === '1'; } catch (e) { return false; } };

// ---------- the title: the town at night, the black cat on the lane ----------
async function title() {
  enter('town', { at: [13, 26, 'down'], actors: [], night: 0.78 });
  world.player.hidden = true;
  world.camOn = null;
  playMusic('title');
  const off = pushLayer(() => {
    world.camOn = { px: 700 + Math.sin(clock.t * 0.05) * 420, py: 30 * 32 };
    ctx.fillStyle = 'rgba(4,6,16,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 62); ctx.scale(3, 3); text('沈奇異聞錄', 0, -6, '#f4e8c8', { align: 'center', shadow: '#000000' }); ctx.restore();
    text('之一　星貓記　　之二　三日之後　　之三　長明燈', W / 2, 92, '#c8a868', { align: 'center' });
    const b = 0.6 + Math.sin(clock.t * 2) * 0.4; ctx.fillStyle = `rgba(200,236,255,${b})`; ctx.fillRect(W / 2 + 92, 34, 3, 3); ctx.fillRect(W / 2 + 90, 35, 7, 1); ctx.fillRect(W / 2 + 93, 31, 1, 9);
    drawCat(ctx, 'xuan', 2, 0, W / 2, 160, { sit: true });
    text('LPC 素材・CC-BY-SA 3.0（見 CREDITS）', W / 2, H - 16, '#605870', { align: 'center' });
  });
  await frame();
  const saved = latest();
  for (;;) {
    const opts = [{ label: '從頭開始', id: 'new' }];
    const more = saved && saved.ch < chaptersOf(saved).length;
    if (more) opts.push({ label: '繼續　' + BOOKS[bookOfSave(saved)].name + '　' + titlesOf(saved)[saved.ch].split('　')[0], id: 'go' });
    if (saved) opts.push({ label: '讀取存檔', id: 'load' });
    if (Object.keys(BOOKS).some(finished)) opts.push({ label: '閱讀全書', id: 'book' });
    opts.push({ label: '閱讀設定', id: 'prefs' });
    const i = await menu(opts, W / 2 - 75, 182, { w: 150, cancel: false, start: more ? 1 : 0, low: true });
    const id = opts[i].id;
    if (id === 'new') {
      const ids = Object.keys(BOOKS);
      const bi = await menu(ids.map((b) => ({ label: '《' + BOOKS[b].name + '》　' + BOOKS[b].sub, desc: BOOKS[b].desc })), 0, 0, { title: '要讀哪一本？' });
      if (bi < 0) continue;
      const k = await menu([{ label: '自己玩', desc: '自己走動、調查、推理，躲過巡夜，在打鬥中做選擇。' }, { label: '劇情模式（電腦代玩）', desc: '電腦幫你走路、調查、推理和打鬥，你只要一頁一頁讀劇情。隨時可以在「筆記 → 閱讀設定」切換。' },
        { label: '聽書模式（電腦代玩＋朗讀）', desc: '電腦代玩，書頁和對話全部唸出來，唸完自動往下——不用看螢幕，用聽的就好。語速和聲音可在「閱讀設定」調整。' }], 0, 0, { title: '要怎麼讀這個故事？' });
      if (k < 0) continue;
      prefs.auto = k >= 1; prefs.ttsAuto = k === 2; if (k === 2) prefs.tts = true; applyPrefs();
      off(); world.camOn = null; return { book: ids[bi] };
    }
    if (id === 'go') { off(); world.camOn = null; return await recap(saved); }
    if (id === 'load') { const s = await slotScreen('load'); if (s) { off(); world.camOn = null; return await recap(s); } }
    if (id === 'book') {
      const ids = Object.keys(BOOKS).filter(finished);
      const bi = ids.length > 1 ? await menu(ids.map((b) => ({ label: '《' + BOOKS[b].name + '》' })), 0, 0, { title: '閱讀全書' }) : 0;
      if (bi >= 0) { const keep = S.book; S.book = ids[bi]; await bookScreen(true); S.book = keep; }
    }
    if (id === 'prefs') await readingSettings();
  }
}

// taking up a saved game: the story so far, if wanted
async function recap(s) {
  if (!s.read || !s.read.length) return s;
  const k = await menu([{ label: '先看前情摘要' }, { label: '直接繼續' }], 0, 0, { title: '歡迎回來。' });
  if (k === 0) { reset(s); await summaryScreen(); }
  return s;
}

// ---------- playing the chapters ----------
async function play() {
  S.book = bookOfSave(S);
  const chapters = chaptersOf(S), names = titlesOf(S);
  document.body.classList.add('playing');
  for (; S.ch < chapters.length; S.ch++, S.step = 0) {
    const steps = chapters[S.ch];
    if (S.step === 0 && !S.pos) {
      view.scene = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
      const [a, b] = names[S.ch].split('　');
      const told = speak(names[S.ch].replace('　', '，'));
      await banner(b ? a : '', '#c8a868', b || a, 2.6);
      if (prefs.tts) await told;
    }
    for (; S.step < steps.length; S.step++) await steps[S.step]();
    S.pos = null;
    if (S.ch > 0 && S.ch < chapters.length - 1) {
      const want = await menu([{ label: '存檔', desc: '讀檔後從下一章開始。' }, { label: '繼續，不存檔' }], 0, 0, { title: names[S.ch] + '　完', start: 1, cancel: false }, { autoPick: prefs.auto && listening() ? 1 : null });
      const next = JSON.parse(JSON.stringify({ ...S, ch: S.ch + 1, step: 0, pos: null }));
      if (want === 0) await slotScreen('save', next);
      if (next.slot) S.slot = next.slot;
    }
  }
  document.body.classList.remove('playing');
  try { localStorage.setItem(DONE(S.book), '1'); } catch (e) { /* private mode */ }
  await credits();
}
async function credits() {
  stopMusic(2);
  const lines = ['《' + BOOKS[S.book].name + '》', '沈奇異聞錄', '', '原創小說與遊戲', '', '人物：Universal LPC Spritesheet', '地圖：LPC Tile Atlas 1 & 2', '音樂：Juhani Junkala 等（CC0 / CC-BY）', '字型：Cubic 11', '', '謝謝你讀到最後。', '', '標題畫面已開放「閱讀全書」。'];
  const t0 = clock.t;
  view.scene = () => { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H); lines.forEach((l, i) => text(l, W / 2, H + 20 + i * 22 - (clock.t - t0) * 24, i === 0 ? '#f4e8c8' : '#c8b898', { align: 'center' })); };
  playMusic('village');
  while (clock.t - t0 < 26) await frame();
  (await fade(true, 1))();
}

// ?ch=N&step=M starts there (testing)
const q = new URLSearchParams(location.search);
for (;;) {
  let st = q.has('ch') ? { ch: +q.get('ch'), step: +(q.get('step') || 0), book: q.get('book') || 'starcat' } : await title();
  for (;;) {
    reset(st);
    try { await play(); break; } catch (e) {
      if (e instanceof LoadSignal) { st = e.state; continue; }
      throw e;
    }
  }
  if (q.has('ch')) break;
}
