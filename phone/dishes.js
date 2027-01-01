// (2026-12-30) What one can eat and drink, once for all that name it: 快到了 (delivery.js), the counter of 「巷口早餐」 upstairs (src/up/touch/menu.ts), the board over it (tools/things/breakfast.mjs), the
// posts of 脆 (cui.js) and the phone's search. The numbers are the app's (src/bag/pack.ts kitted() says which dish of the hand's that is). Options are free; two of them are seen (chosen).
// name: a joke of 2026 that fits the thing and has its own word in it (David: "rewrite the food name based on the funny Taiwan meme trend", then "make sure you update everything don't create confusing"); at most
// five characters on a small block of the app, nine on a wide one, six on a big one. No politician, nobody's accent. plain: what it is, and words: what else one may call it, for the search. Whoever changes a name or a price here also runs
// tools/things/breakfast.mjs (the board) and tools/delivery-art/face.py (the app's letters).
export const dishes={
 // the quilt that hung on a roof for a thousand days
 1:{key:'toast',name:'小被被吐司',plain:'火腿蛋吐司',words:'土司 三明治',hint:'三層蓋好蓋滿',price:50,note:'火腿、煎蛋、小黃瓜、美乃滋，吐司烤到微焦。',opts:[['切邊',['不切邊','切邊']],['美乃滋',['正常','多一點']]]},
 // the best mark there is
 2:{key:'roll',name:'ㄅ級分蛋餅',plain:'原味蛋餅',words:'蛋捲',hint:'外酥內軟，滿分',price:35,note:'現煎蛋餅皮，外酥內軟，切好附竹籤。',opts:[['醬料',['醬油膏','甜辣醬','都要']],['辣度',['不辣','小辣','大辣']]]},
 3:{key:'burger',name:'阿公67蛋堡',plain:'豬肉蛋堡',words:'漢堡 豬排 肉排',hint:'不要問，67',price:55,note:'厚切豬排、荷包蛋、生菜，壓扁一點比較好咬。',opts:[['起司',['不加','加起司']],['蛋',['全熟','半熟']]]},
 // four loans under one roof; there are four pieces
 4:{key:'cake',name:'四貸同堂蘿蔔糕',plain:'蘿蔔糕',words:'菜頭粿 蘿蔔',hint:'四塊，四種貸款',price:50,note:'四塊煎到金黃有焦邊，醬油膏另外附。',opts:[['煎法',['剛好','焦一點']],['醬',['醬油膏','蒜蓉醬']]]},
 // 脆: Threads
 5:{key:'potato',name:'脆友薯餅',plain:'薯餅',words:'馬鈴薯 炸薯餅',hint:'咬下去卡滋',price:30,note:'現炸，咬下去會卡滋一聲。',opts:[['胡椒',['不要','灑一點']],['番茄醬',['不要','一包']]]},
 // 寶寶 written so that nobody notices
 7:{key:'yuan',name:'實實湯圓',plain:'紅白湯圓',words:'冬至 薑湯 黑糖',hint:'不是寶寶',price:50,note:'手搓小湯圓，黑糖薑湯煮的，灑一點桂花。',opts:[['甜度',['全糖','少糖']],['薑',['薑剛好','薑多一點']]]},
 // 狗熊哆嗦毛
 8:{key:'ice',name:'哆嗦湯圓',plain:'冰火湯圓',words:'剉冰 刨冰 桂花',hint:'又冰又燙，會抖',price:80,note:'剛起鍋的大湯圓放在剉冰上，淋桂花蜜。',opts:[['內餡',['芝麻','花生','各一半']],['桂花蜜',['正常','多一點']]]},
 9:{key:'sesame',name:'他很壞湯圓',plain:'芝麻湯圓',words:'桂花',hint:'外表白，心很黑',price:60,note:'大顆包芝麻，桂花糖水煮的，咬開會流出來。',opts:[['甜度',['全糖','少糖']],['桂花',['灑一點','灑滿']]]},
 // やばすぎ, said of sushi with taro
 10:{key:'redtea',name:'YBSG紅茶湯圓',plain:'麥香紅茶湯圓',words:'奶茶',hint:'太扯了，但好喝',price:55,note:'芝麻湯圓先用水煮，再放進麥香紅茶滾一下，皮會染上淡淡茶色。不用加糖。',opts:[['湯底',['麥香紅茶','紅茶加水','加鮮奶']],['甜度',['原本就甜','再加糖']]]},
 // 他很壞嘟嘟嘟
 14:{key:'boba',name:'嘟嘟嘟珍奶',plain:'珍珠奶茶',words:'波霸 手搖 飲料 大冰奶',hint:'喝一口噴一口',price:65,note:'七百西西，珍珠一百多顆，封膜附粗吸管。按住「喝」，珍珠會自己上來；嘴巴滿了再按「噴」，看誰就噴誰。',opts:[['珍珠',['正常','多一點']],['甜度',['半糖','全糖','微糖']],['冰塊',['正常冰','少冰']]]},
 // the beef noodles at four in the morning
 15:{key:'noodles',name:'凌晨四點鐵板麵',plain:'鐵板麵',words:'炒麵 黑胡椒 蘑菇 荷包蛋',hint:'有人肯起來煮',price:55,note:'粗麵淋上醬，蓋一顆煎過的荷包蛋，附叉子。',opts:[['醬料',['黑胡椒','蘑菇','混醬']],['辣度',['不辣','小辣','大辣']]]},
 // who loses a bet pays 雞排 for all; the index stood at 39,000
 16:{key:'cutlet',name:'五萬點雞排',plain:'雞排',words:'炸雞 大雞排',hint:'台股到了我請',price:90,note:'比手還大的一整片，現炸起鍋，灑胡椒鹽，用咬的。',opts:[['辣度',['不辣','小辣','大辣']],['胡椒',['正常','多一點']]]},
 // 「你去坐高麗菜煮蛋那桌」, the table of the clever; here one is sent away
 20:{key:'tofu',name:'那桌臭豆腐',plain:'臭豆腐',words:'泡菜',hint:'你去坐那桌',price:70,note:'現炸五塊，淋蒜蓉醬油，配泡菜。味道很重，打開之前先看看旁邊有誰。',opts:[]}
}
// 大冰奶: only over the counter (2026-12-27, David: one drink in the app). Its joke is what everybody says of it, and what she says when she hands it over (hane04).
export const tea={key:'tea',name:'直達車大冰奶',plain:'大冰奶',hint:'下一站，廁所',price:30,opts:[]}
// Which of the choices is seen: the fresh milk in the red tea, the sauce on the noodles.
export const chosen=(id,opts)=>({milk:id===10&&opts[0]===2,sauce:id===15?['pepper','mushroom','both'][opts[0]??0]:undefined})
