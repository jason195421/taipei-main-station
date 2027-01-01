import {esc} from './phone-ui.js'
import {icon} from './icons.js'
import {dishes} from './dishes.js'
import {NOTE,after,banks,cross,hidden,mention,mosaic,starts,strip,words,worth} from './cui-mine.js'

// 脆: a text-first feed of fictional MRT riders. Ambient posts are written for
// this station. Riders who photograph the player hand their still to the phone
// through window.bl12Social (src/social/feed.ts); the post follows 10–40 s later,
// as if they typed it. Counts are functions of time, so nothing runs per frame.
// Posts live for this tab. Session storage is optional and never needed to start.

const $=id=>document.getElementById(id)
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const rand=(a,b)=>a+Math.random()*(b-a)
const pick=list=>list[Math.floor(Math.random()*list.length)]
const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}

export const cuiSymbol=['脆','cui','#ffdb7d','#ee861b','<path fill="#fff" d="M24 11h16a13 13 0 0 1 13 13v8a13 13 0 0 1-13 13H29l-10.5 8.5 1.6-9.4A13 13 0 0 1 11 32v-8a13 13 0 0 1 13-13Z"/><text x="32" y="36.6" text-anchor="middle" font-size="22" font-weight="800" fill="#9c4c07">脆</text><circle cx="50.5" cy="52" r="2.3" fill="#fff9"/><circle cx="45" cy="56.4" r="1.5" fill="#fff9"/>']

// [name, handle, avatar, hue]. The first 24 are the station's riders by crowd
// model, so a rider keeps one account. Handles carry no @.
const people=[
 ['阿哲通勤中','zhe.commute','哲',204],['小米粒','rice.grain','米',38],['無糖綠','no.sugar.green','綠',140],
 ['Ivy 在板橋','ivy.banqiao','I',328],['下一站是週末','next.stop.weekend','週',262],['早八人','early.eight','早',18],
 ['台北濕冷觀察員','taipei.damp','濕',190],['Kevin 的日常','kevin.daily_','K',222],['芋圓少冰','taro.ball.less.ice','芋',282],
 ['吐司邊收集者','crust.collector','吐',30],['捷運上的貓','cat.on.mrt','貓',12],['一顆茶葉蛋','one.tea.egg','蛋',44],
 ['阿嬤的孫子','grandma.grandson','嬤',350],['藍線居民','blue.line.local','藍',214],['Mia 要早睡','mia.sleep.early','M',300],
 ['加班到天亮','overtime.dawn','夜',236],['小林不想上班','lin.no.work','林',160],['慢慢走的人','walk.slowly','慢',96],
 ['豆漿要溫的','warm.soymilk','豆',48],['YC','yc.notes','Y',184],['轉乘達人','transfer.pro','轉',200],
 ['今天也穿太少','too.few.layers','冷',176],['傘又忘了帶','forgot.umbrella.again','傘',250],['Jenny 學英文','jenny.learns','J',318],
 ['雞排配珍奶','chicken.and.boba','雞',24],['月台邊的花','platform.flower','花',336],['Ray 拍照中','ray.shoots','R',208],
 ['西門町走跳','ximen.walker','西',4],['永春的小陳','yongchun.chen','陳',120],['南港上班族','nangang.office','南',226],
 ['頂埔來的','dingpu.kid','埔',150],['海山早餐控','haishan.breakfast','海',36],['工程師阿凱','kai.debugs','凱',244],
 ['研究生的眼袋','grad.eyebags','研',270],['肉鬆蛋餅','floss.egg.roll','鬆',40],['Sandy 不吃香菜','sandy.no.cilantro','S',110]
]
const rider=model=>((model%24)+24)%24
// Your own account.
const me=['我','me.at.bl12','我',168]
// (2026-12-23, David) The station's own account has one sponsored post in the feed; the name in it opens the real profile.
const desk=['月台小編','bl12.platform','台',172]
const person=who=>who===-2?desk:who<0?me:people[who]
const follow={id:-1,who:-2,text:'歡迎追蹤 @freddy_yanfu 了解遊戲最新動態',at:Date.now()-26*3600000,goal:823,tau:3600000,url:'https://www.threads.com/@freddy_yanfu',liked:false}

// [text, tags, likes, ...replies]. Tags: m morning, d day, e evening, n late,
// x after closing; r on a train, p on the platform.
const pool=[
 ['板南線今天是怎樣，台北車站一上來就被擠成薄片','mr',412,'早上的板南線就是這樣，習慣就好','薄片笑死','建議提早十分鐘出門（雖然我也做不到）'],
 ['為什麼每次門要關的時候都有人衝進來，然後背包被夾住','r',236,'我就是那個人，對不起','下一班兩分鐘後就來了啊'],
 // (2026-12-28: a player asked on Threads why the 檳榔攤 is nowhere to be found: it is upstairs, a few steps from the lift)
 ['找了三天，原來檳榔攤在樓上！月台中間的電梯坐上去，出來走幾步就到了','p',618,'難怪我在月台繞了五圈','阿嬤包葉子的手速，我看到忘記買','樓上還有早餐店，不要跟別人說'],
 ['樓上早餐店的鐵板麵，香味一路飄到電扶梯口，我本來只是要轉車的','p',447,'結果幾點才到公司','加蛋，謝謝'],
 ['樓上有香腸攤，可以跟老闆擲骰子贏香腸。我現在手上什麼都沒有','p',823,'老闆：再一把嘛','懂，我也是走路回家的'],
 ['看到廣告寫「離捷運 0 分鐘」，抬頭一看，那間房子就蓋在月台上，公設 97%','p',1288,'三坪而已，但走路到月台只要 0 分鐘','早上七點每 90 秒有人從你家客廳經過','房仲：這就是蛋黃區的蛋黃','公設就是整座台北車站啊'],
 ['博愛座上的學生，旁邊站著拄拐杖的阿伯，你真的沒看到嗎','r',2210,'也許他身體不舒服，不要每次都先罵','我上次讓位，阿伯還說謝謝少年仔','博愛座的戰爭永遠不會結束'],
 ['說一聲「借過」很難嗎？用推的是怎樣','',864,'真的，借過兩個字不會少一塊肉','人太多的時候說了也沒人聽到啦'],
 ['每天在台北車站轉車，我已經可以閉著眼睛走到板南線了','p',147,'地下街迷路的我表示羨慕','我在台北車站還是會走錯出口'],
 ['濕冷到骨頭裡，外面在飄毛毛雨，只有車廂裡人一多才暖起來','',533,'這大概是擠捷運唯一的好處','台北的冬天就是這樣，不下雨就不是台北'],
 ['下雨天的車廂地板永遠是濕的，拜託大家把傘綁好','r',198,'傘套是你的好朋友','我的白鞋已經陣亡'],
 ['早餐店阿姨今天請我吃早餐，一整天心情都好','m',671,'好羨慕，我家樓下那間只會問我要不要加辣','讓你開心就好，阿姨是天使'],
 ['站在門邊的可以往裡面走一下嗎，中間明明還很空','r',955,'門邊的人：我下一站就要下車','每次都是門口塞爆，中間空蕩蕩'],
 ['月台上排隊的線畫得那麼清楚，還是有人站在正中間擋路','p',302,'先下後上，拜託'],
 ['戴耳機聽歌聽到跟著哼出來，旁邊的人看了我一眼，好想原地消失','',1530,'我也幹過，社死','說不定他覺得你唱得不錯'],
 ['對面的小朋友一直盯著我，我對他笑一下，他就把臉埋進媽媽懷裡','r',742,'小朋友的反應都好真實','被小孩嫌棄的感覺 XD'],
 ['今天的板南線好安靜，大家都在滑手機，只剩列車的聲音','r',122],
 ['上班族的早晨：咖啡、悠遊卡，還有永遠擠不完的台北車站','m',389,'少了一個：遲到的焦慮'],
 ['車子誤點兩分鐘，月台上的人就開始焦慮，台北人真的很急','p',476,'那兩分鐘就是打卡的兩分鐘啊','我就是很急的那個'],
 ['在捷運上看到有人在背單字，好認真，突然覺得自己好廢','',318,'我在捷運上都在睡覺','多益快到了嗎'],
 ['末班車前的台北車站，每個人都走得好快','n',207],
 ['坐過站了，現在在往回搭的路上，人生','',689,'睡著了吧','我上次直接坐到底站'],
 ['為什麼總有人在車廂裡講電話講超大聲，我不想知道你晚餐要吃什麼','r',1820,'而且通常還開擴音','全車廂都知道他明天要去看牙醫了'],
 ['剛剛有個阿嬤說「少年仔，坐啦」，硬把我按在座位上，我才 25 歲','r',3104,'阿嬤的愛不能拒絕','你是不是看起來很累','好溫暖的故事'],
 ['通勤一小時剛好看完一集劇，這就是我的追劇時間','',156],
 ['台北車站的地下街是不是會自己變形，每次走都覺得不一樣','p',920,'什麼 Y 區、Z 區，我到現在還搞不清楚','跟著人潮走就對了'],
 ['在月台等車的時候看著對面月台的人，有種在看平行世界的感覺','p',264],
 ['悠遊卡餘額不足卡在閘門，後面排了一整排人，好想哭','pm',588,'設自動加值，救了我好幾次','後面的人應該也都經歷過'],
 ['月台的廣告換了，香菜牙膏那個燈箱是認真的嗎','p',573,'刷完牙覺得自己像一碗麵線','我阿嬤：哪裡買'],
 ['每次在捷運上都好想睡，車子晃一晃就睡著，這是什麼魔法','r',811,'捷運搖籃曲','我有一次睡到流口水'],
 ['有人在車廂裡剪指甲，我真的不懂','r',1377,'這個真的很誇張','我也看過，聲音超清楚'],
 ['下班的板南線，每個人臉上都寫著好累','e',452,'辛苦了大家'],
 ['週五晚上的捷運，空氣裡都是快樂的味道','e',633,'因為明天不用上班'],
 ['捷運上最尷尬的是跟同事在同一節車廂，到底要不要打招呼','',1194,'假裝沒看到，大家都輕鬆','然後在同一站下車，更尷尬'],
 ['旁邊的人看影片沒戴耳機，聲音好大','r',368,'現在連短影音都開聲音了'],
 ['拉環好高，我每天都在練習踮腳','r',507,'抓扶桿比較實在','155 公分的痛'],
 ['台北車站人那麼多，可是大家都好安靜，這就是台北吧','p',291],
 ['好想吃早餐店的蘿蔔糕，可是要先撐到出站','m',244,'出站再吃，忍住','加蛋加醬油膏'],
 ['提醒一下：捷運付費區不能吃東西、喝飲料，口香糖也不行，被抓到罰很重','',1045,'水也不行嗎','對，連水都不行','好啦知道了'],
 ['看到一位姐姐在讀紙本小說，車子在晃她還是看得好專心','r',187],
 ['列車進站的風好大，我的瀏海','p',426,'早上抓好的頭髮一秒破功'],
 ['門口的大叔一直不往裡面走，後面的人都上不了車','r',299],
 ['捷運的椅子冬天坐下去好冰，屁股瞬間清醒','r',378,'不鏽鋼椅的威力'],
 ['在台北住了五年，還是記不住每條線的顏色','',230,'板南線是藍色的啦','藍、紅、綠、棕、橘，夠用了'],
 ['外國旅客問我怎麼去西門，我用破英文加比手畫腳，成功了','p',902,'國民外交成功','西門就在下一站耶'],
 ['有人在車上畫眼線，車子在晃耶，好穩','r',1101,'這是神技','我在家裡都畫不好'],
 ['今天終於搶到位子，感覺可以多活一天','mr',613],
 ['凌晨的台北車站好空，跟白天像兩個世界','x',338],
 ['末班車走了，月台的燈還亮著，好像整個車站都在等明天','x',1263,'好有畫面','這句好美'],
 ['加班到這個時間，捷運已經收班了，只能叫車','x',415,'辛苦了','明天記得吃早餐'],
 ['首班車六點，再撐一下','x',96],
 ['早上第一班車人好少，可以挑位子坐的感覺好奢侈','m',281],
 ['月台上有一對情侶在告別，車門關上的那一刻好像電影','pe',744],
 ['背大背包的人，可以把背包背到前面嗎，真的會打到人','r',1490,'後背包前背是基本禮貌','我每次都被打到頭'],
 ['車上有個小朋友在數站名，數得好認真，全車廂都在聽','r',519],
 ['今天看到有人穿得跟我一模一樣，我們都假裝沒看到','',1672,'撞衫最尷尬','你們應該合照'],
 ['手機只剩 5% 電，在捷運上焦慮到不行','',205],
 ['博愛座上睡著的上班族，應該是真的很累，大家就不要拍他了吧','r',2387,'同意，大家都辛苦','博愛座也不是只能給特定的人坐'],
 ['車窗玻璃反射的自己好憔悴，原來我每天都長這樣去上班','r',934,'捷運玻璃是照妖鏡','燈光的問題啦'],
 ['站務員好有耐心，一個阿伯一直問同一個問題，他都笑著回答','p',687],
 ['在捷運上被陌生人提醒「你的鞋帶掉了」，台北還是很多好人','',455],
 ['下車的人還沒下完就往裡面擠，到底在急什麼','r',803,'先下後上很難嗎'],
 ['台北車站到底有幾個出口，我只知道我都會走錯的那一個','p',1129,'M 出口跟 Z 出口根本是兩個世界','問站務員最快'],
 ['捷運上睡著靠到陌生人的肩膀，醒來對方還對我笑，好溫柔','r',2049,'你遇到天使了','換成我會嚇死'],
 ['有沒有人跟我一樣，每天都在同一節車廂、同一個門上車','',571,'第 3 車第 2 個門，固定班底','這樣下車剛好對到電扶梯'],
 ['今天的晚霞應該很美，可惜我在地下三樓','e',388],
 ['早餐吃什麼這件事我每天都要想一次，然後每天都買一樣的','m',762,'蛋餅加大冰奶，永遠的答案'],
 ['車子一晃沒抓好，整個人撞到旁邊的人，一直說對不起','r',196],
 ['看到有人在車上偷吃早餐，大家就假裝沒看到好嗎，早上都很趕','r',618,'不行，規定就是規定','你是不是在說你自己'],
 ['今天捷運上好多人戴口罩，是不是又開始流感了','',342,'冬天了，大家保重'],
 ['往南港展覽館的車今天好擠，差點下不了車','er',287]
]

// Posts about the player: the meal (1–10, 12 and 13, as src/player/meal.ts names them, from 1), the place and the cause.
// (2026-12-29) A line gets the place and what the post is about (src/social/story.ts Facts), as it was when it happened; one that would not be true then says nothing.
// (2026-12-30: what they were bought as, so in 「」. Not told of the morning's six: morning().)
const called=id=>'「'+dishes[id].name+'」',meals=['',called(1),called(2),called(3),called(4),called(5),'大冰奶',called(7),called(8),called(9),called(10),'烤香腸',called(15),called(16),called(20)]
const morning=it=>it.food>0&&it.food<7
const spot=at=>at.aboard?'往'+at.dest+'的板南線上':'台北車站的月台上'
const room=at=>at.aboard?'節車廂':'個月台'
const captions={
 1:[at=>'對面的人直接拆開一份小被被吐司開吃，美乃滋的味道整個飄過來，我早餐都還沒吃欸',
   ()=>'現在可以在捷運上吃小被被吐司了嗎？是我錯過什麼新規定',
   at=>spot(at)+'有人在啃吐司，吃得好認真，連吐司邊都沒放過'],
 2:[at=>'有人在捷運上吃蛋餅，醬油膏的味道整'+room(at)+'都聞得到，大家都餓了',
   at=>spot(at)+'有人默默打開一盒蛋餅…各位說，這算不算犯規',
   ()=>'蛋餅在捷運上吃也太勇了吧，醬油膏滴下來怎麼辦'],
 3:[()=>'旁邊的人在吃阿公67蛋堡，肉排的香味我真的會謝',
   ()=>'在捷運上吃蛋堡的人，你知道你被拍了嗎（我就是拍的那個）',
   at=>(at.aboard?'第 '+at.car+' 車，':'月台上，')+'阿公67蛋堡一口接一口，好像完全沒在怕的'],
 4:[at=>'捷運上有人在吃早餐，整'+room(at)+'都是蘿蔔糕的味道…',
   at=>'蘿蔔糕配醬油膏的味道正在'+(at.aboard?'第 '+at.car+' 車':'月台')+'擴散中，誰來救救我的肚子',
   ()=>'第一次看到有人在捷運上吃煎蘿蔔糕，還吃得那麼香'],
 5:[()=>'有人在捷運上吃薯餅，炸物的味道真的藏不住',
   at=>spot(at)+'突然一股薯餅味，找了一下，原來是這位',
   ()=>'薯餅好香喔，可是這裡是捷運欸'],
 6:[at=>'有人在捷運上插吸管喝奶茶，吸到底那個聲音整'+room(at)+'都聽得到',
   ()=>'捷運上喝大冰奶…我知道很渴，但罰款是 1,500 起跳喔',
   at=>spot(at)+'有人邊滑手機邊喝大冰奶，好自在'],
 7:[()=>'有人在捷運上吃實實湯圓，薑湯的味道飄過來，突然覺得冬天到了',
   at=>spot(at)+'有人捧著一碗湯圓在吃，一顆老一歲，他吃好快',
   ()=>'在捷運上吃湯圓…我該檢舉他，還是跟他說冬至快樂'],
 8:[()=>'有人在捷運上吃哆嗦湯圓，剉冰灑出來怎麼辦啦',
   at=>spot(at)+'有人端著一座冰山在吃，仔細看上面是湯圓',
   ()=>'燙的湯圓放在冰上面吃，他的嘴巴知道現在是什麼季節嗎'],
 9:[()=>'有人在捷運上吃他很壞湯圓，一咬芝麻整個流出來，我看得比他還緊張',
   at=>'整'+room(at)+'都是桂花跟芝麻的味道，我以為我在夜市',
   at=>spot(at)+'有人在吃他很壞湯圓，笑起來牙齒黑黑的'],
 10:[()=>'有人在捷運上喝紅茶，喝著喝著開始嚼，原來裡面是湯圓',
   at=>spot(at)+'有人捧著一碗紅茶在撈，撈出來是湯圓，我想了一下才懂',
   ()=>'紅茶配湯圓，早餐跟冬至一次解決，這個人很有效率'],
 11:[at=>'整'+room(at)+'都是烤香腸的味道，我的便當突然不香了',
   ()=>'吃烤香腸的這位，可以告訴我你在哪裡買的嗎',
   at=>spot(at)+'有人拿著一支烤香腸在啃，旁邊的人都在吞口水'],
 14:[at=>'整'+room(at)+'突然很安靜，然後大家同時看向那盒臭豆腐',
   ()=>'有人在捷運上吃臭豆腐。我再說一次，在捷運上',
   at=>spot(at)+'有人打開一盒臭豆腐，旁邊的人自動讓出一個圈'],
 12:[at=>'有人在捷運上吃鐵板麵，黑胡椒的味道整'+room(at)+'都是，我眼鏡都起霧了',
   at=>spot(at)+'有人站著吃鐵板麵，吸麵的聲音比廣播還大聲',
   ()=>'在捷運上吃鐵板麵，還有荷包蛋…這個人是把早餐店搬進來了嗎'],
 13:[at=>'有人在捷運上吃雞排，整'+room(at)+'的人都轉過去看，包括我',
   at=>spot(at)+'有人拿著一片比臉還大的雞排在啃，胡椒灑了一地',
   ()=>'誰在捷運上吃雞排啦，我剛說今天開始減肥'],
 0:[()=>'捷運上有人在吃早餐，香到我都餓了',
   at=>spot(at)+'有人在吃東西，大家都在偷看，只有他自己不知道'],
 extinguisher:[()=>'台北車站有人在噴滅火器？？',
   at=>spot(at)+'突然一陣白煙，我還以為失火了，結果是有人拿滅火器在噴',
   ()=>'剛剛在捷運看到有人亂噴滅火器，站務員應該快到了吧',
   at=>'整'+room(at)+'白茫茫一片，是誰把滅火器拿來玩',
   ()=>'滅火器不是這樣用的啦'],
 // (2026-12-19) An extinguisher thrown at a rider (src/crowd/bumps.ts clobbered; the cause 'hurled').
 hurled:[at=>(at.aboard?'捷運上':'月台上')+'有人丟滅火器？？',
   ()=>'這個人是不是瘋了，滅火器整支丟出去',
   at=>'砰一聲，整'+room(at)+'都回頭，有人把滅火器砸到別人身上',
   ()=>'滅火器很重欸，砸到頭怎麼辦',
   ()=>'剛剛被滅火器砸到的那位還好嗎…丟的人一臉沒事',
   ()=>'拍到丟滅火器的人了，站務員快來'],
 // (2026-12-18) The fire alarm, 博愛座, bumping into people, and the cockroach (src/social/feed.ts causes).
 fireAlarm:[()=>'台北車站剛剛警鈴大響，原來是有人去按火警警報器…',
   ()=>'警鈴響了快一分鐘，廣播說是誤報，所以到底是誰按的',
   ()=>'火警警報器不是拿來按好玩的啦，整個月台都在看',
   at=>'整'+room(at)+'都是警鈴聲，還以為真的失火了',
   ()=>'親眼看到有人按火警警報器，這樣會被罰錢吧？',
   ()=>'拍到按警報器的人了，站務員還在廣播說是誤報'],
 prioritySeat:[(at,it)=>it.young&&it.phone&&'年輕人坐博愛座滑手機…',
   (at,it)=>it.elder&&(at.aboard?'第 '+at.car+' 車':'這班車')+'的博愛座，旁邊的長輩站好久了欸',
   (at,it)=>it.elder&&'博愛座上的這位，你真的沒看到旁邊的長輩嗎',
   (at,it)=>it.elder&&'我知道博愛座不是不能坐，但旁邊有長輩站著耶',
   (at,it)=>it.phone&&spot(at)+'有人一坐上博愛座就開始滑手機，頭都沒抬過',
   at=>(at.aboard?'第 '+at.car+' 車':'這班車')+'的博愛座有人坐了，整節車廂都在用眼神討論',
   ()=>'拍給大家評評理，博愛座這樣坐可以嗎'],
 bump:[()=>'台北車站有人一直撞人…',
   at=>spot(at)+'有個人走路不看路，連撞了好幾個人，一句對不起都沒有',
   ()=>'剛剛在月台被撞，回頭一看他又去撞下一個',
   ()=>'走路可以看一下前面嗎，撞到人很痛欸',
   at=>'這位在'+(at.aboard?'車廂':'月台')+'裡橫衝直撞的，到底在趕什麼啦',
   ()=>'拍到一直撞人的那位了，大家出門小心'],
 rat:[at=>'北車有勞贖？！',at=>'在月台等車，結果先等到勞贖',at=>'台北車站這位跑得比我轉車還快'],
 cockroach:[at=>(at.aboard?'捷運車廂裡':'台北車站月台上')+'有蟑螂！！！跑超快',
   ()=>'剛剛一隻大蟑螂在月台上散步，旁邊的人尖叫到我耳朵痛',
   ()=>'台北車站的蟑螂也在通勤嗎',
   ()=>'拍到了，你們看得到牠嗎？就在地板上那隻'],
 // (2026-12-18) Breakfast thrown at a rider (src/player/litter.ts).
 thrown:[(at,it)=>morning(it)&&(at.aboard?'捷運上':'月台上')+'有人把早餐丟到別人身上…',
   (at,it)=>morning(it)&&'早餐是拿來吃的，不是拿來丟人的好嗎',
   (at,it)=>it.food===6&&'整'+room(at)+'都是奶茶味，有人把大冰奶甩出去了',
   (at,it)=>it.food>6&&(at.aboard?'捷運上':'月台上')+'有人把'+meals[it.food]+'丟到別人身上…',
   (at,it)=>it.food>6&&meals[it.food]+'是拿來吃的，不是拿來丟人的好嗎',
   (at,it)=>it.what==='boba'&&'整杯珍奶就這樣飛過去，珍珠比人先到',
   (at,it)=>it.what==='bag'&&(at.aboard?'捷運上':'月台上')+'有人提著一袋東西，然後那一袋就飛到別人身上了',
   ()=>'剛剛被丟中的那位整個傻眼，丟的人還一臉沒事',
   (at,it)=>morning(it)&&'拍到亂丟早餐的人了，地上還一堆垃圾',
   (at,it)=>it.food>0&&'吃不下可以帶回家啊，丟人是怎樣',
   (at,it)=>!it.food&&'東西可以好好拿著嗎，剛剛有人直接丟到別人身上'],
 // (2026-12-18) An order from 快到了 coming down on a parachute (src/crowd/sky.ts).
 // (2026-12-19) 博愛座保衛戰 (src/duel): a flying kick over a 博愛座, slapstick and nobody hurt; a seat given up kindly.
 duel:[()=>'北捷驚見飛踢！博愛座之爭',
   at=>(at.aboard?'第 '+at.car+' 車':'這班車')+'剛剛上演格鬥遊戲，阿姨整個飛出去，然後自己站起來去旁邊坐好了',
   ()=>'博愛座之爭進入新階段，我是不是在看快打',
   ()=>'阿姨飛出去的那一刻全車廂都安靜了，接著大家一起笑出來',
   ()=>'這是在拍短片嗎？一個飛踢，阿姨還自己拍拍衣服去找位子坐',
   at=>spot(at)+'博愛座前面打起來了，我還聽到廣播說第一站',
   ()=>'阿姨沒事，還很有精神地說「我坐這邊就好」，只有大家的下巴掉了'],
 // (2026-12-23) A rider's selfie with the player behind them (src/crowd/snaps.ts).
 selfie:[()=>'自拍的時候沒發現，後面那位也太搶鏡',
   at=>'在'+(at.aboard?'捷運上':'北車月台')+'跟傳說中的那個人合照了（他不知道）',
   ()=>'不要看我，看後面',
   at=>'今天等車的紀念照，背景是'+room(at).slice(1)+'最忙的人'],
 // (2026-12-25) The one who films everything has filmed the player (src/live/filmer.ts): their own post.
 filmed:[()=>'今天在北車直播，有個路人一直看鏡頭，應該是粉絲吧',
   ()=>'直播到一半遇到野生的路人，表情超真實',
   ()=>'問他要不要入鏡，他說不用。所以我就拍了',
   ()=>'直播結束！最高 14 個人在看，其中一個是他',
   ()=>'大家覺得他有認出我嗎？他一定有認出我',
   ()=>'謝謝這位路人，今天的觀看都是你給的'],
 kindSeat:[()=>'剛剛看到一個年輕人馬上起來讓座給阿姨，今天的北捷好溫暖',
   at=>(at.aboard?'第 '+at.car+' 車':'這班車')+'有人讓座，阿姨一直說謝謝，看了心情很好',
   ()=>'博愛座不是不能坐，看到需要的人起來讓就好，像這位一樣',
   ()=>'阿姨說「少年仔人真好」，旁邊的人都在偷笑'],
 delivery:[(at,it)=>morning(it)&&(at.aboard?'捷運車廂裡':'台北車站月台上')+'有早餐從天上掉下來？？還有降落傘',
   (at,it)=>it.food>6&&(at.aboard?'捷運車廂裡':'台北車站月台上')+'有'+meals[it.food]+'從天上掉下來？？還有降落傘',
   ()=>'剛剛親眼看到外送從天花板空投下來，那個人接得超準',
   (at,it)=>spot(at)+'突然一個小降落傘飄下來，下面掛著一'+(morning(it)?'份早餐':it.food>0?'份'+meals[it.food]:'包東西')+'…現在外送都這樣喔',
   ()=>'快到了是什麼？我也要下載',
   (at,it)=>'他抬頭接住'+(morning(it)?'早餐':it.food>0?meals[it.food]:'那包東西')+'的那一刻，整'+room(at)+'都安靜了',
   (at,it)=>'天上掉'+(morning(it)?'早餐':it.food>0?meals[it.food]:'東西下來')+'這種事真的會發生，我拍到了'],
 // (2026-12-27) 筊杯, the sausage man's dice, 檳榔, 珍奶, a snowball, an umbrella indoors, the black bag (src/crowd/bumps.ts sight).
 jiaobei:[at=>spot(at)+'有人在擲筊，旁邊的人車都不搭了，全部停下來等答案',
   ()=>'「喀」一聲，低頭一看，有人在等車的時候擲筊',
   ()=>'他連擲了好幾次，我不知道他在問什麼，但是我比他還緊張',
   ()=>'原來搭捷運之前可以先問一下',
   ()=>'有人在北車擲筊，我猜是在問下一班有沒有位子'],
 dice:[()=>'北車裡面有香腸攤，還可以跟老闆擲骰子，我今天不用回家了',
   ()=>'這位為了一支香腸，擲骰子的表情比我去面試還認真',
   ()=>'骰子在碗裡轉的那三秒，旁邊沒有人在呼吸',
   ()=>'本來要去轉車，結果站在香腸攤旁邊看人擲骰子看了十分鐘',
   (at,it)=>it.won===false&&'他輸了。老闆收骰子的手勢好熟練',
   (at,it)=>it.won&&'他贏了。老闆夾香腸的手停了一下'],
 betel:[at=>spot(at)+'有人邊走邊嚼檳榔，然後「呸」一聲，我直接往後退三步',
   ()=>'現在還有人在捷運站裡吐檳榔喔',
   ()=>'穿白鞋的人請注意，北車有人在吐檳榔',
   ()=>'清潔阿姨的眼神已經鎖定他了',
   at=>'整'+room(at)+'都在看地上那一灘紅的'],
 boba:[()=>'有人喝珍奶喝到一半噴出來，珍珠跑得比我還快',
   ()=>'剛剛有一顆珍珠從我面前飛過去，我沒有在開玩笑',
   at=>spot(at)+'有人把珍奶當水槍，整排的人都在閃',
   ()=>'地上那幾顆珍珠大家不要踩，我已經幫你們踩過了',
   ()=>'珍奶是用喝的，不是用噴的'],
 snow:[()=>'台北車站有人在丟雪球？？雪是哪裡來的',
   ()=>'去合歡山沒看到雪，在北車看到了',
   at=>spot(at)+'有人捏了一顆雪球，然後看著我。我現在有點害怕',
   ()=>'第一次在台灣看到打雪仗，而且是在捷運站裡',
   ()=>'他丟出去那一下，有練過'],
 umbrella:[()=>'室內撐傘，而且還用跑的，北車今天是怎麼了',
   at=>spot(at)+'有人撐著傘開過去，所有人自動往兩邊站好',
   ()=>'站裡面沒有下雨，可是我被雨傘推了一下',
   ()=>'終於有人想到人太多的時候要怎麼走了：撐傘',
   ()=>'本來以為漏水了，結果只是有人想走快一點'],
 sick:[()=>'旁邊有人拿著嘔吐袋在吐，希望他沒事',
   ()=>'原來北車的嘔吐袋真的有人用',
   ()=>'聽到那個聲音，旁邊的人很有默契地退了兩步',
   ()=>'至少他有用袋子，已經很有公德心了'],
 sack:[()=>'有人把用過的嘔吐袋丟出去。對，用過的',
   ()=>'嘔吐袋在空中飛的時候，時間是慢的',
   ()=>'那個袋子是要綁好丟垃圾桶的啊',
   ()=>'被丟到的那位，今天應該可以請假了'],
 // (2026-12-30) A 掌心煙火 that has gone off, and whoever has thrown it (src/festive); the first three as with the 行動電源 before it.
 fireworks:[at=>(at.aboard?'車廂裡':'月台')+'剛剛「砰」一聲，'+(at.aboard?'大家都醒了':'不是列車進站')+'，是有人在丟煙火',
  (at,it)=>it.bell&&'警報是煙火弄響的，大家抬頭看了一下，繼續排隊',
  ()=>'有一個人臉黑黑的站在那邊眨眼睛，看起來人沒事',
  ()=>'煙火看過很多次，第一次看到有人用臉接',
  ()=>'煙火要去河邊放，不要在車站丟，謝謝'],
 // (2026-12-30) A 彩球 that has opened (src/cheer).
 confetti:[at=>spot(at)+'有人丟了一顆球，「啵」一聲就開了，現在大家頭髮上都是彩紙',
  at=>(at.aboard?'搭車搭到一半':'等車等到一半')+'有人放煙火，紙做的那種，好可愛',
  ()=>'它打開的時候掉下來一條布條，我還以為是在幫我加油',
  at=>'整'+room(at)+'的人都抬頭看，連滑手機的都把手機放下來了',
  ()=>'今天本來很累，被一顆彩球治好了'],
 // (2026-12-29) The last picture of 電音三太子 (src/drum): the player at the drums, a doll at each side.
 drum:[()=>'北車月台有電音三太子！中間打鼓的那位是誰，也太會了吧',()=>'本來要轉車，結果站在三太子前面聽完一整首',()=>'三太子跳完了還在喘，打鼓的那位說再來一首']
}
const shotOf={jiaobei:'在車站擲筊的人',dice:'在香腸攤擲骰子的人',betel:'在車站吐檳榔的人',boba:'把珍奶噴出來的人',snow:'在車站丟雪球的人',umbrella:'在室內撐傘往前衝的人',sick:'拿著嘔吐袋的人',sack:'丟嘔吐袋的人',fireworks:'丟沖天炮的人',confetti:'丟彩球的人',duel:'在捷運上飛踢的人',kindSeat:'讓座給阿姨的人',selfie:'自拍的人，和後面那位',filmed:'在月台被直播主拍到的人',delivery:'接住空投的人',eating:'在吃東西的人',extinguisher:'噴滅火器的人',hurled:'丟滅火器的人',fireAlarm:'按火警警報器的人',prioritySeat:'坐在博愛座上的人',bump:'在車站撞到人的人',rat:'地上的老鼠',cockroach:'地上的蟑螂',bird:'月台上的人，和站在後面的鳥人',thrown:'拿東西丟人的人',drum:'在月台打鼓的人和兩尊三太子'}
const comments={
 eating:['捷運不是不能吃東西嗎','罰款 1,500 起跳，勇者','這是哪一站？我也在板南線上','早上趕時間真的會這樣啦，不要那麼兇',
   '看起來好好吃，是哪一家早餐店','偷拍別人放網路也不太好吧…','直接跟站務員說比較快','笑死，他是不是發現你在拍了',
   '肚子餓了，下車就去買','這種味道在車廂裡真的很難忽略','我昨天好像也遇到一樣的人','至少他沒有掉屑屑',
   '吃完記得把垃圾帶走啊','重點是他吃得好香','臉要不要打個碼…','這張拍得好像電影劇照',
   '原來不是只有我聞到','早餐店的香味真的有魔力','我也想吃，可是我已經在上班路上了','看完我也想去買一份',
   '上次還看到有人在車上吃鹽酥雞，這個還好','能不能不要一大早就這樣誘惑我','吃東西的表情好認真','站務員看到應該會過來關心一下',
   '旁邊的人表情好微妙','你們都不會餓喔，我已經在想午餐了'],
 1:['小被被吐司是靈魂早餐，懂','美乃滋多一點的那種嗎','吐司要烤到邊邊焦焦的才香'],
 2:['蛋餅要加辣才對','ㄅ級分蛋餅？至少加個玉米吧','蛋餅皮要煎到酥酥的才對味'],
 3:['阿公67蛋堡配大冰奶，完美組合','肉排的味道真的很難不注意','蛋堡一定要加起司'],
 4:['是蘿蔔糕的話我可以原諒','蘿蔔糕要煎到外面脆脆的才好吃','蘿蔔糕加蛋才是王道'],
 5:['剛炸好的薯餅真的香','早餐店薯餅是一種信仰','薯餅沾番茄醬，懂的都懂'],
 6:['提醒一下，喝水也不行喔','大冰奶是台灣人的燃料','早餐店奶茶就是有種特別的味道'],
 7:['紅的白的都要吃才會團圓','吃幾顆就老幾歲喔','他碗上寫圓來，圓來是你'],
 8:['芝麻還是花生，這很重要','桂花蜜看起來好香','他的牙齒不會痛嗎'],
 9:['芝麻派舉手','花生派不同意這則貼文','吃完記得照一下鏡子'],
 12:['鐵板麵一定要黑胡椒，不接受反駁','蘑菇醬派路過','那顆荷包蛋煎得好漂亮'],
 13:['雞排不切才是對的','有加辣嗎','好想吃，可是我在上班'],
 extinguisher:['人沒事吧？','這不是開玩笑的耶，會被罰很重','我在隔壁車廂好像有聞到怪味','誰來解釋一下發生什麼事',
   '已經有人通報了嗎','這要賠多少錢啊','台北車站今天也好熱鬧','拍到臉了，等著被找到吧','乾粉很難清耶，站務員辛苦了','是在拍影片嗎？'],
 hurled:['砸到人怎麼辦','已報警','滅火器是拿來救火的','被砸到的人沒事吧？','這已經是傷害了吧','站務員到了沒',
   '那支很重欸，真的會受傷','拍到臉了，等著被找到吧','台北車站今天也太扯','到底在想什麼'],
 fireAlarm:['所以是誤報嗎','亂按警報器會被罰吧','我在出口那邊也聽到了','站務員的廣播好冷靜','嚇死，我以為要疏散了',
   '有沒有影片','警鈴聲到現在還在耳朵裡','不要再按了啦','我剛好在電扶梯上，大家都在東張西望'],
 prioritySeat:['博愛座的戰爭又開始了','也許他不舒服啊，不要每次都先拍','旁邊的長輩好可憐','讓個座很難嗎','偷拍放網路也不太好吧…',
   '我每次都站著，博愛座留給需要的人','說不定他有看不出來的病','這種文每週都要來一次','起來讓個座就好了嘛'],
 bump:['在台北車站走路真的要很小心','他是不是在看手機','被撞到超痛的','跟他說一聲啊','可能真的在趕車吧',
   '我剛剛好像也被他撞到','走路滑手機的都這樣','笑死，橫衝直撞','至少說一聲對不起吧'],
 rat:['我剛剛也有看到！！','尾巴好長喔','牠是不是也快遲到了','我先把腳抬起來','早餐收好啦各位','你居然拍得到 也太快'],
 cockroach:['救命我最怕蟑螂','是會飛的那種嗎','台北的蟑螂真的很大隻','我再也不坐在地上了','看到照片就起雞皮疙瘩',
   '捷運公司要不要處理一下','牠也要轉乘嗎','照片裡根本看不到啦'],
 thrown:['被丟的人好可憐','地上那些誰要清啊','清潔人員看到會哭','浪費食物欸','奶茶噴到衣服很難洗耶',
   '這樣可以報警了吧','他是不是心情不好','真的什麼人都有','蛋餅何罪之有'],
 duel:['阿姨沒事吧？看起來還很有精神','這個飛踢的角度是練過的','K.O. 我笑到不行','阿姨落地還會拍衣服，好專業',
   '所以最後誰坐到博愛座','博愛座之神降臨','下次我也要在捷運上帶護具','站務員表示：我什麼都沒看到','這已經是格鬥遊戲了吧',
   '我也要挑戰，飛幾公尺可以上榜','板南線今天好熱鬧','阿姨下次換你飛踢他'],
 jiaobei:['所以有聖筊嗎','可以幫我問一下我會不會遲到嗎','笑筊的意思是叫你去搭公車','兩個都蓋著，就是還沒啦','請問他在哪個月台，我也有事想問',
   '他問完到底有沒有上車','叫他問今天要不要帶傘','有人接代擲嗎','掉到軌道就真的沒答案了','擲三次才算數喔'],
 dice:['贏了幾支','記得配蒜頭','一支香腸的尊嚴','老闆有沒有讓他','拜託告訴我幾點收攤','我爸看到應該會坐下來','輸了也是要吃啊','這攤是用聞的就找得到','他後來有沒有再比一次'],
 betel:['我的白鞋昨天才買的','拜託吐在杯子裡','那個紅的很難刷欸','阿姨辛苦了','遠遠聽到「呸」就知道要閃','被吐到可以請他賠鞋子嗎','這個會被罰吧','地板：我招誰惹誰','嚼可以，吐不行，很難懂嗎'],
 boba:['半糖少冰嗎','珍珠自由了','踩到真的會滑倒','先心疼那杯珍奶','大吸管的威力','這個射程有練過吧','我衣服上那顆原來是你的','站裡面不能喝飲料啦','所以是哪一家的，看起來好 Q'],
 snow:['雪球可以外送喔？','合歡山表示','這裡下雪為什麼沒有停班停課','那是刨冰吧','加煉乳','好冰，但是好想玩','下次約在北車打雪仗','地上濕濕的，小心滑倒','我從小到大沒看過雪，結果在捷運站看到'],
 umbrella:['愛心傘不是這樣用的','記得還傘','我媽說在室內撐傘會長不高','明天上班我也要帶傘','這在尖峰時間很好用耶','傘骨還好嗎','所以外面有下雨嗎','看到傘我就自己讓開了'],
 sick:['還好嗎？旁邊有詢問處','昨天喝太多了吧','那個袋子我一直以為是擺好看的','有沒有人遞一下衛生紙','看文字就有點想吐','早餐吃太快了','吐完記得漱口，喝點水','旁邊的人好冷靜'],
 sack:['我要把這篇關掉了','用過的？？？','這假一定要准','清潔人員要加薪','我的午餐…','比滅火器還可怕','袋子有綁嗎？拜託跟我說有綁','我在同一節車廂，我沒事，謝謝大家'],
 fireworks:['耳朵還好嗎','那個臉黑掉的好像我同事','警報響完大家還在排隊，很台北','清潔阿姨表示：','我也想要一支','快到了有賣，我剛剛看到','妝不用卸了，直接重畫','地上那顆黑色的星星好漂亮','跨年要看煙火，不是要當煙火'],
 confetti:['我也想要一顆','這是開幕拉的那種彩球吧','沒有煙欸，站裡面也可以玩','彩紙誰掃啊','清潔阿姨辛苦了','我回家才發現頭髮上有一片','「啵」那一聲好療癒','快到了有賣，我剛剛看到','旁邊的人笑得好開心','那條布條借我掛辦公室'],
 selfie:['後面那個人是誰啦','他有看鏡頭欸','這張要裱框','笑死，搶鏡王','我也想要合照','你確定他不知道嗎','下次叫他一起比耶'],
 filmed:['他看起來只是想等車','你有問過他嗎','粉絲？你確定？','14 個人裡面有兩個是我','他的臉寫著救命','先讓人家過好不好',
   '你上次擋在電扶梯口那支我有看','建議他也開一台','他不是在看你，他在看跑馬燈','那個便當後來有吃嗎'],
 kindSeat:['這才是正常的北捷','讓座的人好帥','阿姨笑得好開心','看到這種文心情變好','大家都這樣就沒事了',
   '有時候自己也很累啦，但能讓就讓','阿姨的謝謝好可愛'],
 delivery:['降落傘是紅白的耶','這是新的外送服務嗎','捷運局知道嗎','我也想叫一份','真的假的，從天花板？',
   '0 元那個外送嗎','看起來好好吃','所以外送員在哪','接得好準，練過喔','我下次也要試試看'],
 drum:['我也想試試看','這是在哪一站','差點跟著跳起來','最後那一下超齊','三太子今天也要上班']
}

// (2026-12-30) You photograph them, and they you (cui-mine.js).
Object.assign(captions,banks.captions);Object.assign(comments,banks.comments);Object.assign(shotOf,banks.shotOf)

const ago=ms=>{
 const s=Math.max(0,ms)/1000
 return s<60?'剛剛':s<3600?Math.floor(s/60)+' 分鐘':s<86400?Math.floor(s/3600)+' 小時':Math.floor(s/86400)+' 天'
}
const count=n=>n<1000?String(n):n<10000?n.toLocaleString('en-US'):(n/10000).toFixed(1).replace(/\.0$/,'')+' 萬'
const bubble='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 4c4.7 0 8 3 8 7s-3.3 7-8 7c-1 0-2-.1-2.9-.4L5 19.5l1.1-3.6C4.8 14.6 4 12.9 4 11c0-4 3.3-7 8-7Z"/></svg>'
const lens='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>'
const period=closed=>{
 if(closed)return 'x'
 const h=new Date(clockNow()+28800000).getUTCHours()
 return h>=5&&h<10?'m':h>=10&&h<17?'d':h>=17&&h<22?'e':'n'
}
// A post with a time tag appears in that part of the day; late posts also after closing.
function fits(tags,now,closed){
 const times=tags.replace(/[rp]/g,'')
 if(closed&&tags.includes('r'))return false
 return !times||times.includes(now)||now==='x'&&times.includes('n')
}
function read(){
 try{return JSON.parse(window.sessionStorage.getItem('cui.v1'))}catch{return null}
}

/** Causes of posts that the station had once and has no more: an old save may still hold some. */
const GONE=new Set(['promenade','power','newYear','countdown'])

export class Cui {
 constructor(phone){
   this.phone=phone
   this.posts=[];this.used=new Set();this.said=new Map();this.serial=0
   /** Pictures somebody has taken and not posted yet. */
   this.outbox=[]
   this.tab=0;this.fresh=[];this.timer=0;this.last=-1
   if(!this.restore())this.seed()
   phone.app.addEventListener('click',e=>{
     if(phone.page!=='cui')return
     const el=e.target.closest('[data-cui]')
     if(el)this.act(el.dataset.cui,el)
   })
   window.addEventListener('bl12social',()=>this.drain())
   // (2026-12-29) Whoever loads the page again, or puts it away, has everything there afterwards: also what is still being typed.
   const away=()=>{if(this.saving||this.outbox.length)this.store()}
   window.addEventListener('pagehide',away);document.addEventListener('visibilitychange',()=>{if(document.hidden)away()})
   for(const it of this.outbox)this.wait(it)
   this.drain()
   setTimeout(()=>this.trickle(),rand(12000,30000))
   queueMicrotask(()=>{for(const p of this.posts.filter(p=>p.about&&!p.seen).reverse())if(!phone.news.list.some(v=>v.key==='post'+p.id))this.tell(p,true);this.badge()})
 }
 // A few hours of posts before the player arrives.
 seed(){
   const t=Date.now(),closed=!!this.phone.t.parked,now=period(closed)
   const fresh=shuffle(pool.map((_,i)=>i).filter(i=>fits(pool[i][1],now,closed)))
   const rest=shuffle(pool.map((_,i)=>i).filter(i=>!fresh.includes(i)&&fits(pool[i][1].replace(/[mden]/g,''),now,closed)))
   const chosen=fresh.slice(0,9).concat(rest).slice(0,13)
   const ages=chosen.map(()=>rand(2,420)*60000).sort((a,b)=>a-b)
   chosen.forEach((i,k)=>this.posts.push(this.make(i,t-ages[k],1,people.length*Math.random()|0)))
 }
 make(i,at,share,who,near=''){
   this.used.add(i)
   const [text,,likes,...lines]=pool[i]
   const tau=share<1?rand(3,11)*60000:rand(25,90)*60000
   const replies=lines.map(line=>({who:this.other(who),text:line,at:at+(share<1?rand(.6,9):rand(1,120))*60000,likes:Math.floor(rand(0,likes*.08))}))
   return {id:++this.serial,who,text,at,goal:Math.max(1,Math.round(likes*share)),tau,
     replies:replies.sort((a,b)=>a.at-b.at),extra:Math.floor(rand(0,lines.length*2.5*share)),near,place:'',photo:'',about:false,seen:true,liked:false}
 }
 other(who){
   let n
   do n=Math.floor(Math.random()*people.length);while(n===who)
   return n
 }
 // New ambient posts while the game runs: a rider near the player who is on
 // their phone writes it when one is there.
 trickle(once){
   const next=()=>once||setTimeout(()=>this.trickle(),rand(28000,75000))
   if(document.hidden)return next()
   const p=this.phone,closed=!!p.t.parked,now=period(closed)
   let where={aboard:false},riders=[]
   try{where=window.bl12Social?.place()??where;riders=window.bl12Social?.nearby()??[]}catch{}
   const open=pool.map((_,i)=>i).filter(i=>!this.used.has(i)&&fits(pool[i][1],now,closed))
   if(!open.length)return
   let who=Math.floor(rand(24,people.length)),near='',choice=open
   const writer=riders.find(r=>rider(r.model)!==this.last)
   if(writer&&Math.random()<.8){
     who=rider(writer.model)
     near=where.aboard?(writer.sameCar?'就在你附近 · 同一節車廂':'就在你附近 · 同一班車'):'就在你附近 · 同一個月台'
     if(where.up)near='就在你附近 · 同一層樓'
     let here=open.filter(i=>pool[i][1].includes(where.aboard?'r':'p'))
     // (Up there nobody writes about the platform.)
     if(where.up)here=open.filter(i=>!/[rp]/.test(pool[i][1]))
     if(here.length)choice=here
   }
   this.last=who
   this.add(this.make(pick(choice),Date.now(),rand(.05,.22),who,near))
   next()
 }
 drain(){
   const queue=window.bl12Social?.queue
   if(!queue?.length)return
   // Typed 10–40 s after the first shutter.
   for(const {blob,...shot} of queue.splice(0)){
     const it={...shot,due:Math.max(Date.now()+1500,(shot.taken||Date.now())+rand(10000,40000))}
     this.outbox.push(it);if(blob)this.keep(it,blob);this.wait(it)
   }
   this.save()
 }
 wait(it){setTimeout(()=>{
   if(!this.outbox.includes(it))return
   this.outbox=this.outbox.filter(v=>v!==it);if(!this.posts.some(p=>p.moment&&p.moment===it.moment))this.publish(it)
 },Math.max(0,it.due-Date.now()))}
 publish(shot){
   const t=Date.now(),{cause,food,place}=shot,facts={...shot.facts,food:shot.facts?.food??food}
   // Anything but eating has its own bank; the louder ones draw more likes. The cockroach is about the station, not you.
   const event=cause!=='eating'&&cause in captions,fire=event&&cause!=='cockroach'&&cause!=='rat',about=cause!=='cockroach'&&cause!=='rat'
   const who=rider(shot.model)
   // A text post (the view was blocked) never talks about the picture.
   const fits=line=>shot.src||!/[拍照圖碼]/.test(line)
   const written=captions[event?cause:food in captions?food:0].map(c=>c(place,facts)).filter(Boolean),usable=written.filter(fits)
   const caption=this.least(usable.length?usable:written)[0],text=place?.up?caption.replace(/個月台/g,'層樓').replace(/月台上?/g,'穿堂層'):caption
   const lines=this.least((event?comments[cause]:[...(comments[food]??[]),...comments.eating]).filter(fits)).slice(0,fire?7:Math.floor(rand(4,7)))
   for(const line of [caption,...lines])this.said.set(line,(this.said.get(line)??0)+1)
   let at=t+rand(14000,32000)
   const replies=lines.map(text=>{const r={who:this.other(who),text,at,likes:Math.floor(rand(0,fire?90:24))};at+=rand(12000,65000);return r})
   const post={id:++this.serial,who,text,at:t,goal:Math.round(fire?rand(900,6000):rand(60,700)),tau:rand(90,300)*1000,
     replies,extra:Math.floor(fire?rand(8,40):rand(0,6)),near:'',place:place.text,cause,food,moment:shot.moment,
     photo:shot.src,about,seen:!about,liked:false}
   // (Still being read: it comes to the post.)
   shot.post=post;post.data=shot.data;post.thumb=shot.thumb
   this.add(post)
   this.badge()
   const name=people[who][0],{phone:p}=this
   if(about&&!(p.open&&p.page==='cui'))this.tell(post)
 }
 /** (2026-12-26, David: "there are many message but i can only see the message from" one) Every one of them waits on the lock screen until 脆 has been opened, those from
  *  before the page was loaded again too: as many as the red number says. */
 tell(post,old=false){
   const {phone:p}=this
   p.news.post({app:'cui',key:'post'+post.id,at:(window.bl12Clock?.face()??Date.now())-(Date.now()-post.at),old,title:person(post.who)[0],text:post.photo?'發了你的照片':'發文提到你',
     open:()=>{this.tab=1;p.show('cui');this.render();const feed=p.app.querySelector('.cuiFeed'),el=feed?.querySelector('[data-id="'+post.id+'"]');if(el)feed.scrollTop=el.offsetTop-feed.offsetTop}})
 }
 // Shuffled, least-used first: the session's posts and replies don't repeat until the lines run out.
 least(list){return shuffle(list.slice()).sort((a,b)=>(this.said.get(a)??0)-(this.said.get(b)??0))}
 add(post){
   this.posts.unshift(post);this.trim()
   if(this.phone.page==='cui'&&!post.mine&&(this.tab===0||post.about)){this.fresh.push(post);this.pill()}
   this.save()
 }
 /** The eighty newest; with an older one goes its picture, and its news. */
 trim(){
   const {news}=this.phone
   for(const p of this.posts.splice(80)){if(p.photo?.startsWith('blob:'))URL.revokeObjectURL(p.photo);if(news)news.list=news.list.filter(v=>v.key!=='post'+p.id)}
 }
 likes(p,t){return Math.floor(p.goal*(1-Math.exp(-Math.max(0,t-p.at)/p.tau)))+(p.liked?1:0)}
 badge(){
   this.phone.badges()
 }
 face(who){const [name,,mark,hue]=person(who);return '<i class="cuiFace" style="--h:'+hue+'" aria-hidden="true">'+esc(mark)+'</i>'}
 card(p,t){
   const [name,handle]=person(p.who)
   const head='<span class="cuiHead"><b>'+esc(name)+'</b><span>'+handle+'</span>'+(p.url?'<time>贊助</time>':'<time data-at="'+p.at+'">'+ago(t-p.at)+'</time>')+'</span>'+
     (p.about?'<span class="cuiYou">'+(p.photo||p.had?lens+'照片裡好像是你':bubble+'好像在說你')+'</span>':'')+
     (p.near||p.place?'<span class="cuiNear">'+esc(p.near||p.place)+'</span>':'')+
     '<span class="cuiText">'+esc(p.text).replace(/@[\w.]+/,v=>p.url?'<b>'+v+'</b>':v)+'</span>'+
     (p.photo?'<img class="cuiShot" src="'+esc(p.photo)+'" width="360" height="480" alt="'+(p.mine?'我的照片':'乘客拍下的照片：'+(p.cause==='eating'&&meals[p.food]?'在吃'+meals[p.food]+'的人':shotOf[p.cause]??shotOf.eating))+'">':'')
   const under=p.mine?strip(p,who=>person(who)[0]):''
   const like='<button class="cuiLike" data-cui="like-'+p.id+'" aria-pressed="'+p.liked+'" aria-label="喜歡">'+icon('heart',20,p.liked)+'<span data-likes="'+p.id+'">'+count(this.likes(p,t))+'</span></button>'
   return '<article class="cuiPost'+(p.about?' about':'')+'" data-hold="post" data-id="'+p.id+'">'+this.face(p.who)+'<div class="cuiBody">'+
     // Likes only, no comments (David 2026-12-18): a post doesn't open into a reply thread.
     (p.url?'<a class="cuiOpen" target="_blank" rel="noopener noreferrer" href="'+p.url+'" aria-label="'+esc(p.text)+'，在新分頁開啟 Threads">'+head+'</a>':'<div class="cuiOpen">'+head+'</div>')+under+
     '<footer>'+like+(p.mine?'<button class="cuiMore" data-cui="more-'+p.id+'" aria-label="更多">'+icon('more',20)+'</button>':'')+'</footer></div></article>'
 }
 show(fresh){
   this.render(fresh?0:this.phone.sys.page?.querySelector('.cuiFeed')?.scrollTop)
   clearInterval(this.timer)
   this.timer=setInterval(()=>this.tick(),2000)
 }
 render(scroll=0){
   const t=Date.now(),app=this.phone.app
   this.fresh=[]
   const list=this.tab?this.posts.filter(p=>p.about):this.posts.slice()
   const mine=this.posts.filter(p=>p.about).length
   for(const p of list)p.seen=true
   // Fourth, or last of a short feed.
   if(!this.tab)list.splice(3,0,follow)
   this.badge();this.save()
   app.innerHTML='<div class="stack ios paper cui"><nav><i></i><b class="cuiMark">脆</b>'+'<button type="button" class="round" data-cui="write" aria-label="發文">'+icon('pencil',22)+'</button></nav>'+
     '<div class="cuiTabs" role="tablist">'+['為你推薦','提到你'].map((s,i)=>'<button role="tab" data-cui="tab-'+i+'" aria-selected="'+(this.tab===i)+'">'+s+(i&&mine?' <small>'+mine+'</small>':'')+'</button>').join('')+'</div>'+
     '<section class="scroll cuiFeed" data-refresh="cui">'+(list.length?list.map(p=>this.card(p,t)).join(''):'<p class="cuiEmpty">還沒有人發文提到你。</p>')+'</section>'+
     '<button class="cuiFresh" data-cui="fresh" hidden></button></div>'
   app.querySelector('.cuiFeed').scrollTop=scroll
 }
 pill(){
   const el=this.phone.app.querySelector('.cuiFresh')
   if(!el||!this.fresh.length)return
   const about=this.fresh.filter(p=>p.about)
   el.textContent=about.length?about.some(p=>p.photo)?'有人發了你的照片':'有人發文提到你':this.fresh.length+' 則新貼文'
   el.hidden=false
 }
 // Counts, times and new replies, every two seconds while 脆 is on screen.
 tick(){
   const p=this.phone
   if(p.page!=='cui'){clearInterval(this.timer);this.timer=0;return}
   if(!p.open||document.hidden)return
   const t=Date.now(),app=p.app,byId=new Map([...this.posts,follow].map(p=>[p.id,p]))
   for(const el of app.querySelectorAll('[data-likes]')){const post=byId.get(+el.dataset.likes);if(post)el.textContent=count(this.likes(post,t))}
   for(const el of app.querySelectorAll('time[data-at]'))el.textContent=ago(t-el.dataset.at)
 }
 act(key,el){
   const [verb,arg]=key.split('-'),id=+arg
   this.phone.a.sound.play('ui')
   if(verb==='tab'){this.tab=id;return this.render()}
   if(verb==='fresh')return this.render()
   if(verb==='write')return this.compose()
   if(verb==='blur')return void this.soften(id)
   if(verb==='gone'){this.drop(id);return this.phone.toast('已刪除')}
   if(verb==='more')return this.phone.menu('我的貼文','',[['cuidel-'+id,'刪除貼文',true]])
   if(verb==='like'){
     const post=this.posts.find(p=>p.id===id)??(el.closest('[data-id="-1"]')?follow:null)
     if(!post)return
     post.liked=!post.liked
     el.setAttribute('aria-pressed',post.liked)
     el.querySelector('svg').outerHTML=icon('heart',20,post.liked)
     el.querySelector('[data-likes]').textContent=count(this.likes(post,Date.now()))
     this.save()
   }
 }
 // --- Your own posts (2026-12-22): words, one of your photos, or both. Riders like them; nobody comments. ---
 /** 新貼文, with a photo if it comes from 照片. */
 compose(src=''){
   const p=this.phone,s=document.createElement('section')
   if(p.app.querySelector('.cuiWrite'))return
   // Who is in it, if it is one of yours; whether their faces are blurred; what one might write about it.
   let photo=src,who,blur=false
   const ideas=document.createElement('div');ideas.className='cuiIdeas'
   const chosen=()=>{
     who=photo?p.album.find(v=>v.src===photo)?.who:undefined;blur=starts(who)
     const all=hidden(who,true).length,young=hidden(who,false).length
     ideas.innerHTML=(all?'<button type="button" class="mask" data-w="mask" aria-pressed="'+(blur||all===young)+'"'+(all===young?' disabled':'')+'>馬賽克</button>':'')+
       words(who).map(v=>'<button type="button" data-w="say">'+esc(v)+'</button>').join('')+(young&&all>young?'<small>學生的臉會自動遮起來</small>':'')
   }
   s.className='cuiWrite s393'
   s.innerHTML='<div><nav><button type="button" class="plain" data-w="no">取消</button><b>新貼文</b><button type="button" class="plain post" data-w="post">發佈</button></nav>'+
     '<section class="scroll"><div class="cuiDraft">'+this.face(-1)+'<div><b>'+me[0]+'</b><textarea maxlength="200" rows="1" placeholder="有什麼新鮮事？" aria-label="貼文"></textarea><div class="cuiPick"></div></div></div></section>'+
     '<div class="cuiAlbum">'+p.album.slice(0,12).map((v,i)=>'<button type="button" data-w="pic-'+i+'" aria-label="加入照片：'+esc(v.caption)+'"><img src="'+v.src+'" alt=""'+(v.at?' style="object-position:'+v.at+'"':'')+'></button>').join('')+'</div></div>'
   const field=s.querySelector('textarea'),box=s.querySelector('.cuiPick'),go=s.querySelector('.post')
   s.querySelector('.cuiAlbum').before(ideas);chosen()
   const draw=()=>{
     box.innerHTML=photo?'<img src="'+photo+'" alt="要發的照片"><button type="button" data-w="none" aria-label="移除照片">'+icon('cross',16)+'</button>':''
     go.disabled=!photo&&!field.value.trim()
     field.style.height='0';field.style.height=field.scrollHeight+'px'
   }
   const sheet=p.sys.sheet(s,{away:()=>field.blur()})
   field.addEventListener('input',draw)
   s.addEventListener('click',e=>{
     const k=e.target.closest('[data-w]')?.dataset.w
     if(!k)return
     e.stopPropagation()
     if(k==='no')sheet.close()
     else if(k==='none'){photo='';chosen();draw()}
     else if(k==='mask'){blur=!blur;e.target.closest('[data-w]').setAttribute('aria-pressed',blur)}
     else if(k==='say'){field.value=e.target.textContent;draw()}
     else if(k==='post'){if(go.disabled)return;go.disabled=true;this.write(field.value.trim(),photo,who,blur).then(()=>sheet.close())}
     else{photo=p.album[+k.slice(4)].src;chosen();draw()}
   })
   draw()
   if(!src)field.focus({preventScroll:true})
 }
 async write(text,src,who,blur=false){
   let photo=''
   const masked=src?hidden(who,blur):[]
   if(src)try{
     const img=new Image();img.src=src;await img.decode()
     const c=document.createElement('canvas'),k=Math.min(1,640/img.naturalWidth);c.width=img.naturalWidth*k;c.height=img.naturalHeight*k
     c.getContext('2d').drawImage(img,0,0,c.width,c.height);mosaic(c,masked);photo=c.toDataURL('image/jpeg',.86)
   }catch{
     // (What should be blurred and can't be is not posted.)
     if(masked.length){this.phone.toast('照片處理失敗，請再試一次');return}
     photo=src
   }
   const at=Date.now(),post={id:++this.serial,who:-1,text,at,goal:Math.round(photo?worth(who,blur):rand(6,40)),tau:rand(40,160)*1000,replies:[],extra:0,
     near:'',place:window.bl12Social?.place().text??'',photo,data:photo||undefined,mine:true,about:false,seen:true,liked:false}
   // Those in it hear of it.
   if(photo&&who){post.faces=blur||who.low?[]:hidden(who,true).filter(v=>!v.student);post.due=after(who,blur).map(v=>({...v,at:at+v.at}))}
   this.posts.unshift(post);this.trim()
   this.tab=0;this.save();this.expect(post)
   const p=this.phone
   if(p.page==='cui'){const over=[...p.app.children].filter(v=>v.matches('.scrim'));this.render();p.app.append(...over);p.toast('已發佈')}
 }
 drop(id){
   const gone=this.posts.find(p=>p.id===id&&p.mine)
   this.posts=this.posts.filter(p=>p!==gone);this.save()
   if(gone?.ask)this.settle(gone,NOTE.gone)
   if(this.phone.page==='cui')this.render(this.phone.app.querySelector('.cuiFeed')?.scrollTop)
 }
 // --- What comes of a picture of somebody (2026-12-30, cui-mine.js): one after the other, those from before the page was loaded again too. ---
 expect(post){for(const d of post.due??[])setTimeout(()=>this.happens(post.id,d),Math.max(800,d.at-Date.now()))}
 happens(id,d){
   const post=this.posts.find(p=>p.id===id);if(!post?.due?.some(v=>v.do===d.do&&v.id===d.id))return
   post.due=post.due.filter(v=>v.do!==d.do||v.id!==d.id)
   if(d.do==='like'||d.do==='thanks'){post.fans=[...post.fans??[],d.who];this.hear(post,d.who,NOTE[d.do]);this.near(d.id,d.do)}
   else if(d.do==='ask'){post.ask={who:d.who,id:d.id};this.hear(post,d.who,NOTE.ask);this.near(d.id,'ask')}
   else if(d.do==='mention'||d.do==='cross'){
     if(d.do==='cross'){if(!post.ask)return this.save();this.near(d.id,'cross')}
     const own={id:++this.serial,who:d.who,text:d.do==='cross'?cross():mention(d.answer),at:Date.now(),goal:Math.round(d.do==='cross'?rand(400,2600):rand(40,500)),tau:rand(90,300)*1000,
       replies:[],extra:0,near:'',place:post.place,photo:'',about:true,seen:false,liked:false}
     this.add(own);this.badge()
     const {phone:p}=this;if(!(p.open&&p.page==='cui'))this.tell(own)
   }
   this.save();this.redraw(post)
 }
 /** Whoever asked has got what they asked for. */
 settle(post,text){const {who,id}=post.ask;delete post.ask;post.due=post.due?.filter(v=>v.id!==id);this.hear(post,who,text);this.near(id,'thanks')}
 /** The one it is about, if they are still about (src/crowd/pictured.ts). */
 near(id,news){try{window.bl12Social?.told?.(id,news)}catch{}}
 hear(post,who,text){
   const {phone:p}=this;if(p.open&&p.page==='cui'&&!p.asleep)return p.toast(person(who)[0]+'：'+text,2600)
   p.news.post({app:'cui',key:'mine'+post.id+'-'+who,title:person(who)[0],text,photo:post.photo||undefined,open:()=>{this.tab=0;p.show('cui')}})
 }
 /** Their faces blurred in what is posted already. */
 async soften(id){
   const post=this.posts.find(p=>p.id===id&&p.mine);if(!post?.faces?.length||!post.photo)return
   const {faces}=post;post.faces=[]
   try{
     const img=new Image();img.src=post.photo;await img.decode()
     const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight
     c.getContext('2d').drawImage(img,0,0);mosaic(c,faces);post.photo=post.data=c.toDataURL('image/jpeg',.86)
   }catch{post.faces=faces;return this.phone.toast('照片處理失敗，請再試一次')}
   if(post.ask)this.settle(post,NOTE.thanks)
   this.save();this.redraw(post)
 }
 /** That one card again, wherever the feed stands. */
 redraw(post){
   if(this.phone.page!=='cui')return
   const el=this.phone.app.querySelector('.cuiFeed [data-id="'+post.id+'"]');if(el)el.outerHTML=this.card(post,Date.now())
 }
 /** Holding a post. */
 holding(el){
   const post=this.posts.find(p=>p.id===+el.dataset.id);if(!post)return null
   const p=this.phone
   return [[post.liked?'收回喜歡':'喜歡',icon('heart',22,post.liked),()=>this.act('like-'+post.id,el.querySelector('.cuiLike'))],
     ...(post.text?[['拷貝文字',icon('copy'),()=>{p.keys.copy(post.text);p.toast('已拷貝')}]]:[]),
     ...(post.mine?[['刪除貼文',icon('trash'),()=>this.drop(post.id),true]]:[])]
 }
 /** Pulled down: whoever is near writes something now. */
 renew(){this.trickle(true);this.render()}
 reset(){this.tab=0}
 // Optional: the feed survives a reload in the same tab when storage works.
 keep(it,blob){
   const has=(key,v)=>{it[key]=v;if(it.post)it.post[key]=v;this.save()}
   try{
     const reader=new FileReader()
     reader.onload=()=>has('data',reader.result)
     reader.readAsDataURL(blob)
   }catch{}
   // (2026-12-29) And a small one: only the ten newest are kept whole, the others were gone after a reload.
   window.createImageBitmap?.(blob,{resizeWidth:168,resizeHeight:224,resizeQuality:'medium'}).then(m=>{
     const c=document.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0);m.close?.();has('thumb',c.toDataURL('image/jpeg',.66))
   }).catch(()=>{})
 }
 save(){clearTimeout(this.saving);this.saving=setTimeout(()=>this.store(),400)}
 store(){
   clearTimeout(this.saving);this.saving=0
   for(const whole of [10,3,0])try{
     let photos=0
     const small=({data,thumb,photo,src,post,...p})=>({...p,thumb,photo:data&&photos++<whole?data:thumb??'',had:!!(photo||src||p.had)})
     window.sessionStorage.setItem('cui.v1',JSON.stringify({outbox:this.outbox.map(small),posts:this.posts.map(small),used:[...this.used],serial:this.serial}))
     return
   }catch{}
 }
 restore(){
   const saved=read()
   if(!Array.isArray(saved?.posts)||!saved.posts.length)return false
   // (A post about something the station doesn't have any more is gone with it: a page left open since before.)
   for(const k of ['posts','outbox'])if(Array.isArray(saved[k]))saved[k]=saved[k].filter(p=>!GONE.has(p?.cause))
   try{
     this.posts=saved.posts.filter(p=>typeof p?.text==='string'&&person(p.who)&&Array.isArray(p.replies)).map(p=>({...p,data:p.photo&&p.photo!==p.thumb?p.photo:undefined}))
     this.outbox=(Array.isArray(saved.outbox)?saved.outbox:[]).filter(p=>p?.moment&&p.place&&p.due>0).map(p=>({...p,src:p.photo,data:p.photo&&p.photo!==p.thumb?p.photo:undefined}))
     this.used=new Set(saved.used.filter(Number.isInteger))
     this.serial=Math.max(0,...this.posts.map(p=>p.id))
     for(const p of this.posts)if(p.due?.length)this.expect(p)
     return this.posts.length>0
   }catch{this.posts=[];this.outbox=[];this.used=new Set();return false}
 }
}
