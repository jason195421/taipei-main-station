import {appIcon} from './launcher.js'
import {esc,nav,scroll,glyph} from './phone-ui.js'
import {icon} from './icons.js'
// 電話 (2026-12-22): who called and whom you can call. The station's desk answers while it is open (the same voices as the
// 月台對講機, src/bell); at night, and for 未知號碼, it rings out. Missed calls stay red until you have seen them.
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const stamp=t=>new Date(t+28800000).toISOString().slice(11,16)
const people={
 station:{name:'台北車站 服務台',tag:'板南線月台層',color:'#2f6fd6'},
 unknown:{name:'未知號碼',tag:'',color:'#6b7280'}
}
export class Calls{
 constructor(phone){
   this.p=phone;this.tab=0
   let kept=[];try{kept=JSON.parse(sessionStorage.getItem('calls.v1'))??[]}catch{}
   this.log=Array.isArray(kept)?kept.filter(v=>people[v?.who]).slice(0,30):[]
 }
 get missed(){return this.log.filter(v=>v.missed&&!v.seen).length}
 save(){try{sessionStorage.setItem('calls.v1',JSON.stringify(this.log))}catch{}}
 add(who,more){this.log.unshift({who,at:clockNow(),...more});this.log.length=Math.min(this.log.length,30);this.save();this.p.badges();if(this.p.page==='calls')this.render()}
 /** src/night/call.ts rang and nobody took it. */
 miss(name){
   this.add('unknown',{missed:true})
   this.p.news.post({app:'calls',key:'missed',title:name||'未知號碼',text:'未接來電',open:()=>this.p.show('calls')})
 }
 /** With nobody in the log yet it opens on the people you can call. */
 show(){if(this.missed)this.tab=0;else if(!this.log.length)this.tab=1;this.render()}
 render(){
   const {p}=this
   const face=who=>'<i class="callFace" style="background:'+people[who].color+'">'+icon(who==='station'?'train':'people',21)+'</i>'
   const recents=this.log.length?this.log.map(v=>'<div class="callRow'+(v.missed?' missed':'')+'"><button type="button" data-call="'+v.who+'">'+face(v.who)+'<span><b>'+people[v.who].name+'</b><small>'+(v.missed?'未接來電':v.out?'撥出'+(v.took?' · '+v.took:' · 無人接聽'):'來電'+(v.took?' · '+v.took:''))+'</small></span><time>'+stamp(v.at)+'</time>'+icon('call',20)+'</button></div>').join(''):'<p class="none">'+icon('call',38)+'<b>沒有通話紀錄</b></p>'
   const cards=['station'].map(who=>'<div class="callRow"><button type="button" data-call="'+who+'">'+face(who)+'<span><b>'+people[who].name+'</b><small>'+people[who].tag+'</small></span>'+icon('call',20)+'</button></div>').join('')
   p.app.innerHTML='<div class="stack ios paper callsApp">'+scroll('<h1>'+['通話紀錄','聯絡資訊'][this.tab]+'</h1>'+(this.tab?cards:recents),'big')+
     '<footer class="tabBar">'+[['recent','通話紀錄','Clock'],['people','聯絡資訊','UserRound']].map(([k,t,g],i)=>'<button type="button" data-do="calls-'+i+'" class="'+(i===this.tab?'active':'')+'" aria-selected="'+(i===this.tab)+'">'+glyph(g,25)+'<small>'+t+'</small></button>').join('')+'</footer></div>'
   if(!this.tab){for(const v of this.log)v.seen=true;this.save();p.badges();p.news.clear('calls')}
 }
 dial(who){
   const {call}=this.p;if(call.busy||!people[who])return
   const entry={out:true}
   const over=()=>{const s=call.took;this.add(who,{...entry,took:s?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):''})}
   call.dial(people[who].name,{answers:who==='station'&&!this.p.t.parked,over})
 }
}
