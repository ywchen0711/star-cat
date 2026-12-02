// The second book, 《三日之後》: its chapters as lists of steps, as in story.js (passages, walks with a plan for the story
// mode, deductions), with the boat into the fog, the sandbars of the bay and the rings of the anchor.
import { S, F, read, stage, say, clue, has, deduce, walk, fight, world } from './script.js';
import { actor, idle, place, removeActor } from './world.js';
import { ctx } from './gfx.js';
import { clock, pushLayer } from './core.js';
import { sfx, playMusic, stopMusic } from './audio.js';
import { choose } from './ui.js';
import { MAPS } from './maps.js';

const met = (...ids) => { for (const id of ids) F['met_' + id] = true; };
const once = async (flag, fn) => { if (F[flag]) return false; F[flag] = true; await fn(); return true; };
const townDay = (extra = []) => ({
  actors: [
    { id: 'woman', x: 18, y: 28, dir: 'down', talk: () => say([['woman', '沈大爺，溫家那丫頭的事您聽說了吧？在霧裡丟了三天，回來說只過了一個時辰……我看是撞了河神了。']]) },
    { id: 'child', x: 20, y: 14, dir: 'left', talk: () => say([['child', '沈大叔，我娘說回水灣有水鬼，霧一起來就會把人拖下去。是真的嗎？'], ['shen', '我正要去弄清楚。']]) },
    ...extra,
  ],
  spots: [
    { at: [5, 29], w: 4, fn: () => say([['#', '江水黃濁，慢慢地往東流去。往西望，北山的崖角黑沉沉的，崖底下就是回水灣。']]) },
    { at: [21, 13], fn: () => say([['#', '一口老井。我探頭往下看了看，井水黑沉沉的，映出一小片天。這口井，只通到地底下，不通到三天以前。']]) },
  ],
});

// ---------- 序章 ----------
const ch0 = [
  async () => { stage('shen', [5, 4, 'down']); playMusic('title'); await read('Lp_open'); },
];

// ---------- 第一章　我的筆跡 ----------
const ch1 = [
  async () => {
    playMusic('village');
    await say([['#', '（方向鍵走動，Z／Enter 調查與交談，C 打開筆記。左上角的「回顧」隨時可以看前情摘要。）']]);
    await walk({
      start: ['shen', 5, 5, 'left'],
      scenes: {
        shen: () => ({ spots: [
          { at: [1, 4], w: 4, h: 3, mark: true, fn: async (s) => { if (!has('l_letter')) { await read('L1_letter'); await clue('l_letter'); await clue('l_hand'); } else await say([['#', '那封信還壓在硯台底下。我又讀了一遍。字還是那些字。']]); s.done = true; } },
          { at: [8, 2], w: 2, h: 3, fn: () => say([['#', '床。昨夜我明明睡在這裡，一步也沒出過門。']]) },
        ] }),
        town: () => townDay(),
        tavern: () => ({ actors: [
          { id: 'zhou', x: 11, y: 4, dir: 'left', talk: async () => { met('zhou'); if (!has('l_zhou')) { await read('L1_zhou'); await clue('l_zhou'); } else await say([['zhou', '沈大爺，我老周打了四十年的更，從來沒看走眼過。']]); } },
          { id: 'wine', x: 6, y: 4, dir: 'down', talk: () => say([['wine', '老周？他天天在那個角落喝早酒，喝完回去睡到天黑。']]) },
        ] }),
      },
      locked: {},
      plan: [['spot', 1, 4], ['go', 'tavern'], ['talk', 'zhou']],
      done: () => has('l_letter') && has('l_zhou'),
    });
  },
  async () => {
    await deduce('塞進門縫的那封信，到底是誰送來的？', 'l_zhou', { hint: '有人親眼看見了送信的人。', right: [['shen', '老周看見的，是渾身濕透的我。送信來的，是我自己——三天之後的我。']] });
    stage('town', [25, 10, 'down']); await read('L1_end');
  },
];

// ---------- 第二章　阿蘅的鏡子 ----------
const ch2 = [
  async () => {
    await walk({
      start: ['town', 25, 10, 'down'],
      scenes: {
        town: () => townDay(),
        wen: () => ({
          actors: [
            { id: 'wen', x: 3, y: 6, dir: 'right', talk: async () => { met('wen'); if (!F.l_wen) { F.l_wen = true; await read('L2_wen'); await clue('l_vanish'); } else await say([['wen', '阿蘅那丫頭，從小就野。可是那回……那回她回來的時候，眼睛裡有一種我從來沒見過的東西。']]); } },
            { id: 'heng', x: 8, y: 5, dir: 'left', talk: async () => { met('heng'); if (!F.l_wen) return say([['heng', '……你是誰？找我爹嗎？']]); if (!F.l_heng) { F.l_heng = true; await read('L2_heng'); await clue('l_tower'); } else await say([['heng', '那個人說「不是你」的時候，好像很難過。']]); } },
          ],
          spots: [
            { at: [4, 3], w: 4, h: 3, mark: true, when: () => F.l_heng, fn: async (s) => { if (!has('l_mirror')) { await read('L2_mirror'); await clue('l_mirror'); } s.done = true; } },
            { at: [7, 1], w: 2, h: 2, fn: () => say([['#', '灶上煨著一鍋魚湯，香味飄了滿屋。']]) },
          ],
        }),
      },
      plan: [['go', 'wen'], ['talk', 'wen'], ['talk', 'heng'], ['spot', 4, 3]],
      done: () => has('l_mirror'),
    });
  },
  async () => { stage('curio', [6, 5, 'up'], [{ id: 'tan', x: 8, y: 5, dir: 'left' }, { id: 'xiaoyu', x: 5, y: 5, dir: 'right' }]); met('tan', 'xiaoyu'); await read('L2_end'); },
];

// ---------- 第三章　回水灣 ----------
const SHELVES = [
  { at: [1, 2], w: 4, id: 'l_fang', say: [['#', '災異志。我從最近的往回翻，翻到一百二十年前，停住了：'], ['#', '「九月，回水灣大霧。船家方大入霧中，三年不歸，家人已為之立塚。一日忽歸，自言『一夜耳』，容貌如故，鄉人駭之。」'], ['xiaoyu', '一夜……三年……跟阿蘅一樣，只是更長。']] },
  { at: [9, 2], w: 4, id: 'l_lu', say: [['#', '一本手抄的筆記，封皮上寫著《泊舟雜記》，作者陸放。翻到中間，有一段寫回水灣的：'], ['#', '「夜泊回水灣，遇霧，四顧無聲。霧中見塔，其色如銀，高不見頂。塔中有人，白衣，坐井畔，自言自千載之後來，候一人。問所候者誰，默然不答。」'], ['shen', '銀塔，白衣人，井。八十年前，陸放見過的，就是阿蘅見過的。']] },
];
const ch3 = [
  async () => {
    await say([['xiaoyu', '回水灣的舊事，架閣庫裡一定有。走吧，沈大哥！'], ['#', '（小雨跟著你一起行動。）']]);
    await walk({
      start: ['town', 17, 10, 'down'], follow: ['xiaoyu'],
      scenes: {
        town: () => townDay(),
        archive: () => ({
          actors: [{ id: 'lu', x: 9, y: 5, dir: 'left', talk: async () => { met('lu'); if (!F.l_lu) { F.l_lu = true; await read('L3_lu'); } else await say([['lu', '慢慢找。回水灣的事，邪門得很。']]); } }],
          spots: SHELVES.map((sh) => ({ at: sh.at, w: sh.w, mark: true, when: () => F.l_lu, fn: async (s) => { if (!has(sh.id)) { await say(sh.say); await clue(sh.id); } s.done = true; } })),
        }),
        temple: () => ({
          actors: [{ id: 'huang', x: 12, y: 6, dir: 'left', talk: async () => {
            met('huang');
            if (has('l_cycle')) return say([['huang', '九月十七的夜裡，千萬別往回水灣去。']]);
            await say([['huang', '回水灣的霧？老朽小時候聽師父說過。那霧六十年才起一回，準得像潮水。'], ['huang', '上一回是六十年前的九月，再上一回，是一百二十年前的九月。老輩人傳下來的話：霧總是在九月十七的夜裡起，到十八的傍晚散。'], ['shen', '六十年一回……今年正好是第六十年。']]);
            await clue('l_cycle');
          } }],
        }),
      },
      plan: [['go', 'archive'], ['talk', 'lu'], ['spot', 1, 2], ['spot', 9, 2], ['go', 'temple'], ['talk', 'huang']],
      done: () => has('l_fang') && has('l_lu') && has('l_cycle'),
    });
    await deduce('阿蘅的三天、方大的三年，說明霧裡發生了什麼？', 'l_fang', { hint: '有人在霧裡待得更久，回來時岸上過得更多。', right: [['shen', '霧裡的時間走得很慢。阿蘅待了一個時辰，岸上過了三天；方大待了一夜，岸上過了三年。'], ['xiaoyu', '那霧裡那座塔……那個人，在裡面待了多久？']] });
  },
  async () => { stage('town', [37, 25, 'down'], [{ id: 'xiaoyu', x: 36, y: 25, dir: 'down' }], { night: 0.55 }); await read('L3_end'); },
];

// ---------- 第四章　霧夜行舟 ----------
// whirls of slow time on the sandbars: stepped on, they throw you back to where you landed
const WHIRLS = [[5, 14], [4, 7], [21, 18], [8, 8], [19, 9], [16, 10]];
let ripples = 0;
MAPS.bay.over = (g, ox, oy) => {
  ripples += clock.dt;
  for (const [x, y] of WHIRLS) {
    const cx = x * 32 + ox + 16, cy = y * 32 + oy + 16;
    for (let k = 0; k < 3; k++) { const r = ((ripples * 10 + k * 5) % 15) + 2; g.strokeStyle = `rgba(190,220,255,${0.8 - r / 18})`; g.beginPath(); g.ellipse(cx, cy, r, r * 0.55, 0, 0, Math.PI * 2); g.stroke(); }
  }
};
const ch4 = [
  async () => { stage('town', [21, 26, 'down'], [{ id: 'xiaoyu', x: 22, y: 26, dir: 'left' }], { night: 0.35 }); stopMusic(0.5); await read('L4_open'); },
  async () => {
    await walk({
      start: ['town', 21, 26, 'down'], music: 'danger',
      scenes: {
        town: () => ({ night: 0.7, actors: [{ id: 'wen', x: 31, y: 30, dir: 'up', lantern: true, talk: async () => { await say([['wen', '沈大爺，都準備好了。上船吧。'], ['#', '我回頭望了一眼柳巷。碼頭上空空的，小雨不在。我鬆了一口氣，跨上了船。']]); F.l_board = true; } }],
          locked: { shen: '現在不是回家的時候。', wen: '阿蘅被溫老爹鎖在家裡了。', curio: '博古齋打烊了。', tavern: '酒肆打烊了。', archive: '縣衙關門了。', temple: '廟門關著。', jinfu: '金府的大門緊閉。', shop: '賀記關門了。', hill: '今晚要去的是回水灣，不是北山。' } }),
      },
      plan: [['talk', 'wen']],
      done: () => F.l_board,
    });
  },
  async () => {
    stage('bay', [14, 22, 'up'], [{ id: 'wen', x: 14, y: 23, dir: 'up' }]);
    await read('L4_fog');
    await fight([
      { say: '霧裡什麼也聽不見。船身忽然一歪，像是被什麼東西從底下拉住了——船頭前面，水面上浮起一個個銀色的漩渦，一圈一圈，慢得不像水。', opts: ['叫溫老爹往漩渦裡衝', '用竹篙撐開漩渦邊上的水', '大家趴下別動'], right: 1, ok: '我抄起竹篙，撐在漩渦的邊上，把船頭一點一點地推開。竹篙碰到銀色的水，像是插進了一團膠裡，拔出來時慢慢地滴著水，每一滴都落得極慢。', bad: '船頭擦過漩渦的邊緣，一陣說不出的暈眩湧上來，我覺得自己的手抬起來，花了很久很久才放下。' },
      { say: '小雨忽然抓住我的手臂，指著右邊。霧裡有一個人影，站在水面上，向我們招手。那是阿蘅——可是阿蘅明明被鎖在家裡。', opts: ['划過去接她', '別理它，照著原來的方向走', '大聲喊她的名字'], right: 1, ok: '「那不是阿蘅，」我說，「是霧裡慢下來的影子。」我想起阿蘅說過，霧裡的光走得很慢——那也許是一個月前的阿蘅，還沒有走出霧去。溫老爹咬著牙，把船頭轉了回來。', bad: '船往那人影划去，可是不管怎麼划，人影都在同樣遠的地方。等我們回過神來，已經偏離了很遠。' },
      { say: '前面的霧裡，隱隱透出一片銀光。可是船底下傳來咯咯的聲響——水變淺了，到處都是暗沙。', opts: ['靠岸，下船走沙洲', '加快速度衝過去', '退回去等霧散'], right: 0, ok: '「下船，」我說，「船過不去了，走沙洲。」溫老爹留下守船。我和小雨跳上了那片從來沒有人見過的沙洲。', bad: '船底狠狠地擦在暗沙上，船身一震，小雨差點跌進水裡。' },
    ], { label: '心神', music: 'danger', lose: '我在霧裡完全迷失了方向，船在原地打著轉……不，再試一次。' });
    await say([['#', '（霧裡只看得見身邊一小片。沿著沙洲往北走，找到那座塔。小心沙洲上銀色的漩渦。）']]);
  },
  async () => {
    await walk({
      start: ['bay', 14, 21, 'up'], follow: ['xiaoyu'], music: 'danger',
      scenes: {
        bay: () => ({ spots: WHIRLS.map(([x, y]) => ({ at: [x, y], step: true, avoid: true, fn: async () => {
          sfx('warp');
          await say([['#', '腳下的沙子忽然泛起銀光，周圍的一切慢了下來，又猛地一快——等我回過神來，我們又站在剛上岸的地方。小雨的臉色發白：「沈大哥，我們剛才……走了多久？」']]);
          world.go('bay', [14, 21, 'up']);
        } })) }),
        tower: () => ({}),
      },
      plan: [['go', 'tower']],
      done: () => world.id === 'tower',
    });
  },
  async () => { stage('tower', [7, 8, 'up'], [{ id: 'xiaoyu', x: 6, y: 9, dir: 'up' }, { id: 'sichen', x: 4, y: 6, dir: 'right' }]); playMusic('sad'); await read('L4_tower'); },
];

// ---------- the tower: the silver pillar, its three rings, and the light of the anchor's heart ----------
let ringsLit = false;
MAPS.tower.over = (g, ox, oy) => {
  const cx = 7 * 32 + 16 + ox, base = 5 * 32 + oy - 4, t = clock.t;
  // the pillar
  const grd = g.createLinearGradient(cx - 18, 0, cx + 18, 0);
  grd.addColorStop(0, '#8a94a8'); grd.addColorStop(0.45, '#f4f8ff'); grd.addColorStop(1, '#7a8498');
  g.fillStyle = grd; g.fillRect(cx - 16, oy - 40, 32, base - oy + 40);
  g.fillStyle = `rgba(200,230,255,${0.15 + Math.sin(t * 2) * 0.05 + (ringsLit ? 0.25 : 0)})`; g.fillRect(cx - 28, oy - 40, 56, base - oy + 40);
  // the three rings round its foot
  for (let k = 0; k < 3; k++) {
    const rx = 44 - k * 10, ry = 12 - k * 2.5, y = base - k * 9;
    g.strokeStyle = ringsLit ? '#c8f4ff' : ['#b8a070', '#c8b080', '#d8c090'][k]; g.lineWidth = 3;
    g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
    const a = t * (0.6 + k * 0.3) * (k % 2 ? -1 : 1); g.fillStyle = '#ffffff'; g.fillRect(cx + Math.cos(a) * rx - 2, y + Math.sin(a) * ry - 2, 4, 4);
  }
  g.lineWidth = 1;
  // the mirror back in its place
  if (F.l_mirrorBack) { g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(cx, base - 40, 7, 0, Math.PI * 2); g.fill(); }
  // the way to the heart of the anchor, and Xiaoyu held still in its light
  const dx = 11 * 32 + ox, dy = 1 * 32 + oy;
  g.fillStyle = `rgba(210,235,255,${0.35 + Math.sin(t * 3) * 0.1})`; g.fillRect(dx, dy, 32, 32);
  if (F.l_frozen && !F.l_thawed) { const x = actor('xiaoyu'); if (x) { g.fillStyle = 'rgba(220,240,255,0.35)'; g.fillRect(x.px + ox + 2, x.py + oy - 30, 28, 62); } }
};

// ---------- 第五章　司辰 ----------
const TOPICS = [
  { label: '你是誰？從哪裡來？', id: 'L5_q_who' },
  { label: '這座塔是什麼？霧又是什麼？', id: 'L5_q_tower' },
  { label: '這面鏡子是什麼？', id: 'L5_q_mirror' },
  { label: '這口井是什麼？', id: 'L5_q_well', clue: 'l_well' },
];
const ch5 = [
  async () => { stage('tower', [6, 6, 'right'], [{ id: 'xiaoyu', x: 6, y: 8, dir: 'up' }, { id: 'sichen', x: 4, y: 6, dir: 'right' }]); met('sichen'); playMusic('sad'); await read('L5_sichen'); },
  async () => {
    for (;;) {
      const left = TOPICS.filter((t) => !S.read.includes(t.id));
      if (!left.length) break;
      const k = await choose('我想問司辰……', left.map((t) => t.label), 0);
      await read(left[k].id);
      if (left[k].clue) await clue(left[k].clue);
    }
  },
  async () => {
    stage('tower', [6, 6, 'right'], [{ id: 'xiaoyu', x: 11, y: 2, dir: 'up', anim: 'walk', frame: 3 }, { id: 'sichen', x: 4, y: 6, dir: 'right' }]);
    F.l_frozen = true; sfx('rift');
    await read('L5_slip');
  },
];

// ---------- 第六章　一封信的重量 ----------
const LETTERS = [
  { text: '「十七日夜裡，無論如何，別讓小雨上溫家的船。還有，那面鏡子，不要碰。」——和我收到的一模一樣' },
  { text: '「別去回水灣。什麼都別管。」', why: '如果三天之前的我收到這句話，他就不會去溫家，不會查舊檔，也不會上船。沒有人把鏡子送回來，錨修不好，霧會吞掉整座城——而小雨，她會一個人想辦法來。不行。' },
  { text: '「小雨會躲在船艙的油布底下，把她揪出來，鎖在家裡。」', why: '把她揪出來？她會偷偷搭別的船，一個人進霧裡來，而那時候我不在她身邊。我太了解她了。不行。' },
  { text: '什麼也不寫。', why: '不寫，三天之前的我就不會收到信。他不會去找溫家，不會知道回水灣，十七日夜裡，他還在床上睡覺。不行。' },
];
const ch6 = [
  async () => { stage('tower', [3, 6, 'right'], [{ id: 'xiaoyu', x: 11, y: 2, dir: 'up', frame: 3 }, { id: 'sichen', x: 6, y: 6, dir: 'left' }]); await read('L6_choice'); },
  async () => {
    await say([['#', '司辰遞給我一張竹紙，一支筆。我在井邊坐下。'], ['shen', '我該在信上寫什麼？']]);
    for (;;) {
      const k = await choose('我該在信上寫什麼？', LETTERS.map((l) => l.text), 0);
      if (k === 0) break;
      sfx('buzz');
      await say([['shen', LETTERS[k].why]]);
    }
    await read('L6_letter');
  },
];

// ---------- 第七章　錨 ----------
const RINGS = ['外環（來處）', '中環（此刻）', '內環（去處）'], MARKS = ['三日前', '此刻', '三日後'], RIGHT = [2, 1, 0];
const ch7 = [
  async () => { stage('tower', [7, 6, 'up'], [{ id: 'xiaoyu', x: 11, y: 2, dir: 'up', frame: 3 }, { id: 'sichen', x: 9, y: 6, dir: 'left' }]); F.l_mirrorBack = true; await read('L7_rings'); await clue('l_anchor'); },
  async () => {
    await walk({
      start: ['tower', 7, 6, 'up'],
      scenes: {
        tower: () => ({
          actors: [
            { id: 'xiaoyu', x: 11, y: 2, dir: 'up', frame: 3, talk: () => say([['#', '小雨停在銀光裡，頭髮飄在半空中。我不敢走得太近。']]), keepDir: true, turn: false },
            { id: 'sichen', x: 9, y: 6, dir: 'left', talk: () => say([['sichen', '來處、此刻、去處。想一想，你手裡那封信，是從哪裡來的，又要到哪裡去。']]) },
          ],
          spots: [
            { at: [6, 3], w: 3, h: 2, mark: true, fn: async (s) => {
              const pick = [];
              for (let r = 0; r < 3; r++) pick.push(await choose('把' + RINGS[r] + '轉到哪一個記號？', MARKS, RIGHT[r]));
              if (pick.every((v, r) => v === RIGHT[r])) { sfx('holy'); ringsLit = true; F.l_rings = true; s.done = true; return; }
              sfx('buzz');
              await say([['#', '三個環轉了半圈，又慢慢地轉了回去。銀柱的光暗了一下。'], ['sichen', '不對。錨的「來處」，是信來的地方；「去處」，是信要去的地方。'], ['shen', '（信是從哪一天來的？它又要被送到哪一天去？）']]);
            } },
            { at: [3, 7], fn: () => say([['#', '井口不大，井裡沒有水，只有一圈一圈緩緩旋轉的銀光，看久了，會覺得自己也在跟著轉。']]) },
          ],
        }),
      },
      plan: [['spot', 6, 3]],
      done: () => F.l_rings,
    });
  },
  async () => {
    stopMusic(0.5); sfx('rift');
    const t0 = clock.t;
    const off = pushLayer(() => { const k = Math.min(1, (clock.t - t0) / 1.6); ctx.fillStyle = `rgba(230,244,255,${k * 0.85})`; ctx.fillRect(0, 0, 480, 320); });
    await idle(1.8); off();
    F.l_thawed = true; removeActor('sichen');
    playMusic('sad');
    await read('L7_end');
  },
];

// ---------- 尾聲 ----------
const ch8 = [
  async () => { stage('town', [21, 26, 'down'], [{ id: 'xiaoyu', x: 20, y: 26, dir: 'right' }], { night: 0.25 }); playMusic('village'); await read('Le_end'); },
];

export const CHAPTERS_L = [ch0, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8];
