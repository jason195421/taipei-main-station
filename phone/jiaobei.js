import {btn,esc} from './phone-ui.js'
import {icon} from './icons.js'
import {states} from './delivery-lines.js'

// 擲筊 (2026-12-26). David's own app (Jiaobei) shows what fell; here the throwing is done on the station's floor and the phone only keeps it: a pair is
// ordered once, taken out and put away, the day's luck is three throws, and every throw that counted has its picture, its word, its time and its place.
// The game (src/jiaobei) hands each one over through window.bl12Jiao; nothing leaves the phone.
const now=()=>window.bl12Clock?.face()??Date.now()
const at=t=>new Date(t+28800000),pad=n=>String(n).padStart(2,'0')
const dayOf=t=>at(t).toISOString().slice(0,10),time=t=>at(t).toISOString().slice(11,16)
const date=t=>{const d=at(t);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日 週'+'日一二三四五六'[d.getUTCDay()]}
const kept=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);localStorage.setItem(key,value)}catch{return null}}
/** The word on the seal, its name, what it says. */
export const readings={
 sheng:{seal:'允',name:'聖筊',line:'一平一凸・可以'},
 xiao:{seal:'笑',name:'笑筊',line:'兩平面朝上・再問清楚一點'},
 yin:{seal:'否',name:'陰筊',line:'兩凸面朝上・不行'},
 li:{seal:'奇',name:'立筊',line:'筊杯立在地上・極為罕見'}
}
const order=['sheng','xiao','yin','li']
/** Three throws for one question, once a day: how many of them were 聖筊. */
const lucks=['今天低調一點','普通，慢慢來','還算順','很順']
const how=['雙手捧好','在心裡問一個是或否的問題','往地上擲','一次只問一件事']
export const jiaoSymbol=['擲筊','jiaobei','#241512','#0d0807','<g transform="rotate(-38 32 32)"><path d="M9 30C10 17 20 10 32 10s22 7 23 20c0 3.600-4.200 4.600-6.500 2C44.500 27 39 24.500 32 24.500S19.500 27 15.500 32C13.200 34.600 9 33.600 9 30Z" fill="#d8a03c"/><path d="M12.500 28.500C15 18.500 22.500 13.500 32 13.500s17 5 19.500 15C46 23.500 39.500 21 32 21s-14 2.500-19.500 7.500Z" fill="#e8bb62"/></g><g transform="rotate(142 32 32) translate(-1 2)"><path d="M9 30C10 17 20 10 32 10s22 7 23 20c0 3.600-4.200 4.600-6.500 2C44.500 27 39 24.500 32 24.500S19.500 27 15.500 32C13.200 34.600 9 33.600 9 30Z" fill="#b3241b"/><path d="M15 24.500C19 17 25 14 32.500 14" fill="none" stroke="#ff9d86" stroke-width="2.200" stroke-linecap="round" opacity=".75"/></g>']
export const seal=(r,cls='')=>'<i class="jSeal '+r+' '+cls+'">'+readings[r].seal+'</i>'
const dots=n=>'<span class="jDots" aria-hidden="true">'+[0,1,2].map(i=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>'

/** What was thrown, kept on this device. In one that keeps nothing it is there until the page is closed. */
const most=240
class Book{
 list=[];told=new Set();own=kept('bl12.jiao')==='1'
 constructor(){
   // (2026-12-29) What is thrown before the shelf is open and read waits for it, as the photographs do (album.js). It was only in the list, and gone the next time.
   this.ready=new Promise(done=>{
     try{
       const open=indexedDB.open('bl12.jiao',1)
       open.onupgradeneeded=()=>open.result.createObjectStore('throws',{keyPath:'id'})
       open.onerror=open.onblocked=()=>done()
       open.onsuccess=()=>{
         this.db=open.result;this.db.onversionchange=()=>{this.db.close();this.db=undefined}
         const read=this.db.transaction('throws').objectStore('throws').getAll()
         read.onerror=()=>done()
         read.onsuccess=()=>{this.list.push(...read.result.filter(t=>readings[t.r]&&t.t>0));this.sort();this.tell();done()}
       }
     }catch{done()/* kept until the page is closed */}
   })
 }
 sort(){this.list.sort((a,b)=>b.t-a.t||b.n-a.n)}
 tell(){for(const f of this.told)f()}
 bring(){if(!this.own){this.own=true;kept('bl12.jiao','1');this.tell()}}
 /** r: which; pic: how they lay (a picture, JPEG as text); w: where; luck: it was one of the day's three; row: how many 聖筊 in a row with this one. */
 add(one){
   const t={t:now(),n:Date.now(),...one};t.id=t.n+'-'+Math.random().toString(36).slice(2,7);this.list.push(t);this.sort()
   this.ready.then(()=>{
     const old=this.list.splice(most)
     try{const s=this.db?.transaction('throws','readwrite').objectStore('throws');s?.put(t);for(const o of old)s?.delete(o.id)}catch{/* kept until the page is closed */}
   })
   this.tell();return t
 }
 today(){const d=dayOf(now());return this.list.filter(t=>dayOf(t.t)===d)}
 /** The day's three, the first one first. */
 luck(){return this.today().filter(t=>t.luck).reverse()}
}
export const book=window.bl12Jiao=new Book()

export class Jiao{
 constructor(phone){this.phone=phone;this.one=null;this.way='';book.told.add(()=>this.refresh())}
 get blocks(){return window.bl12Blocks}
 get shown(){return ['jiaobei','jiaoone','jiaohow'].includes(this.phone.page)}
 refresh(){if(this.shown&&this.phone.open)this.show(this.phone.page,true)}
 show(page,again){
   const p=this.phone;if(!again)p.a.food?.prepare?.(13)
   const old=again?p.app.querySelector('.jiao .scroll'):null,y=old?.scrollTop??0
   const html=page==='jiaoone'&&this.one?this.detail(this.one):page==='jiaohow'?this.ways():book.own?this.records():this.offer()
   const root=(p.sys.page??p.app).querySelector?.('.jiao')
   if(again&&root){if(root.innerHTML!==html)root.innerHTML=html}
   else p.app.innerHTML='<div class="stack ios jiao">'+html+'</div>'
   const now_=p.app.querySelector('.jiao .scroll');if(now_&&again)now_.scrollTop=y
   clearInterval(this.watch);this.watch=setInterval(()=>{if(!this.shown){clearInterval(this.watch);return}this.tick()},400)
 }
 /** The pair comes, or goes back into the pocket: the button says so. */
 tick(){
   // (What came while the phone was down shows as soon as it is up again.)
   if(!this.phone.open)return
   const s=this.state+book.list.length+book.luck().length;if(s!==this.was){this.was=s;this.refresh()}
 }
 get state(){
   return book.own?this.blocks?.out?'out':'in':this.way
 }
 top(right='',inner=false){return '<nav>'+(inner?btn('back',icon('back',23),'round','返回'):'<i></i>')+'<b></b>'+(right||'<i></i>')+'</nav>'}
 // ---- before there is a pair ----
 offer(){
   return this.top()+'<section class="scroll jOffer"><h1>擲筊</h1><img class="jPair" src="phone/jiaobei.webp" alt="一對木頭筊杯和紅布袋" width="361" height="300">'+
     '<div class="jGet"><span><b>一對筊杯</b><small>'+(this.way==='late'?'送不到，再試一次':this.way?'在路上了':'木頭的，裝在紅布袋裡')+'</small></span>'+btn('jiao-order','請筊','jKey')+'</div>'+this.steps()+'</section>'
 }
 steps(){return '<h2>怎麼擲</h2><ol class="jHow">'+how.map(t=>'<li>'+t+'</li>').join('')+'</ol>'}
 ways(){
   return this.top('',true)+'<section class="scroll"><h1>怎麼擲</h1><ol class="jHow">'+how.map(t=>'<li>'+t+'</li>').join('')+'</ol>'+
     '<div class="jWords">'+order.map(r=>'<p>'+seal(r)+'<span><b>'+readings[r].name+'</b><small>'+readings[r].line+'</small></span></p>').join('')+'</div></section>'
 }
 // ---- 擲筊紀錄 ----
 records(){
   // (2026-12-29: today first, whatever is there. What was thrown on an evening the 時光機 went to is of a later day.)
   const today=dayOf(now()),yesterday=dayOf(now()-864e5),out=this.blocks?.out,by=new Map([[today,[]]])
   for(const t of book.list){const d=dayOf(t.t);if(!by.has(d))by.set(d,[]);by.get(d).push(t)}
   const days=[...by].map(([d,all])=>({d,all}))
   return this.top(btn('jiao-how','?','round','怎麼擲'))+'<section class="scroll"><h1>擲筊紀錄</h1>'+this.fortune()+
     '<div class="jTake">'+btn('jiao-'+(out?'put':'take'),out?'收起來':'拿出來','jKey wide')+'</div>'+
     days.map(({d,all})=>this.day(d===today?'今天':d===yesterday?'昨天':date(Date.parse(d)-28800000).split(' ')[0],d,all)).join('')+'</section>'
 }
 fortune(){
   const three=book.luck(),done=three.length>2,n=three.filter(t=>t.r==='sheng').length
   return '<div class="jLuck"><span><small>今日運勢</small><b>'+(done?lucks[n]:'今天順不順？')+'</b><small>'+(done?n===3?'三聖筊・答案很清楚':'三次裡有 '+n+' 次聖筊':three.length?'還有 '+(3-three.length)+' 次':'擲三次，一天一回')+'</small></span>'+
     '<span class="jThree">'+[0,1,2].map(i=>three[i]?seal(three[i].r):'<i class="jSeal jEmpty"></i>').join('')+'</span></div>'
 }
 day(name,d,all){
   const count=r=>all.filter(t=>t.r===r).length,three=all.some(t=>t.row===3),t0=Date.parse(d)-28800000
   return '<header class="jDay"><h2>'+name+'</h2><small>'+date(t0)+'</small></header>'+
     (all.length?'<div class="jCount">'+order.filter(count).map(r=>'<span>'+seal(r)+count(r)+'</span>').join('')+(three?'<em>'+icon('check',15)+'三聖筊</em>':'')+'</div>'+
     '<div class="jGrid">'+all.map(t=>'<button type="button" data-do="jiao-open'+book.list.indexOf(t)+'" aria-label="'+readings[t.r].name+' '+time(t.t)+(t.w?' '+esc(t.w):'')+'"><span class="jPic">'+(t.pic?'<img src="'+t.pic+'" alt="" loading="lazy">':'')+seal(t.r)+'</span>'+
       '<span class="jWord"><b>'+readings[t.r].name+'</b><small>'+(t.w?esc(t.w)+'　':'')+time(t.t)+'</small></span></button>').join('')+'</div>':'<p class="jNone">還沒有擲筊紀錄</p>')
 }
 detail(t){
   const r=readings[t.r]
   return this.top('',true)+'<section class="scroll jOne"><span class="jPic">'+(t.pic?'<img src="'+t.pic+'" alt="">':'')+'</span><div class="jSay">'+seal(t.r,'big')+'<span><h1>'+r.name+'</h1><p>'+r.line+'</p></span>'+(t.r==='sheng'?dots(Math.min(3,t.row||1)):'')+'</div>'+
     (t.r==='sheng'?'<p class="jRow">'+(t.row>=3?'三聖筊・答案很清楚':'連續聖筊 '+(t.row||1)+' 次')+'</p>':'')+
     '<dl><dt>時間</dt><dd>'+date(t.t)+' '+time(t.t)+'</dd>'+(t.w?'<dt>地點</dt><dd>'+esc(t.w)+'</dd>':'')+(t.luck?'<dt>問什麼</dt><dd>今天順不順？</dd>':'')+'</dl></section>'
 }
 act(arg){
   const p=this.phone
   if(arg==='order'){
     // (2026-12-26, David: what is ordered falls from the air at once.)
     if(this.way&&this.way!=='late')return
     this.way='on';p.a.food?.prepare?.(13);this.refresh()
     setTimeout(()=>{p.a.food?.deliver?.(13);if(this.shown)p.lower();this.follow()},450);return
   }
   if(arg==='how')return p.show('jiaohow')
   if(arg==='take'||arg==='put'){
     const go=n=>{const b=this.blocks;if(b){const no=arg==='take'?b.take():b.put();if(no)p.toast(no);else if(arg==='take')p.toggle(false);else this.refresh()}else if(n)setTimeout(()=>go(n-1),250);else p.toast('筊杯還沒準備好')}
     p.a.food?.prepare?.(13);go(40);return
   }
   if(arg.startsWith('open')){this.one=book.list[+arg.slice(4)];if(this.one)p.show('jiaoone')}
 }
 /** Until it has come down. By 余家昶's corner nothing does: it says so once, and falls as soon as one has walked on. */
 follow(){
   clearInterval(this.following);let none=0,near=0,told=false
   this.following=setInterval(()=>{
     const s=window.bl12Goods?.state()
     if(book.own||!s){this.way='';clearInterval(this.following);return}
     if(s.quiet&&!told&&++near>3&&!this.phone.open){told=true;this.phone.a.notice(states.quiet[1],3600)}
     if(s.coming===3||!s.coming&&++none>8){this.way=s.coming?'late':'';clearInterval(this.following);this.refresh()}
   },250)
 }
}
