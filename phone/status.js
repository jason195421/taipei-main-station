import {Move,clamp,calm} from './motion.js'
import {icon} from './icons.js'
import {album,songs} from './songs.js'
import {transportIcon} from './playlist.js'
// The status bar (2026-12-22): the station's clock, a signal and a battery that mean something, and the Dynamic Island,
// which carries whatever is still going on after you leave its app: a call, breakfast on its way, a timer, a song.
const $=id=>document.getElementById(id)
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const taipeiTime=()=>new Date(clockNow()+28800000).toISOString().slice(11,16)
const bars='<svg class="bars" viewBox="0 0 19 14" fill="currentColor">'+[4,6.8,9.8,13].map((h,i)=>'<rect x="'+(i*5)+'" y="'+(13.5-h)+'" width="3.4" height="'+h+'" rx="1.1"/>').join('')+'</svg>'
const wifi='<svg class="wifi" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M1.2 5.1a11 11 0 0 1 15.6 0M4 8.1a7 7 0 0 1 10 0"/><path fill="currentColor" stroke="none" d="M9 13.2 6.3 10.5a3.9 3.9 0 0 1 5.4 0z"/></svg>'
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const equal='<span class="eq"><i></i><i></i><i></i><i></i></span>'
const ring=p=>'<svg class="ring" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="9.4" pathLength="100" stroke-dasharray="'+clamp(p,.02)*100+' 100"/></svg>'

export class Status{
 constructor(phone){
   this.p=phone;this.bar=$('status')
   $('quick').innerHTML=bars+'<span class="net"></span><span class="batt"><i></i><b></b></span>'
   const old=this.bar.querySelector(':scope>i')
   old.id='island';old.innerHTML='<span class="lead"></span><span class="trail"></span><span class="big"></span><em></em>'
   this.island=old;this.lens=old.querySelector('em')
   this.second=document.createElement('i');this.second.id='island2';old.after(this.second)
   this.size=new Move({w:126,h:36.5,m:0},at=>{
     old.style.width=at.w.toFixed(1)+'px';old.style.height=at.h.toFixed(1)+'px'
     old.style.borderRadius=Math.min(at.h/2,42).toFixed(1)+'px'
     this.second.style.setProperty('--m',clamp(at.m).toFixed(3));this.second.style.left=(196.5+at.w/2+6).toFixed(1)+'px'
   },.2)
   this.size.fine={m:.02};this.size.set({w:126,h:36.5,m:0})
   old.addEventListener('click',e=>{
     const b=e.target.closest('[data-island]')
     if(b)this.tap(b.dataset.island)
     else if(this.now){const it=this.now;this.open=false;it.open()}
   })
   this.second.onclick=()=>this.next?.open()
   // The charge carries on between visits, and fills while you are away for long.
   let kept;try{kept=JSON.parse(localStorage.getItem('bl12.battery'))}catch{}
   const away=Math.max(0,(Date.now()-kept?.at)/3.6e6)||0
   this.charge=Number.isFinite(kept?.v)&&kept.v>=1?clamp(kept.v+(away>1.5?away*38:-away),1,100):41
   this.spent=performance.now();this.weak=0
 }
 /** (2026-12-25) So full it is now (src/up/life/charge.ts). */
 fill(v){this.charge=clamp(v,1,100);this.keep();this.draw()}
 keep(){try{localStorage.setItem('bl12.battery',JSON.stringify({v:+this.charge.toFixed(2),at:Date.now()}))}catch{}}
 /** Every half second. */
 tick(){
   const t=performance.now(),dt=Math.min(5,(t-this.spent)/60000);this.spent=t
   const {p}=this,before=this.charge
   if(document.hidden)return
   // Per minute: lit screen, torch, music, and lying in the pocket.
   // (2026-12-25, David: "the phone battery … capped at 1% and they can come up to recharging") It is used up fast enough to be worth the way up to the 充電站.
   this.charge=Math.max(1,this.charge-dt*((p.open&&!p.asleep?3.2*(.45+.0055*p.center.brightness):.9)+(p.a.torch?2:0)+(p.player.source?.8:0)))
   for(const n of [20,5,1])if(before>n&&this.charge<=n)this.weak=n
   if(this.weak&&p.open&&!p.asleep){
     const n=this.weak;this.weak=0;this.alert('<svg viewBox="0 0 28 14" class="low"><rect x=".8" y=".8" width="23" height="12.4" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="2.8" y="2.8" width="5" height="8.4" rx="2" fill="currentColor"/></svg>',n+'%','電量不足')
     clearTimeout(this.where);this.where=setTimeout(()=>this.alert('<svg viewBox="0 0 24 24"><path d="m13 2-8 12h6l-1 8 9-13h-6z" fill="#34c759"/></svg>','','樓上可充電'),2150)
   }
   if(Math.floor(t/20000)!==this.kept){this.kept=Math.floor(t/20000);try{localStorage.setItem('bl12.battery',JSON.stringify({v:+this.charge.toFixed(2),at:Date.now()}))}catch{}}
   if(!p.open)return
   this.draw();this.news()
 }
 draw(){
   const {p}=this,b=this.bar.firstElementChild,time=taipeiTime()
   if(b.textContent!==time)b.textContent=time
   // On the platform the station's Wi-Fi; in the car 5G, weaker between stations.
   let aboard=false;try{aboard=!!window.bl12Social?.place().aboard}catch{}
   const t=Math.floor(performance.now()/7000)
   const strength=aboard?[3,2,3,4,1,2,3,2][t%8]:4
   const q=$('quick'),n=Math.round(this.charge),key=strength+'|'+aboard+'|'+n+'|'+p.silent
   if(q.dataset.key===key)return
   q.dataset.key=key;q.style.setProperty('--level',n+'%')
   q.querySelectorAll('.bars rect').forEach((r,i)=>r.style.opacity=i<strength?1:.32)
   q.querySelector('.net').innerHTML=aboard?'5G':wifi
   const batt=q.querySelector('.batt');batt.classList.toggle('low',n<=20)
   batt.lastElementChild.textContent=n
   q.setAttribute('aria-label','控制中心，電量 '+n+'%')
 }
 // --- What is going on ---
 items(){
   const {p}=this,out=[],here=p.asleep?'':p.page
   const call=p.call
   if((call.state==='talking'||call.state==='dialing')&&!call.covers)out.push({id:'call',cls:'green',lead:icon('call'),trail:call.state==='dialing'?'撥號':mmss((performance.now()-call.since)/1000),wide:36,open:()=>call.raise()})
   const o=p.food?.order
   // (Only one that still waits: by 余家昶's corner, or while a call keeps the hands.)
   if(o&&o.why&&!o.done&&here!=='food')out.push({id:'food',cls:'amber',lead:p.appIcon('food'),trail:'等一下',wide:36,big:'<div class="run"><span>'+p.appIcon('food')+'<b>'+p.food.label(o)[0]+'</b></span><small>'+p.food.label(o)[1]+'</small></div>',open:()=>p.food.open()})
   const u=p.utilities
   if(u?.deadline&&!(here==='clock'&&u.tab===3)){
     const left=Math.max(0,(u.deadline-Date.now())/1000)
     out.push({id:'timer',cls:'orange',lead:ring(left/(u.minutes*60)),trail:mmss(left),wide:36,big:'<div class="timing"><span><small>計時器</small><b>'+mmss(left)+'</b></span><button type="button" data-island="stoptimer" aria-label="取消計時">'+icon('cross')+'</button></div>',open:()=>{u.tab=3;p.show('clock')}})
   }
   const m=p.player
   if((m.source||m.loading)&&here!=='sound'){
     const [name,,art]=songs[m.which]
     out.push({id:'song',cls:'song',lead:'<img src="'+art+'" alt="">',trail:equal,wide:34,big:'<div class="song"><img src="'+art+'" alt=""><span><b>'+name+'</b><small>'+album+'</small></span></div><div class="keys">'+[['prev','上一首',transportIcon('next')],['play','暫停',transportIcon('pause')],['next','下一首',transportIcon('next')]].map(([k,t,g])=>'<button type="button" data-island="'+k+'" aria-label="'+t+'">'+g+'</button>').join('')+'</div>',open:()=>p.show('sound')})
   }
   return out
 }
 news(){
   if(this.told)return
   const list=this.items(),[a,b]=list
   if(this.now?.id!==a?.id)this.wide=false
   this.now=a;this.next=b
   this.show(a,b)
 }
 show(a,b){
   const {island,second}=this
   const set=(el,html)=>{if(el.innerHTML!==html&&el.dataset.was!==html){el.innerHTML=html;el.dataset.was=html}}
   if(a){
     set(island.querySelector('.lead'),a.lead);set(island.querySelector('.trail'),a.trail)
     set(island.querySelector('.big'),this.wide?a.big??'':'')
     island.style.setProperty('--wing',a.wide+'px')
   }
   const cls='on '+(a?.cls??'')+(this.wide?' wide':'')
   if(island.className!==(a?cls:'')){island.className=a?cls:'';island.setAttribute('role',a?'button':'presentation')}
   island.dataset.hold=a?.big?'island':'';if(!a?.big)delete island.dataset.hold
   if(b){set(second,b.mini??b.lead);second.className='on '+b.cls}else second.className=''
   const to=this.wide&&a?.big?{w:371,h:a.tall??(a.id==='song'?148:a.id==='food'?112:84),m:0}:{w:a?126+a.wide*2:126,h:36.5,m:a&&b?1:0}
   const s=this.size.s
   if(s.w.to!==to.w||s.h.to!==to.h||s.m.to!==to.m)this.size.go(to,{response:.42,damping:.78})
 }
 /** Something short in the island: silent mode, a low battery. */
 alert(lead,trail,title){
   if(!this.p.open||this.p.asleep)return
   clearTimeout(this.told);this.wide=false
   this.show({id:'alert',cls:'tell',lead:lead+(title?'<b>'+title+'</b>':''),trail,wide:title?86:37})
   this.told=setTimeout(()=>{this.told=0;this.news()},2100)
 }
 expand(on){if(!this.now?.big||this.wide===on)return;this.wide=on;this.show(this.now,this.next)}
 tap(k){
   const {p}=this
   if(k==='stoptimer'){p.utilities.deadline=0;p.utilities.timer?.();this.wide=false;this.news();return}
   p.player.act(k);this.news()
 }
}
