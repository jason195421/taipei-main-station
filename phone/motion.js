// The handset's movement (2026-12-22). Every window, page, sheet, list and pull on the phone runs on these springs and
// this one clock, so anything can be caught in the middle and keeps its speed. The clock only ticks while something
// moves. Timings come from 60 fps recordings of iOS 27 (.qa/round1222/ISSUES.md).
const going=new Set()
let raf=0,last=0
function frame(now){
 const dt=Math.min(.064,Math.max(.001,(now-last)/1000));last=now
 for(const step of [...going])if(going.has(step)&&step(dt)===false)going.delete(step)
 raf=going.size?requestAnimationFrame(frame):0
}
/** Runs step(seconds) every frame until it returns false. Returns the way to stop it. */
export function run(step){
 going.add(step)
 if(!raf){last=performance.now()-8;raf=requestAnimationFrame(frame)}
 return()=>going.delete(step)
}
export const moving=()=>going.size>0
const less=matchMedia('(prefers-reduced-motion: reduce)')
let steady=()=>false
/** 減少動態: the player's own switch or the system's. Everything then lands at once. */
export const calmBy=f=>{steady=f}
export const calm=()=>less.matches||steady()

export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const mix=(a,b,t)=>a+(b-a)*t
/** How far a list gives when pulled x past its end, and back from what is shown to the pull. */
export const rubber=(x,size)=>Math.sign(x)*(1-1/(Math.abs(x)*.55/size+1))*size
export const unrubber=(y,size)=>Math.sign(y)*(1/(1-Math.min(.97,Math.abs(y)/size))-1)*size/.55

/** One value on a damped spring, solved exactly, so a slow frame lands in the same place. */
export class Spring{
 constructor(x=0,response=.3,damping=1){this.x=this.to=x;this.v=0;this.tune(response,damping)}
 tune(response,damping=1){this.w=2*Math.PI/response;this.z=damping;return this}
 set(x){this.x=this.to=x;this.v=0}
 step(t){
   const {w,z,to}=this,d=this.x-to
   if(z>=1){
     const c=this.v+w*d,e=Math.exp(-w*t)
     this.x=to+(d+c*t)*e;this.v=(this.v-w*c*t)*e
   }else{
     const q=w*Math.sqrt(1-z*z),b=(this.v+z*w*d)/q,e=Math.exp(-z*w*t),s=Math.sin(q*t),k=Math.cos(q*t)
     this.x=to+e*(d*k+b*s);this.v=e*(this.v*k-(d*q+z*w*b)*s)
   }
 }
 still(small){return Math.abs(this.x-this.to)<small&&Math.abs(this.v)<small*12}
}
/** Values that move together: new Move({x:0,y:0},draw). `go` can be called again at any moment. */
export class Move{
 constructor(values,draw,small=.35){
   this.s={};this.draw=draw;this.small=small
   for(const k in values)this.s[k]=new Spring(values[k])
   this.at={...values}
 }
 read(){for(const k in this.s)this.at[k]=this.s[k].x;return this.at}
 set(values){
   this.stop();for(const k in values)this.s[k].set(values[k])
   this.draw(this.read());return this
 }
 /** Speeds in units per second. */
 push(speeds){for(const k in speeds)this.s[k].v=speeds[k];return this}
 go(to,{response=.3,damping=1}={},done){
   this.stop();this.done=done
   for(const k in to){this.s[k].to=to[k];this.s[k].tune(response,damping)}
   if(calm()){for(const k in to)this.s[k].set(to[k]);this.draw(this.read());this.end();return this}
   this.halt=run(dt=>{
     let still=true
     for(const k in this.s){const s=this.s[k];s.step(dt);if(!s.still(this.small*(this.fine?.[k]??1)))still=false}
     if(still)for(const k in this.s)this.s[k].set(this.s[k].to)
     this.draw(this.read())
     if(still){this.halt=null;this.end();return false}
   })
   return this
 }
 end(){const f=this.done;this.done=null;f?.()}
 stop(){this.halt?.();this.halt=null;this.done=null;return this}
 get busy(){return !!this.halt}
}
