// What the story's scenes are made of: the state carried through the game (S), reading a passage of the novel,
// clues and the notebook, deductions, fights told in choices, and the duel of minds at the end.
import { ctx, W, H, text, textW, windowBox, HAND } from './gfx.js';
import { input } from './input.js';
import { frame, clock, pushLayer, view } from './core.js';
import { sfx, playMusic } from './audio.js';
import { CLUES, PEOPLE, CASTS, CH_TITLES, TITLES } from './data.js';
import { novel, talk, menu, notice, choose, wrap, fade, faceOf, FAST, auto } from './ui.js';
import { world, enter, explore, place, makeActor } from './world.js';
import { TEXT1 } from './text1.js';
import { TEXT2 } from './text2.js';
import { TEXT3 } from './text3.js';
import { TEXTL1 } from './textL1.js';
import { TEXTL2 } from './textL2.js';
import { TEXTM1 } from './textM1.js';
import { TEXTM2 } from './textM2.js';
import { slotScreen } from './saves.js';
import { prefs, applyPrefs, readerPages, recap, tts, zhVoices, speak, stopSpeak, isMale, femaleVoice, recorded } from './dom.js';
import { SUMMARY } from './summary.js';

export const TEXT = { ...TEXT1, ...TEXT2, ...TEXT3, ...TEXTL1, ...TEXTL2, ...TEXTM1, ...TEXTM2 };
// the passages of the second book, 《三日之後》, are named with a leading L
// (and those of the third, 《長明燈》, with a leading M)
const PREFIX = { L: 'letters', M: 'lamp' };
export const bookOf = (id) => PREFIX[id[0]] || 'starcat';
// which chapter a passage belongs to, from its name (p_ the prologue, c1_ .. c8_, e_ the epilogue)
export const chapterOf = (id) => { const b = bookOf(id), k = b === 'starcat' ? id : id.slice(1); return k.startsWith('p_') ? 0 : k.startsWith('e_') ? TITLES[b].length - 1 : +k.slice(1, k.indexOf('_')); };
// the chapter titles of the book being read
export const titles = () => TITLES[S.book || 'starcat'];
const inBook = (id) => bookOf(id) === (S.book || 'starcat');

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
  await novel(TEXT[id], { title: TITLES[bookOf(id)][chapterOf(id)], id });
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
// want: the clue the story mode shows by itself
export async function pickClue(title, want = null) {
  const ids = S.clues;
  if (!ids.length) { await notice(['筆記', '還沒有記下任何線索。']); return null; }
  const i = await menu(ids.map((id) => ({ label: CLUES[id].name, desc: CLUES[id].text })), 8, 34, { w: 192, title }, { autoPick: prefs.auto && want && ids.includes(want) ? ids.indexOf(want) : null });
  return i < 0 ? null : ids[i];
}
// a question answered with a clue: tries until the right one is shown (a wrong one gets a nudge)
export async function deduce(q, answer, { hint = '再想想看……', right = null } = {}) {
  await say([['#', q]]);
  let misses = 0;
  for (;;) {
    auto.want = answer;
    const id = await pickClue('推理：' + q, answer);
    if (id === answer) { sfx('special'); if (right) await say(right); return; }
    sfx('buzz'); misses++;
    // after two misses the notebook says which page to look at
    await say([['shen', id ? '不對，和「' + CLUES[id].name + '」沒有關係。' + hint : hint], ...(misses >= 2 ? [['#', '（提示：翻翻筆記裡的「' + CLUES[answer].name + '」。）']] : [])]);
  }
}

// ---------- the notebook (C / the 筆記 button) ----------
export class LoadSignal { constructor(state) { this.state = state; } }
export async function notebook() {
  for (;;) {
    const i = await menu([{ label: '線索' }, { label: '人物' }, { label: '前情摘要' }, { label: '書冊（重讀小說）' }, { label: '存檔' }, { label: '讀取存檔' }, { label: '閱讀設定（字型、字級、劇情模式）' }, { label: '返回' }], W - 170, 8, { w: 160, title: titles()[S.ch] + (prefs.auto ? '　［劇情模式］' : '') });
    if (i < 0 || i === 7) return;
    if (i === 0) { if (S.clues.length) await pickClue('線索（' + S.clues.length + '）'); else await notice(['筆記', '還沒有記下任何線索。']); }
    if (i === 1) await peopleBook();
    if (i === 2) await summaryScreen();
    if (i === 3) await bookScreen();
    if (i === 4) { const snap = JSON.parse(JSON.stringify({ ...S, pos: world.player ? [world.id, world.player.x, world.player.y, world.player.dir] : null })); await slotScreen('save', snap); if (snap.slot) S.slot = snap.slot; }
    if (i === 6) await readingSettings();
    if (i === 5) { const s = await slotScreen('load'); if (s) throw new LoadSignal(s); }
  }
}
export async function peopleBook() {
  const who = CASTS[S.book || 'starcat'].filter((id) => id === 'shen' || F['met_' + id]);
  await menu(who.map((id) => ({ label: PEOPLE[id].name, desc: PEOPLE[id].about })), 8, 34, { w: 192, title: '人物' });
}
// the reading layer's face and size (kept for next time)
const SIZES = ['小', '中', '大', '特大'], RATES = [0.8, 1, 1.2, 1.4, 1.7];
export async function readingSettings() {
  let k = 0;
  for (;;) {
    const vs = zhVoices().sort((a, b) => (isMale(b) ? 1 : 0) - (isMale(a) ? 1 : 0)), cur = vs.find((v) => v.name === prefs.voice) || vs[0], vname = cur ? cur.name.replace(/^Microsoft /, '').replace(/ - Chinese.*$/, '') + (isMale(cur) ? '（男）' : '') : '裝置預設';
    const no = tts.supported ? '' : '（這個瀏覽器不支援朗讀）';
    k = await menu([{ label: '字型', right: prefs.face === 'serif' ? '明體（書本）' : '黑體（清晰）' }, { label: '字級', right: SIZES[prefs.size] }, { label: '劇情模式（電腦代玩）', right: prefs.auto ? '開' : '關', desc: '開啟後，走路、調查、推理、潛行和打鬥都由電腦代勞，你只要一頁一頁讀劇情。' },
      { label: '朗讀', right: prefs.tts ? '開' : '關', desc: '用裝置內建的語音，把書頁、對話和提示唸出來。' + no, disabled: !tts.supported },
      { label: '聽完自動翻頁', right: prefs.ttsAuto ? '開' : '關', desc: '唸完一頁、一句就自動往下。和劇情模式一起開，就是一本可以用聽的書。', disabled: !tts.supported },
      { label: '語速', right: RATES[Math.max(0, RATES.indexOf(prefs.rate || 1))] + ' 倍', disabled: !tts.supported },
      { label: '小說朗讀', right: prefs.human !== false ? '真人聲音' : '裝置語音', desc: recorded.manifest ? '真人聲音：用 BreezyVoice 錄好的旁白朗讀小說書頁（對話和提示仍用裝置語音）。' : '真人錄音還沒有放上來，目前用裝置語音。', disabled: !recorded.manifest },
      { label: '角色配音', right: prefs.cast !== false ? '開' : '關', desc: '對話裡的女性角色用女聲唸（裝置上有中文女聲時）。', disabled: !tts.supported },
      { label: '聲音', right: vname.length > 16 ? vname.slice(0, 15) + '…' : vname, desc: (vs.some((v) => /Natural|Online|Enhanced|Premium/i.test(v.name)) ? '已優先使用自然語音。' : '想要最自然的聲音：Windows 請用 Edge 瀏覽器開啟（雲哲 自然語音）；iPhone、iPad 可在「設定 → 輔助使用 → 朗讀內容 → 聲音」下載「增強音質」的中文語音。') + (vs.some(isMale) ? '預設用沉穩的男聲。' : '這台裝置沒有中文男聲，已把聲音調低、放慢（可在系統設定裡下載男聲，例如 Windows 的「志偉」、Apple 的「李牧」）。') + (vs.length > 1 ? '裝置上有 ' + vs.length + ' 種中文聲音，按一下換下一種。' : ''), disabled: !tts.supported || vs.length < 2 },
      { label: '完成' }], 0, 0, { title: '閱讀設定　天上的星星，每一顆都是一個太陽。', start: k });
    if (k < 0 || k === 9) { stopSpeak(); return; }
    if (k === 3) prefs.tts = !prefs.tts;
    if (k === 4) { prefs.ttsAuto = !prefs.ttsAuto; if (prefs.ttsAuto) prefs.tts = true; }
    if (k === 5) prefs.rate = RATES[(Math.max(0, RATES.indexOf(prefs.rate || 1)) + 1) % RATES.length];
    if (k === 6) prefs.human = prefs.human === false;
    if (k === 7) prefs.cast = prefs.cast === false;
    if (k === 8 && vs.length) { const i = Math.max(0, vs.indexOf(cur)); prefs.voice = vs[(i + 1) % vs.length].name; }
    applyPrefs();
    if (k >= 3 && k <= 8 && k !== 6 && prefs.tts) speak(k === 7 ? '「沈大哥，」小雨說，「這回又帶了什麼破爛來？」' : '天上的星星，每一顆都是一個太陽。我們看見的光，是很久很久以前出發的。', k === 7 ? 'f' : '');
    if (k === 0) prefs.face = prefs.face === 'serif' ? 'sans' : 'serif';
    if (k === 1) prefs.size = (prefs.size + 1) % SIZES.length;
    if (k === 2) prefs.auto = !prefs.auto;
    applyPrefs();
  }
}

// the story so far: a summary of every passage read, chapter by chapter
export async function summaryScreen() {
  const ids = Object.keys(TEXT).filter((id) => inBook(id) && S.read.includes(id) && SUMMARY[id]);
  if (!ids.length) { await notice(['前情摘要', '故事還沒開始呢。']); return; }
  let src = '', ch = -1;
  for (const id of ids) { if (chapterOf(id) !== ch) { ch = chapterOf(id); src += '\n\n＊' + titles()[ch] + '\n\n'; } src += SUMMARY[id] + '\n\n'; }
  if (FAST) await novel(src, { title: '前情摘要' }); else await readerPages(src, '前情摘要　（到目前為止）');
}

recap.show = () => summaryScreen();

// every passage read so far, by chapter, to read again
export async function bookScreen(all = false) {
  const ids = Object.keys(TEXT).filter((id) => inBook(id) && (all || S.read.includes(id)));
  if (!ids.length) { await notice(['書冊', '還沒有讀過任何一頁。']); return; }
  const chs = [...new Set(ids.map(chapterOf))];
  let c = 0;
  for (;;) {
    c = await menu(chs.map((n) => ({ label: titles()[n], right: ids.filter((id) => chapterOf(id) === n).length + ' 節' })), W / 2 - 120, 20, { w: 240, title: '書冊　' + (all ? '全書' : '已讀的章節'), start: Math.max(0, c) });
    if (c < 0) return;
    const list = ids.filter((id) => chapterOf(id) === chs[c]);
    for (const id of list) await novel(TEXT[id], { title: titles()[chs[c]], id });
  }
}

// ---------- a walk about, resumable from a save ----------
export async function walk(cfg) {
  if (S.pos) { cfg = { ...cfg, start: S.pos }; S.pos = null; }
  world.hooks.menu = notebook;
  world.hooks.auto = () => prefs.auto;
  await explore(cfg);
}

// ---------- fights told in choices ----------
// beats: [{ say: text, opts: [...], right: index, ok: text, bad: text }]; three blows and you go down (and try again)
export async function fight(beats, { hp = 3, lose = '眼前一黑，我重重地摔在地上……再來一次！', label = '氣力', music = 'battle' } = {}) {
  playMusic(music);
  for (;;) {
    let life = hp, dead = false;
    const off = pushLayer(() => { windowBox(8, 8, 96, 24); text(label, 16, 14, '#ffd0a0'); for (let i = 0; i < hp; i++) text(i < life ? '●' : '○', 52 + i * 14, 14, i < life ? '#ff7060' : '#605058'); });
    for (const b of beats) {
      await say([['#', b.say]]);
      auto.right = b.right;
      const k = await choose('怎麼辦？', b.opts, b.right);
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
        if (typeof r.answer === 'string') { await say([['#', '（用哪一條線索反駁牠？）']]); auto.want = r.answer; ok = (await pickClue('反駁', r.answer)) === r.answer; }
        else { auto.right = r.answer.right; ok = (await choose(r.answer.q, r.answer.choices, r.answer.right)) === r.answer.right; }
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
