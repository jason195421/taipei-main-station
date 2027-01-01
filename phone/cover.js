import {Move,clamp,rubber} from './motion.js'
import {appIcon} from './launcher.js'
import {esc,glyph} from './phone-ui.js'
import {icon} from './icons.js'
// The lock screen (2026-12-22), which is also where notifications wait: down from the top left with the finger, up to
// put it away. The side button turns the screen off; it wakes on this.
const $=id=>document.getElementById(id)
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const now=()=>new Date(clockNow()+28800000)
const ago=ms=>ms<60000?'現在':ms<3600000?Math.floor(ms/60000)+' 分鐘前':Math.floor(ms/3600000)+' 小時前'
export class Cover{
 constructor(phone){
   this.p=phone;this.open=false
   const el=this.el=document.createElement('section')
   el.id='cover';el.hidden=true;el.setAttribute('aria-label','鎖定畫面')
   el.innerHTML='<div class="sheen"></div><div class="face393"><div class="coverTop">'+icon('lock')+'<span class="coverDate"></span><b class="coverTime"></b></div><div class="coverList scroll"></div>'+
     '<div class="coverKeys"><button type="button" data-cover="torch" aria-label="手電筒">'+icon('lamp')+'</button><button type="button" data-cover="camera" aria-label="相機">'+glyph('Camera',26)+'</button></div></div>'
   $('controls').before(el)
   this.move=new Move({y:-1},at=>{
     // In heights of the screen: 0 covers it, -1 is away above.
     el.style.transform='translate3d(0,'+(at.y*100).toFixed(2)+'%,0)'
     el.style.setProperty('--away',clamp(-at.y).toFixed(3))
     const board=$('home').querySelector('.board')
     if(board&&!phone.page)board.style.scale=at.y>-.999?String((1+.22*(1+Math.min(0,at.y))).toFixed(3)):''
   },.002)
   el.addEventListener('click',e=>{
     e.stopPropagation()
     const k=e.target.closest('[data-cover]')?.dataset.cover
     if(!k){
       // Nothing here to tap: the screen shows that it moves.
       if(!e.target.closest('.coverList article')&&!this.move.busy){if(e.pointerType==='mouse'||e.detail===0)this.toggle(false);else this.move.push({y:-.9}).go({y:0},{response:.36,damping:.7})}
       return
     }
     if(k==='torch'){phone.a.lamp();this.keys()}
     else if(k==='camera'){this.toggle(false,true);phone.show('camera')}
     else if(k==='clear'){for(const it of phone.news.list.slice())phone.news.remove(it);this.refresh()}
     else{const it=phone.news.list.find(v=>'n'+v.id===k);if(it){this.toggle(false);phone.news.open(it)}}
   })
 }
 keys(){this.el.querySelector('[data-cover=torch]').setAttribute('aria-pressed',String(!!this.p.a.torch))}
 time(){
   if(!this.open&&this.el.hidden)return
   const d=now(),t=d.toISOString().slice(11,16),b=this.el.querySelector('.coverTime')
   if(b.textContent!==t){
     b.textContent=t
     this.el.querySelector('.coverDate').textContent=(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日 星期'+'日一二三四五六'[d.getUTCDay()]
   }
 }
 refresh(){
   const {p}=this,list=p.news.list,box=this.el.querySelector('.coverList')
   box.innerHTML=list.length?'<header><b>通知中心</b><button type="button" data-cover="clear" aria-label="清除全部">'+icon('cross')+'</button></header>'+
     list.map(it=>'<article data-id="'+it.id+'"><button type="button" data-cover="n'+it.id+'">'+appIcon(it.app)+'<span><b>'+esc(it.title)+'<small>'+ago(clockNow()-it.at)+'</small></b><span>'+esc(it.text)+'</span></span></button></article>').join(''):''
   this.el.style.backgroundImage=p.wall;this.el.style.backgroundPosition=p.home.querySelector('.wall').style.backgroundPosition
   this.time();this.keys()
 }
 toggle(on=!this.open,quick=false,speed=0){
   const {p}=this
   if(on===this.open&&!this.move.busy)return
   if(on){document.activeElement?.blur();p.keys?.hide();this.refresh();this.el.hidden=false;p.news.hide()}
   this.open=on
   if(!on)p.locked=false
   p.sys.sync();p.status.news()
   const done=()=>{if(!this.open)this.el.hidden=true}
   if(quick){this.move.set({y:on?0:-1});done()}
   else this.move.push({y:speed}).go({y:on?0:-1},{response:on?.42:.4},done)
 }
 /** Follows the finger: down over the screen, or (up) off it. */
 drag(){
   const {p}=this,was=this.open,H=p.sys.H
   if(!was){this.refresh();this.el.hidden=false;p.news.hide();p.keys?.hide()}
   const from=this.move.stop().read().y
   return {
     move:(dx,dy)=>{const y=from+dy/H;this.move.set({y:y>0?rubber(y,.2):Math.max(-1,y)})},
     end:(vx,vy)=>{
       const y=this.move.at.y+vy*170/H,on=was?y>-.2:y>-.62
       this.open=!on;this.toggle(on,false,vy*1000/H)
     },
     cancel:()=>{this.open=!was;this.toggle(was)}
   }
 }
 /** On the open lock screen: a card aside to clear it, the list, or everything up. */
 inner(t,dx,dy){
   const card=t.target.closest('.coverList article')
   if(t.axis==='x'&&card){
     const {S}=this.p.sys,W=393
     let x=0
     const m=new Move({x:0},at=>{card.style.translate=at.x.toFixed(1)+'px 0';card.style.opacity=clamp(1-Math.abs(at.x)/W).toFixed(2)})
     return {
       move:d=>{x=d/S;m.set({x})},
       end:vx=>{
         if(Math.abs(x+vx*160/S)<W*.32){m.push({x:vx*1000/S}).go({x:0},{response:.34});return}
         m.push({x:vx*1000/S}).go({x:Math.sign(x)*W*1.05},{response:.3},()=>{
           const it=this.p.news.list.find(v=>String(v.id)===card.dataset.id)
           if(it)this.p.news.remove(it)
           this.refresh()
         })
       },
       cancel:()=>m.go({x:0})
     }
   }
   const list=t.vertical
   if(list&&list.scrollHeight>list.clientHeight+1&&!(dy<0&&list.scrollTop>=list.scrollHeight-list.clientHeight-1))return null
   return t.axis==='y'?this.drag():null
 }
}
