// The chapters, each a list of steps run in order (a save made during a step starts that step again, where you
// stood): passages of the novel, walks about the town with things to look at and people to ask, deductions,
// the night walks past the watch, fights and the duel at the end.
import { S, F, read, stage, say, clue, has, deduce, walk, fight, duel, world, place } from './script.js';
import { actor, walkTo, face, faceTo, addActor, removeActor, idle, blocked } from './world.js';
import { ctx } from './gfx.js';
import { clock } from './core.js';
import { sfx, playMusic, stopMusic } from './audio.js';
import { notice, choose, banner } from './ui.js';
import { CLUES } from './data.js';
import { MAPS } from './maps.js';

const met = (...ids) => { for (const id of ids) F['met_' + id] = true; };
const once = async (flag, fn) => { if (F[flag]) return false; F[flag] = true; await fn(); return true; };
const near = (a, b, d) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= d;

// ---------- the town by day: people about, things to look at ----------
function townDay(extra = []) {
  return {
    actors: [
      { id: 'child', x: 20, y: 14, dir: 'left', talk: () => say([['child', '沈大叔！我娘說你去過很遠很遠的地方，那裡的人是不是都長著三隻眼睛？'], ['shen', '有的長四隻。'], ['child', '騙人！']]) },
      { id: 'woman', x: 18, y: 28, dir: 'down', talk: () => say([['woman', '沈大爺回來啦？賀掌櫃這陣子愁得飯都吃不下，說是樓上鬧什麼……唉，我可不敢說。']]) },
      ...extra,
    ],
    spots: [
      { at: [21, 13], fn: () => say([['#', '一口老井，井沿被繩子磨出了一道道深溝。據說這口井比臨江城還老。']]) },
      { at: [14, 14], w: 3, fn: () => say([['#', '賣菜的攤子，今天收得早，只剩幾片爛菜葉。']]) },
      { at: [5, 29], w: 4, fn: () => say([['#', '江水黃濁，慢慢地往東流去。幾條小船泊在岸邊，船底拍著水，啪嗒，啪嗒。']]) },
      { at: [26, 13], w: 2, fn: () => say([['#', '一輛空板車。車轅上刻著一個小小的「金」字——城裡的車，十輛有六輛是金家的。']]) },
    ],
  };
}
const blink = async (fn) => { const { fade } = await import('./ui.js'); const off = await fade(true, 0.25); fn(); off(); await fade(false, 0.25); };

// ---------- 序章 ----------
const ch0 = [
  async () => { stage('shen', [5, 4, 'down']); playMusic('title'); await read('p_open'); },
];

// ---------- 第一章　樓上的抓聲 ----------
const study1 = () => ({
  actors: [
    { id: 'ye', x: 3, y: 4, dir: 'down', talk: () => say(F.c1_night ? [['ye', '沈先生，昨夜睡得可好？我倒是一覺到天亮……咳，咳。']] : [['ye', '阿玄平日很乖的，從不亂叫。賀掌櫃說的那些聲音……唉，我是真的不知道。'], ['ye', '不過這一個多月，我夜裡常做一個夢：很多很多的星星，在很冷很冷的黑裡面。醒來以後，心裡空落落的。']]) },
    { id: 'xuan', x: 8, y: 4, dir: 'down', sit: true, turn: false, talk: () => say(F.c1_night ? [['#', '阿玄蜷在凳子上，眼睛半睜半閉。我盯著牠看，牠也盯著我看。最後是我先把眼睛移開的。']] : [['#', '我伸手想摸摸牠，牠不躲，也不迎上來，只是看著我的手停在半空中，好像在等我自己覺得沒趣。'], ['xuan', '……喵。']]) },
  ],
  spots: [
    { at: [9, 6], w: 2, mark: true, fn: async (s) => {
      if (!F.c1_night) {
        await say([['#', '北窗底下的地板上，有一片細密的抓痕。一行一行的，有點、有線，排得整整齊齊，像是什麼人用極細的刻刀刻出來的。'], ['shen', '這絕不是貓隨便亂抓的。']]);
        await clue('scratch'); s.done = has('almanac');
        return;
      }
      await say([['#', '昨夜新刮的痕跡，比舊的更深。我把描下來的紙攤在地上，和葉老先生的《步天歌》並排放著……'], ['shen', '這些點和線，到底是什麼？']]);
      await deduce('地板上的抓痕，和哪一樣東西對得上？', 'almanac', { hint: '牠刮得那樣整齊，一定是照著什麼「樣子」刮的。' });
      await clue('starmap'); s.done = true;
    } },
    { at: [4, 2], w: 2, mark: true, fn: async (s) => {
      await say([['#', '書架上擺滿了抄本，大半是替書坊抄的四書五經。最上層卻有一本翻得起了毛邊的《步天歌》，裡面一頁一頁畫著星圖，是葉老先生自己的筆跡。'], ['ye', '那是我年輕時抄的。考不中功名，就看看星星，星星不笑話人。']]);
      await clue('almanac'); s.done = true;
    } },
    { at: [6, 2], w: 2, fn: () => say([['#', '一架子的碗盤和舊瓷器，都蒙著灰。葉老先生大概很久沒有在家裡請過客了。']]) },
    { at: [1, 2], w: 2, h: 3, fn: () => say([['#', '一張窄窄的木板床，被褥洗得發白。枕頭邊放著一包藥。']]) },
    { at: [4, 4], w: 4, h: 3, fn: () => say([['#', '書桌上攤著抄了一半的《論語》，字寫得端端正正，一絲不苟。硯台裡的墨還沒乾。']]) },
    { at: [10, 6], step: true, fn: async (s) => { s.done = true; if (F.c1_ye) return; F.c1_ye = true; met('ye', 'xuan'); await read('c1_ye'); await clue('ageless'); } },
  ],
});
const ch1 = [
  async () => {
    stage('shen', [5, 4, 'down'], [{ id: 'he', x: 5, y: 6, dir: 'up' }]);
    playMusic('village'); met('he');
    await read('c1_he');
    await say([['he', '沈大爺，就拜託你了！葉老先生住在我鋪子樓上，從鋪子裡的樓梯上去就是。'], ['#', '（方向鍵走動，Z／Enter 調查與交談，C 打開筆記。發光的地方可以調查。）']]);
  },
  async () => {
    await walk({
      start: ['shen', 5, 5, 'down'],
      scenes: {
        town: () => townDay(),
        shen: () => ({ spots: [{ at: [1, 2], w: 4, fn: () => say([['#', '我的書架。一半是遊記，一半是我自己的筆記——那疊「沈奇異聞錄」的稿子，用麻繩捆著，壓在最底下。']]) }, { at: [8, 2], w: 2, h: 3, fn: () => say([['#', '床還沒疊。我很想再躺回去。']]) }] }),
        shop: () => ({ actors: [{ id: 'he', x: 5, y: 5, dir: 'down', talk: () => say([['he', '樓梯在裡頭，右手邊。沈大爺，你上去可得小心那隻貓！']]) }],
          spots: [{ at: [1, 2], w: 3, h: 3, fn: () => say([['#', '一桶桶的醬菜、乾貨，散發著鹹鹹的香味。']]) }] }),
        study: study1,
      },
      plan: [['go', 'study'], ['spot', 9, 6], ['spot', 4, 2]],
      done: () => has('scratch') && has('almanac') && has('ageless'),
    });
    await say([['shen', '一隻四十一年不老的貓，一片刮得整整齊齊的地板……今天夜裡，我倒要看看是怎麼回事。'], ['#', '我和賀掌櫃說好，今晚就睡在他的鋪子裡。']]);
  },
  async () => { stage('study', [9, 6, 'up'], [{ id: 'ye', x: 2, y: 3, dir: 'down', hidden: true }, { id: 'xuan', x: 9, y: 5, dir: 'up' }], { night: 0.75 }); stopMusic(1); F.c1_night = true; await read('c1_night'); },
  async () => {
    playMusic('village');
    await say([['#', '第二天一早，我又上了樓。']]);
    await walk({ start: ['study', 10, 6, 'left'], plan: [['spot', 9, 6]], scenes: { study: study1, shop: () => ({ actors: [{ id: 'he', x: 5, y: 5, dir: 'down', talk: () => say([['he', '怎麼樣？聽見了吧？聽見了吧！']]) }] }), town: () => townDay() }, done: () => has('starmap') });
  },
  async () => { stage('study', [9, 6, 'up'], [{ id: 'xuan', x: 8, y: 4, sit: true }]); await read('c1_end'); },
];

// ---------- 第二章　畫中的貓 ----------
const ch2 = [
  async () => {
    await say([['#', '博古齋在城中大街的北邊，酒肆的隔壁。']]);
    await walk({
      start: ['town', 13, 26, 'down'],
      scenes: {
        town: () => townDay(),
        study: () => ({ actors: [{ id: 'ye', x: 3, y: 4, dir: 'down', talk: () => say([['ye', '沈先生要去找懂古董的朋友？好，好。阿玄的事……我也想知道。']]) }, { id: 'xuan', x: 8, y: 4, sit: true, turn: false, talk: () => say([['#', '阿玄看了我一眼，把頭埋進前爪裡。']]) }] }),
        shop: () => ({ actors: [{ id: 'he', x: 5, y: 5, dir: 'down', talk: () => say([['he', '博古齋的譚老闆？那老頭眼睛毒得很，你拿個破碗去，他都說得出是哪個窯燒的。']]) }] }),
        curio: () => ({
          actors: [{ id: 'tan', x: 8, y: 5, dir: 'left', talk: () => say(has('painting') ? [['tan', '柳明遠一輩子窮困，這幅畫是我從他後人手裡收來的。那家人說，祖上傳下來一句話：畫裡的貓，是活的。']] : [['tan', '老弟，你找我看什麼好東西？']]) },
            { id: 'xiaoyu', x: 2, y: 6, dir: 'right', talk: () => say([['xiaoyu', '沈大哥，你這回不帶破爛，帶了張畫滿麻子的紙？']]) }],
          spots: [
            { at: [6, 7], step: true, fn: async (s) => { s.done = true; await once('c2_tan', async () => { met('tan', 'xiaoyu'); await read('c2_tan'); }); } },
            { at: [3, 4], w: 4, h: 3, mark: true, when: () => F.c2_tan, fn: async (s) => {
              if (!has('painting')) { await read('c2_painting'); await clue('painting'); }
              if (!F.c2_jin) {
                F.c2_jin = true;
                const j = addActor({ id: 'jin', x: 6, y: 8, dir: 'up' }), m = addActor({ id: 'thug', x: 6, y: 8, dir: 'up', solid: false }), c = addActor({ id: 'shuang', x: 6, y: 8, dir: 'up', solid: false });
                await walkTo(j, 6, 6, { through: true }); walkTo(m, 7, 7, { through: true }); await walkTo(c, 5, 7, { through: true });
                met('jin', 'shuang');
                await read('c2_jin');
                await clue('jincat');
                removeActor('jin'); removeActor('thug'); removeActor('shuang');
                s.done = true;
              }
            } },
            { at: [1, 2], w: 2, fn: () => say([['#', '架上擺著青銅器、玉璧、陶俑。每一件底下都壓著一張小紙條，寫著譚老龍飛鳳舞的字：「假」、「真」、「待考」。']]) },
            { at: [9, 2], w: 2, fn: () => say([['#', '一架子的古書，有幾本封皮都爛了。']]) },
          ],
        }),
      },
      plan: [['go', 'curio'], ['spot', 3, 4]],
      done: () => F.c2_jin,
    });
  },
];

// ---------- 第三章　架閣庫 ----------
const shelves = [
  { at: [1, 2], w: 4, id: 'tianhuo', say: [['#', '災異志。水災、旱災、蝗災、地震……我一冊一冊地往前翻，一直翻到最早的那部《臨江舊志》。紙已經脆得像枯葉，第一頁上，只有寥寥幾行字：'], ['#', '「某年秋，夜，天火墜於北山，聲如雷，地為之動。光三夜不絕，山下人畜皆驚。」'], ['shen', '九百年前……北山。']] },
  { at: [9, 2], w: 4, id: 'oldmen', say: [['#', '異聞錄。狐仙、水鬼、借屍還魂，記的都是些荒誕不經的事。可是翻著翻著，一段話讓我停了下來：'], ['#', '「城西畫師柳明遠，孤身，畜一黑貓，額有白星，人謂之妖。柳卒，無疾而終，面有笑容。貓不知所終。」'], ['#', '再往後翻，二百四十年前的女醫蘇氏，一百九十年前的老兵，九十年前的瞎子說書人……每一個，都是孤身一人；每一個，身邊都有一隻額有白星的黑貓。'], ['xiaoyu', '每隔四五十年，就換一個主人……沈大哥，這隻貓，真的活了好幾百年！']] },
  { at: [11, 5], w: 2, id: 'jinrise', say: [['#', '戶籍與商籍。我本來只是隨手一翻，卻看見了一個熟悉的姓氏。'], ['#', '「金氏，原籍北山下，業挑夫。某年於山下拾白貓一，三年而巨富，置田千畝。」'], ['xiaoyu', '金家？一個挑夫，撿了一隻白貓，三年就成了首富？'], ['shen', '又是北山。又是一隻貓。']] },
];
const ch3 = [
  async () => {
    await say([['xiaoyu', '架閣庫在縣衙裡頭，東邊那棟石頭房子。走吧，沈大哥！'], ['#', '（小雨跟著你一起行動。）']]);
    await walk({
      start: ['town', 17, 10, 'down'], follow: ['xiaoyu'],
      scenes: {
        town: () => townDay(),
        curio: () => ({ actors: [{ id: 'tan', x: 8, y: 5, dir: 'left', talk: () => say([['tan', '去吧去吧。查到什麼，回來說給我聽。']]) }] }),
        tavern: () => ({
          actors: [{ id: 'wine', x: 6, y: 4, dir: 'down', talk: async () => {
            if (!F.needWine) return say([['wine', '客官，喝酒還是吃飯？'], ['shen', '路過，路過。']]);
            if (F.wine) return say([['wine', '那罈女兒紅可是二十年的陳釀，客官慢慢喝。']]);
            const k = await choose('老闆娘：「客官要什麼酒？」', ['最好的女兒紅，來一罈。', '一壺燒刀子。', '算了。'], 0);
            if (k === 0) { F.wine = true; sfx('chest'); await say([['wine', '好眼光！二十年的女兒紅，就剩這一罈了。'], ['#', '我抱起了沉甸甸的酒罈。']]); }
            else if (k === 1) await say([['xiaoyu', '燒刀子？魯書吏說過，那是給趕車的喝的。他只喝女兒紅。']]);
          } }],
          spots: [{ at: [1, 2], w: 3, fn: () => say([['#', '酒罈子堆得老高，酒香撲鼻。']]) }],
        }),
        archive: () => ({
          actors: [{ id: 'lu', x: 9, y: 5, dir: 'left', talk: async () => {
            met('lu');
            if (F.c3_lu) return say([['lu', '慢慢看，慢慢看。嗝。']]);
            if (!F.wine) { F.needWine = true; return say([['lu', '架閣庫重地，閒人免進……咦，小雨姑娘？'], ['xiaoyu', '魯叔叔，我們想查一點舊事。'], ['lu', '這個嘛……規矩是規矩。不過，我這幾天嘴裡淡得很，要是有一罈好酒潤潤喉嚨，說不定就忘了規矩了。'], ['xiaoyu', '（小聲）大街北邊的醉仙酒肆，他最愛那裡的女兒紅。']]); }
            await read('c3_lu'); F.c3_lu = true;
          } }],
          spots: [
            ...shelves.map((sh) => ({ at: sh.at, w: sh.w, mark: true, when: () => F.c3_lu, fn: async (s) => { if (!has(sh.id)) { await say(sh.say); await clue(sh.id); } s.done = true; } })),
            { at: [1, 5], w: 2, when: () => F.c3_lu, fn: () => say([['#', '田畝冊，密密麻麻的數字，看得人頭昏。']]) },
            { at: [5, 2], w: 2, when: () => F.c3_lu, fn: () => say([['#', '歷任縣太爺的告示，有些還蓋著硃紅的大印。']]) },
          ],
        }),
      },
      plan: [['go', 'archive'], ['talk', 'lu'], ['go', 'tavern'], ['talk', 'wine'], ['go', 'archive'], ['talk', 'lu'], ['spot', 1, 2], ['spot', 9, 2], ['spot', 11, 5]],
      done: () => has('tianhuo') && has('oldmen') && has('jinrise'),
    });
    await deduce('阿玄的來歷，最可能和哪一件事有關？', 'tianhuo', { hint: '星圖畫的是九百年前的天空。九百年前，發生過什麼？', right: [['shen', '九百年前的星空，九百年前的天火。阿玄的事，是從那一夜開始的。'], ['xiaoyu', '還有金家的白貓，也是在北山下撿到的……']] });
  },
  async () => { stage('town', [17, 15, 'down'], [{ id: 'xiaoyu', x: 18, y: 15, dir: 'down' }, { id: 'zhou', x: 17, y: 17, dir: 'up', lantern: true }], { night: 0.6 }); met('zhou'); await read('c3_end'); },
];

// ---------- 第四章　夜行北山 ----------
// the cat goes on ahead, a square at a time, when you are close enough behind it
function leader(path, { gap = 4, wait = 0 } = {}) {
  let i = 0;
  return async () => {
    const c = actor('xuan'), p = world.player;
    if (!c || c.moving || i >= path.length) return;
    if (c.x === path[i][0] && c.y === path[i][1]) { i++; return; }
    if (!near(c, p, gap)) return;
    const [x, y] = path[i], dir = c.x !== x ? (x > c.x ? 3 : 1) : (y > c.y ? 2 : 0);
    c.dir = dir; c.tx = c.x + [0, -1, 0, 1][dir]; c.ty = c.y + [-1, 0, 1, 0][dir]; c.moving = true; c.speed = 3.6;
  };
}
const watch = (x, y, patrol, opt = {}) => ({ id: 'guard', x, y, patrol, lantern: true, speed: 2.2, range: 4, talk: () => say([['guard', '什麼人？']]), ...opt });
const caught = async () => {
  await say([['guard', '什麼人！深更半夜，鬼鬼祟祟的做什麼？'], ['#', '我只好陪著笑臉，說是出來找走失的貓。巡夜的盤問了半天，才把我們趕回巷子裡。阿玄早就不知去向了……'], ['#', '（被巡夜發現了。從頭再來一次。黃色的格子是巡夜看得見的地方；等他轉身走開，跟在他背後走，或是像阿玄一樣繞小路。）']]);
  return 'reset';
};
const ch4 = [
  async () => { stage('town', [14, 26, 'right'], [{ id: 'xiaoyu', x: 13, y: 26, dir: 'right' }], { night: 0.8 }); stopMusic(0.5); await read('c4_open'); },
  async () => {
    let lead;
    await walk({
      start: ['town', 13, 26, 'right'], follow: ['xiaoyu'], music: 'danger',
      resetAt: { town: [13, 26, 'right'], hill: [9, 28, 'up'] },
      scenes: {
        town: () => {
          lead = leader([[17, 26], [17, 12], [29, 12], [29, 2], [30, 2], [30, 0]]);
          return {
            night: 0.8,
            actors: [
              { id: 'xuan', x: 14, y: 26, dir: 'right', solid: false },
              watch(18, 27, [[18, 27, 'left'], [27, 27, 'right']]),
              watch(31, 20, [[31, 20, 'down'], [31, 12, 'up']], { speed: 1.8 }),
              watch(28, 4, [[28, 4, 'right'], [34, 4, 'left']], { speed: 2 }),
            ],
            spots: [{ at: [13, 25], step: false, fn: () => say([['#', '賀記的門關得緊緊的。阿玄已經走遠了，快跟上！']]) }],
            locked: { shop: '現在不是回去的時候。', shen: '現在不是回去的時候。', curio: '博古齋早就打烊了。', tavern: '酒肆早就打烊了。', archive: '縣衙的門閂得死死的。', temple: '廟門關著。', jinfu: '金府的大門緊閉，門口還有家丁守著。' },
          };
        },
        hill: () => {
          lead = leader([[9, 20], [9, 12], [9, 7], [9, 4]], { gap: 40 });
          return { night: 0.7, actors: [{ id: 'xuan', x: 9, y: 26, dir: 'up', solid: false }],
            spots: [27, 26].flatMap((y) => [8, 9, 10].map((x) => ({ at: [x, y], step: true, fn: async (s) => { s.done = true; await once('c4_hill', () => read('c4_hill')); } }))),
            locked: { town: '阿玄已經往山上去了。' } };
        },
      },
      plan: [['go', 'hill'], ['stand', 9, 9], ['stand', 9, 6]],
      every: () => lead && lead(),
      onCaught: caught,
      done: () => world.id === 'hill' && world.player.y <= 6 && actor('xuan') && actor('xuan').y <= 5,
    });
  },
  async () => {
    stage('hill', [9, 6, 'up'], [{ id: 'xiaoyu', x: 8, y: 6, dir: 'up' }, { id: 'xuan', x: 9, y: 4, dir: 'up' }], { night: 0.7 });
    playMusic('sad'); await read('c4_dig'); await clue('shard');
    ['tieniu', 'thug', 'thug'].forEach((id, i) => addActor({ id, x: [9, 7, 11][i], y: 9, dir: 'up', lantern: true }));
    met('tieniu');
    await read('c4_ambush');
  },
  async () => {
    stage('hill', [9, 6, 'down'], [{ id: 'xiaoyu', x: 8, y: 6, dir: 'down' }, { id: 'xuan', x: 9, y: 4, dir: 'down' }, { id: 'tieniu', x: 9, y: 8, dir: 'up', lantern: true }, { id: 'thug', x: 7, y: 9, dir: 'up', lantern: true }, { id: 'thug', x: 11, y: 9, dir: 'up', lantern: true }], { night: 0.6 });
    await fight([
      { say: '鐵牛大吼一聲，一拳當胸搗來，拳風呼呼作響。這一拳要是打實了，肋骨少說也得斷兩根。', opts: ['硬接他這一拳', '側身一讓，順勢帶他的手腕', '往後跳開'], right: 1, ok: '我側身讓過拳頭，扣住他的手腕往前一帶。鐵牛收勢不住，往前衝了好幾步，差點摔下石台。', bad: '我硬接了一拳，只覺得雙臂一麻，整個人被震退了好幾步，胸口火辣辣地疼。' },
      { say: '左邊的護院掄起短棍，朝小雨的後腦砸了下去！小雨正對著另一個人，背後全無防備。', opts: ['大喊提醒小雨', '撲過去撞開那個護院', '撿起石頭扔他'], right: 1, ok: '我一個箭步撲過去，肩膀撞在那人腰上，兩個人一起滾倒在地。小雨回身一棍，正中他的手腕，短棍飛了出去。', bad: '小雨聽見喊聲，回頭時已經慢了，雖然躲開了要害，肩膀還是挨了一棍。我心頭一急，被鐵牛一腳踢中了腿。' },
      { say: '鐵牛又撲了上來。這回他學乖了，不再揮拳，張開兩條胳膊，想把我攔腰抱住。被他抱住，骨頭就要被勒碎。', opts: ['矮身從他腋下鑽過去', '迎面一拳打他鼻子', '轉身就跑'], right: 0, ok: '我一矮身，從他胳膊底下鑽了過去，反手一掌拍在他的後頸上。鐵牛晃了兩晃，跪倒在地。', bad: '我一拳打在他臉上，他連眼睛都沒眨，兩條鐵箍一樣的胳膊已經把我勒住了。我拚命掙扎，好不容易才掙脫出來，渾身骨頭像是散了架。' },
      { say: '鐵牛搖搖晃晃地站起來，眼睛裡全是血絲。最後一個護院舉著火把，朝阿玄扔了過去！', opts: ['用身子護住阿玄', '大叫小雨', '一腳把火把踢開'], right: 2, ok: '我一腳踢在火把上，火把翻著跟頭飛了出去，落在石台下的草叢裡，嗤的一聲滅了。小雨的棍子緊跟著到了，把那人掃倒在地。鐵牛看看兩個爬不起來的手下，罵了一聲，拖著他們往山下逃去。', bad: '我撲過去護住阿玄，火把砸在我背上，衣服燒了起來。我在地上滾了好幾滾，才把火壓滅。' },
    ]);
    playMusic('sad');
    removeActor('tieniu'); world.actors = world.actors.filter((a) => a.look !== 'thug');
    await read('c4_voice');
  },
];

// ---------- 第五章　玄 ----------
const TOPICS = [
  { label: '你從哪裡來？', id: 'c5_q_home' },
  { label: '為什麼總是陪著孤獨的老人？', id: 'c5_q_old', clue: 'bond' },
  { label: '霜是誰？', id: 'c5_q_shuang', clue: 'two' },
  { label: '這塊石頭是什麼？你要做什麼？', id: 'c5_q_core', clue: 'core' },
];
const ch5 = [
  async () => { stage('study', [4, 3, 'left'], [{ id: 'ye', x: 3, y: 3, dir: 'down', anim: 'hurt', frame: 5 }, { id: 'xuan', x: 3, y: 4, dir: 'up', sit: true }, { id: 'xiaoyu', x: 5, y: 3, dir: 'left' }]); playMusic('sad'); await read('c5_open'); },
  async () => {
    world.tint = 'rgba(80,140,200,0.12)';
    await say([['voice', '……問吧。我能說話的時間，不多了。'], ['#', '（向阿玄發問。四個問題都要問。）']]);
    for (;;) {
      const left = TOPICS.filter((t) => !S.read.includes(t.id));
      if (!left.length) break;
      const k = await choose('我想問阿玄……', left.map((t) => t.label), 0);
      await read(left[k].id);
      if (left[k].clue) await clue(left[k].clue);
    }
    world.tint = null;
  },
  async () => { await read('c5_death'); await clue('lamps'); },
];

// ---------- 第六章　七星燈 ----------
// the eight lamps of the temple floor: the dipper, and one without a name
const LAMPS = [['天樞', 10, 5], ['天璇', 10, 7], ['天璣', 8, 7], ['天權', 8, 5], ['玉衡', 6, 5], ['開陽', 4, 6], ['搖光', 3, 8], [null, 5, 8]];
const lit = [];
MAPS.temple.over = (g, ox, oy) => {
  for (const [i, [, x, y]] of LAMPS.entries()) {
    const X = x * 32 + ox + 16, Y = y * 32 + oy + 26, on = lit.includes(i) || F.lampsDone;
    g.fillStyle = '#3a2a18'; g.fillRect(X - 6, Y - 2, 12, 4); g.fillStyle = '#7a5a30'; g.fillRect(X - 2, Y - 12, 4, 10); g.fillStyle = '#a07838'; g.fillRect(X - 7, Y - 15, 14, 4);
    if (on) { const f = Math.sin(clock.t * 12 + i) * 1.5; g.fillStyle = F.lampsDone ? '#c8f4ff' : '#ffd060'; g.fillRect(X - 2, Y - 22 + f, 4, 7); g.fillStyle = F.lampsDone ? 'rgba(160,230,255,0.25)' : 'rgba(255,200,80,0.22)'; g.beginPath(); g.arc(X, Y - 18, 14, 0, Math.PI * 2); g.fill(); }
  }
};
const ch6 = [
  async () => { stage('town', [17, 27, 'down'], [{ id: 'xiaoyu', x: 18, y: 27, dir: 'left' }, { id: 'tan', x: 16, y: 27, dir: 'right' }]); playMusic('sad'); await read('c6_open'); },
  async () => {
    lit.length = 0;
    await walk({
      start: ['town', 37, 24, 'up'], follow: ['xiaoyu'],
      scenes: {
        town: () => townDay([{ id: 'xuan', x: 36, y: 24, dir: 'up', sit: true, turn: false, talk: () => say([['#', '阿玄蹲在廟門口，仰頭望著匾額，一動不動。']]) }]),
        temple: () => ({
          actors: [{ id: 'huang', x: 12, y: 6, dir: 'left', talk: async () => { met('huang'); if (!F.c6_huang) { F.c6_huang = true; await read('c6_open2'); } else await say([['huang', '七星燈點錯了，就得等明年……不過看在這隻貓的份上，老朽再替你們添一回燈油吧。']]); } },
            { id: 'xuan', x: 7, y: 6, dir: 'up', sit: true, turn: false, talk: () => say([['#', '阿玄蹲在神龕前面，尾巴一下一下地拍著地板，像是在催我。']]) }],
          spots: [
            { at: [12, 9], fn: async () => { await say([['#', '一塊古碑，字跡斑駁。我蹲下來，一個字一個字地辨認：'], ['#', '「天火墜夜，北斗之側有客星，其光如月。後欽天監推之，客星九百年一復。」'], ['shen', '九百年一回……算起來，正是今年！']]); await clue('comet'); } },
            { at: [6, 3], w: 3, h: 2, fn: () => say([['#', F.c6_huang ? '神龕的格扇門緊閉著。門縫裡，似乎透出一點極淡的、青白色的光。' : '神龕的格扇門緊閉著。']]) },
            ...LAMPS.map(([name, x, y], i) => ({ at: [x, y], when: () => F.c6_huang && !F.lampsDone, fn: async () => {
              if (lit.includes(i)) return say([['#', (name ? name + '燈' : '這盞燈') + '已經點亮了。']]);
              const k = await choose(name ? '一盞青銅燈，燈座上刻著「' + name + '」。點亮它嗎？' : '角落裡一盞積滿了灰的燈，燈座上什麼字也沒有刻。點亮它嗎？', ['點亮', '先不要'], 0);
              if (k) return;
              sfx('fire'); lit.push(i);
              const want = [0, 1, 2, 3, 4, 5, 6, 7];
              if (lit.some((v, j) => v !== want[j])) {
                await idle(0.4); sfx('cancel'); lit.length = 0;
                await say([['#', '一陣陰風從殿外捲進來，所有的燈火一齊熄滅了。'], ['huang', '次序不對……唉，九百年了，都是這樣。'], ['shen', '（葉老先生的批註上，是怎麼寫的？）']]);
                return;
              }
              if (lit.length === 8) {
                F.lampsDone = true; sfx('holy');
                await idle(1);
                await read('c6_end');
              }
            } })),
          ],
        }),
      },
      plan: [['go', 'temple'], ['talk', 'huang'], ['spot', 12, 9], ...LAMPS.map(([, x, y]) => ['spot', x, y])],
      done: () => F.lampsDone && S.read.includes('c6_end'),
    });
  },
];

// ---------- 第七章　金府夜探 ----------
const ch7 = [
  async () => { stage('curio', [6, 5, 'up'], [{ id: 'xiaoyu', x: 5, y: 5, dir: 'up' }, { id: 'xuan', x: 7, y: 5, dir: 'up', sit: true }]); playMusic('danger'); await read('c7_open'); },
  async () => {
    await walk({
      start: ['jinfu', 11, 16, 'up'], follow: ['xiaoyu'], music: 'danger',
      resetAt: { jinfu: [11, 16, 'up'] },
      scenes: {
        jinfu: () => ({
          night: 0.82,
          actors: [
            watch(3, 15, [[3, 15, 'right'], [20, 15, 'left']], { look: 'thug', speed: 2 }),
            watch(13, 13, [[13, 13, 'down'], [13, 8, 'up']], { look: 'thug', speed: 1.6 }),
            watch(19, 7, [[19, 7, 'left'], [4, 7, 'right']], { look: 'thug', speed: 2.4 }),
          ],
          spots: [{ at: [4, 11], w: 3, h: 2, fn: () => say([['#', '一池碧水，水面上映著燈籠的光。幾尾錦鯉懶洋洋地游著——一尾錦鯉，夠窮人家吃一年。']]) }],
          locked: { town: '還沒找到第三片舟心，不能走。' },
        }),
        jinstudy: () => ({
          night: 0.55,
          actors: [{ id: 'xuan', x: 8, y: 8, dir: 'up', solid: false, turn: false, talk: () => say([['voice', '箱子……就在那口箱子裡。我感覺得到。']]) }],
          spots: [
            { at: [1, 2], w: 4, mark: true, fn: async (s) => { await once('c7_study', () => read('c7_study')); await clue('ledger'); s.done = true; } },
            { at: [11, 2], w: 2, fn: () => say([['#', '架子上擺著金銀器皿，每一件都擦得雪亮。']]) },
            { at: [5, 2], w: 4, h: 3, fn: () => say([['#', '一張紫檀大書桌，桌上攤著一本帳冊，硃筆擱在一旁，墨跡還是濕的。']]) },
            { at: [12, 7], mark: true, fn: async (s) => {
              const k = await choose('一口黃銅包角的箱子，上面掛著一把三環字鎖，每一環上刻著十幾個字。該轉成哪三個字？', ['金萬貫', '問白貓', '北山石', '先不要動'], 1);
              if (k === 3) return;
              if (k !== 1) { sfx('buzz'); return say([['#', '鎖紋絲不動。'], ['shen', has('ledger') ? '金家的人，凡事都問誰？' : '書房裡也許有什麼提示。']]); }
              sfx('gate'); s.done = true; F.chest = true;
              await say([['#', '喀的一聲，鎖開了。箱子裡，紅綢上，躺著一塊烏黑的碎片——第三片舟心。']]);
            } },
          ],
          locked: { jinfu: '東西還沒到手。' },
        }),
      },
      onCaught: async () => { await say([['thug', '有賊！'], ['#', '我拉著小雨翻過一道矮牆，躲進了花叢。等護院的腳步聲遠了，才又摸回大門邊。'], ['#', '（被發現了。從頭再來一次。）']]); return 'reset'; },
      plan: [['go', 'jinstudy'], ['spot', 1, 2], ['spot', 12, 7]],
      done: () => F.chest,
    });
  },
  async () => {
    stage('jinstudy', [11, 7, 'right'], [{ id: 'xiaoyu', x: 10, y: 8, dir: 'up' }, { id: 'xuan', x: 11, y: 8, dir: 'up' }, { id: 'jin', x: 7, y: 7, dir: 'right' }, { id: 'shuang', x: 8, y: 7, dir: 'right', sit: true }], { night: 0.4 });
    playMusic('boss');
    await read('c7_jin'); await clue('confess');
    await read('c7_shuang'); await clue('want');
    await fight([
      { say: '房門被一腳踹開，鐵牛帶著四五個護院衝了進來，刀光在燭火裡一閃。', opts: ['把書桌推倒擋住門', '撲向鐵牛', '跳窗'], right: 0, ok: '我一腳踹翻了紫檀書桌，沉重的桌子轟然倒下，正好卡在門口。衝在最前面的兩個護院被絆了個跟頭。', bad: '我撲上去，迎面就是一刀，左臂一涼，血順著袖子流了下來。' },
      { say: '一個護院從桌子上跳了過來，舉刀砍向小雨。小雨的棍子被另一把刀架住了。', opts: ['抓起燭台砸他', '一腳踢他膝彎', '拉小雨往後退'], right: 1, ok: '我一腳踢在他的膝彎上，他慘叫一聲跪了下去，小雨趁勢抽出棍子，一棍把架刀的那人也打翻了。', bad: '我拉著小雨往後退，那一刀還是砍斷了她的半截棍子。' },
      { say: '白貓霜趁亂躍起，雪白的身影像一道閃電，直撲我握著舟心的那隻手！', opts: ['把舟心往懷裡一塞', '揮手打牠', '把舟心拋給小雨'], right: 0, ok: '我把兩片舟心往懷裡一塞，霜的爪子只撕下了一片衣角。可是……另一片，從箱子裡拿出來的那一片，還握在我的左手裡。', bad: '我揮手去打，霜靈巧地一扭身，爪子在我手背上劃出四道血痕。' },
      { say: '鐵牛推開書桌，紅著眼睛撲了過來。窗戶就在身後。', opts: ['跳窗', '和他拚了', '躲到書櫃後面'], right: 0, ok: '「走！」我抓起小雨，撞開窗戶跳了出去。阿玄像一道黑煙，緊跟在我們腳邊。', bad: '鐵牛一拳打在我的肩上，我撞在書櫃上，帳冊嘩啦啦地落了一地。' },
    ], { lose: '我被護院們團團圍住，眼前一黑……不，不能倒在這裡！再來一次！' });
  },
  async () => { stage('curio', [6, 5, 'up'], [{ id: 'xiaoyu', x: 5, y: 5, dir: 'up' }, { id: 'xuan', x: 7, y: 4, dir: 'up', sit: true }, { id: 'tan', x: 8, y: 5, dir: 'left' }], { night: 0.5 }); playMusic('sad'); await read('c7_end'); },
];

// ---------- 第八章　星落之夜 ----------
// the guest star and its rain of falling stars over the hill
let meteors = [];
const skyOver = (g, ox, oy) => {
  if (!F.starNight) return;
  if (Math.random() < 0.12) meteors.push({ x: Math.random() * 520, y: -10 + Math.random() * 80, t: 0 });
  meteors = meteors.filter((m) => m.t < 1);
  for (const m of meteors) { m.t += clock.dt * 1.4; const x = m.x - m.t * 160, y = m.y + m.t * 90; g.strokeStyle = `rgba(200,230,255,${1 - m.t})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y - 10); g.stroke(); }
  const sx = 9 * 32 + ox + 16, sy = Math.min(40, -80 + oy + 160);
  g.fillStyle = 'rgba(160,210,255,0.25)'; g.beginPath(); g.arc(sx, sy, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8f6ff'; g.fillRect(sx - 2, sy - 2, 5, 5);
  g.strokeStyle = 'rgba(160,210,255,0.4)'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 60, sy - 24); g.stroke();
};
MAPS.hill.over = skyOver;
const DUEL = [
  { claim: [['shuang', '你以為玄是好心？牠和我一樣，九百年來，靠吸那些老人的心過活。那些老頭子，一個一個，都是被牠耗死的。']], answer: 'oldmen',
    reply: [['shen', '舊檔上記得清清楚楚：每一個陪著阿玄的老人，都是「無疾而終，面有笑容」。被耗死的人，不會笑著走。'], ['shuang', '……']], taunt: '你拿什麼證明？你什麼也不知道。' },
  { claim: [['shuang', '金家七代的富貴，都是我給的。一個挑夫的子孫，住大宅、穿錦衣，我從來沒有虧待過他們。']], answer: 'confess',
    reply: [['shen', '金家的男人，沒有一個活過五十歲。金萬貫的父親臨死前說，他這一輩子，沒有一件事是自己想做的。你給他們的不是富貴，是一座金子打的牢籠。'], ['shuang', '那是……他們自己要的！']], taunt: '人類不過是貪心的動物。我給他們想要的，有什麼錯？' },
  { claim: [['shuang', '故鄉早就忘了我們！客星不會再回來了，就算舟心合一，也呼喚不到任何人。九百年……九百年了！']], answer: 'comet',
    reply: [['shen', '城隍廟的古碑上寫著：客星九百年一復。你抬頭看看，霜——它就在那裡，就在北斗的勺柄旁邊，亮得像月亮一樣。'], ['#', '那片霜花一樣的影子，猛地顫抖了一下。']], taunt: '你看見的，不過是你想看見的。' },
  { claim: [['shuang', '就算回去了又怎樣？玄早就忘了故鄉的樣子。牠記得的，不過是幾個快死的老人的臉。']], answer: 'starmap',
    reply: [['shen', '牠在葉老先生的地板上，畫了一張九百年前的星圖，一顆星都沒有畫錯。牠換了六十個身體，什麼都可能忘，可是故鄉的天空，牠一筆一筆，記到了今天。'], ['shuang', '……一顆星……都沒有畫錯？']], taunt: '牠畫的那些點點線線，連牠自己都看不懂了。' },
  { claim: [['shuang', '夠了。這裡是我的地方，你的念頭，很快就會被我的念頭蓋過去。到那時候，你連自己是誰都說不出來。'], ['shuang', '告訴我——你是誰？']], answer: { q: '我是……', choices: ['……我是霜。', '我是沈奇。', '我……不知道。'], right: 1 },
    reply: [['shen', '我是沈奇。臨江城柳巷人，好管閒事，一輩子改不掉。'], ['shen', '我答應過一個老人，要送他的朋友回家。這件事，我還沒有做完。']], taunt: '對，忘掉吧……忘掉你自己……' },
];
const ch8 = [
  async () => { stage('hill', [9, 27, 'up'], [{ id: 'xiaoyu', x: 8, y: 28, dir: 'up' }, { id: 'tan', x: 10, y: 28, dir: 'up' }, { id: 'xuan', x: 9, y: 26, dir: 'up' }], { night: 0.7 }); F.starNight = true; stopMusic(0.5); await read('c8_open'); },
  async () => {
    await walk({
      start: ['hill', 9, 27, 'up'], follow: ['xiaoyu', 'tan'], music: 'danger',
      scenes: { hill: () => ({ night: 0.65, tint: 'rgba(40,60,120,0.12)',
        actors: [{ id: 'xuan', x: 9, y: 25, dir: 'up', solid: false, turn: false, talk: () => say([['voice', '牠在上面等我們。']]) }],
        spots: [{ at: [9, 9], step: true, fn: async (s) => { s.done = true; F.atTop = true; } }, { at: [8, 9], step: true, fn: async () => { F.atTop = true; } }, { at: [10, 9], step: true, fn: async () => { F.atTop = true; } }],
        locked: { town: '今夜，不能回頭了。' } }) },
      every: async () => { const c = actor('xuan'), p = world.player; if (c && !c.moving && near(c, p, 3) && c.y > 10) { c.dir = 0; c.tx = c.x; c.ty = c.y - 1; c.moving = true; c.speed = 3; } },
      plan: [['stand', 9, 9]],
      done: () => F.atTop,
    });
  },
  async () => {
    stage('hill', [9, 8, 'up'], [{ id: 'xiaoyu', x: 8, y: 9, dir: 'up' }, { id: 'tan', x: 10, y: 9, dir: 'up' }, { id: 'xuan', x: 9, y: 9, dir: 'up' }, { id: 'jin', x: 9, y: 3, dir: 'down' }, { id: 'shuang', x: 9, y: 4, dir: 'down', sit: true }, { id: 'tieniu', x: 9, y: 6, dir: 'down' }], { night: 0.55 });
    world.actors.find((a) => a.id === 'jin').anim = 'hurt'; world.actors.find((a) => a.id === 'jin').frame = 5;
    playMusic('boss');
    await read('c8_top');
    await fight([
      { say: '鐵牛的拳頭像打樁一樣砸下來，一拳快過一拳。他不躲，也不擋，好像根本感覺不到疼。', opts: ['跟他對攻', '繞著石柱遊走，耗他的力氣', '叫小雨一起上'], right: 1, ok: '我繞著石柱遊走，鐵牛的拳頭一下一下砸在石柱上，砸得石屑紛飛。他不知道疼，可是他的拳頭，已經開始流血了。', bad: '我和他對了三拳，第三拳下來，我的手臂像是斷了一樣。' },
      { say: '鐵牛忽然停下來，從腰間拔出一把短刀，刀尖對準了小雨。他空洞的眼睛裡，什麼也沒有。', opts: ['擋在小雨前面', '撿起地上的火把', '對他喊話'], right: 1, ok: '我抄起一支火把，掄圓了掃過去。火光在鐵牛眼前一晃，他本能地往後一縮——不知道疼的人，還是怕火。', bad: '我擋在小雨前面，刀鋒擦著我的肋下劃了過去。' },
      { say: '「他的眼睛！」譚老忽然喊道，「他的眼睛和那隻白貓一樣，在發光！霜在控制他！」', opts: ['朝白貓扔火把', '打暈鐵牛', '把兩片舟心舉起來'], right: 2, ok: '我把兩片舟心舉過頭頂。青白色的光芒暴漲，照在鐵牛臉上。他眼睛裡的冰藍色像受驚的蛇一樣縮了回去，整個人晃了一晃，直挺挺地倒了下去。', bad: '火把落在白貓身邊，霜輕輕一跳就躲開了。鐵牛的拳頭趁機砸在我的背上。' },
    ], { hp: 3, lose: '我被打倒在青石板上，客星在頭頂上亮得刺眼……不，還不能倒下！再來一次！' });
    removeActor('tieniu');
  },
  async () => {
    met('shuang');
    await read('c8_duel');
    await duel(DUEL);
  },
  async () => {
    stage('hill', [9, 6, 'up'], [{ id: 'xiaoyu', x: 8, y: 7, dir: 'up' }, { id: 'tan', x: 10, y: 7, dir: 'up' }, { id: 'xuan', x: 9, y: 4, dir: 'up' }, { id: 'shuang', x: 9, y: 3, dir: 'down' }, { id: 'jin', x: 12, y: 3, dir: 'down' }], { night: 0.5 });
    world.actors.find((a) => a.id === 'jin').anim = 'hurt'; world.actors.find((a) => a.id === 'jin').frame = 5;
    playMusic('sad');
    await read('c8_end');
    sfx('rift');
    // the light going up
    const t0 = clock.t;
    const { pushLayer } = await import('./core.js');
    const off = pushLayer(() => { const k = Math.min(1, (clock.t - t0) / 2), x = 240; ctx.fillStyle = `rgba(200,240,255,${0.6 * (1 - Math.abs(k - 0.5) * 2) + 0.2})`; ctx.fillRect(x - 6 - k * 4, 0, 12 + k * 8, 150); ctx.fillStyle = `rgba(255,255,255,${(1 - k) * 0.6})`; ctx.fillRect(0, 0, 480, 320); });
    await idle(2.4); off();
  },
];

// ---------- 尾聲 ----------
const ch9 = [
  async () => { stage('shen', [5, 4, 'down'], [{ id: 'xuan', x: 4, y: 5, dir: 'down', sit: true }]); F.starNight = false; playMusic('village'); await read('e_end'); },
];

export const CHAPTERS = [ch0, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9];
export { blink };
