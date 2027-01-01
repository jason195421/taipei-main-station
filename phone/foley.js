import {takes} from './handset.js'

// (2026-12-23) The phone's own sounds are recordings (tools/sounds/kit.py): a fingertip on glass, a side button, a jacket's
// sleeve, a phone humming in the hand, a counter bell (下單 in 快到了: that app's only sound). One small file; handset.js says where
// each lies in it, counted from the mark at .1 s it begins with (decoders disagree about where a file starts). Ordinary screen taps stay silent. What sounds when: a set of takes, and how loud.
const uses={
 key:['key',1],lock:['button',1],shutter:['shutter',1],up:['sleeve-up',1],down:['sleeve-down',1],
 ding:['hum',1],alarm:['alarm',1],ringback:['line',1],
 'food-chime':['bell',1]
}
// A tone is always the same; nothing else is, quite.
const tones=['alarm','line','bell','hum']
let bytes
/** The file, fetched once: a few seconds after the start, or when the phone first has something to say. */
/** (2026-12-27) When the station stands: nobody needs the phone's own things before, and on a slow line one waited for them at the closed door. */
export const stands=()=>new Promise(ok=>{const look=()=>document.body.classList.contains('ready')?ok():setTimeout(look,150);look()})
export const foleyFile=()=>bytes??=fetch(new URL('sound/handset.m4a',import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error('HTTP '+r.status)))
 .catch(e=>{bytes=null;throw e})
/** Decodes it. The answer draws a take for a name and says how loud and how fast: never the same take twice running. */
export async function foley(ctx){
 const whole=await ctx.decodeAudioData((await foleyFile()).slice(0)),from=whole.getChannelData(0),rate=whole.sampleRate
 let top=0,at=0
 const end=Math.floor(rate*.2),sets={},last={}
 for(let i=0;i<end;i++)top=Math.max(top,Math.abs(from[i]))
 while(at<end&&Math.abs(from[at])<top*.5)at++
 const shift=at/rate-.1
 for(const [name,list] of Object.entries(takes))sets[name]=list.map(([start,long])=>{
   const n=Math.ceil(long*rate),a=Math.max(0,Math.round((start+shift)*rate)),b=ctx.createBuffer(1,n,rate)
   b.getChannelData(0).set(from.subarray(a,Math.min(from.length,a+n)))
   return b
 })
 return name=>{
   const [set,gain]=uses[name]??[],list=sets[set]
   if(!list)return
   const others=list.length>1?list.filter(b=>b!==last[set]):list
   return {buffer:last[set]=others[Math.floor(Math.random()*others.length)],gain,rate:tones.includes(set)?1:.96+.08*Math.random()}
 }
}
