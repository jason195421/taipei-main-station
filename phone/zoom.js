import {Move,calm,clamp} from './motion.js'
// (2026-12-31, David: "add 5x and 0.5x make the ui looks like 17 pro max that has different zoom level") The zoom of the 相機, as an iPhone 17 Pro has it in iOS 26: the lenses in a row over the
// bottom of the picture, the one in use in a dark round, yellow, always in the middle over the shutter: the row moves, not the round. A finger along the row brings the wheel: 14 degrees
// for twice as near, a stroke for every tenth, then every half and every whole one, the lens's millimetres under its number. Measured on screenshots (Apple's support pages, MacRumors).
// (The real one has 4 and 8 where David asked for 5. The 16 Pro Max had the 5.)
/** The lenses and their millimetres. */
export const LENSES=[[.5,13],[1,24],[2,48],[5,120]]
export const NEAREST=.5,FURTHEST=25
/** Between two of the row; the wheel: its radius, how far its middle is under the picture, degrees for twice as near. */
const STEP=39,R=223,UNDER=97,OCTAVE=14
const rad=Math.PI/180
/** 0.5 1 1.2 6.4 12 */
export const said=z=>z<9.95?z.toFixed(1).replace('.0',''):String(Math.round(z))
/** The lens that is used at this zoom. */
export const lensAt=z=>{let i=0;LENSES.forEach(([v],k)=>{if(z>v-.005)i=k});return i}
const short=v=>v<1?'.5':String(v)
const strokes=()=>{
 const all=[];for(let i=5;i<20;i++)all.push(i/10)
 for(let z=2;z<5;z+=.5)all.push(z);for(let z=5;z<=FURTHEST;z++)all.push(z)
 return all
}
const turn=z=>OCTAVE*Math.log2(z)
function wheel(){
 const big=z=>LENSES.some(([v])=>v===z)
 return '<svg class="wheel" viewBox="'+-R+' '+-R+' '+2*R+' '+2*R+'" aria-hidden="true"><circle r="'+R+'"/><g>'+
   strokes().map(z=>'<path d="M0 '+(3-R)+'v'+(big(z)?13:10)+'"'+(big(z)?' class="big"':'')+' transform="rotate('+turn(z).toFixed(2)+')"/>').join('')+
   LENSES.map(([v,mm])=>'<g class="lens" transform="rotate('+turn(v).toFixed(2)+')"><text y="'+(35-R)+'">'+short(v)+'</text><text class="mm" y="'+(51-R)+'">'+mm+'MM</text></g>').join('')+
   '</g><path class="mark" d="M-3.5 '+(1-R)+'h7L0 '+(11-R)+'z"/></svg>'
}
export class Zoom{
 /** now: how near it is. set(z): that near from now on. */
 constructor({now,set,tick}){this.now=now;this.set=set;this.tick=tick;this.m=new Move({z:0},at=>this.set(2**at.z),.004)}
 html(){
   return '<div class="lenses" data-own role="group" aria-label="變焦"><div class="row">'+LENSES.map(([v])=>'<span role="button" tabindex="0" data-lens="'+v+'" aria-label="'+v+' 倍"><b>'+short(v)+'</b></span>').join('')+'</div></div>'+
     '<div class="dial" hidden>'+wheel()+'<output></output></div>'
 }
 mount(view){
   this.view=view;this.row=view.querySelector('.lenses');this.dial=view.querySelector('.dial');this.turns=this.dial.querySelector('.wheel>g');this.says=this.dial.querySelector('output');this.on=-1;this.text=''
   const box=this.row;let id,x=0,from=0,moved=false,item=null
   const stop=()=>{clearTimeout(this.wait);id=undefined;if(!this.dial.hidden)this.close(900)}
   box.addEventListener('pointerdown',e=>{
     if(e.button||id!==undefined)return
     e.stopPropagation();id=e.pointerId;x=e.clientX;moved=false;item=e.target.closest('[data-lens]');try{box.setPointerCapture(id)}catch{}
     this.m.stop();from=Math.log2(this.now());clearTimeout(this.shuts);this.wait=setTimeout(()=>this.open(),420)
   })
   box.addEventListener('pointermove',e=>{
     if(e.pointerId!==id)return
     // (The screen is drawn at 393 points; the wheel goes with the finger on its rim.)
     const dx=(e.clientX-x)*393/(this.view.getBoundingClientRect().width||393)
     if(!moved&&Math.abs(dx)<6)return
     if(!moved){moved=true;clearTimeout(this.wait);this.open()}
     const was=this.now(),z=clamp(2**(from-dx/(R*rad*OCTAVE)),NEAREST,FURTHEST);this.set(z)
     if(lensAt(was)!==lensAt(z))this.tick?.()
   })
   box.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;const tap=!moved&&this.dial.hidden;stop();if(tap&&item)this.go(+item.dataset.lens)})
   box.addEventListener('pointercancel',e=>{if(e.pointerId===id)stop()})
   box.addEventListener('keydown',e=>{const b=e.target.closest('[data-lens]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();this.go(+b.dataset.lens)}})
   this.draw(this.now())
 }
 open(){clearTimeout(this.shuts);if(this.dial.hidden){this.dial.hidden=false;this.view.classList.add('dialled')}this.draw(this.now())}
 close(after=0){clearTimeout(this.shuts);this.shuts=setTimeout(()=>{this.dial.hidden=true;this.view.classList.remove('dialled')},after)}
 /** To a lens: it glides there, as the real one does between two of them. */
 go(z){this.tick?.();if(calm()){this.set(z);return}this.m.set({z:Math.log2(this.now())}).go({z:Math.log2(z)},{response:.34},()=>this.set(z))}
 halt(){this.m.stop()}
 draw(z){
   if(!this.row?.isConnected)return
   const i=lensAt(z),text=said(z)+'×'
   if(!this.dial.hidden){this.turns.setAttribute('transform','rotate('+(-turn(z)).toFixed(3)+')');this.says.textContent=text;
     // (What stands under the mark now is written over the lens there.)
     this.turns.querySelectorAll('.lens').forEach((g,k)=>{g.style.opacity=Math.abs(turn(LENSES[k][0])-turn(z))<8.5?0:1})}
   if(i===this.on&&text===this.text)return
   const spans=[...this.row.querySelectorAll('[data-lens]')]
   if(i!==this.on){
     this.row.firstElementChild.style.transform='translateX('+((spans.length-1)/2-i)*STEP+'px)'
     spans.forEach((b,k)=>{b.classList.toggle('sel',k===i);b.setAttribute('aria-pressed',k===i);if(k!==i)b.firstElementChild.textContent=short(LENSES[k][0])})
   }
   spans[i].firstElementChild.textContent=text;this.on=i;this.text=text
 }
}
