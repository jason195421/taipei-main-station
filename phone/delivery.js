import {esc} from './phone-ui.js'
import {lost,nudge,soon,states} from './delivery-lines.js'
import {chosen,dishes} from './dishes.js'

// 快到了, the delivery app. (2026-12-30, David: "I think it is too complicated I like the ui of ordering but we don't need to keep playing the audio we just order one or more items and then it
// immediately put the phone down and get the food from drone delivery make it simpler no need for the 阿姨帥哥 thing".) One page, the shelves; a tap opens the thing over them; 下單: the phone goes down
// that moment and it falls into the hands. 再加一樣 keeps it and goes back to the shelves; what has been kept is one bar at the bottom and comes in one bag (src/bag). Nobody greets, talks or writes; no
// shops, tabs, search, order list or rating (References/DELIVERY.md has what they were). The one sound is the counter bell of 下單.
// (2026-12-29, David: "the app has to be more modern, don't use boring egg like illustration") Nothing is drawn: heavy type, blocks of plain colour, and on them the things themselves, rendered from the
// game's own models: delivery.css.
// The game does the drop (game.deliver), this file is only the phone. `game` is the small adapter (tools/station.js):
//   game.root        asset prefix ('phone/' or '')
//   game.state()     {ready, good: the item from 11 on that is in the hands, pantry: 0 free / 1 holding food / 2 holding an empty, pending: 0 / 1 waiting / 2 dropping / 3 it could
//                    not be brought, quiet: at 余家昶's corner, where nothing falls, over: in the hall above it}
//   game.deliver(id) drop item id at once; an order that still waits is replaced by it; 30 = the bag with all of order.items
//   game.prepare(id) optional: the app is open, or item id has been picked, so load it now
//   game.where()     where it goes, as text
//   game.now()       optional: the game's clock (ms), when it is not the station's bl12Clock or the device's
const pick=list=>list[Math.floor(Math.random()*list.length)]
let gameNow=()=>window.bl12Clock?.now()??Date.now()

// (The 到 of Noto Sans TC Black, SIL OFL.)
export const deliverySymbol=['快到了','food','#ff4a2b','#ff4a2b','<path fill="#fff" transform="matrix(.05 0 -.008 .05 10.9 7.1)" d="M612 122V730H746V122ZM800 33V805C800 822 794 828 776 828C759 828 705 828 655 826C675 863 698 925 704 963C785 963 844 958 887 936C929 914 942 877 942 806V33ZM45 812 76 945C215 921 405 888 580 855L572 731L391 760V666H560V541H391V462H254V541H78V666H254V782C176 794 104 805 45 812ZM117 465C150 451 195 448 452 429C459 444 465 458 469 470L580 399C558 344 507 267 460 204H583V80H56V204H164C146 246 127 280 118 293C103 315 87 330 71 335C86 372 109 437 117 465ZM341 245C356 267 372 290 388 315L249 321C274 285 299 244 320 204H409Z"/>']

// What one eats and drinks is in dishes.js, for the counter upstairs as well (ids as in the game, src/player/meal.ts names); the rest is something to throw or to use (src/goods.ts).
// (22 was the power bank until 2026-12-30: nobody gets that number again.) How they are named, and what plain and words are for: there.
const items={...dishes,
 // 「你是否在雪山救過一隻狐狸」, and who then came for revenge
 11:{key:'snow',name:'雪山尋仇雪球',plain:'雪球',words:'打雪仗 合歡山',hint:'一袋丟六次',price:60,note:'合歡山的雪，捏好六顆裝一袋。不能吃，是拿來丟的：看著人，按「丟」。'},
 // 初級大人: grown up, and still asks mother
 12:{key:'betel',name:'高級大人檳榔',plain:'檳榔',words:'菁仔',hint:'初級大人先不要',price:50,note:'包葉的，現包八顆，附一個墊了衛生紙的杯子。先按「嚼」，嚼紅了可以直接「吐」，也可以「吐進杯子」，存滿了再拿去丟人。'},
 // 〈夢的翅膀受了傷〉
 17:{key:'gum',name:'夢碎泡泡糖',plain:'泡泡糖',words:'口香糖',hint:'吹太大會受傷',price:20,note:'白紙包的，一份五顆。先按「嚼」，嚼軟了按住「吹」，吹太大會破；吐在地上會黏鞋底。'},
 18:{key:'sack',name:'天崩開局袋',plain:'嘔吐袋',words:'塑膠袋 暈車',hint:'想吐就能吐',price:0,note:'嘔吐袋，跟樓上架子上的一樣，一個。想吐按「吐」，吐完按「丟」。'},
 // the dance step to the side: they step aside
 19:{key:'umbrella',name:'閃身步雨傘',plain:'雨傘',words:'下雨 傘',hint:'撐著就有路',price:120,note:'透明的，拿到就撐開，進車廂會自己收起來。用跑的，前面的人會讓開。'},
 // 浪子踢球, the dance in which shoes fly off
 21:{key:'slipper',name:'浪子藍白拖',plain:'藍白拖',words:'拖鞋',hint:'兩隻都能丟',price:50,note:'一雙拖鞋，兩隻都可以丟。按住「丟」丟比較大力，丟完記得撿回來。'},
 // 尬電: God damn, out of a video of June
 24:{key:'festive',name:'尬電沖天炮',plain:'沖天炮',words:'煙火 鞭炮 爆竹',hint:'丟出去會爆',price:99,note:'短短胖胖的一支，一隻手剛好。看著人按「丟」，引信自己會點，碰到東西就「砰」一聲。不會痛，只是臉會黑。'},
 // 超派, as one says of whoever goes all in; here a paper ball does. (掌心煙火 in versions 91 to 94, and still found by that name.)
 25:{key:'cheer',name:'超派彩球',plain:'彩球',words:'掌心煙火 煙火 彩紙 紙花 開幕',hint:'丟出去就誇你',price:99,note:'開幕拉的那種彩球，縮成一隻手拿得住。按「搖一搖」會亮，越亮開得越大；按「丟」，「啵」一聲就開，掉一條布條下來誇你。不用點火，沒有煙。'}
}
// The choices one sees in one's hand: what the 湯圓 swim in, the sauce on the noodles. (The others of dishes.js only changed what 阿姨 said; the counter upstairs still asks.)
const choices=id=>id===10||id===15?items[id].opts.slice(0,1):[]
// So many go into one bag, and what does: food and drinks but for 臭豆腐. The rest one throws or opens out of the hand it falls into, so it comes by itself.
const BAG=30,MOST=5,bagged=id=>id<17&&id!==11&&id!==12
const toThrow=id=>id>10&&id<15||id>16&&id!==20
// An order's number in the game, and its name.
const code=o=>o.items.length>1?BAG:o.item,names=o=>items[o.item].name+(o.items.length>1?'等 '+o.items.length+' 樣':'')

// The front page's shelves, all that there is. (湯圓 not at the top, 檳榔 before the snow: David.) Nothing may be missing here: there is no other way to it.
const shelves=[['new','新上架',[24,20,25,19,21,17,18]],['hot','人氣',[14,12,11]],['food','早餐',[2,1,3,4,5,15]],['snack','點心',[16,7,9,10,8]]]
// How they stand there, three columns wide: a big one is two by two, a wide one two by one, a tall one one by two; 'far': its picture farther from the words.
const spans={24:'wide',25:'wide far',14:'tall',12:'wide far',11:'wide',2:'wide',4:'wide',15:'wide',16:'big',10:'wide'}
// Each on a plain colour of its own ('d': a dark one, with white words).
const tones={20:['#ff6a45'],19:['#2f3fff','d'],21:['#ffc2d6'],24:['#1b2a63','d'],25:['#a7ecd9'],17:['#bdf04f'],18:['#cfc2ff'],14:['#ffcfae'],12:['#0f5a3d','d'],11:['#9fdcff'],
 2:['#ffb84d'],1:['#cfe8ff'],3:['#c9f2a2'],4:['#8fe3d0'],5:['#ff8fb0'],15:['#d9ccff'],16:['#2f3fff','d'],7:['#bff0dc'],9:['#ffc2d6'],8:['#9fdcff'],10:['#ffb08a']}
const tone=id=>'style="--tone:'+tones[id][0]+(tones[id][1]?';--on:#fff;--on2:#ffffffd9':'')+'"'
// Line icons (24 px grid, the handset's stroke style).
// (2026-12-30, David: "再來一份 icon is weird why it is a download icon": an arrow down onto a line was to say that it falls. Again: as in the menu of a long press; the phone goes down: as on its own button.)
const paths={again:'M20 10a8 8 0 1 0-1.25 7M20 4v6h-6',down:'M5 9l7 7 7-7',close:'M6 6l12 12M18 6 6 18'}
const g=(name,size)=>'<svg aria-hidden="true" style="--glyph:'+size+'px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'

export class Delivery{
 constructor(phone,game){
   this.phone=phone;this.game=game;this.root=game.root
   if(game.now)gameNow=game.now
   this.sheet=0;this.basket=[]
   /** What is on its way, or came last; the last one that was brought (再來一份). */
   this.order=this.last=null
   this.nudges=0;this.lastNudge=0;this.freeSince=this.mounted=performance.now()
   phone.app.addEventListener('click',e=>{
     const el=phone.page==='food'&&e.target.closest('[data-food]')
     if(el){e.stopPropagation();this.act(el.dataset.food,el)}
   })
   // Keep the space for a late or unavailable photo. Ordering still works offline.
   phone.app.addEventListener('error',e=>{
     const img=e.target
     if(!img.matches('.food img')||img.classList.contains('dUnavailable'))return
     img.classList.add('dUnavailable')
     img.src='data:image/svg+xml,'+encodeURIComponent(this.iconSvg())
   },true)
   phone.app.addEventListener('scroll',e=>{if(phone.page==='food'&&e.target.classList?.contains('dHome'))this.shelf(e.target)},{capture:true,passive:true})
   setInterval(()=>this.idle(),1000)
 }
 where(){try{return this.game.where()}catch{return '台北車站'}}
 img(id){return this.root+'delivery/'+items[id].key+'-cut.webp'}

 // ---- the page, and the thing over it
 show(){
   this.phone.removeModal()
   try{this.game.prepare?.()}catch{}
   this.render()
   this.seen()
 }
 back(){
   if(!this.sheet)return false
   this.sheetEl.firstElementChild.sheet.close();return true
 }
 render(keep=false){
   const app=this.phone.app
   if(this.phone.page!=='food')return
   const old=this.phone.sys.page?.querySelector('.dBody'),over=[...app.querySelectorAll('.dSheet')]
   // Back from another app: the dish you were choosing is still open.
   if(this.sheet&&this.sheetEl&&!over.length)over.push(this.sheetEl)
   const scroll=keep&&old?old.scrollTop:0
   app.innerHTML='<div class="stack ios paper food">'+this.home()+this.bars()+'</div>'
   // An open sheet (or one on its way down) stays over the page drawn again under it.
   app.firstElementChild.append(...over);this.hush()
   app.querySelector('.dBody').scrollTop=scroll
 }
 hush(){for(const el of this.phone.app.querySelectorAll('.stack.food > :not(.dSheet)'))el.inert=!!this.sheet}
 tile(id){
   const it=items[id]
   return '<button class="dCat '+(spans[id]??'')+'" '+tone(id)+' data-food="item-'+id+'"><img src="'+this.img(id)+'" loading="lazy" alt="" width="112" height="112"><b>'+it.name+'</b><small>'+it.hint+'</small></button>'
 }
 home(){
   const {last}=this,on=shelves
   const again=last?'<button class="dAgain" data-food="again"><img src="'+this.img(last.item)+'" alt="" width="48" height="48"><span><b>再來一份</b><small>'+names(last)+'</small></span>'+g('again',24)+'</button>':''
   return '<header class="dTop"><h1 class="dWord"><b>快到了</b></h1><p class="dWhere">送到 '+esc(this.where())+'</p></header>'+
     '<section class="scroll dBody dHome">'+
     '<div class="dShelfBar"><div class="dRail" role="tablist">'+on.map(([k,s],i)=>'<button role="tab" data-food="shelf-'+k+'" aria-selected="'+!i+'">'+s+'</button>').join('')+'</div></div>'+again+
     on.map(([k,s,list])=>'<section class="dShelf" data-shelf="'+k+'" aria-label="'+s+'">'+(k==='new'?'':'<h2 class="dHead">'+s+'</h2>')+'<div class="dCats">'+list.map(id=>this.tile(id)).join('')+'</div></section>').join('')+
     '<p class="dFoot">別人說快到了，是還沒出門。<br>我們說快到了，請抬頭。</p></section>'
 }
 // At the bottom, only when there is something to say: the order that waits until the phone is put away; what has been kept for one bag (✕ takes the last one out again).
 bars(){
   const {basket,order:o}=this,wait=o&&!o.done&&o.why
   if(!wait&&!basket.length)return ''
   return '<footer class="dBars">'+(wait?'<button class="dMain dWait" data-food="down"><span><b>'+this.label(o)[0]+'</b><small>'+esc(this.label(o)[1])+'</small></span>'+g('down',24)+'</button>':'')+
     (basket.length?'<div class="dSack"><button class="dMain" data-food="place"><span class="dPics">'+basket.map(c=>'<img src="'+this.img(c.item)+'" alt="" width="34" height="34">').join('')+'</span><span>下單 · '+basket.length+' 樣</span></button>'+
     '<button class="round" data-food="out" aria-label="拿掉'+items[basket.at(-1).item].name+'">'+g('close',20)+'</button></div>':'')+'</footer>'
 }
 /** Which shelf one looks at: its name is marked in the bar that stays at the top. */
 shelf(box){
   const bar=box.querySelector('.dShelfBar'),line=bar.getBoundingClientRect().bottom+90*this.phone.sys.S,all=box.querySelectorAll('.dShelf')
   let now
   for(const s of all)if(!now||s.getBoundingClientRect().top<line)now=s.dataset.shelf
   if(box.scrollTop+box.clientHeight>box.scrollHeight-4)now=[...all].at(-1).dataset.shelf
   for(const b of bar.querySelectorAll('button')){
     const on=b.dataset.food==='shelf-'+now
     if(on===(b.getAttribute('aria-selected')==='true'))continue
     b.setAttribute('aria-selected',on)
     if(on){const r=b.parentElement;r.scrollTo({left:b.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}
   }
 }
 /** For the phone's own search, `is` telling whether a name is meant (keys.js finder): by its name and what it is, then by other words for it, then all of a shelf. With what it is, where its name doesn't say so. */
 dishes(is){
   const far=id=>{const it=items[id];return is(it.name)||is(it.plain)?0:is(it.hint)||it.words?.split(' ').some(is)?1:shelves.some(([,title,ids])=>ids.includes(+id)&&is(title))?2:9}
   return Object.keys(items).map(id=>[far(id),id]).filter(([n])=>n<9).sort((a,b)=>a[0]-b[0]).map(([,id])=>{const {name,plain}=items[id];return {name,what:name.includes(plain)?'':plain,img:this.img(id),go:'item-'+id}})
 }
 itemSheet(){
   const id=this.sheet,it=items[id],{basket}=this,n=bagged(id)?basket.length+1:1
   const groups=choices(id).map(([name,list],gi)=>'<fieldset><legend>'+name+'</legend><div class="dPick">'+list.map((c,ci)=>'<button class="dOpt" data-food="opt-'+gi+'-'+ci+'" aria-pressed="'+(this.picks[gi]===ci)+'">'+c+'</button>').join('')+'</div></fieldset>').join('')
   return '<div class="dPanel" '+tone(id)+' role="dialog" aria-modal="true" aria-label="'+it.name+'"><header class="dSheetTop"><h2>'+it.name+'</h2><button class="round dClose" data-food="close" aria-label="關閉">'+g('close',20)+'</button></header><section class="dPanelBody"><div class="dShow"><img src="'+this.img(id)+'" alt="" width="250" height="250"></div>'+
     '<div class="dPad"><p class="dPrice">'+(it.price?'<s>$'+it.price+'</s>':'')+'$0</p><p class="dNote">'+esc(it.note)+'</p>'+groups+
     // (What doesn't go into the bag comes at once, the bag after it.)
     (basket.length&&!bagged(id)?'<p class="dNote dOwn">這個自己掉下來，袋子裡的 '+basket.length+' 樣先留著。</p>':'')+'</div></section>'+
     // With the last one that fits there is only 下單 left.
     '<footer>'+(bagged(id)&&n<MOST?'<button class="dSmall" data-food="more">再加一樣</button>':'')+'<button class="dMain" data-food="place"><span>下單'+(n>1?' · '+n+' 樣':'')+'</span></button></footer></div>'
 }
 openItem(id){
   try{this.game.prepare?.(id)}catch{}
   this.sheet=id;this.picks=choices(id).map(()=>0)
   const el=this.sheetEl=document.createElement('div')
   el.className='dSheet';el.innerHTML=this.itemSheet()
   this.phone.sys.sheet(el,{host:this.phone.sys.page,away:()=>{if(this.sheetEl===el){this.sheet=0;this.hush()}}})
   this.hush()
 }

 // ---- taps
 act(key,el){
   const [verb,...rest]=key.split('-'),arg=rest.join('-')
   switch(verb){
     case 'item':return this.openItem(+arg)
     case 'shelf':{
       const box=this.phone.app.querySelector('.dHome'),to=box?.querySelector('[data-shelf="'+arg+'"]')
       if(to)box.scrollTo({top:to.offsetTop-box.querySelector('.dShelfBar').offsetHeight,behavior:'smooth'})
       return
     }
     case 'close':return this.back()
     case 'opt':{
       const [gi,ci]=arg.split('-').map(Number)
       this.picks[gi]=ci
       for(const b of el.parentElement.children)b.setAttribute('aria-pressed',b===el)
       return
     }
     case 'more':
       if(!this.sheet)return
       this.basket.push(this.chosen)
       try{this.game.prepare?.(BAG)}catch{}
       this.back()
       return this.render(true)
     case 'out':this.basket.pop();return this.render(true)
     case 'place':{
       const {sheet}=this,one=sheet?[this.chosen]:[]
       if(!sheet&&!this.basket.length)return
       this.back()
       return this.place(sheet&&!bagged(sheet)?one:[...this.basket.splice(0),...one])
     }
     case 'again':return this.last&&this.place(this.last.items.map(({item,opts})=>({item,opts:opts.slice()})))
     case 'down':return this.phone.toggle(false)
   }
 }
 get chosen(){return {item:this.sheet,opts:this.picks.slice()}}

 // ---- the order
 place(list){
   // One that still waits is replaced: there is only one thing in the air.
   clearInterval(this.watching)
   const bought=list.map(c=>({...c,...chosen(c.item,c.opts)}))
   const o=this.order={...bought[0],items:bought,done:false,why:'',at:performance.now()}
   this.lastNudge=performance.now()
   // The HUD reserves the eat and throw slots from now until the meal (station.js eatSlots). (Not for a bag: its own button comes first, next to the phone.)
   if(code(o)===BAG||toThrow(o.item)){try{this.game.prepare?.(code(o))}catch{}}else document.body.classList.add('foodOrder')
   this.phone.a.sound.play('food-chime')
   // The phone goes down that moment. In a call it stays up and the parcel waits over the head until one has hung up (watch).
   o.calls=!!this.phone.call?.busy;if(!o.calls)this.phone.lower()
   this.render(true)
   this.drop(o)
   this.watch(o)
 }
 drop(o){try{this.game.deliver(code(o))}catch{}}
 // Why it doesn't fall yet: 'phone' while the phone keeps the hands (one took it up again), 'quiet' by 余家昶's corner, 'over' in the hall above it, else ''.
 why(state){
   if(state.pending!==1)return ''
   return state.quiet?state.over?'over':'quiet':this.phone.open?'phone':''
 }
 /** What the bar and the island say of it: two lines. */
 label(o){return o.lost?[lost.label,'']:states[o.why]??['','']}
 watch(o){
   clearInterval(this.watching)
   let last=performance.now(),again=0
   this.watching=setInterval(()=>{
     let st={}
     try{st=this.game.state()}catch{}
     const now=performance.now()
     if(st.pending===3){this.lost(o);return}
     if(st.pending)o.dropping=true
     // In the hands (or already eaten and thrown: a sleeping tab looks here once a second at most).
     else if(o.dropping||(st.good===code(o)||code(o)!==BAG&&!toThrow(o.item)&&st.pantry===1)&&now-last>1500){this.ends(o);return}
     // The game never got the word: once more; after a few times there is no use.
     else if(document.hidden)last=now
     else if(now-last>1500){
       last=now
       if(++again>8){this.lost(o);return}
       this.drop(o)
     }
     const why=this.why(st)
     if(why!==o.why){o.why=why;o.since=now;this.render(true)}
     // (2026-12-30) Its files are still on their way, on a slow line: one word, for whoever has put the phone away and looks at empty hands.
     if(!why&&st.pending===1&&!o.told&&!this.phone.open&&now-o.at>1600){o.told=true;this.phone.a.notice(soon,2600)}
     // By 余家昶's corner nothing falls: once one line that it comes as soon as one has walked on.
     if(why&&why!=='phone'&&!o.hinted&&now-o.since>900&&!this.phone.open){o.hinted=true;this.phone.a.notice(states[why][1],3600)}
     // The call is over: now the phone goes down. (2026-12-30: whoever took it up again while it fell had it shut in their face a moment later. It stays: the order waits, says so, and falls when it is put away.)
     if(why==='phone'&&o.calls&&!this.phone.call?.busy){o.calls=false;this.phone.lower()}
   },250)
 }
 // (2026-12-22) It can't be brought (its files don't come): the app says so and takes the next order.
 lost(o){
   this.ends(o);o.lost=true
   const says=(text,ms)=>this.phone.page==='food'&&this.phone.open?this.phone.toast(text,ms):this.notify(text)
   says(names(o)+lost.t,4200)
   // A station open since before its last rebuild asks for files that are no longer there.
   const own=document.querySelector('script[type=module][src]')?.getAttribute('src')
   if(own)fetch('/',{cache:'no-store'}).then(r=>r.ok?r.text():own).then(s=>{if(!s.includes(own))says(lost.old,6000)}).catch(()=>{})
 }
 ends(o){
   clearInterval(this.watching)
   o.done=true;o.why='';this.last=o
   document.body.classList.remove('foodOrder')
   // (With the phone down the page goes back to its top: 再來一份 stands there the next time.)
   this.render(this.phone.open)
 }

 // ---- the rest of the phone
 // News for the player (kind 'step' or 'nudge'), with the handset's other notifications (news.js): a banner on its own
 // screen while it is up, the badges while it is down, and the lock screen. A step replaces the one before it.
 notify(text,kind='step'){
   this.phone.news.post({app:'food',key:kind,text,seen:()=>{if(kind==='nudge')this.seen()},open:()=>this.open()})
 }
 iconSvg(){const [,,a,,art]=deliverySymbol;return '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect fill="'+a+'" width="64" height="64"/>'+art+'</svg>'}
 // Flicked out of the app switcher: it starts afresh.
 reset(){this.sheet=0;this.sheetEl=null}
 // Open the app from anywhere (a notification, the island, the B key).
 open(){
   if(!this.phone.open)this.phone.toggle(true)
   if(this.phone.page!=='food')this.phone.show('food')
 }
 // With empty hands for a while, a push (notify) and a badge, three times a ride at most.
 idle(){
   if(document.hidden)return
   const looking=this.phone.open&&this.phone.page==='food'
   if(looking&&this.hungry)this.seen()
   let st={}
   try{st=this.game.state()}catch{return}
   const now=performance.now(),free=st.ready&&!st.pantry&&!st.pending&&!(this.order&&!this.order.done)
   if(!free){this.freeSince=now;return}
   const first=!this.nudges&&now-this.mounted>25000&&now-this.freeSince>8000
   const later=this.nudges&&this.nudges<3&&now-this.lastNudge>75000&&now-this.freeSince>30000
   // (2026-12-22) Nobody fries an egg after closing: the phone keeps quiet then (src/night).
   if(looking||this.phone.t?.parked||!(first||later))return
   this.nudges++;this.lastNudge=now
   this.hungry=true
   this.notify(this.nudges===1?nudge[0]:pick(nudge.slice(1)),'nudge')
 }
 seen(){this.hungry=false;this.phone.badges()}
}
