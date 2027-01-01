// Fingers on the handset (rewritten 2026-12-22). The browser synthesizes a click and native scrolling only for the
// primary touch, and that can be the thumb walking or a drag outside the phone. So every finger is tracked here from
// where it lands: a tap, a list, a system gesture (system.js: home, the app switcher, back, 控制中心, notifications),
// a sheet or a long press. Lists keep their momentum and give at their ends as on iOS.
import {run,calm,Spring,rubber,unrubber} from './motion.js'
// WebKit refuses to capture a pointer it has no record of (NotFoundError), e.g. one a script dispatched.
// Capture only keeps the finger on its button, so carry on without it.
const capture=(el,id)=>{try{el.setPointerCapture(id)}catch{}}
// The click a touch makes here (the browser's own is held back below) reads like a tap, not like Enter or
// Space: detail 1, at the finger, with its pointer. Buttons that take a click with detail 0 as the keyboard
// (the spray, the bite, 控制中心) so leave it alone; `fingers` is set on it for anyone who needs to tell.
function tap(target,e){
 if(typeof target.click!=='function'||target.disabled)return
 if(target.matches('input,textarea'))target.focus({preventScroll:true})
 const init={bubbles:true,cancelable:true,composed:true,view:window,detail:1,button:0,clientX:e.clientX,clientY:e.clientY,
   screenX:e.screenX,screenY:e.screenY,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary}
 const click=typeof PointerEvent==='function'?new PointerEvent('click',init):new MouseEvent('click',init)
 Object.defineProperty(click,'fingers',{value:true})
 target.dispatchEvent(click)
}

/** One list under one finger: 1:1 inside, rubber past the ends, momentum after. Kept per element so that a second
 *  finger catches a list that is still running. */
const lists=new WeakMap()
class Pan{
 static of(el,axis){
   const kept=lists.get(el)
   if(kept?.axis===axis)return kept
   const p=new Pan(el,axis);lists.set(el,p);return p
 }
 constructor(el,axis){this.el=el;this.axis=axis;this.y=axis==='y';this.over=0}
 get size(){return this.y?this.el.clientHeight:this.el.clientWidth}
 get max(){return Math.max(0,this.y?this.el.scrollHeight-this.el.clientHeight:this.el.scrollWidth-this.el.clientWidth)}
 /** The screens are drawn at 393 points and scaled; a finger moves in real ones. */
 get k(){const w=this.el.offsetWidth;return w?this.el.getBoundingClientRect().width/w||1:1}
 get pos(){return (this.y?this.el.scrollTop:this.el.scrollLeft)}
 /** Halts a running list. True if it was running (that touch then isn't a tap). */
 catch(){const was=!!this.halt;this.halt?.();this.halt=null;return was}
 begin(){this.catch();this.scale=this.k;this.from=this.pos+(this.over?unrubber(-this.over,this.size):0)}
 put(raw){
   const {max,el,y}=this,edge=Math.min(max,Math.max(0,raw))
   if(y)el.scrollTop=edge;else el.scrollLeft=edge
   this.give(raw===edge?0:-rubber(raw-edge,this.size))
 }
 give(d){
   if(d===this.over)return
   this.over=d
   const {style}=this.el,n=d.toFixed(2)+'px',cut=Math.abs(d).toFixed(2)+'px'
   if(!d){style.translate='';style.clipPath='';style.overflow='';this.el.dispatchEvent(new CustomEvent('give',{detail:0}));return}
   style.translate=this.y?'0 '+n:n+' 0'
   // The list slides under the bar next to it, never over it.
   style.clipPath=this.y?(d>0?'inset(0 0 '+cut+' 0)':'inset('+cut+' 0 0 0)'):(d>0?'inset(0 '+cut+' 0 0)':'inset(0 0 0 '+cut+')')
   this.el.dispatchEvent(new CustomEvent('give',{detail:d}))
 }
 move(dx,dy){this.put(this.from-(this.y?dy:dx)/this.scale)}
 end(vx,vy){
   if(this.y&&this.over>=52&&this.el.dataset.refresh!==undefined){
     this.settle(vy*1000/this.scale,46);this.el.dispatchEvent(new CustomEvent('refresh',{bubbles:true}));return
   }
   this.fling(-(this.y?vy:vx)/this.scale)
 }
 /** v in px per ms. A list held open (pull to refresh) rests at `rest`. */
 fling(v,rest=0){
   const {max}=this
   if(this.over||rest){return this.settle(-v*1000,rest)}
   const snap=+this.el.dataset.snap
   if(snap)return this.snapTo(Math.round(Math.min(max,Math.max(0,this.pos+v*240))/snap)*snap,v)
   if(calm()||Math.abs(v)<.04){return}
   let at=this.pos
   this.halt=run(dt=>{
     const ms=dt*1000,k=Math.pow(.998,ms)
     at+=v*(k-1)/Math.log(.998);v*=k
     if(at<0||at>max){this.put(at<0?0:max);this.settle(-v*1000,0,true);return false}
     if(this.y)this.el.scrollTop=at;else this.el.scrollLeft=at
     if(Math.abs(v)<.015){this.halt=null;return false}
   })
 }
 /** A wheel comes to rest on one of its numbers. */
 snapTo(to,v=0){
   this.catch();to=Math.min(this.max,Math.max(0,to))
   if(calm()){this.put(to);return}
   const s=new Spring(this.pos,.45,1);s.to=to;s.v=v*1000
   this.halt=run(dt=>{s.step(dt);this.put(Math.min(this.max,Math.max(0,s.x)));if(s.still(.4)){this.put(to);this.halt=null;return false}})
 }
 settle(v,rest=0){
   this.halt?.()
   if(calm()){this.halt=null;this.give(rest);return}
   const s=new Spring(this.over,.42,1);s.v=v;s.to=rest
   // A hard flick may only push the end so far.
   const most=this.size*.16*(s.w*Math.E);if(!this.over)s.v=Math.max(-most,Math.min(most,s.v))
   this.halt=run(dt=>{
     s.step(dt)
     if(s.still(.3)){this.give(rest);this.halt=null;return false}
     this.give(s.x)
   })
 }
 /** To the top on a spring (a tap on the status bar). */
 top(){
   this.catch();this.give(0)
   if(calm()){this.put(0);return}
   const s=new Spring(this.pos,.5,1);s.to=0
   this.halt=run(dt=>{s.step(dt);this.put(Math.max(0,s.x));if(s.still(.5)){this.put(0);this.halt=null;return false}})
 }
}
export {Pan}

export function fingers(root,system){
 const held=new Map()
 const native='input,textarea,select,a,iframe'
 const drop=(p,e)=>{
   clearTimeout(p.wait);clearTimeout(p.lit);p.target?.classList.remove('pressed')
   if(p.g){p.g.cancel?p.g.cancel(e):p.g.end(0,0)}
 }
 function clear(){for(const p of held.values())if(!p.adjust)drop(p);held.clear()}
 root.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse')blocks.clear()
   if(e.button!==0)return
   const zone=system?.zone(e)
   if(!zone&&e.target.closest(native)){
     // Text and sliders are normally handled by the user agent. A second
     // thumb may not generate its compatibility mouse events, though.
     if(e.pointerType==='touch'&&!e.isPrimary&&e.target.matches('input,textarea')){
       if(e.target.type!=='range'){e.target.focus({preventScroll:true});return}
       const input=e.target
       capture(input,e.pointerId)
       const adjust=ev=>{
         const r=input.getBoundingClientRect()
         const f=r.height>r.width?(r.bottom-ev.clientY)/r.height:(ev.clientX-r.left)/r.width
         input.value=String(+input.min+Math.min(1,Math.max(0,f))*(+input.max- +input.min))
         input.dispatchEvent(new Event('input',{bubbles:true}))
       }
       held.set(e.pointerId,{adjust,input});adjust(e)
     }
     return
   }
   const target=e.target.closest('button,[role=button],[data-hold]')||e.target
   // Canvases, the map and anything marked data-own handle their own fingers.
   if(!zone&&!target.closest('button')&&target.closest('canvas,[data-own]'))return
   let vertical,horizontal,caught=false
   for(let el=target;el&&el!==root;el=el.parentElement){
     const style=getComputedStyle(el)
     if(!vertical&&/auto|scroll/.test(style.overflowY)&&(el.scrollHeight>el.clientHeight+1||el.matches('.scroll')))vertical=el
     if(!horizontal&&/auto|scroll/.test(style.overflowX)&&el.scrollWidth>el.clientWidth+1)horizontal=el
   }
   for(const [el,axis] of [[vertical,'y'],[horizontal,'x']])if(el&&lists.get(el)?.axis===axis&&lists.get(el).catch())caught=true
   const touch=e.pointerType==='touch'
   const p={target,touch,zone,caught,x:e.clientX,y:e.clientY,at:[[e.timeStamp,e.clientX,e.clientY]],vertical,horizontal,mouse:!touch}
   held.set(e.pointerId,p)
   if(touch)capture(target,e.pointerId)
   if(caught)return
   const button=target.closest('button,[role=button]')
   if(button&&touch)p.lit=setTimeout(()=>target.classList.add('pressed'),70)
   const hold=system&&target.closest('[data-hold]')
   if(hold)p.wait=setTimeout(()=>{
     if(held.get(e.pointerId)!==p||p.axis)return
     const g=system.hold(hold,e.clientX,e.clientY)
     if(!g)return
     clearTimeout(p.lit);target.classList.remove('pressed')
     p.g=g;p.axis='hold'
     if(!touch)capture(root,e.pointerId)
   },480)
 },true)
 root.addEventListener('pointermove',e=>{
   const p=held.get(e.pointerId)
   if(!p)return
   if(p.adjust){p.adjust(e);return}
   // A mouse button let go outside the window.
   if(p.mouse&&!e.buttons){held.delete(e.pointerId);drop(p,e);return}
   p.at.push([e.timeStamp,e.clientX,e.clientY]);if(p.at.length>9)p.at.shift()
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   if(!p.axis&&Math.hypot(dx,dy)>(p.touch?7:5)){
     p.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
     clearTimeout(p.wait);clearTimeout(p.lit);p.target.classList.remove('pressed')
     p.g=system?.pick(p,dx,dy)
     const el=p.axis==='x'?p.horizontal:p.vertical
     if(!p.g&&el){p.g=Pan.of(el,p.axis);p.g.begin()}
     // Take up from here, so nothing jumps by the few pixels it took to tell.
     p.x0=e.clientX;p.y0=e.clientY
     if(p.g&&p.mouse&&system)capture(root,e.pointerId)
   }
   if(!p.g)return
   if(p.axis==='hold')p.g.move(e.clientX,e.clientY)
   else p.g.move(e.clientX-p.x0,e.clientY-p.y0)
 },true)
 // Finger speed over the last 80 ms, px per ms; a finger that rested before lifting has none.
 function speed(p,now){
   const a=p.at.find(v=>now-v[0]<80),b=p.at.at(-1)
   if(!a||b[0]-a[0]<4||now-b[0]>60)return [0,0]
   return [(b[1]-a[1])/(b[0]-a[0]),(b[2]-a[2])/(b[0]-a[0])]
 }
 const blocks=new Map()
 root.addEventListener('pointerup',e=>{
   const p=held.get(e.pointerId)
   if(!p)return
   held.delete(e.pointerId)
   if(p.adjust){p.input.dispatchEvent(new Event('change',{bubbles:true}));return}
   clearTimeout(p.wait);clearTimeout(p.lit)
   const moved=p.axis||p.caught||Math.hypot(e.clientX-p.x,e.clientY-p.y)>8
   if(p.touch||moved){
     const block={x:e.clientX,y:e.clientY}
     blocks.set(e.pointerId,block)
     setTimeout(()=>{if(blocks.get(e.pointerId)===block)blocks.delete(e.pointerId)},520)
   }
   if(p.g){p.axis==='hold'?p.g.end(e.clientX,e.clientY):p.g.end(...speed(p,e.timeStamp));p.target.classList.remove('pressed');return}
   if(moved||!p.target.isConnected){p.target.classList.remove('pressed');return}
   if(p.zone&&system.tapped(p.zone,p.target)){blocks.set(e.pointerId,{x:e.clientX,y:e.clientY});return}
   if(!p.touch)return
   // Show the press of a quick tap for a moment, then act after the target's own pointerup.
   if(p.target.closest('button,[role=button]')){p.target.classList.add('pressed');setTimeout(()=>p.target.classList.remove('pressed'),90)}
   queueMicrotask(()=>{if(p.target.isConnected&&!p.target.closest('[inert]'))tap(p.target,e)})
 },true)
 for(const name of ['pointercancel','lostpointercapture'])
   root.addEventListener(name,e=>{
     const p=held.get(e.pointerId)
     // A list or gesture keeps its finger when the capture only moves to the glass.
     if(!p||name==='lostpointercapture'&&(p.mouse||p.g))return
     held.delete(e.pointerId);if(!p.adjust)drop(p,e)
   },true)
 // The mouse press the browser adds after a touch would take the focus off the field that the tap just opened.
 document.addEventListener('mousedown',e=>{
   if(!e.isTrusted)return
   for(const b of blocks.values())if(Math.hypot(e.clientX-b.x,e.clientY-b.y)<6)e.preventDefault()
 },true)
 document.addEventListener('click',e=>{
   if(!e.isTrusted||!e.detail)return
   for(const [id,b] of blocks){
     // WebKit reports a synthetic mouse click with a different id.
     // A real subsequent mouse press cleared these blocks on pointerdown.
     if(e.pointerId===id||Math.hypot(e.clientX-b.x,e.clientY-b.y)<6){
       e.preventDefault();e.stopImmediatePropagation();blocks.delete(id);return
     }
   }
 },true)
 if(system){
   // A finger that slid off the glass still ends its gesture.
   for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{
     const p=held.get(e.pointerId)
     if(!p||p.adjust||root.contains(e.target))return
     held.delete(e.pointerId);clearTimeout(p.wait);clearTimeout(p.lit);p.target.classList.remove('pressed')
     if(p.g)p.axis==='hold'?p.g.cancel?.():p.g.end(...speed(p,e.timeStamp))
   })
   root.addEventListener('contextmenu',e=>{
     if(e.target.closest('input,textarea'))return
     e.preventDefault()
     // A long touch on Android and Windows also sends this; the timer above already answered it.
     if(e.pointerType==='touch')return
     const el=e.target.closest('[data-hold]')
     if(el)system.hold(el,e.clientX,e.clientY)
   })
 }
 root.addEventListener('dragstart',e=>e.preventDefault())
 for(const name of ['blur','resize','pagehide'])window.addEventListener(name,clear)
 document.addEventListener('visibilitychange',clear)
}
