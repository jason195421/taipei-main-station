import {Move,calm} from './motion.js'
import {glyph} from './phone-ui.js'

// 時光機 (2026-12-27, David: "move the time as an app instead of hiding in the settings"): which hour it is down here. The whole
// screen is this platform at that hour, two pictures of the same spot (rendered from the game itself, tools/hours-pictures.mjs),
// and one touch goes there: the tubes go out one after another, or come on. The clock itself is in ../station.js.
export const hoursSymbol=['時光機','hours','#ffa25e','#45308a','<path d="M32 13a19 19 0 0 0 0 38z" fill="#9fdcff"/><path d="M32 13a19 19 0 0 1 0 38z" fill="#171d4d"/><circle cx="23.500" cy="32" r="5.600" fill="#ffc531"/><path d="M42.500 37.500a7 7 0 1 1-3.300-11.900 5.600 5.600 0 0 0 3.300 11.900z" fill="#fff3d4"/><path d="M18.500 13.300a23.500 23.500 0 1 0 17-4.500" fill="none" stroke="#fff6e2" stroke-width="4.200" stroke-linecap="round"/><path d="M10.800 11.500 21 8.200l1.600 11.300z" fill="#fff6e2" stroke="#fff6e2" stroke-width="2" stroke-linejoin="round"/>']
const stops=[['auto','自動'],['day','營運中'],['night','收班後']]
const H=3600000,clock=()=>window.bl12Clock
const taipei=ms=>new Date(ms+8*H)
const hhmm=ms=>taipei(ms).toISOString().slice(11,16)
/** Which of the pictures that hour looks like. */
const look=ms=>{
 const d=taipei(ms),m=d.getUTCHours()*60+d.getUTCMinutes()
 return m>=50&&m<350?'night':'day'
}
const kept=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);localStorage.setItem(key,value)}catch{return null}}

export class Hours{
 /** note: what its card stands for, as long as that lies there; lain: for how long, in half seconds. */
 constructor(phone){this.p=phone;this.since=performance.now();this.note=null;this.lain=0}
 get mode(){return clock()?.mode??'auto'}
 /** The hour it is, or would be. */
 at(mode){const c=clock();return !c?Date.now():mode===this.mode?c.face():c.peek(mode)}
 /** 上線 there is one time for everybody: it is shown, and that is all. */
 get fixed(){return !!clock()?.shared}
 /** (And the station stands open then, whatever the hour.) */
 looks(now){const face=look(now);return this.fixed&&face==='night'?'day':face}
 /** Quick ones, for a finger held on the icon. */
 holding(){return this.fixed?[]:stops.map(([id,name])=>[name,glyph({auto:'Clock',day:'Sun',night:'Moon'}[id]),()=>this.go(id)])}
 show(){
   const {app}=this.p,face=this.looks(this.at(this.mode))
   kept('bl12.hours','1');this.note=null
   app.innerHTML='<div class="stack ios hoursApp"><div class="hoursView"><i class="'+face+'"></i></div><div class="hoursShade"></div>'+
     '<div class="hoursNow" role="img"><b>'+[0,1,2,3].map(i=>(i===2?'<u>:</u>':'')+'<span><i>'+[...'0123456789'].map(n=>'<em>'+n+'</em>').join('')+'</i></span>').join('')+'</b><p><strong></strong><span></span></p></div>'+
     '<div class="hoursStops"><i class="hoursRing"></i>'+stops.map(([id,name])=>'<button type="button" data-do="hours-'+id+'"><span class="shot"><i class="'+(id==='auto'?'day':id)+'"></i>'+(id==='auto'?'<i class="night"></i>':'')+'</span><b>'+name+'</b><small></small></button>').join('')+'</div></div>'
   this.root=app.querySelector('.hoursApp');this.view=this.root.querySelector('.hoursView');this.face=face
   const ring=this.root.querySelector('.hoursRing')
   this.ring=new Move({x:0},at=>{ring.style.translate=at.x.toFixed(1)+'px 0'})
   this.root.classList.add('still');this.refresh(true);void this.root.offsetWidth;this.root.classList.remove('still')
 }
 /** They have just gone there themselves: nobody has to tell them (phone.js, 台北車站's 「開放進站」). */
 get went(){return performance.now()-(this.gone??-9e9)<4000}
 go(mode){
   if(this.fixed)return
   this.gone=performance.now()
   clock()?.set(mode)
   if(this.root?.isConnected)this.refresh()
 }
 /** Twice a second, and as it is changed. */
 refresh(first){
   const {root,p}=this;if(!root?.isConnected||p.page!=='hours')return
   root.classList.toggle('together',this.fixed)
   const {mode}=this,now=this.at(mode),time=hhmm(now),face=this.looks(now),i=stops.findIndex(s=>s[0]===mode)
   if(this.time!==time||first){
     this.time=time
     root.querySelectorAll('.hoursNow span>i').forEach((s,n)=>s.style.setProperty('--n',time.replace(':','')[n]))
     root.querySelector('.hoursNow').setAttribute('aria-label',time)
     root.querySelectorAll('.hoursStops small').forEach((s,n)=>{const t=hhmm(this.at(stops[n][0]));if(s.textContent!==t)s.textContent=t})
   }
   if(this.stop!==i||first){
     this.stop=i
     root.querySelectorAll('.hoursStops button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
     const x=i*STEP;first?this.ring.set({x}):this.ring.go({x},{response:.42,damping:.82})
   }
   const word=root.querySelector('.hoursNow strong'),more=root.querySelector('.hoursNow p span'),[a,b]=this.words(now,face)
   if(word.textContent!==a)word.textContent=a
   if(more.textContent!==b)more.textContent=b
   if(face!==this.face)this.turn(face)
 }
 words(now,face){
   if(this.fixed)return ['線上大家同一個時間','']
   return face==='night'?['收班後','首班車 06:00']:['營運中','末班車 00:49']
 }
 /** From one picture to the other: the tubes flicker, off or on. */
 turn(face){
   const old=this.view.lastElementChild,next=document.createElement('i'),dark=face==='night',was=this.face;this.face=face
   next.className=face;this.view.append(next)
   if(calm()){old.remove();return}
   const steps=dark?[[0,0],[.10,.55],[.16,.12],[.30,.16],[.36,.72],[.42,.40],[.62,.46],[1,1]]:was==='night'?[[0,0],[.08,.40],[.13,.06],[.28,.10],[.34,.66],[.40,.34],[.52,.52],[1,1]]:[[0,0],[1,1]]
   next.animate(steps.map(([offset,opacity])=>({offset,opacity})),{duration:dark||was==='night'?1150:800,easing:'linear'}).onfinish=()=>{for(const v of [...this.view.children])if(v!==next&&v.compareDocumentPosition(next)&4)v.remove()}
 }
 /** The pictures, as soon as the phone is up: they are there when the icon is touched. */
 fetch(){if(!this.shots)this.shots=['day','night'].map(n=>Object.assign(new Image(),{decoding:'async',src:'phone/hours-'+n+'.webp'}))}
 /**
  * Whoever came in after closing time and has never been in here (15 and more were caught by the night and didn't know): a card on the lock screen of the phone they hold
  * as a torch, 「回到白天？」 (src/renderer.ts, crowd/commuter.glsl), a 1 on the phone's button and on the icon, and a banner when the phone comes up. No more than that,
  * once a visit; gone as soon as the station opens.
  * (2026-12-30, David) The card goes once they have seen the notification, and is not there on later visits; or when it has lain in their hand for a minute, and then it may be
  * there next time. The notification stays among the others, and the 1 with it.
  */
 tell(){
   const {p}=this,c=clock(),over=()=>{this.note=null;p.news.clear('hours')}
   if(c?.shared)over()
   if(!c||c.lent)return
   if(!p.t.parked||this.mode!=='auto'){over();return}
   // (Twice a second. The phone is up: nobody sees the card.)
   if(p.waits&&!p.open&&++this.lain>=120)this.note=null
   if(this.told||performance.now()-this.since<5000||kept('bl12.hours'))return
   let known=!!kept('bl12.hours.card')
   const seen=()=>{known=true;this.note=null;kept('bl12.hours.card','1')}
   this.told=true
   const note=p.news.post({app:'hours',key:'day',text:'車站收班了，要回到白天嗎？',quiet:true,shown:seen,seen})
   // (With the phone up its banner is on already.)
   if(!known)this.note=note
 }
 /** The card was touched, on the phone in the hand (station.js). */
 meet(){const {p,note}=this;if(!p.open)p.toggle(true);if(note)p.news.open(note);else p.show('hours')}
}
/** From one picture to the next (points). */
const STEP=88
