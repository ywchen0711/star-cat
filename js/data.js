// The people of the story and the clues written into the notebook.

// base: LPC pieces stacked into the person (doll.js); cat: a cat drawn by cat.js instead
export const PEOPLE = {
  shen: { name: '沈奇', base: ['body_male_light', 'head_m_light_brown', 'hair_messy1_dark_brown', 'shirt_m_navy', 'pants_m_charcoal', 'boots_m_brown', 'cape_blue'],
    about: '我。臨江城柳巷人，三十出頭，家裡有些薄產，年輕時學過幾年拳腳，走過不少地方。生平最大的毛病是好奇：天下的怪事，只要讓我碰上了，不弄個水落石出，便吃不下飯。' },
  he: { name: '賀掌櫃', base: ['body_male_amber', 'head_m_amber_green', 'beard_ginger', 'vest_m_maroon', 'pants_m_brown', 'shoes_m_black'],
    about: '柳巷口南北貨鋪的掌櫃，我的鄰居。人不壞，就是嗓門大、膽子小。鋪子樓上租給了葉老先生。' },
  ye: { name: '葉孤松', base: ['body_male_light', 'head_m_elder_light', 'hair_messy1_white', 'beard_white', 'shirt_m_white', 'pants_m_tan', 'shoes_m_black'],
    about: '七十多歲的老秀才，考了一輩子沒中，靠替人抄書過活，獨居在賀家鋪子樓上。和他作伴的，只有一隻黑貓。' },
  tan: { name: '譚伯修', base: ['body_male_olive', 'head_m_olive_brown', 'hair_buzzcut_gray', 'beard_gray', 'shirt_m_green', 'pants_m_charcoal', 'shoes_m_black'],
    about: '城西古董鋪「博古齋」的主人，我的忘年之交。眼力極好，一幅畫、一隻碗，看一眼便說得出來歷。' },
  xiaoyu: { name: '譚小雨', base: ['body_female_light', 'head_f_light_green', 'hair_ponytail_raven', 'tunic_f_forest', 'pants_f_black', 'boots_f_black'],
    about: '譚老的孫女，十九歲。自小跟著鏢局的師父練棍，一根齊眉棍使得虎虎生風；嘴巴比棍子還快。' },
  lu: { name: '魯書吏', base: ['body_male_taupe', 'head_m_taupe_brown', 'hair_bedhead_ginger', 'vest_m_gray', 'pants_m_navy', 'shoes_m_black'],
    about: '縣衙架閣庫的書吏，管著幾百年的舊檔。好酒，酒後話多。' },
  jin: { name: '金萬貫', base: ['body_male_light', 'head_m_light_blue', 'hair_buzzcut_black', 'shirt_m_red', 'vest_m_black', 'pants_m_black', 'boots_m_black', 'cape_purple'],
    about: '臨江城首富，金家第七代家主。四十來歲，臉色總是蒼白，眼底帶著倦意。身邊從不離一隻白貓。' },
  tieniu: { name: '鐵牛', base: ['body_male_bronze', 'head_m_bronze_gray', 'hair_buzzcut_black', 'beard_black', 'vest_m_brown', 'pants_m_tan', 'boots_m_brown'],
    about: '金府的護院頭子，身高八尺，一雙拳頭據說打死過牛。' },
  huang: { name: '黃廟祝', base: ['body_male_olive', 'head_m_elder_light', 'hair_buzzcut_gray', 'robe_f_red', 'shoes_m_black'],
    about: '城隍廟的廟祝，在廟裡住了五十年，廟裡每塊磚他都叫得出名字。' },
  zhou: { name: '老周', base: ['body_male_taupe', 'head_m_elder_light', 'hair_buzzcut_gray', 'shirt_m_black', 'pants_m_black', 'shoes_m_black', 'cap_leather'],
    about: '打更的老周。臨江城夜裡的事，沒有他不知道的。' },
  wine: { name: '酒肆老闆娘', base: ['body_female_bronze', 'head_f_amber_brown', 'hair_long_raven', 'robe_f_red', 'shoes_f_black'] },
  guard: { name: '巡夜', base: ['body_male_light', 'head_m_light_brown', 'shirt_m_red', 'pants_m_charcoal', 'boots_m_black', 'cap_leather'] },
  thug: { name: '金府護院', base: ['body_male_olive', 'head_m_olive_brown', 'hair_bedhead_black', 'vest_m_black', 'pants_m_black', 'boots_m_black'] },
  maid: { name: '金府丫鬟', base: ['body_female_light', 'head_f_light_green', 'hair_ponytail_blonde', 'tunic_f_blue', 'pants_f_tan', 'shoes_f_black'] },
  child: { name: '巷口的孩子', base: ['body_male_light', 'head_m_light_blue', 'hair_bedhead_black', 'shirt_m_teal', 'pants_m_brown', 'shoes_m_black'] },
  woman: { name: '洗衣的大嬸', base: ['body_female_taupe', 'head_f_amber_brown', 'hair_long_carrot', 'tunic_f_blue', 'pants_f_tan', 'shoes_f_black'] },
  xuan: { name: '阿玄', cat: 'xuan', about: '葉老先生的黑貓。金黃的眼睛，額心一點白，像一顆星。' },
  voice: { name: '阿玄', cat: 'xuanlit' },
  shuang: { name: '霜', cat: 'shuang', about: '金萬貫的白貓。眼睛藍得像冬天的冰。' },
};
// who is written in the notebook's list of people, once met (flag: met_<id>)
export const CAST = ['shen', 'xuan', 'he', 'ye', 'tan', 'xiaoyu', 'lu', 'jin', 'shuang', 'tieniu', 'huang', 'zhou'];

export const CH_TITLES = ['序章　信不信由你', '第一章　樓上的抓聲', '第二章　畫中的貓', '第三章　架閣庫', '第四章　夜行北山', '第五章　玄', '第六章　七星燈', '第七章　金府夜探', '第八章　星落之夜', '尾聲'];

// ---------- the clues ----------
export const CLUES = {
  scratch: { name: '地板上的抓痕', text: '葉老先生房裡的地板上，一行一行細密的抓痕，有點、有線，排得整整齊齊，絕不是貓隨便亂抓的。' },
  almanac: { name: '《步天歌》抄本', text: '葉老先生手抄的星圖歌訣，把天上三垣二十八宿的星位，一顆一顆畫了出來。' },
  ageless: { name: '不老的貓', text: '葉老先生說：四十一年前，阿玄自己走進他家時，就已是一隻成貓。四十一年來，牠一根白毛也沒長。' },
  starmap: { name: '抓痕是星圖', text: '抓痕和《步天歌》對照，畫的是北方的天空。可是每一顆星都偏了一點——就像很久很久以前的天空。北斗旁邊，還多畫了一顆今天看不見的星。' },
  painting: { name: '《松下讀書圖》', text: '三百年前的畫師柳明遠所畫。畫中老人膝上一隻黑貓，額有白星。題款寫著：「玄奴伴我卅載，不見其老。」' },
  jincat: { name: '金萬貫的白貓', text: '金萬貫抱來的白貓，一看到阿玄的畫像就弓背炸毛。金萬貫出了天價，要買任何和「額有白星的黑貓」有關的東西。' },
  tianhuo: { name: '天火墜北山', text: '縣志〈災異〉：九百年前某夜，「天火墜於北山，聲如雷，光三夜不絕」。後來北山上蓋了觀星台。' },
  oldmen: { name: '玄貓與孤老', text: '縣志〈異聞〉中，每隔四五十年就記一位孤身的老人，身邊有一隻額有白星的黑貓。老人一死，貓就不見了；過些年，又出現在另一位孤老身邊。' },
  jinrise: { name: '金家驟富', text: '一百八十年前，金家先祖還是個挑夫，某日在北山腳下拾得一隻白貓，三年之內成了巨富。' },
  shard: { name: '天石碎片', text: '阿玄在觀星台下挖出的東西：烏黑的金屬，比鐵還重，摸起來是溫的，裡面有一點極細的光，像被關住的星。' },
  bond: { name: '玄的自述', text: '阿玄說：牠們只能附在貓的身上活下去；一隻貓老死，就換到附近剛出生的小貓身上。牠找的總是孤獨的老人，陪他們走完最後一程。' },
  two: { name: '同行者', text: '九百年前從天上落下來的，不只玄一個。還有一個叫「霜」的同伴。墜落之後，霜就和牠分開了。' },
  core: { name: '舟心三片', text: '玄的「舟」墜毀時，舟心碎成三片。三片合在一起，在客星回來的夜裡，就能向故鄉發出呼喚。' },
  comet: { name: '客星九百年一回', text: '城隍廟的碑上記著：天火墜落那夜，北斗旁有客星出現；欽天監推算，客星九百年回來一次。算起來，就是今年。' },
  lamps: { name: '葉老的批註', text: '葉老先生在《步天歌》最後一頁寫了一行小字：「玄之星序：自天樞始，循斗杓而行，至搖光；終於無名之客星。」' },
  ledger: { name: '金家祖訓', text: '金家祠堂裡的祖訓第一條：「凡大事，問白貓。」金萬貫的書房裡，一本帳冊記著一百八十年來每一筆大買賣，旁邊都註著一個「霜」字。' },
  confess: { name: '金萬貫的話', text: '金萬貫說：他從小就做同一個夢，夢裡有個冰冷的聲音告訴他該買什麼、該賣什麼。他的父親、祖父，都做過同樣的夢。' },
  want: { name: '霜的打算', text: '霜不想回去。牠要用舟心的力量，把自己永遠搬進一個人的身體裡——不再是貓，而是人，而且永遠不死。' },
};
