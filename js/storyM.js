// The third book, 《長明燈》: its chapters as lists of steps, as in story.js (passages, walks with a plan for the story
// mode, deductions), with the cold lamp on the stele, the trap stones and the robbers in the tomb, and the sunrise.
import { S, F, read, stage, say, clue, has, deduce, walk, fight, world, place } from './script.js';
import { clock } from './core.js';
import { sfx, playMusic, stopMusic } from './audio.js';
import { choose } from './ui.js';
import { MAPS } from './maps.js';

const met = (...ids) => { for (const id of ids) F['met_' + id] = true; };
const townDay = (extra = []) => ({
  actors: [
    { id: 'woman', x: 18, y: 28, dir: 'down', talk: () => say([['woman', '聽說了沒？北山東坡的墳地裡爬出一個人來，懷裡抱著一盞鬼火！哎喲，我這幾天晚上都不敢出門。']]) },
    { id: 'child', x: 20, y: 14, dir: 'left', talk: () => say([['child', '沈大叔，盜墓的人是不是都會變成殭屍？'], ['shen', '不會。不過有的會變成好人。']]) },
    ...extra,
  ],
  spots: [{ at: [21, 13], fn: () => say([['#', '一口老井。井沿上結了一圈薄冰。今年冬天，冷得特別早。']]) }],
});
const robber = (x, y, patrol, speed = 1.8) => ({ id: 'robber', look: 'thug', x, y, patrol, lantern: true, speed, range: 4, talk: () => say([['thug', '誰？']]) });

// ---------- 序章 ----------
const ch0 = [
  async () => { stage('town', [17, 27, 'down'], [], { night: 0.5 }); playMusic('title'); await read('Mp_open'); },
];

// ---------- 第一章　從地底爬出來的人 ----------
const ch1 = [
  async () => { stage('shen', [5, 4, 'down'], [{ id: 'xiaoyu', x: 5, y: 6, dir: 'up' }]); met('xiaoyu'); playMusic('village'); await read('M1_temple'); },
  async () => {
    await say([['#', '（方向鍵走動，Z／Enter 調查與交談，C 打開筆記。左上角的「回顧」隨時可以看前情摘要。）']]);
    await walk({
      start: ['temple', 7, 9, 'up'], follow: ['xiaoyu'],
      scenes: {
        temple: () => ({
          actors: [
            { id: 'xiaoliu', x: 10, y: 7, dir: 'left', talk: async () => { met('xiaoliu'); if (!has('m_lamp')) { await read('M1_lamp'); await clue('m_lamp'); await clue('m_frost'); await clue('m_words'); } else await say([['xiaoliu', '……燈沒有滅……']]); } },
            { id: 'huang', x: 12, y: 6, dir: 'left', talk: () => { met('huang'); return say([['huang', '這孩子從抬進來就沒鬆過手。那盞燈……老朽在廟裡五十年，沒見過不燙手的火。'], ['huang', '他手上那些凍傷，倒像是在冰窖裡關了好幾天。']]); } },
          ],
          spots: [{ at: [12, 9], fn: () => say([['#', '那塊古碑上的字，我早就讀熟了。九百年前的天火，客星……那是另一個故事了。']]) }],
        }),
        town: () => townDay(),
      },
      plan: [['talk', 'xiaoliu']],
      done: () => has('m_words'),
    });
  },
  async () => {
    await deduce('小六手上那樣重的凍傷，是怎麼來的？', 'm_lamp', { hint: '他從墓裡帶出來的那樣東西，摸起來是什麼感覺？', right: [['shen', '那盞燈的火是冷的。一盞燒了兩千年的冷火——它照著的那座墓，一定冷得像冰窖。']] });
    stage('town', [37, 25, 'down'], [{ id: 'xiaoyu', x: 36, y: 25, dir: 'right' }]); await read('M1_end');
  },
];

// ---------- 第二章　鬼手老蔡 ----------
const ch2 = [
  async () => {
    await walk({
      start: ['town', 37, 24, 'down'], follow: ['xiaoyu'],
      scenes: {
        town: () => townDay(),
        tavern: () => ({ actors: [
          { id: 'cai', x: 9, y: 6, dir: 'left', talk: async () => { met('cai', 'husan'); if (!has('m_coffin')) { await read('M2_cai'); await clue('m_coffin'); await read('M2_end'); await clue('m_hu'); } else await say([['cai', '我蔡鬼手的事，不用沈大爺操心。']]); } },
          { id: 'wine', x: 6, y: 4, dir: 'down', talk: () => say([['wine', '蔡鬼手？二樓雅座……我們這兒沒有二樓，他就坐在最裡頭那張桌子，喝得跟沒有明天似的。']]) },
        ] }),
      },
      plan: [['go', 'tavern'], ['talk', 'cai']],
      done: () => has('m_hu'),
    });
  },
];

// ---------- 第三章　守陵人 ----------
const SHELVES = [
  { at: [1, 2], w: 4, id: 'm_record', say: [['#', '最早的那部地誌，紙已經脆得一碰就掉渣。北山那一卷，只有一行提到東坡：'], ['#', '「北山東坡有陵，不封不樹，立碑無字，不知葬者何人。有鍾氏世守之。」'], ['shen', '不知葬者何人……可是鍾家知道。']] },
  { at: [9, 2], w: 4, id: 'm_sun', say: [['#', '一本前朝道士孫頤的遊記，記他走遍臨江山水的見聞。東坡那一頁，有一句話被人用硃筆圈了起來：'], ['#', '「夜宿東坡，見碑上微光如字，以燭照之，則滅。」'], ['xiaoyu', '用蠟燭照，字就不見了？']] },
];
const ch3 = [
  async () => {
    await walk({
      start: ['town', 25, 10, 'down'], follow: ['xiaoyu'],
      scenes: {
        town: () => townDay(),
        archive: () => ({
          actors: [{ id: 'lu', x: 9, y: 5, dir: 'left', talk: async () => { met('lu'); if (!F.m_lu) { F.m_lu = true; await read('M3_lu'); } else await say([['lu', '無名陵的事……您可別說是我給您查的。']]); } }],
          spots: SHELVES.map((sh) => ({ at: sh.at, w: sh.w, mark: true, when: () => F.m_lu, fn: async (s) => { if (!has(sh.id)) { await say(sh.say); await clue(sh.id); } s.done = true; } })),
        }),
        slope: () => ({
          actors: [{ id: 'zhongpo', x: 6, y: 7, dir: 'down', talk: async () => { met('zhongpo'); if (!has('m_vow')) { await read('M3_zhong'); await clue('m_vow'); } else await say([['zhongpo', '碑上有字之日，就是公主醒來之時。兩千年了，一個字都沒有。']]); } }],
          spots: [{ at: [11, 3], fn: () => say([['#', '一人多高的青黑色石碑，打磨得極光滑。正面、背面、兩側，一個字都沒有。湊近了看，碑面上有一些頭髮絲一樣細的紋路。']]) }],
        }),
      },
      plan: [['go', 'archive'], ['talk', 'lu'], ['spot', 1, 2], ['spot', 9, 2], ['go', 'slope'], ['talk', 'zhongpo']],
      done: () => has('m_record') && has('m_sun') && has('m_vow'),
    });
    await deduce('無字碑上的字，要怎樣才看得見？', 'm_lamp', { hint: '孫頤說，用燭火照，字就滅了。燭火是熱的。', right: [['shen', '燭火是熱的，所以字一照就滅。可是小六那盞燈，是冷的光。'], ['xiaoyu', '從墓裡帶出來的燈，照墓上的碑……']] });
  },
  async () => { stage('slope', [12, 4, 'up'], [{ id: 'xiaoyu', x: 11, y: 4, dir: 'up' }], { night: 0.45 }); await read('M3_end'); },
];

// ---------- 第四章　無字碑 ----------
const ch4 = [
  async () => { stage('slope', [12, 4, 'up'], [{ id: 'xiaoyu', x: 13, y: 4, dir: 'up' }, { id: 'cai', x: 16, y: 6, dir: 'up', lantern: true }, { id: 'thug', x: 17, y: 6, dir: 'up', lantern: true }]); world.night = 0.75; stopMusic(0.5); await read('M4_open'); },
  async () => {
    await walk({
      start: ['slope', 12, 4, 'up'], follow: ['xiaoyu'], music: 'danger',
      scenes: { slope: () => ({ night: 0.75,
        actors: [{ id: 'cai', x: 16, y: 6, dir: 'up', lantern: true, talk: () => say([['#', '蔡鬼手背對著我們，正在盜洞口指揮手下。現在不是跟他打照面的時候。']]) }],
        spots: [{ at: [11, 3], mark: true, fn: async (s) => {
          const k = await choose('拿什麼照碑？', ['小六的長明燈', '鍾婆婆給的油燈', '手裡的火摺子'], 0);
          if (k !== 0) { sfx('buzz'); return say([['#', '暖黃的火光照上碑面，細紋裡似乎閃了一下，又立刻暗了下去。'], ['shen', '孫頤說得對，熱的火照不出字。']]); }
          MAPS.slope.steleLit = true; sfx('holy');
          await read('M4_stele'); await clue('m_stele');
          MAPS.slope.steleLit = false; s.done = true; F.m_stele = true;
        } }],
        locked: { town: '蔡鬼手已經到了，不能走。' } }) },
      plan: [['spot', 11, 3]],
      done: () => F.m_stele,
    });
    stage('slope', [12, 4, 'down'], [{ id: 'xiaoyu', x: 13, y: 4, dir: 'left' }, { id: 'zhongpo', x: 12, y: 6, dir: 'up', lantern: true }], { night: 0.7 });
    met('zhongpo');
    await read('M4_end'); await clue('m_path');
  },
];

// ---------- 第五章　入陵 ----------
// trap stones in the dark between the lamps: stepped on, you drop back to the stairs (燈下無板)
const TRAPS = [[6, 14], [6, 15], [10, 13], [10, 14], [14, 14], [14, 15]];
const LAMPS = [[3, 12], [6, 12], [10, 16], [14, 12], [18, 12], [4, 7], [10, 5], [17, 5]];
MAPS.tomb.over = (g, ox, oy) => {
  const t = clock.t;
  for (const [x, y] of LAMPS) { const cx = x * 32 + ox + 16, cy = y * 32 + oy + 18; g.fillStyle = '#3a4a3a'; g.fillRect(cx - 5, cy, 10, 6); g.fillStyle = F.m_dark ? '#202830' : `rgba(190,235,255,${0.85 + Math.sin(t * 3 + x) * 0.1})`; g.fillRect(cx - 2, cy - 7, 4, 6); }
  // the coffin of cold crystal
  const X = 12 * 32 + ox + 4, Y = 2 * 32 + oy + 6;
  g.fillStyle = '#d8d0c0'; g.fillRect(X - 6, Y + 46, 100, 14);
  g.fillStyle = F.m_open ? 'rgba(170,220,255,0.35)' : 'rgba(170,220,255,0.7)'; g.fillRect(X, Y, 88, 48);
  g.strokeStyle = 'rgba(230,250,255,0.9)'; g.strokeRect(X + 0.5, Y + 0.5, 87, 47);
  if (!F.m_open) {
    g.fillStyle = 'rgba(240,240,255,0.85)'; g.fillRect(X + 16, Y + 18, 56, 12); g.fillStyle = '#202020'; g.fillRect(X + 10, Y + 18, 8, 12);
    if (!F.m_taken) { g.fillStyle = `rgba(120,200,255,${0.8 + Math.sin(t * 4) * 0.2})`; g.beginPath(); g.arc(X + 44, Y + 10, 5, 0, Math.PI * 2); g.fill(); }
  }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(X + ((i * 37 + t * 8) % 88), Y + ((i * 23) % 44), 2, 2); }
};
const ch5 = [
  async () => { stage('tomb', [2, 15, 'up'], [{ id: 'xiaoyu', x: 2, y: 16, dir: 'up' }]); playMusic('danger'); await read('M5_down'); },
  async () => {
    await say([['#', '（燈下無板：有長明燈照著的地方才安全。小心蔡鬼手的人提著燈籠搜查。找到胡三，再走到墓道盡頭的石門。）']]);
    await walk({
      start: ['tomb', 2, 15, 'up'], follow: ['xiaoyu'], music: 'danger',
      resetAt: { tomb: [2, 15, 'up'] },
      scenes: {
        tomb: () => ({
          actors: [
            { id: 'husan', x: 3, y: 9, dir: 'down', anim: 'hurt', frame: 3, keepDir: true, talk: async () => { if (!F.m_hu) { F.m_hu = true; await read('M5_hu'); } else await say([['#', '胡三的胸口還在慢慢地起伏。鍾婆婆說，等出去曬曬太陽，他就會暖過來。']]); } },
            robber(9, 8, [[9, 8, 'right'], [18, 8, 'left']], 1.5),
            robber(10, 6, [[10, 6, 'down'], [10, 10, 'up']], 1.3),
          ],
          spots: [
            ...TRAPS.map(([x, y]) => ({ at: [x, y], step: true, avoid: true, fn: async () => {
              sfx('quake');
              await say([['#', '腳下的石板猛地一翻——我一把抓住邊緣，底下是一片泛著藍光的寒晶，冷氣直往上冒。小雨拚命把我拉了上來。我們只好退回石階口，重新來過。'], ['#', '（燈下無板：踩在燈光照著的石板上。）']]);
              world.go('tomb', [2, 15, 'up']);
            } })),
            { at: [13, 5], step: true, fn: async () => { if (!F.m_hu) { await say([['shen', '胡三還在這墓裡某個地方。先找到他。']]); place(world.player, 13, 6, 'down'); return; } F.m_door = true; } },
            { at: [2, 9], fn: () => say([['#', '一隻陶罐，罐口封著泥。我沒有碰它。']]) },
          ],
          locked: { slope: '蔡鬼手已經進墓了，不能回頭。' },
        }),
      },
      onCaught: async () => { await say([['thug', '有人！'], ['#', '我拉著小雨退進黑暗裡，順著墓道一路退回石階口。等腳步聲遠了，才又摸了回去。'], ['#', '（被發現了。從頭再來一次。）']]); return 'reset'; },
      plan: [['talk', 'husan'], ['stand', 13, 6], ['stand', 13, 5]],
      done: () => F.m_door,
    });
  },
  async () => { stage('tomb', [13, 5, 'up'], [{ id: 'xiaoyu', x: 13, y: 6, dir: 'up' }, { id: 'cai', x: 16, y: 4, dir: 'left', lantern: true }, { id: 'thug', x: 17, y: 4, dir: 'left', lantern: true }]); F.m_taken = true; playMusic('boss'); await read('M5_chamber'); },
];

// ---------- 第六章　醒來的人 ----------
const TOPICS = [
  { label: '你是誰？', id: 'M6_q_who' },
  { label: '昭國是什麼樣的地方？', id: 'M6_q_zhao' },
  { label: '告訴她碑上石淵的話', id: 'M6_q_shi' },
  { label: '告訴她出棺之後會怎樣', id: 'M6_q_wish' },
];
const ch6 = [
  async () => {
    stage('tomb', [13, 4, 'right'], [{ id: 'xiaoyu', x: 11, y: 4, dir: 'right' }, { id: 'cai', x: 16, y: 4, dir: 'left', lantern: true }, { id: 'thug', x: 17, y: 3, dir: 'left', lantern: true }, { id: 'thug', x: 17, y: 4, dir: 'left', lantern: true }]);
    await fight([
      { say: '蔡鬼手把寒心往懷裡一揣，朝手下一揮手：「攔住他們！」兩個大漢舉著撬棍撲了過來。石室窄小，四壁全是燈。', opts: ['往後退到石門外', '矮身衝進兩人中間', '抓起地上的燈砸過去'], right: 1, ok: '我一矮身鑽進兩人中間，兩根撬棍砸在一起，噹的一聲，火星四濺。小雨的棍子緊跟著掃過來，掃倒了一個。', bad: '我往後一退，背撞在冰冷的石壁上，撬棍擦著我的肩膀砸了下去。' },
      { say: '寒心離棺越遠，石室裡越暗。棺材上的霜在融化，可是地上的水，正一點一點地結成冰——腳下越來越滑。', opts: ['穩住步子，慢慢移動', '趁滑衝過去搶寒心', '扶著石壁走'], right: 0, ok: '我放慢腳步，一步一步踩實。那個大漢急著撲上來，腳下一滑，重重地摔在冰上，半天爬不起來。', bad: '我一衝，腳下一滑，整個人摔在冰上，撞得眼前直冒金星。' },
      { say: '蔡鬼手退到石門邊，正要轉身逃走。可是就在這時候，棺材發出一聲輕響——裂開了一道縫。所有人都愣住了。', opts: ['趁機去搶寒心', '叫大家都別動', '擋在棺材前面'], right: 1, ok: '「都別動！」我喊。石室裡靜得只剩下水滴的聲音。蔡鬼手的腳釘在了地上，他的手下也一動不敢動。所有人，都看著那口棺材。', bad: '我撲向蔡鬼手，他慌忙一躲，石室裡一陣大亂，有人撞翻了一盞燈。' },
    ], { label: '氣力', lose: '我被撬棍砸中，倒在冰冷的地上……不行，不能讓他把寒心帶走！再來一次！' });
    F.m_open = true; sfx('ice');
    await read('M6_wake');
  },
  async () => {
    for (;;) {
      const left = TOPICS.filter((t) => !S.read.includes(t.id));
      if (!left.length) break;
      const k = await choose('我用手指蘸著水，在石台上寫……', left.map((t) => t.label), 0);
      await read(left[k].id);
    }
    met('mingyi');
    await read('M6_end');
  },
];

// ---------- 第七章　日出 ----------
const ch7 = [
  async () => {
    F.m_dark = true;
    await say([['#', '（背著明夷，走出無名陵。天亮以前，要到東坡的最高處。）']]);
    await walk({
      start: ['tomb', 13, 5, 'down'], follow: ['xiaoyu'], music: 'sad',
      scenes: {
        tomb: () => ({ night: 0.92 }),
        slope: () => ({ night: 0.35, tint: 'rgba(255,150,90,0.12)', actors: [{ id: 'zhongpo', x: 10, y: 4, dir: 'right', talk: () => say([['zhongpo', '公主……鍾家等了您兩千年。']]) }],
          spots: [{ at: [12, 3], step: true, fn: async () => { F.m_top = true; } }, { at: [12, 2], step: true, fn: async () => { F.m_top = true; } }] }),
      },
      plan: [['go', 'slope'], ['stand', 12, 3]],
      done: () => F.m_top,
    });
  },
  async () => {
    stage('slope', [12, 4, 'up'], [{ id: 'xiaoyu', x: 13, y: 3, dir: 'left' }, { id: 'mingyi', x: 12, y: 3, dir: 'down', anim: 'hurt', frame: 2 }, { id: 'zhongpo', x: 10, y: 4, dir: 'right' }, { id: 'husan', x: 9, y: 6, dir: 'right' }, { id: 'cai', x: 15, y: 6, dir: 'up' }], { tint: 'rgba(255,160,90,0.18)' });
    stopMusic(0.5); playMusic('sad');
    await read('M7_sun');
  },
];

// ---------- 尾聲 ----------
const ch8 = [
  async () => { stage('slope', [12, 4, 'up'], [{ id: 'zhongpo', x: 6, y: 7, dir: 'right' }]); playMusic('village'); await read('Me_end'); },
];

export const CHAPTERS_M = [ch0, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8];
