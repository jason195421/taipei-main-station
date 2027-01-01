import {Move,clamp,rubber,calm} from './motion.js'
import {esc,glyph,scroll,btn} from './phone-ui.js'
import {icon} from './icons.js'
// 照片 (2026-12-22): the pictures you have, then one of them full screen. In the viewer a finger swipes to the next,
// two fingers (or ctrl + wheel, a double tap) zoom, down puts it away. Pictures you took can be posted to 脆.
const $=id=>document.getElementById(id)
export class Gallery{
 constructor(phone){this.p=phone;this.one=false}
 get album(){return this.p.album}
 show(){this.one=this.camera=false;this.grid()}
 render(){this.one?this.viewer(true):this.grid()}
 grid(){
   const {p}=this,mine=p.shots.length
   const cell=(s,i)=>'<button type="button" data-do="photo-'+i+'" data-hold="photo" data-i="'+i+'" aria-label="'+esc(s.caption)+'"><img src="'+s.src+'" alt="" loading="lazy"'+(s.at?' style="object-position:'+s.at+'"':'')+'></button>'
   p.app.innerHTML='<div class="stack ios paper photos">'+scroll('<header class="bigHead"><h1>照片</h1><small>'+(mine?mine+' 張照片':'')+'</small></header>'+
     (mine?'<div class="grid">'+p.shots.map(cell).join('')+'</div>':'<div class="none">'+glyph('Camera',40)+'<b>還沒有照片</b>'+btn('camera','打開相機','cta')+'</div>')+
     '<h2>桌布</h2><div class="grid wide">'+p.views.map((s,i)=>cell(s,i+mine)).join('')+'</div>','big')+'</div>'
 }
 /** One picture. `still` redraws in place. */
 viewer(still){
   const {p}=this,album=this.album
   if(!album.length)return this.grid()
   p.photoIndex=clamp(p.photoIndex,0,album.length-1)
   const s=album[p.photoIndex],own=p.photoIndex<p.shots.length
   p.app.innerHTML='<div class="stack ios photos viewer"><div class="still" data-own><div class="pager">'+[-1,0,1].map(d=>{const v=album[p.photoIndex+d];return '<figure style="--d:'+d+'">'+(v?'<img src="'+v.src+'" alt="'+(d?'':esc(v.caption))+'" draggable="false">':'')+'</figure>'}).join('')+'</div></div>'+
     '<nav class="over"><button type="button" class="round" data-do="'+(this.camera?'camera':'roll')+'" aria-label="'+(this.camera?'返回相機':'返回照片')+'">'+icon('back',23)+'</button><b>'+esc(s.caption)+'</b>'+(this.camera?'<button type="button" class="plain" data-do="roll">所有照片</button>':'<i></i>')+'</nav>'+
     '<div class="thumbnails">'+album.map((v,i)=>'<button type="button" data-do="photo-'+i+'" class="'+(i===p.photoIndex?'selected':'')+'" aria-label="'+esc(v.caption)+'"><img src="'+v.src+'" alt=""></button>').join('')+'</div>'+
     '<footer class="over"><button type="button" class="round" data-do="share" aria-label="分享">'+icon('share',23)+'</button>'+(own?'<button type="button" class="round" data-do="remove" aria-label="刪除照片">'+icon('trash',22)+'</button>':'<i></i>')+'</footer></div>'
   // The picture on show is the first img in .still.
   const pager=p.app.querySelector('.pager');pager.prepend(pager.children[1])
   const strip=p.app.querySelector('.thumbnails'),mark=strip.querySelector('.selected')
   strip.scrollLeft=mark.offsetLeft+mark.offsetWidth/2-strip.offsetWidth/2
   this.hands(p.app.querySelector('.still'),pager)
 }
 /** Out of the grid: the picture grows from its square. */
 open(btn){
   const {p}=this,cell=btn?.querySelector('img'),from=cell&&p.sys.rectOf(cell);let draw
   p.sys.push(()=>{this.one=true;this.viewer()},()=>this.back(),from?.w?t=>(draw??=this.fly(p.sys.page,from))(t):null)
 }
 /** Draws the viewer `box` on its way between a square of the grid (0) and full size (1, or where a finger left it). */
 fly(box,cell,at={s:1,px:0,py:0,o:1}){
   const S=this.p.sys.S,img=box.querySelector('.still img'),host=box.querySelector('.still')
   const W=host.clientWidth,H=host.clientHeight,k=img.naturalWidth?Math.min(W/img.naturalWidth,H/img.naturalHeight):W/3,w=(img.naturalWidth||3)*k,h=(img.naturalHeight||4)*k
   const cw=cell.w/S,ch=cell.h/S,s0=Math.max(cw/w,ch/h),f=(parseFloat(this.album[this.p.photoIndex]?.at)||50)/100,x0=cell.x/S-W/2+(w*s0-cw)*(.5-f),y0=cell.y/S-H/2
   // What the square cuts off, in the picture's own box (which is as tall as the screen, letterboxed).
   const cut=w-cw/s0,bar=(img.clientWidth-w)/2,left=bar+cut*f,right=bar+cut*(1-f),by=(img.clientHeight-ch/s0)/2
   return t=>{
     const u=clamp(t,-.05,1.05),m=(a,b)=>a+(b-a)*u,q=clamp(1-t)
     img.style.transform='translate('+m(x0,at.px).toFixed(1)+'px,'+m(y0,at.py).toFixed(1)+'px) scale('+m(s0,at.s).toFixed(4)+')'
     img.style.clipPath='inset('+(by*q).toFixed(1)+'px '+(right*q).toFixed(1)+'px '+(by*q).toFixed(1)+'px '+(left*q).toFixed(1)+'px)'
     box.style.setProperty('--o',clamp(t*at.o).toFixed(3))
   }
 }
 back(){
   if(!this.one)return false
   const {p}=this,box=p.sys.page,i=p.photoIndex
   if(this.camera){this.one=this.camera=false;p.show('camera');return true}
   const at=this.at??{s:1,px:0,py:0,o:1}
   p.sys.pop(()=>{this.one=false;this.grid()},p.sys.held?null:()=>{
     const cell=p.sys.page.querySelector('[data-do="photo-'+i+'"] img'),list=p.sys.page.querySelector('.scroll')
     if(cell){const c=cell.getBoundingClientRect(),l=list.getBoundingClientRect();if(c.top<l.top||c.bottom>l.bottom)list.scrollTop+=(c.top-l.top-(l.height-c.height)/2)/p.sys.S}
     return this.fly(box,cell?p.sys.rectOf(cell):{x:p.sys.W/2,y:p.sys.H,w:40,h:40},at)
   })
   return true
 }
 /** From the camera straight to the grid. */
 all(){if(this.camera){this.one=this.camera=false;this.p.sys.pop(()=>this.grid())}else this.back()}
 step(d){const n=this.p.photoIndex+d;if(!this.album[n])return false;this.p.photoIndex=n;this.viewer(true);return true}
 hands(box,pager){
   // The page is drawn at 393 points: fingers count in points too.
   const {p}=this,S=p.sys.S,fingers=new Map(),img=pager.firstElementChild.firstElementChild
   const m=new Move({x:0},at=>{pager.style.transform='translate3d('+at.x.toFixed(1)+'px,0,0)'})
   const v=new Move({s:1,px:0,py:0,o:1},at=>{
     img.style.transform='translate('+at.px.toFixed(1)+'px,'+at.py.toFixed(1)+'px) scale('+at.s.toFixed(4)+')'
     box.closest('.viewer').style.setProperty('--o',clamp(at.o).toFixed(3));this.at=at
   },.01)
   v.fine={px:40,py:40}
   m.set({x:0});v.set({s:1,px:0,py:0,o:1})
   const W=()=>box.clientWidth,gap=16
   let start=null,axis='',track=[],last=0
   const inside=()=>{const {s}=v.at,w=(s-1)*box.clientWidth/2,h=Math.max(0,(s*img.clientHeight-box.clientHeight)/2);return {px:clamp(v.at.px,-w,w),py:clamp(v.at.py,-h,h)}}
   const begin=()=>{
     const f=[...fingers.values()]
     v.stop();start={s:v.at.s,px:v.at.px,py:v.at.py,x:m.stop().read().x,at:f.map(a=>({...a}))}
     start.gap=f[1]?Math.hypot(f[0].x-f[1].x,f[0].y-f[1].y):0
   }
   box.addEventListener('pointerdown',e=>{
     if(e.button)return
     try{box.setPointerCapture(e.pointerId)}catch{}
     fingers.set(e.pointerId,{x:e.clientX/S,y:e.clientY/S});track=[[e.timeStamp,e.clientX/S,e.clientY/S]];axis=fingers.size>1?'pinch':'';begin()
   })
   box.addEventListener('pointermove',e=>{
     const f=fingers.get(e.pointerId);if(!f)return
     f.x=e.clientX/S;f.y=e.clientY/S;track.push([e.timeStamp,f.x,f.y]);if(track.length>8)track.shift()
     const all=[...fingers.values()],r=this.frame(box)
     if(all.length>1&&start.gap){
       const d=Math.hypot(all[0].x-all[1].x,all[0].y-all[1].y),raw=start.s*d/start.gap,s=raw<1?1-rubber(1-raw,.5):raw>5?5+rubber(raw-5,2):raw
       const mx=(all[0].x+all[1].x)/2-r.left-r.width/2,my=(all[0].y+all[1].y)/2-r.top-r.height/2
       const ox=(start.at[0].x+start.at[1].x)/2-r.left-r.width/2,oy=(start.at[0].y+start.at[1].y)/2-r.top-r.height/2
       v.set({s,px:mx-(ox-start.px)*s/start.s,py:my-(oy-start.py)*s/start.s,o:1});return
     }
     const dx=f.x-start.at[0].x,dy=f.y-start.at[0].y
     if(!axis&&Math.hypot(dx,dy)>7){axis=v.at.s>1.01?'pan':Math.abs(dx)>Math.abs(dy)?'x':dy>0?'down':'none';if(axis==='down')p.sys.peek()}
     if(axis==='pan')v.set({s:v.at.s,px:start.px+dx,py:start.py+dy,o:1})
     else if(axis==='x'){const edge=dx>0&&!this.album[p.photoIndex-1]||dx<0&&!this.album[p.photoIndex+1];m.set({x:start.x+(edge?rubber(dx,W()):dx)})}
     else if(axis==='down')v.set({s:clamp(1-dy/box.clientHeight*.5,.6),px:dx,py:Math.max(0,dy),o:clamp(1-dy/(box.clientHeight*.55))})
   })
   const end=e=>{
     if(!fingers.delete(e.pointerId))return
     const a=track.find(t=>e.timeStamp-t[0]<90)??track[0],b=track.at(-1),dt=Math.max(1,b[0]-a[0]),vx=(b[1]-a[1])/dt,vy=(b[2]-a[2])/dt
     if(fingers.size){begin();axis=axis==='pinch'?'pan':axis;return}
     if(axis==='x'){
       const d=m.at.x+vx*160<-W()*.42?1:m.at.x+vx*160>W()*.42?-1:0,to=d&&this.album[p.photoIndex+d]?d:0
       m.push({x:vx*1000}).go({x:-to*(W()+gap)},{response:.34},()=>{if(to&&box.isConnected)this.step(to)});return
     }
     if(axis==='down'){if(v.at.py+vy*160>box.clientHeight*.22){this.back()}else v.go({s:1,px:0,py:0,o:1},{response:.36},()=>p.sys.finish());return}
     if(axis==='pinch'||axis==='pan'){const s=clamp(v.at.s,1,5);v.at.s=s;v.go({s,...(s===1?{px:0,py:0}:inside()),o:1},{response:.36});return}
     if(axis||e.type!=='pointerup')return
     const t=performance.now()
     if(t-last<300){last=0;clearTimeout(this.tapped);this.zoom(v,box,e)}
     else{last=t;this.tapped=setTimeout(()=>{const s=p.app.querySelector('.viewer');s?.classList.add('toggled');s?.classList.toggle('bare')},260)}
   }
   for(const n of ['pointerup','pointercancel'])box.addEventListener(n,end)
   box.addEventListener('wheel',e=>{
     e.preventDefault();e.stopPropagation()
     if(e.ctrlKey){const s=clamp(v.at.s*Math.exp(-e.deltaY*.012),1,5);v.set({s,px:s===1?0:v.at.px,py:s===1?0:v.at.py,o:1});return}
     if(Math.abs(e.deltaX)>30&&performance.now()-(this.wheeled??0)>420){this.wheeled=performance.now();const d=e.deltaX>0?1:-1;if(this.album[p.photoIndex+d])m.go({x:-d*(W()+gap)},{response:.32},()=>box.isConnected&&this.step(d))}
   },{passive:false})
 }
 frame(box){const S=this.p.sys.S,b=box.getBoundingClientRect();return {left:b.left/S,top:b.top/S,width:b.width/S,height:b.height/S}}
 zoom(v,box,e){
   if(v.at.s>1.05){v.go({s:1,px:0,py:0},{response:.36});return}
   const S=this.p.sys.S,r=this.frame(box),x=e.clientX/S-r.left-r.width/2,y=e.clientY/S-r.top-r.height/2
   v.go({s:2.5,px:-x*1.5,py:-y*1.1},{response:.36})
 }
}
