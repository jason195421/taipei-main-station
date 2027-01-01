import {Spring,run,calm,clamp} from './motion.js'
// The phone as a thing in the hand (2026-12-22): the station's tubes in its glass, and the give under a finger.
const $=id=>document.getElementById(id)
const W=36,H=78
// The tubes run along the platform: 3.36 m up, at these distances from its middle, 2.4 m long every 3 m
// (src/surfaces/floor.glsl). In a car there are two lines, 2.15 m up.
const hall=[[1.34,.13],[5.94,.13],[7.82,.17]]
const tilt=.35 // the screen looks up at your eyes, so it mirrors the ceiling behind you
export class Glass{
 constructor(phone){
   this.p=phone
   const c=this.el=document.createElement('canvas');c.id='glass';c.width=W*4;c.height=H*4;c.setAttribute('aria-hidden','true')
   $('surface').append(c)
   // Worked out small, then drawn up smoothly: a tube in glass has soft edges.
   this.big=c.getContext('2d');this.big.imageSmoothingQuality='high'
   const small=this.small=document.createElement('canvas');small.width=W;small.height=H
   this.g=small.getContext('2d');this.image=this.g.createImageData(W,H)
   const px=this.image.data;for(let i=0;i<px.length;i+=4)px[i]=px[i+1]=px[i+2]=255
   this.was=[9,9,9,9,9];this.tick=0;this.clean=true
   // Under a finger the phone gives a hair, most at the top, where the hand holds it least.
   this.give=new Spring(0,.22,.7)
   $('surface').addEventListener('pointerdown',e=>{if(e.button===0)this.press(e)},{capture:true,passive:true})
   for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>this.push(0),{capture:true,passive:true})
 }
 press(e){
   const r=$('surface').getBoundingClientRect(),y=clamp((e.clientY-r.top)/r.height)
   this.push(1.45-.9*y)
 }
 push(to){
   if(calm()||to===this.give.to)return
   this.give.to=to
   if(this.moving)return
   this.moving=true
   // (The hand gives with it: src/player/lifted.ts.)
   run(dt=>{
     const s=this.give;s.step(dt)
     if(s.still(.01)){this.p.push=s.to;this.moving=false;return false}
     this.p.push=s.x
   })
 }
 /** Every frame of the station while the phone is up (tools/posters.js): `d` is the eye, then forward and right. */
 frame(d){
   if(this.tick++&1)return
   const trip=window.bl12Trip,night=!!trip?.[17],car=trip?.[0]>=0
   if(night||this.p.page==='camera'&&!this.p.asleep){if(!this.clean){this.big.clearRect(0,0,W*4,H*4);this.clean=true;this.was[0]=9}return}
   const now=[d[0],car?0:d[2],d[3],d[4],d[5]],{was}=this
   if(!this.clean&&Math.abs(now[0]-was[0])+Math.abs(now[1]-was[1])<.008&&Math.abs(now[2]-was[2])+Math.abs(now[3]-was[3])+Math.abs(now[4]-was[4])<.003)return
   this.was=now;this.clean=false
   const fx=d[3],fy=d[4],fz=d[5],rl=Math.hypot(d[6],d[7],d[8])||1,rx=d[6]/rl,ry=d[7]/rl,rz=d[8]/rl
   const ux=fy*rz-fz*ry,uy=fz*rx-fx*rz,uz=fx*ry-fy*rx,up=uy<0?-1:1
   const px=this.image.data,s=Math.sin(tilt),c=Math.cos(tilt)
   const height=(car?2.15:3.36)-d[1],mid=car?Math.sign(d[0])*9.76:0,lines=car?[[.52,.07]]:hall
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
     // The view ray through this spot of the glass, mirrored in it.
     // (Wider than a flat glass would show, or most of the time there would be nothing but ceiling in it.)
     const x=(i/(W-1)-.5)*.95,y=(.5-j/(H-1))*.72,k=2*(y*s-c)
     const a=x,b=y-k*s,e=1+k*c
     const wy=ry*a+uy*up*b+fy*e
     let light=0
     if(wy>.08){
       const t=height/wy,X=Math.abs(d[0]+(rx*a+ux*up*b+fx*e)*t-mid),Z=d[2]+(rz*a+uz*up*b+fz*e)*t
       const on=car?1:clamp((.5+.5*Math.cos(Z*2.0944)-.1)*3.2)
       for(const [at,w] of lines){const g=(X-at)/w,h=(X-at)*1.7;light+=on*Math.exp(-g*g)+.16*Math.exp(-h*h)}
       // The ceiling between them, lit from below.
       light=(light+.1)*clamp((wy-.08)*3)
     }
     px[(j*W+i)*4+3]=Math.min(255,light*255)
   }
   this.g.putImageData(this.image,0,0)
   this.big.clearRect(0,0,W*4,H*4);this.big.drawImage(this.small,0,0,W*4,H*4)
 }
}
