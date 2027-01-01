import {Move,calm,clamp,rubber} from './motion.js'
import {icon} from './icons.js'

// 換人 (2026-12-27, David: "change character select from among the current npc human list"): who one is down here. They stand on this platform, everyone at the same spot
// (out of the game itself, tools/people/portraits.mjs); a finger takes one from one to the next, the button makes one them (src/live/change.ts, window.bl12Self).
export const meSymbol=['換人','me','#35c0a4','#0d6f73','<g transform="translate(-1 1)"><circle cx="24" cy="22" r="9" fill="#ffd9bd"/><path d="M14.800 21.500q-.6-11 9.200-11t9.200 11q-2.500-5.500-4.500-6.500-6 3-13.900 6.500z" fill="#2d2320"/><path d="M8.500 47q0-14 15.500-14t15.500 14z" fill="#ffb74a"/></g><g transform="translate(0 4)"><circle cx="41" cy="26" r="9.600" fill="#0d6f73"/><path d="M23.500 51q0-16.500 17.500-16.500T58.500 51z" fill="#0d6f73"/><circle cx="41" cy="26" r="8.200" fill="#f1c3a0"/><path d="M32 27q-2-12.500 9-12.500T50 27q-1-6-4-7.500-4 2.500-10 1.500-3 2-4 6z" fill="#c9ccd1"/><path d="M26 49.500q0-13.500 15-13.500t15 13.500z" fill="#b4517b"/></g>']
export const names={'':'路人甲','30':'8+9','32':'嬤力全開','33':'里長伯','25':'掃地僧','28':'流量密碼',bird:'鳥人',rat:'勞贖',roach:'小強'}
/** Latin letters keep a little way off the characters. */
const after=(verb,name)=>verb+(/^[\x21-\x7e]/.test(name)?' ':'')+name
const self=()=>window.bl12Self,/** from one to the next, and from head to head (points) */STEP=318,HEAD=66

export class Me{
 constructor(phone){this.p=phone}
 get list(){return self()?.list??[]}
 get at(){return clamp(Math.round(this.move.s.x.to),0,this.list.length-1)}
 show(){
   const {app}=this.p,list=this.list,now=Math.max(0,list.findIndex(s=>s.id===self()?.now()))
   app.innerHTML='<div class="stack ios meApp"><div class="meBack"></div><div class="meShade"></div>'+
     '<div class="meNames" aria-hidden="true">'+list.map(s=>'<b class="n'+[...names[s.id]].length+'">'+names[s.id]+'</b>').join('')+'</div>'+
     '<div class="mePeople">'+list.map(()=>'<i></i>').join('')+'</div>'+
     '<div class="meFoot"><div class="meHeads"><span class="meRing"></span><div>'+list.map((s,i)=>'<button type="button" data-do="me-'+i+'" aria-label="'+names[s.id]+'"><i style="--i:'+i+'"></i></button>').join('')+'</div></div><button type="button" class="meGo" data-do="me-go"><span></span></button></div></div>'
   const root=this.root=app.querySelector('.meApp'),q=s=>[...root.querySelectorAll(s)],people=q('.mePeople>i'),words=q('.meNames>b'),heads=q('.meHeads button'),row=root.querySelector('.meHeads>div'),back=root.querySelector('.meBack')
   root.style.setProperty('--n',list.length);this.people=people;this.press=root.querySelector('.meGo');this.was=undefined
   this.move=new Move({x:now},({x})=>{
     for(let i=0;i<list.length;i++){
       const d=i-x,a=Math.abs(d),on=a<1.35
       people[i].style.visibility=words[i].style.visibility=on?'':'hidden'
       if(on){
         people[i].style.transform='translate3d('+(d*STEP).toFixed(1)+'px,0,0) scale('+(.9-.06*Math.min(1,a)).toFixed(4)+')'      // (their heads just under their name)
         words[i].style.transform='translate3d('+(d*STEP*.62).toFixed(1)+'px,0,0)';words[i].style.opacity=clamp(1-a*1.5).toFixed(3)
       }
       heads[i].style.transform='scale('+(1.13-.24*Math.min(1,a)).toFixed(3)+')'
     }
     row.style.transform='translate3d('+(-x*HEAD).toFixed(1)+'px,0,0)';back.style.transform='translate3d('+(-(x-(list.length-1)/2)*5).toFixed(1)+'px,0,0) scale(1.07)'
     const i=clamp(Math.round(x),0,list.length-1);if(i!==this.was){this.was=i;this.word()}
   },.004)
   this.move.set({x:now});this.pictures(now)
 }
 /** (2026-12-27, a player: 「怎麼女廁不能進？」) One was led out of the others' toilet (src/live/escort.ts): how one gets in after all. Twice at most. */
 hint(room){
   if((this.hints=(this.hints??0)+1)>2)return
   const [where,who]=room==='women'?['女廁','女生']:['男廁','男生'],text='想進'+where+'？用「換人」變成'+who+'就行。'
   this.p.news.post({app:'me',key:'door',text})
 }
 /** The one before one first, then those beside them, then the rest. */
 pictures(from){
   const {people,list}=this
   ;[...people.keys()].sort((a,b)=>Math.abs(a-from)-Math.abs(b-from)).forEach((i,n)=>setTimeout(()=>{people[i].style.backgroundImage='url("phone/me-'+(list[i].id||'own')+'.webp")'},n<3?0:n*70))
 }
 word(){
   const s=this.list[this.was],b=this.press,here=s.id===self()?.now();b.disabled=here
   b.firstElementChild.innerHTML=here?icon('check',19)+'就是你':after(s.id?'變成':'變回',names[s.id])
   this.root.querySelectorAll('.meHeads button').forEach((h,i)=>h.setAttribute('aria-pressed',String(i===this.was)))
   // (Their clothes come while one still looks at them.)
   clearTimeout(this.soon);if(!here)this.soon=setTimeout(()=>{if(this.p.page==='me'&&this.p.open)void self()?.ready(s.id).catch(()=>{})},500)
 }
 to(i,v=0){this.move.push({x:v}).go({x:clamp(i,0,this.list.length-1)},{response:.40,damping:.86})}
 /** A finger across them (phone.js, appDrag). */
 drag(S){
   const m=this.move,from=m.stop().read().x,last=this.list.length-1
   return {
     move:dx=>{const x=from-dx/S/STEP;m.set({x:x<0?rubber(x,.5):x>last?last+rubber(x-last,.5):x})},
     // (A third of the way, or a flick, is enough.)
     end:vx=>{const v=-vx*1000/S/STEP,d=m.at.x-from+v*.12,n=Math.trunc(d+Math.sign(d)*.7);this.to(Math.round(from)+n,v)},
     cancel:()=>this.to(Math.round(m.at.x))
   }
 }
 act(what){
   if(what!=='go'){this.to(+what);return}
   const s=this.list[this.was],{press,p}=this;if(!s||press.disabled||press.classList.contains('waits'))return
   press.classList.add('waits')
   self().ready(s.id).then(()=>{
     press.classList.remove('waits');if(!p.open||p.page!=='me'||!press.isConnected)return
     p.toggle(false);p.leave?.();self().be(s.id).then(ok=>{if(!ok)p.a.notice('現在連不上，請再試一次')})
   },()=>{press.classList.remove('waits');p.toast('現在連不上，請再試一次')})
 }
}
