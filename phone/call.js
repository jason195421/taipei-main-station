import {Move,clamp} from './motion.js'
import {esc} from './phone-ui.js'
// The handset's call screen (2026-12-20; 2026-12-22 also calls you make). An incoming call is the only thing that ever
// takes over the screen; it can always be declined. The caller (src/night/call.ts) owns the line and the timing; this is
// the screen: 拒絕 / 接聽 while it rings, the call's time and 靜音 / 擴音 / 結束 while it is on, 「通話結束」 as it ends.
// Swipe up during a call and it goes on in the island (status.js). The phone button pulses green for an incoming call.
const $=id=>document.getElementById(id)
const handset='<path d="M6.6 2.9c.6-.6 1.6-.6 2.2.1l2.3 2.9c.5.6.5 1.5 0 2.1L9.8 9.6a13.6 13.6 0 0 0 4.6 4.6l1.6-1.3c.6-.5 1.5-.5 2.1 0l2.9 2.3c.7.6.7 1.6.1 2.2l-1.6 1.6c-1 1-2.6 1.4-4 .9C10 18.1 5.9 14 4.1 8.5c-.5-1.4-.1-3 .9-4Z"/>'
const svg=(path,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+path+'</svg>'
const mic='<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6.5 8.5h1.6a4.9 4.9 0 0 0 9.8 0h1.6a6.5 6.5 0 0 1-5.7 6.4V21h-1.6v-3.1a6.5 6.5 0 0 1-5.7-6.4Z"/><path d="M4 3.5 20 20.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="slash"/>'
const speaker='<path d="M4 9h3.5L12 5v14l-4.5-4H4Z"/><path d="M15.5 8.6a4.8 4.8 0 0 1 0 6.8M18 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
const clock=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
// What the station's desk says (public/sound/intercom, the voices of src/bell).
const desk=[['s1',4.27,'您好，這裡是台北車站。請問需要什麼協助？'],['s2',2.39,'好的，站務人員馬上過去。'],['s3',2.04,'站務人員已經在路上了喔。']]

export class Call{
 constructor(phone){
   this.phone=phone;this.state='';this.muted=false;this.loud=false;this.since=0;this.timer=0;this.hideTimer=0;this.covers=false
   const el=this.el=document.createElement('section')
   el.id='call';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','來電')
   el.innerHTML='<div class="callBox"><header><small class="callKind">行動電話</small><b class="callName"></b><div class="inCall"><span></span><time class="callTime"></time></div><p class="callWords"></p></header>'+
     '<div class="callTalk"><button type="button" data-call="mute" aria-pressed="false"><i>'+svg(mic)+'</i><span>靜音</span></button>'+
     '<button type="button" data-call="loud" aria-pressed="false"><i>'+svg(speaker)+'</i><span>擴音</span></button></div>'+
     '<footer><button type="button" data-call="decline" class="callRed"><i>'+svg(handset,'down')+'</i><span>拒絕</span></button>'+
     '<button type="button" data-call="answer" class="callGreen"><i>'+svg(handset)+'</i><span>接聽</span></button>'+
     '<button type="button" data-call="end" class="callRed"><i>'+svg(handset,'down')+'</i><span>結束</span></button></footer></div>'
   el.addEventListener('click',e=>{
     e.stopPropagation()
     const key=e.target.closest('[data-call]')?.dataset.call
     if(key)this.press(key)
   })
   $('display').append(el)
   // 1 covers the screen, 0 is inside the island.
   this.move=new Move({y:0},at=>{
     const y=clamp(at.y,0,1.1),box=el.firstElementChild
     el.style.setProperty('--on',clamp(y*1.25).toFixed(3))
     box.style.transform=y>.999&&y<1.001?'':'translateY('+(-(1-y)*330).toFixed(1)+'px) scale('+(.35+.65*y).toFixed(3)+')'
   },.003)
 }
 get busy(){return this.state==='ringing'||this.state==='talking'||this.state==='dialing'}
 get took(){return this.state==='talking'?(performance.now()-this.since)/1000:this.last??0}
 open(){
   clearTimeout(this.hideTimer)
   document.activeElement?.blur?.();this.phone.keys?.hide()
   this.el.hidden=false;this.covers=true;this.phone.news?.hide()
   this.move.go({y:1},{response:.4,damping:.86})
 }
 set line(text){this.el.querySelector('.inCall span').textContent=text}
 set time(text){this.el.querySelector('.callTime').textContent=text}
 set words(text){this.el.querySelector('.callWords').textContent=text}
 begin(name,state){
   clearTimeout(this.hideTimer);clearInterval(this.timer);this.hushDesk()
   this.state=state;this.muted=this.loud=false;this.last=0
   this.phone.player?.interrupt(true)
   const el=this.el
   el.querySelector('.callName').textContent=name
   this.time='';this.line='';this.words=''
   el.setAttribute('aria-label',(state==='ringing'?'來電：':'通話：')+name)
   for(const b of el.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed','false')
   el.className=state
   this.open()
 }
 /** An incoming call: `on` {answer(), decline()} are the caller's. */
 ring(name,on){
   this.begin(name,'ringing');this.on=on;this.name=name
   $('phone')?.classList.add('ringing')
 }
 /** A call you make. `answers`: the station's desk picks up; otherwise it rings out. `over` when it is finished. */
 dial(name,{answers,over}){
   this.begin(name,'dialing');this.on={end:over};this.line='撥號中…'
   const {sound}=this.phone.a,id=this.dialing=(this.dialing??0)+1,mine=()=>this.dialing===id&&this.busy
   sound.enable()
   const rings=answers?2:3
   for(let i=0;i<rings;i++)setTimeout(()=>mine()&&sound.play('ringback'),350+i*2700)
   setTimeout(()=>{
     if(!mine())return
     if(!answers){this.state='';this.el.className='ended out';this.line='無人接聽';over?.();this.on=undefined;this.hideTimer=setTimeout(()=>this.close(),6500);return}
     this.talk()
     let at=600
     for(const [clip,len,text] of desk){
       setTimeout(()=>{if(!mine())return;this.words=text;if(!this.muted)this.speak(clip)},at)
       at+=len*1000+(clip==='s1'?2600:1500)
     }
     setTimeout(()=>{if(mine()){this.hangup();over?.()}},at+900)
   },rings*2700+100)
 }
 async speak(clip){
   const {sound}=this.phone.a;sound.enable()
   if(!sound.ctx||sound.muted)return
   try{
     const bank=this.clips??={}
     bank[clip]??=await fetch('sound/intercom/'+clip+'.m4a').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>sound.ctx.decodeAudioData(b))
     if(this.state!=='talking')return
     const s=sound.ctx.createBufferSource(),g=sound.gain(this.loud?1.5:.8);s.buffer=bank[clip];s.connect(g);s.start()
     this.voice={s,g};s.onended=()=>{g.disconnect();if(this.voice?.s===s)this.voice=null}
   }catch{}
 }
 hushDesk(){try{this.voice?.s.stop()}catch{}this.voice=null;this.dialing=(this.dialing??0)+1}
 press(key){
   const on=this.on
   if(key==='answer'&&this.state==='ringing'){this.talk();on?.answer?.()}
   else if(key==='decline'&&this.state==='ringing'){this.declined=true;this.close();this.declined=false;on?.decline?.()}
   else if(key==='end'&&this.state==='talking'){this.hangup();on?.end?.()}
   else if(key==='end'&&this.state==='dialing'){this.close();on?.end?.()}
   else if(key==='end')this.close()
   else if(key==='mute'||key==='loud'){
     if(this.state!=='talking')return
     this[key==='mute'?'muted':'loud']=!this[key==='mute'?'muted':'loud']
     this.el.querySelector('[data-call='+key+']').setAttribute('aria-pressed',String(key==='mute'?this.muted:this.loud))
     if(this.voice)this.voice.g.gain.value=this.muted?0:this.loud?1.5:.8
   }
 }
 talk(){
   this.answered=this.state==='ringing'
   this.state='talking';this.since=performance.now();this.line='通話中'
   this.el.className='talking'
   $('phone')?.classList.remove('ringing')
   const tick=()=>{this.time=clock((performance.now()-this.since)/1000)}
   tick();this.timer=setInterval(tick,500)
 }
 /** The call is over (either end): 「通話結束」 a moment, then the app underneath again. */
 hangup(){
   if(this.state!=='talking')return
   this.last=(performance.now()-this.since)/1000
   clearInterval(this.timer);this.hushDesk()
   if(this.answered)this.phone.calls?.add('unknown',{took:Math.floor(this.last/60)+':'+String(Math.floor(this.last%60)).padStart(2,'0')})
   this.answered=false
   this.state='ended';this.el.className='ended';this.line='';this.words=''
   this.time='通話結束'
   this.hideTimer=setTimeout(()=>this.close(),850)
 }
 /** Gone at once (declined, unanswered, or the night is over). */
 close(){
   clearTimeout(this.hideTimer);clearInterval(this.timer);this.hushDesk()
   const missed=this.state==='ringing'&&!this.declined,name=this.name
   this.state='';this.on=undefined;this.answered=false
   this.phone.player?.interrupt(false)
   $('phone')?.classList.remove('ringing')
   if(this.covers){this.covers=false;this.move.go({y:0},{response:.32},()=>{if(!this.covers)this.hide()})}
   else this.hide()
   if(missed)this.phone.calls?.miss(name)
 }
 hide(){this.el.hidden=true;if(!this.state)this.el.className=''}
 /** Up with the finger: the call goes on in the island. */
 lift(){
   if(this.state!=='talking'&&this.state!=='dialing')return null
   this.move.stop();const H=this.phone.sys.H
   return {
     move:(dx,dy)=>this.move.set({y:clamp(1+dy/(H*.55),0,1)}),
     end:(vx,vy)=>{if(vy<-.15||this.move.at.y<.82)this.sink();else this.move.go({y:1},{response:.36})},
     cancel:()=>this.move.go({y:1},{response:.36})
   }
 }
 sink(){this.covers=false;this.move.go({y:0},{response:.36},()=>{if(!this.covers)this.el.hidden=true});this.phone.status.news()}
 raise(){this.open();this.phone.status.news()}
}
