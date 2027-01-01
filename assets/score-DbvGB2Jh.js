import{t as e}from"./tunes-B-sT6J5I.js";var t={name:`一口就好`,file:`bite`,...e.bite,end:186},n=`0   ........x.....x.  分我一口 一口就好 一口就好 嘿
8   X...x...x.....x.  便當打開 大家都來 一口就好 嘿
16  X...x...x.....x.
24  x...x...X...x...  車站不能吃 這裡不能吃 我知道
32  x...............
40  X...x...x...x.x.  雞腿飛過來 我張開嘴巴接
48  x...x...x...x.x.  丸子滾過去 倒了一整排
56  X...x...x...x.x.  奶茶下大雨 誰都不撐傘
64  x...x...x.......  茶葉蛋 茶葉蛋 你要去哪裡
72  X...x...x.....x.
80  x...x...x.....x.
88  X.x.....x.x.....  吃飽了沒 還沒 吃飽了沒 還沒
96  x.x.....X.......  吃飽了沒 還沒 再來一口
104 x...x...x...x...
112 x...x.x.........  嘿 嘿 嘿 嘿
120 X...x...x.....x.
128 X...x...x.....x.
136 x...x...X...x...
144 x...x...x.x.....
152 X...x.x.x...x.x.
160 X...x.x.x.......
168 X...x...x.....x.
176 X...x...x.....X.`.split(`
`).map(e=>e.split(/ +/)),r=class{quiet(e){return e>57&&e<72}notes=n.flatMap(([e,t])=>[...t].flatMap((t,n)=>t===`.`?[]:[{at:+e+n/2,gold:t===`X`,state:`on`,when:0}]));next(e){return this.notes.find(t=>t.state===`on`&&t.at>e-.4)}};export{t as n,r as t};