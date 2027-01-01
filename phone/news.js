import {Move,clamp,rubber} from './motion.js'
import {appIcon,appName} from './launcher.js'
import {esc} from './phone-ui.js'
// Notifications (2026-12-22), for every app: a banner on the handset's own screen while it is up (never over the game),
// and kept on the lock screen until read. With the phone down only the badges say there is news; the latest one missed
// shows once when the phone comes up.
const $=id=>document.getElementById(id)
const clockNow=()=>window.bl12Clock?.face()??Date.now()
let serial=0

export class News{
 constructor(phone){
   this.p=phone;this.list=[]
   const el=this.el=document.createElement('div')
   // The id is the one 快到了's banner had; the checks know it.
   el.id='foodPush';el.hidden=true
   el.innerHTML='<div class="fpBox"><button type="button" class="fpCard"><span class="fpIcon"></span><span class="fpText"><b></b><span></span></span></button></div>'
   this.box=el.firstElementChild
   this.box.querySelector('.fpCard').onclick=()=>this.now&&this.open(this.now)
   $('display').append(el)
   this.move=new Move({y:-150},at=>{this.box.style.transform='translate3d(0,'+at.y.toFixed(1)+'px,0)'},.5)
   this.move.set({y:-150})
 }
 /** {app, text, title?, key?, at?, old?, open?, seen?, shown?, quiet?}. News with the same key replaces what it was; old: it makes no noise; quiet: only where no other news is waiting or on; shown: its banner came; seen: it was opened or put away. */
 post(item){
   const it={title:appName(item.app),...item,id:++serial,at:item.at??clockNow(),fresh:true}
   if(it.key)this.list=this.list.filter(v=>v.app!==it.app||v.key!==it.key)
   this.list.unshift(it);let others=0;this.list=this.list.filter(v=>v.app==='cui'||others++<24)   // (脆's: as many as there are posts about one. The red number counts them all.)
   const {p}=this
   // In the memorial's corner (src/memorial) nothing shows and nothing sounds.
   if(!it.old&&p.open&&!p.asleep&&!window.bl12Memorial?.here){if(p.cover.open)p.cover.refresh();else if(!it.quiet||!this.now)this.banner(it)}
   else if(!it.quiet||!this.pending)this.pending=it
   p.badges()
   return it
 }
 has(app){return this.list.some(v=>v.app===app)}
 /** The app was opened: its news has been read. */
 clear(app){
   const n=this.list.length
   this.list=this.list.filter(v=>v.app!==app)
   if(this.pending?.app===app)this.pending=null
   if(this.now?.app===app)this.hide()
   if(n!==this.list.length){this.p.badges();if(this.p.cover.open)this.p.cover.refresh()}
 }
 remove(it){
   this.list=this.list.filter(v=>v!==it)
   if(this.pending===it)this.pending=null
   it.seen?.();this.p.badges()
 }
 banner(it){
   this.now=it
   const card=this.box.querySelector('.fpCard')
   card.querySelector('.fpIcon').innerHTML=appIcon(it.app)
   card.querySelector('b').innerHTML=esc(it.title)+'<small>現在</small>'
   card.querySelector('.fpText>span').textContent=it.text
   // (2026-12-23) A small picture of what it is about, on the right.
   card.querySelector('.fpShot')?.remove()
   if(it.photo)card.append(Object.assign(new Image(),{className:'fpShot',src:it.photo,alt:''}))
   card.setAttribute('aria-label',it.title+'：'+it.text)
   const el=this.el
   if(el.hidden){el.hidden=false;this.move.set({y:-150})}
   this.sees(true);el.classList.remove('out');el.classList.add('in')
   this.move.go({y:0},{response:.44,damping:.84})
   this.wait(4600)
   if(!this.p.silent)it.sound?it.sound():this.p.a.sound.play('ding')
   it.shown?.()
 }
 /** Under the bar of the page that is open where that has a way back: nobody waits for a banner to go before they can leave. */
 place(){this.box.classList.toggle('under',!!this.p.app.querySelector('nav [aria-label^="返回"]'))}
 sees(on){this.eyes??=new MutationObserver(()=>this.place());this.eyes.disconnect();if(on){this.place();this.eyes.observe(this.p.app,{childList:true,subtree:true})}}
 wait(ms){clearTimeout(this.timer);this.timer=setTimeout(()=>this.hide(),ms)}
 hide(v=0){
   clearTimeout(this.timer)
   if(this.el.hidden||this.el.classList.contains('out'))return
   this.now=null;this.sees(false)
   this.el.classList.remove('in');this.el.classList.add('out')
   this.move.push({y:v*1000}).go({y:-150},{response:.34},()=>{this.el.hidden=true})
 }
 /** Up and away, or down to open it. */
 drag(axis){
   if(axis!=='y')return {move(){},end:()=>this.wait(2500)}
   clearTimeout(this.timer);const from=this.move.stop().read().y,k=this.p.sys.S,it=this.now
   return {
     move:(dx,dy)=>{const y=from+dy/k;this.move.set({y:y<0?y:rubber(y,150)})},
     end:(vx,vy)=>{
       const y=this.move.at.y+vy*140/k
       if(y<-26){this.hide(vy/k);return}
       if(y>70&&it){this.open(it);return}
       this.move.push({y:vy*1000/k}).go({y:0},{response:.36,damping:.86});this.wait(2600)
     },
     cancel:()=>{this.move.go({y:0});this.wait(2600)}
   }
 }
 open(it){
   const from=this.now===it&&!this.el.hidden?this.box:null
   this.list=this.list.filter(v=>v!==it)
   it.seen?.()
   const run=it.open??(()=>this.p.show(it.app))
   this.p.from=from
   run();this.p.from=null
   this.hide();this.p.badges()
 }
 /** The phone came up: what it missed, once. Down: the banner goes with it. */
 raised(up){
   clearTimeout(this.lift)
   if(!up){clearTimeout(this.timer);this.now=null;this.sees(false);this.el.hidden=true;this.el.classList.remove('in','out');this.move.set({y:-150});return}
   const it=this.pending
   if(!it||this.p.asleep)return
   this.lift=setTimeout(()=>{
     if(!this.p.open||this.pending!==it)return
     this.pending=null;this.p.badges()
     // (More than one of them: how many.)
     const n=it.app==='cui'?this.list.filter(v=>v.app==='cui').length:0
     if(this.p.app_()!==it.app)this.banner(n>1?{...it,title:appName('cui'),text:n+' 則新貼文提到你'}:it)
   },450)
 }
}
