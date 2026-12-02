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
  // 《三日之後》
  wen: { name: '溫老爹', base: ['body_male_bronze', 'head_m_elder_light', 'beard_gray', 'vest_m_brown', 'pants_m_tan', 'shoes_m_black'],
    about: '柳巷的船家，撐了一輩子的渡船。一張臉被江風吹得像老樹皮，話不多。' },
  heng: { name: '阿蘅', base: ['body_female_light', 'head_f_light_green', 'hair_long_raven', 'tunic_f_blue', 'pants_f_tan', 'shoes_f_black'],
    about: '溫老爹的女兒，十七歲，從小在船上長大。上個月在回水灣的霧裡失蹤了三天，回來時說自己只出去了一個時辰。' },
  sichen: { name: '司辰', base: ['body_male_light', 'head_m_light_blue', 'hair_bedhead_platinum', 'shirt_m_white', 'pants_m_white', 'boots_m_black', 'cape_white'],
    about: '霧中銀塔裡的白衣人，自稱從一千年以後來。「司辰」是他的職位，不是名字——他已經忘了自己原來叫什麼。' },
  // 《長明燈》
  xiaoliu: { name: '小六', base: ['body_male_light', 'head_m_light_brown', 'hair_bedhead_black', 'shirt_m_teal', 'pants_m_brown', 'shoes_m_black'],
    about: '碼頭上的閒漢，跟著蔡鬼手「做生意」。從無名陵裡爬出來時，懷裡死死抱著一盞不會熄滅的燈。' },
  cai: { name: '蔡鬼手', base: ['body_male_olive', 'head_m_olive_brown', 'beard_black', 'vest_m_black', 'pants_m_charcoal', 'boots_m_black', 'cap_leather'],
    about: '城外的盜墓賊，五十來歲，又黑又瘦，一雙大手據說一夜能打通三丈深的盜洞。' },
  husan: { name: '胡三', base: ['body_male_taupe', 'head_m_taupe_brown', 'hair_buzzcut_black', 'vest_m_gray', 'pants_m_black', 'boots_m_black'],
    about: '蔡鬼手的同夥。在無名陵裡撬下了棺上的玉，從此再也沒有出來。' },
  zhongpo: { name: '鍾婆婆', base: ['body_female_taupe', 'head_f_amber_brown', 'hair_long_white', 'robe_f_black', 'shoes_f_black'],
    about: '北山東坡的守陵人，鍾家第七十代。老得看不出年紀，一雙眼睛卻清亮得嚇人。' },
  mingyi: { name: '明夷', base: ['body_female_pale', 'head_f_pale', 'hair_long_raven', 'robe_f_white', 'tiara_gold', 'shoes_f_black'],
    about: '兩千年前昭國的公主。國中大疫，她染了病，方士石淵讓她睡進寒晶的棺材，等待一個能治好她的後世。' },
};
// who is written in the notebook's list of people, once met (flag: met_<id>)
export const CAST = ['shen', 'xuan', 'he', 'ye', 'tan', 'xiaoyu', 'lu', 'jin', 'shuang', 'tieniu', 'huang', 'zhou'];
export const CASTS = { starcat: CAST, letters: ['shen', 'xiaoyu', 'zhou', 'wen', 'heng', 'tan', 'lu', 'huang', 'sichen'], lamp: ['shen', 'xiaoyu', 'xiaoliu', 'huang', 'cai', 'husan', 'lu', 'zhongpo', 'mingyi'] };

// the books on the shelf: the title screen offers each, and the save files say which one they hold
export const BOOKS = {
  starcat: { name: '星貓記', sub: '沈奇異聞錄之一', desc: '老秀才養了一隻四十一年不老的黑貓，地板上的抓痕，竟是九百年前的星空。' },
  letters: { name: '三日之後', sub: '沈奇異聞錄之二', desc: '一天早上，沈奇在書桌上發現一封自己筆跡的信，落款是三天之後：「別讓小雨上溫家的船。那面鏡子，不要碰。」' },
  lamp: { name: '長明燈', sub: '沈奇異聞錄之三', desc: '一個盜墓賊從北山東坡的無名陵裡爬出來，懷裡抱著一盞燒了兩千年、沒有油也不燙手的燈：「她在睡覺……她睜開眼睛了。」' },
};
export const TITLES = {
  lamp: ['序章　長明燈', '第一章　從地底爬出來的人', '第二章　鬼手老蔡', '第三章　守陵人', '第四章　無字碑', '第五章　入陵', '第六章　醒來的人', '第七章　日出', '尾聲'],
  letters: ['序章　桌上的信', '第一章　我的筆跡', '第二章　阿蘅的鏡子', '第三章　回水灣', '第四章　霧夜行舟', '第五章　司辰', '第六章　一封信的重量', '第七章　錨', '尾聲'],
};
export const CH_TITLES = ['序章　信不信由你', '第一章　樓上的抓聲', '第二章　畫中的貓', '第三章　架閣庫', '第四章　夜行北山', '第五章　玄', '第六章　七星燈', '第七章　金府夜探', '第八章　星落之夜', '尾聲'];

TITLES.starcat = CH_TITLES;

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
  l_letter: { name: '桌上的信', text: '「沈奇：十七日夜裡，無論如何，別讓小雨上溫家的船。還有，那面鏡子，不要碰。——沈奇，九月十八日」今天才九月十五。' },
  l_hand: { name: '我的筆跡', text: '信上是我的字，連「之」字拖得太長、「無」字四點連成一橫的毛病都一樣。紙是我慣用的竹紙，濕過又乾了，有一股河水的腥味。' },
  l_zhou: { name: '老周看見的人', text: '打更的老周說：昨夜三更，他看見「我」渾身濕透，站在我家門口，彎腰把一樣東西塞進門縫，然後往江邊走了。那時我明明在床上睡覺。' },
  l_vanish: { name: '阿蘅的三天', text: '阿蘅撐船進了回水灣的霧裡，她覺得只過了一個時辰，岸上卻已經過了三天。' },
  l_tower: { name: '霧中之塔', text: '阿蘅說：霧裡沒有聲音，心跳變得很慢。霧中央的沙洲上有一座銀色的塔，塔裡一個白衣男人坐在井邊，說他在等人，「不是你」。' },
  l_mirror: { name: '那面鏡子', text: '阿蘅從塔裡撿回來的圓鏡，照不出人的臉。我碰了它，看見三天之後的事：霧裡的小雨被銀光吞沒，一動也不動；還有渾身濕透、站在自家門口的我。' },
  l_fang: { name: '方大的三年', text: '災異志：一百二十年前九月，船家方大入回水灣的霧中，「自言一夜」，歸來時岸上已過三年，容貌一點未改。' },
  l_lu: { name: '陸放的筆記', text: '八十年前讀書人陸放夜泊回水灣：「水中有塔，其色如銀，塔中有人，白衣，自言自千載之後來，候一人。」' },
  l_cycle: { name: '六十年一霧', text: '黃廟祝說：回水灣的大霧六十年一回，總在九月十七的夜裡起，十八的傍晚散。今年正好是第六十年。' },
  l_well: { name: '塔中的井', text: '司辰說：從井裡扔下去的東西，會落在三天以前的河面上。我收到的信，就是從這口井裡出去的——它從三天之後來。' },
  l_anchor: { name: '錨的三環', text: '司辰說：外環釘住「來處」，中環釘住「此刻」，內環釘住「去處」。釘錯了，井擰出的結就會散，信就到不了它該去的地方。' },
  m_lamp: { name: '不滅的燈', text: '小六從墓裡帶出來的青銅鳥形燈。沒有油，沒有燈芯，一朵藍白色的火苗懸在燈盞上半分，不搖不晃；手指湊過去，不燙，反而一陣涼意。' },
  m_words: { name: '小六的話', text: '「燈沒有滅……兩千年了，燈沒有滅……她在睡覺……胡三哥去拿那塊玉……她睜開眼睛了。」' },
  m_frost: { name: '小六的手', text: '小六兩隻手背上都是紫黑色的凍傷。北山東坡再冷，也不至於把人的手凍成這樣。' },
  m_coffin: { name: '冰棺與寒心', text: '蔡鬼手說：墓道兩邊的長明燈全亮著；最裡面的石室有一口透明的冰棺，躺著一個嘴唇還紅的少女。棺蓋嵌著一塊鴿蛋大的玉，胡三一撬，燈全暗了一暗，她睜開了眼睛，寒氣漫了出來。' },
  m_hu: { name: '胡三還在墓裡', text: '胡三被漫出來的寒霜纏住了腳，沒有跟出來，已經十天了。蔡鬼手說那塊玉還在棺材底下——他還會回去。' },
  m_record: { name: '無名陵地誌', text: '最早的地誌：「北山東坡有陵，不封不樹，立碑無字，不知葬者何人。有鍾氏世守之。」' },
  m_sun: { name: '孫頤的筆記', text: '前朝道士孫頤夜宿東坡：「夜見碑上微光如字，以燭照之，則滅。」' },
  m_vow: { name: '守陵人的誓', text: '鍾婆婆說：兩千年前，昭國方士石淵讓染了疫的明夷公主睡進冰棺，葬在這裡，命鍾家世代守陵：「碑上有字之日，就是公主醒來之時。」' },
  m_stele: { name: '石淵的碑文', text: '寒晶能讓一切慢下來；疫蟲怕寒，要在寒晶中凍上兩千年才死盡。棺上的「寒心」是寒氣的樞紐。公主出棺，寒氣散盡，所寄的兩千年歲月會一夕而歸。「請代石淵，陪公主看一次日出。」' },
  m_path: { name: '燈下無板', text: '鍾婆婆的祖傳口訣：墓道地上有翻板，「燈下無板」——有長明燈照著的地方，是安全的。' },
  want: { name: '霜的打算', text: '霜不想回去。牠要用舟心的力量，把自己永遠搬進一個人的身體裡——不再是貓，而是人，而且永遠不死。' },
};
