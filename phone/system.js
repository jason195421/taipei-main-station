import {Move,run,calm,clamp,mix,rubber} from './motion.js'
import {Pan} from './fingers.js'
import {appIcon,appName} from './launcher.js'
// The handset's system (2026-12-22): what is the same in every app. Windows open out of their icon and go back into it,
// the bar at the bottom goes home, to the last app and to the app switcher, pages push and are swiped back, sheets are
// dragged down, holding shows a menu. Everything follows the finger and can be caught again half way (motion.js).
// Only children of #hand ever move: src/renderer.ts skips what the glass covers while #hand itself is still.
const $=id=>document.getElementById(id)
const el=(cls,html='')=>{const e=document.createElement('div');e.className=cls;e.innerHTML=html;return e}
const most=16

/** An app's window: #apps itself, or a card (an app that is on its way home or waiting in the switcher). */
class Glass{
 constructor(sys,node){
   this.sys=sys;this.el=node
   this.move=new Move({x:0,y:0,w:1,h:1},at=>this.draw(at))
   this.icon=null;this.face=null
 }
 /** Fly to or from an icon: its picture lies over the window and fades. */
 from(app,rect){
   this.land()
   this.rect=rect
   if(!rect?.icon)return
   this.icon=rect.icon;this.icon.classList.add('gone')
   this.face=el('face',rect.face?'':appIcon(app));if(rect.face)this.face.append(rect.face)
   else this.face.style.background=this.face.firstElementChild.style.background
   this.sys.deck.after(this.face)
 }
 land(){
   this.icon?.classList.remove('gone');this.icon=null
   this.face?.remove();this.face=null
 }
 progress(at=this.move.at){
   const {W}=this.sys,w=this.rect?.w??W*.3
   return clamp((at.w-w)/(W-w))
 }
 draw(at){
   const {W,H}=this.sys,s=Math.max(.02,at.w/W),p=this.progress(at),{style}=this.el
   const r=this.rect?.icon?mix(this.rect.w*(this.rect.round??.236),W*.104*s,clamp(p*2.2)):W*.104*s
   style.transform='translate3d('+(at.x-at.w/2).toFixed(2)+'px,'+(at.y-at.h/2).toFixed(2)+'px,0) scale('+s.toFixed(4)+')'
   style.clipPath='inset(0 0 '+Math.max(0,H-at.h/s).toFixed(1)+'px 0 round '+(r/s).toFixed(1)+'px)'
   if(this.rect&&!this.rect.icon)style.opacity=clamp(p*3)
   if(this.face){
     this.face.style.transform='translate3d('+(at.x-at.w/2).toFixed(2)+'px,'+(at.y-at.h/2).toFixed(2)+'px,0) scale('+(at.w/64).toFixed(4)+')'
     this.face.style.height=(64*at.h/at.w).toFixed(1)+'px';this.face.style.borderRadius=(r*64/at.w).toFixed(1)+'px'
     this.face.style.opacity=clamp(1-(p-.05)/.17)
   }
   if(this.shade)this.shade.style.transform=style.transform
   // The name stands over its card's left edge; scaled last, or the scale would shrink the way there as well (2026-12-23).
   if(this.tag)this.tag.style.transform='translate3d('+(at.x-at.w/2+10*this.sys.S).toFixed(1)+'px,'+(at.y-at.h/2-39*this.sys.S).toFixed(1)+'px,0) scale('+this.sys.S.toFixed(4)+')'
   if(this===this.sys.main)this.sys.display.classList.toggle('lifted',s<.94)
   this.sys.behind()
 }
 /** Without its name and its shadow. */
 bare(){this.tag?.remove();this.shade?.remove();this.tag=this.shade=null}
 clear(){if(this===this.sys.main)this.sys.display.classList.remove('lifted');this.move.stop();this.land();this.el.style.transform=this.el.style.clipPath=this.el.style.opacity='';this.rect=null}
}

export class System{
 constructor(phone){
   this.p=phone;this.display=$('display');this.app=$('apps')
   this.deck=el('deck');this.deck.id='deck';this.app.after(this.deck)
   this.main=new Glass(this,this.app)
   this.row=[];this.at=0 // the apps opened, newest first; `at` is the one on the screen
   this.flying=new Set()
   this.switching=false
   this.deck.addEventListener('click',e=>{
     if(!this.switching)return
     e.stopPropagation()
     const card=e.target.closest('.card'),entry=this.row.find(v=>v.glass?.el===card)
     if(card&&entry)this.pickCard(entry);else this.leaveDeck()
   })
   this.deck.addEventListener('wheel',e=>{
     if(!this.switching)return
     e.preventDefault()
     this.place(clamp(this.pos-(e.deltaX||e.deltaY)/(this.W*.6),0,Math.max(0,this.row.length-1)))
   },{passive:false})
   // Two fingers sideways on a trackpad go back, as in Safari on a Mac.
   let sum=0,rest,live
   this.app.addEventListener('wheel',e=>{
     if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)&&!live)return
     for(let n=e.target;n&&n!==this.app;n=n.parentElement)if(n.scrollWidth>n.clientWidth+1&&/auto|scroll/.test(getComputedStyle(n).overflowX))return
     if(!live){
       if(e.deltaX>=0||!this.trail.length)return
       sum=0;live=this.backDrag()
     }
     if(!live)return
     sum=Math.max(0,sum-e.deltaX);live.move(sum,0)
     clearTimeout(rest);rest=setTimeout(()=>{const g=live;live=null;g.end(sum>this.W*.3?.6:0,0)},130)
   },{passive:true})
 }
 get W(){return this.display.clientWidth}
 get H(){return this.display.clientHeight}
 get S(){return this.W/393}
 get full(){return {x:this.W/2,y:this.H/2,w:this.W,h:this.H}}
 rectOf(node){
   const d=this.display.getBoundingClientRect(),r=node.getBoundingClientRect(),k=this.W/(d.width||1)
   return {x:(r.left+r.width/2-d.left)*k,y:(r.top+r.height/2-d.top)*k,w:r.width*k,h:r.height*k}
 }
 /** Where an app's window comes from or goes to: its icon at home, or what was pressed. */
 origin(app,from){
   // (The picture on the home screen, slides.js: 照片 opens out of it and goes back into it, and that is what lies over the window.)
   const card=from?.isConnected&&from.closest('#home')?from.querySelector('.widget.photo:has(img)'):null
   let node=card??(from?.isConnected&&from.closest('#home,.results')?from.querySelector('.appicon'):null)
   node??=$('home').querySelector('[data-do="'+app+'"] .appicon')
   if(from?.isConnected&&!from.closest('#home,.results')&&from.closest('#display')){
     const r=this.rectOf(from.querySelector('img,.appicon')??from)
     if(r.w>4)return {...r,h:Math.min(r.h,r.w*this.H/this.W)}
   }
   // The board zooms behind an open app; aim at where the icon will be.
   const board=$('home').querySelector('.board'),z=board?.style.scale
   if(board)board.style.scale=''
   const r=node?this.rectOf(node):null
   if(board)board.style.scale=z
   if(r?.w>4)return {...r,h:r.w,icon:node,...(card&&{round:.165,face:card.lastElementChild.cloneNode()})}
   return {x:this.W/2,y:this.H*.56,w:this.W*.5,h:this.H*.5}
 }

 /** The home screen steps back, blurs and dims behind whatever is in front of it. */
 behind(extra=0){
   const p=this.p,home=$('home')
   let q=Math.max(extra,this.dim??0)
   if(p.page&&!this.over)q=Math.max(q,this.main.move.busy||this.dragging?this.main.progress():1)
   for(const g of this.flying)q=Math.max(q,g.progress())
   if(this.switching)q=1
   const settled=p.page&&!this.over&&!this.main.move.busy&&!this.dragging&&!this.switching&&!this.flying.size
   home.classList.toggle('away',!!settled)
   const fog=this.fog??0,key=q+'|'+fog+settled
   if(this.q===key)return
   this.q=key
   const blur=Math.max(q*9,fog*14)
   home.style.filter=blur>.1&&!settled?'blur('+(blur*this.S).toFixed(1)+'px) brightness('+(1-.32*q).toFixed(3)+')':''
   const board=home.querySelector('.board')
   if(board)board.style.scale=q>.001?String((1-.08*q).toFixed(4)):''
 }
 /** Behind Control Center everything is out of focus (0 to 1). */
 mist(o){this.fog=o;this.app.style.filter=this.p.page&&o>.01?'blur('+(o*14*this.S).toFixed(1)+'px)':'';this.behind()}
 sync(){
   const {p}=this,over=p.center.open||p.cover.open||this.switching
   $('home').inert=!!p.page||over;this.app.inert=!p.page||over
   this.display.classList.toggle('covered',p.cover.open);this.display.classList.toggle('decked',!!this.switching)
   if(p.page||!this.app.classList.contains('spot'))this.app.classList.toggle('active',!!p.page)
   this.behind()
 }

 // --- Windows ---
 get entry(){return this.row[this.at]}
 get trail(){return this.p.page?this.entry?.trail??[]:[]}
 /** The open app's page leaves the screen: its own nodes go on as a card (for the flight and the switcher). */
 shelve(page=this.p.page){
   const entry=this.entry
   if(!entry||!page)return null
   this.finish()
   entry.page=page
   const lists=[...this.app.querySelectorAll('.scroll,[data-snap]')].map(v=>[v,v.scrollTop])
   entry.scroll=this.scrolls()
   entry.sheets=[...this.app.querySelectorAll('.scrim:not(.leaving)')].map(v=>[v,v.parentElement===this.app,lists.filter(([n])=>v.contains(n))])
   const card=el('card');card.inert=true
   card.append(...this.app.childNodes)
   this.deck.append(card)
   for(const [v,at] of lists)if(at)v.scrollTop=at
   const g=new Glass(this,card),at=this.main.move.busy||this.dragging?this.main.move.read():this.full
   g.move.set(at)
   if(this.main.move.busy)for(const k in g.move.s)g.move.s[k].v=this.main.move.s[k].v
   this.main.clear()
   entry.glass=g
   return entry
 }
 /** Makes `app` the open one in the row. */
 enter(app){
   this.front()
   let i=this.row.findIndex(v=>v.app===app)
   const entry=i<0?{app,trail:[]}:this.row.splice(i,1)[0]
   this.row.unshift(entry);this.at=0
   for(const old of this.row.splice(most))this.drop(old)
   return entry
 }
 /** Using the app that was swiped to makes it the newest. */
 front(){
   if(!this.at)return
   const [entry]=this.row.splice(this.at,1)
   this.row.unshift(entry);this.at=0
 }
 drop(entry){entry.glass?.clear();entry.glass?.el.remove();this.flying.delete(entry.glass);entry.glass=null}
 stow(entry){const g=entry.glass;if(!g)return;g.clear();this.flying.delete(g);g.bare();g.el.inert=true;g.el.remove();this.deck.classList.remove('front')}
 /** Home → app: the window grows out of the icon (or takes over the card that was still flying home). */
 open(entry,from,r=null){
   const old=entry.glass,g=this.main,home=entry.home=from?.querySelector?.('.widget.photo')?from:null
   this.app.classList.add('active');this.fade?.stop();this.app.classList.remove('spot');this.app.style.opacity='';this.dim=0
   if(old&&this.flying.has(old)){
     g.from(entry.app,this.origin(entry.app,home));g.move.set(old.move.read())
     for(const k in g.move.s)g.move.s[k].v=old.move.s[k].v
     this.stow(entry)
   }else{
     r??=this.origin(entry.app,from)
     g.from(entry.app,r);g.move.set({x:r.x,y:r.y,w:r.w,h:r.h})
   }
   if(old)this.stow(entry)
   entry.glass=null
   this.go()
 }
 go(response=.3,speeds){
   if(speeds)this.main.move.push(speeds)
   this.main.move.go(this.full,{response},()=>{this.main.clear();this.sync()})
 }
 /** App → home. */
 close(speeds,page){
   if(page==='lookup')return this.spot(false)
   const entry=this.shelve(page)
   if(!entry)return
   const g=entry.glass,r=this.origin(entry.app,entry.home)
   g.from(entry.app,r);this.flying.add(g)
   if(speeds)g.move.push(speeds)
   g.move.go({x:r.x,y:r.y,w:r.w,h:r.h},{response:speeds?.33:.36,damping:.88},()=>{this.stow(entry);this.behind()})
   return entry
 }
 /** 搜尋 is not an app: it fades in over the home screen and has no card. */
 get over(){return this.p.page==='lookup'}
 spot(on){
   const {app}=this
   if(on){app.classList.add('spot','active');this.main.clear()}
   const m=this.fade??=new Move({o:0},at=>{app.style.opacity=at.o.toFixed(3);this.dim=at.o;this.behind()},.01)
   if(on)m.go({o:1},{response:.32})
   else m.go({o:0},{response:.26},()=>{app.classList.remove('spot','active');app.style.opacity='';this.dim=0;if(!this.p.page)app.replaceChildren();this.sync()})
 }
 /** App → another app: both slide, or the new one grows out of what was pressed (the camera's last photo). */
 across(entry,old,from){
   const {W,H}=this,g=old.glass,zoom=from?.querySelector?.('img')&&from.isConnected
   if(entry.glass)this.stow(entry)
   entry.glass=null
   this.app.classList.add('active')
   if(!g){this.main.clear();return}
   // Back where a picture came from: it shrinks into its thumbnail (gallery.js back).
   const into=this.into&&this.app.querySelector(this.into);this.into=null
   if(into){
     this.main.clear();this.flying.add(g);this.deck.classList.add('front');g.rect=this.rectOf(into)
     const {x,y,w}=g.rect;g.move.go({x,y,w,h:w},{response:.34},()=>{this.stow(old);this.behind()})
     return
   }
   if(zoom){
     const r=this.origin(entry.app,from);this.main.rect=r
     this.main.move.set({x:r.x,y:r.y,w:r.w,h:r.h});this.main.rect=null;this.app.style.opacity='';this.go(.34)
     this.main.move.done=()=>{this.main.clear();this.stow(old);this.sync()}
     if(!this.main.move.busy)this.stow(old)
     return
   }
   this.flying.add(g)
   this.main.move.set({x:W*1.56,y:H/2,w:W,h:H})
   g.move.go({x:-W*.56},{response:.42},()=>{this.stow(old);this.behind()})
   this.main.move.go({x:W/2},{response:.42},()=>{this.main.clear();this.sync()})
 }

 // --- The bar at the bottom ---
 homeDrag(){
   const {W,H,p}=this,gap=W*.06
   this.finish();p.keys?.hide()
   const start=this.main.move.busy?{...this.main.move.read()}:this.full
   this.main.move.stop();this.dragging=true
   let up=0,side=0
   const near=[this.row[this.at+1],this.row[this.at-1]]
   for(const v of near)if(v?.glass&&!v.glass.el.isConnected){this.deck.append(v.glass.el);v.glass.land();v.glass.rect=null}
   const lay=(at,go)=>near.forEach((v,i)=>{
     if(!v?.glass)return
     const to={x:at.x+(i?1:-1)*(at.w+gap),y:at.y,w:at.w,h:at.h}
     go?v.glass.move.go(to,go):v.glass.move.set(to)
   })
   const back=()=>{
     this.dragging=false
     this.go(.32);lay(this.full,{response:.32})
     const done=this.main.move.done
     this.main.move.done=()=>{done?.();near.forEach(v=>v&&this.stow(v))}
     if(!this.main.move.busy)near.forEach(v=>v&&this.stow(v))
   }
   return {
     move:(dx,dy)=>{
       up=Math.max(0,-dy);side=dx
       const u=up/this.S,s=Math.max(.3,1-u/610)*start.w/W,w=W*s,h=H*s
       const at={x:start.x+dx,y:H-up*1.02-h/2,w,h}
       this.main.move.set(at);lay(at)
     },
     end:(vx,vy)=>{
       const u=up/this.S,flat=u<46&&Math.abs(side)>W*.06
       if(flat||Math.abs(vx)>Math.abs(vy)*1.4&&Math.abs(vx)>.25&&u<150){
         const next=side+vx*160<-W*.3?near[1]:side+vx*160>W*.3?near[0]:null
         if(next)return this.sideways(next,vx)
         return back()
       }
       if(vy>.25||u<18)return back()
       if(Math.hypot(vx,vy)<.22&&u>64)return this.openDeck()
       if(u-vy*170<78)return back()
       near.forEach(v=>v&&this.stow(v))
       p.leave({x:vx*600,y:vy*620,w:0,h:0});this.dragging=false
     },
     cancel:back
   }
 }
 /** Along the bar to the app before (or back to the one after). The order only changes once you use it. */
 sideways(next,vx=0){
   const {W}=this,right=this.row.indexOf(next)>this.at,old=this.entry
   const from={...next.glass.move.read()},at=this.main.move.read()
   for(const v of this.row)if(v!==next&&v!==old&&v.glass?.el.isConnected)this.stow(v)
   this.dragging=false
   this.p.swap(next)
   const g=old.glass
   g.move.set(at);this.flying.add(g)
   g.move.push({x:vx*1000}).go({x:W/2+(right?1:-1)*W*1.06,y:this.H/2,w:W,h:this.H},{response:.36},()=>{this.stow(old);this.behind()})
   this.stow(next);next.glass=null
   this.main.move.set(from);this.go(.36,{x:vx*1000})
 }

 // --- App switcher ---
 slot(t){
   // One curve for all: the card in the middle at 15.5 % from the left, the newer one at 55.5 %, the older ones close behind.
   const {W,H}=this,w=W*.69,h=H*.69,left=W*(.25*Math.pow(2.6,-t)-.095)
   return {x:left+w/2,y:H*.5,w,h}
 }
 openDeck(){
   const {p}=this
   if(p.page){this.dragging=true;p.leaveTo('deck')}
   this.dragging=false
   if(!this.row.length)return
   // As on iOS it opens on the app before this one, with this one to its right.
   this.at=0;this.switching=true;this.pos=Math.min(1,this.row.length-1)
   this.deck.classList.add('open');this.deck.setAttribute('aria-label','App 切換器')
   p.a.sound.play('ui')
   this.row.forEach((entry,i)=>{
     const g=entry.glass
     if(!g)return
     const was=g.el.isConnected
     g.land();g.rect=null;this.flying.delete(g)
     g.el.style.zIndex=String(50-i);g.el.setAttribute('aria-label',appName(entry.app))
     if(!was){this.deck.append(g.el);const s=this.row[0].glass.move.at;g.move.set({...s,x:-this.W*.6})}
     g.tag=el('tag',appIcon(entry.app)+'<b>'+appName(entry.app)+'</b>')
     // The clip that rounds a card would cut its shadow off too, so that lies under it.
     g.shade=el('shade');g.el.before(g.shade);g.shade.style.zIndex=String(50-i);g.el.inert=false
     this.deck.append(g.tag);g.tag.style.zIndex=String(50-i)
     g.move.go(this.slot(i-this.pos),{response:.42})
   })
   this.tags();this.sync()
 }
 tags(){this.row.forEach((v,i)=>{const tag=v.glass?.tag;if(tag)tag.style.opacity=clamp(1-(i-this.pos)*1.4)})}
 place(pos,spring){
   this.pos=pos
   this.row.forEach((v,i)=>{if(v.glass)spring?v.glass.move.go(this.slot(i-pos),spring):v.glass.move.set(this.slot(i-pos))})
   this.tags()
 }
 deckDrag(p){
   const start=this.pos,last=Math.max(0,this.row.length-1),{W,H}=this
   const card=p.target.closest('.card'),entry=this.row.find(v=>v.glass?.el===card)
   if(p.axis==='y'){
     if(!entry)return {move(){},end:(vx,vy)=>{if(vy<-.2)this.leaveDeck()}}
     const i=this.row.indexOf(entry),home=this.slot(i-this.pos)
     let y=0
     return {
       move:(dx,dy)=>{y=dy<0?dy:rubber(dy,H*.3);entry.glass.move.set({...home,y:home.y+y})},
       end:(vx,vy)=>{
         if(vy>-.35&&y>-H*.24){entry.glass.move.push({y:vy*1000}).go(home,{response:.36});return}
         // Flicked away: the app is closed for good and starts fresh next time.
         entry.glass.move.push({y:vy*1000}).go({y:-H*.5},{response:.3},()=>this.drop(entry))
         entry.glass.bare()
         this.row.splice(i,1);this.p.quit(entry.app)
         if(!this.row.length)return this.leaveDeck()
         this.place(clamp(this.pos,0,this.row.length-1),{response:.4})
       },
       cancel:()=>entry.glass.move.go(home,{response:.36})
     }
   }
   return {
     move:dx=>{const raw=start+dx/(W*.42),edge=clamp(raw,0,last);this.place(edge+rubber(raw-edge,1.1))},
     end:vx=>this.place(clamp(Math.round(this.pos+vx*.55),0,last),{response:.42}),
     cancel:()=>this.place(clamp(Math.round(this.pos),0,last),{response:.42})
   }
 }
 shutDeck(){
   this.switching=false
   this.deck.classList.remove('open')
 }
 pickCard(entry){
   const at=entry.glass.move.read()
   for(const v of this.row)if(v!==entry)this.stow(v)
   this.stow(entry)
   this.shutDeck()
   this.at=this.row.indexOf(entry);this.front()
   this.p.swap(entry);entry.glass=null
   this.main.move.set(at);this.go(.34)
 }
 /** Back to the home screen from the switcher. */
 leaveDeck(quiet){
   if(!this.switching)return
   this.shutDeck()
   const cards=this.row.filter(v=>v.glass)
   for(const v of cards){
     const g=v.glass,at=g.move.read()
     if(quiet){this.stow(v);continue}
     g.rect={w:this.W*.45};g.bare();g.el.inert=true;this.flying.add(g)
     g.move.go({x:at.x,y:at.y,w:this.W*.45,h:this.H*.45},{response:.28},()=>{this.stow(v);this.behind()})
   }
   this.sync()
 }

 // --- Pages inside an app ---
 get page(){return [...this.app.children].find(v=>!v.matches('.layer,.scrim'))}
 scrolls(){return [...(this.page?.querySelectorAll('.scroll')??[])].map(v=>v.scrollTop)}
 rescroll(list){[...(this.page?.querySelectorAll('.scroll')??[])].forEach((v,i)=>{if(list?.[i])v.scrollTop=list[i]})}
 /** Ends a page turn at once. */
 finish(){this.turning?.stop();this.turning=null;this.app.querySelectorAll('.layer').forEach(v=>v.remove());if(this.page)this.page.style.translate='';this.app.classList.remove('turning')}
 shift(front,rear,x){
   const {W}=this
   if(front)front.style.translate=x.toFixed(1)+'px 0'
   if(rear){rear.style.translate=(-.3*(W-x)).toFixed(1)+'px 0';rear.style.setProperty('--shade',(.16*(1-x/W)).toFixed(3))}
 }
 /** Pages on their way in or out, or lying underneath; moved nodes forget how far they were scrolled. */
 layer(nodes,scroll,over){
   const v=el('layer');v.append(...nodes)
   over?this.app.append(v):this.app.prepend(v)
   ;[...v.querySelectorAll('.scroll')].forEach((n,i)=>{if(scroll?.[i])n.scrollTop=scroll[i]})
   this.app.classList.add('turning')
   return v
 }
 /** The page behind this one shows while a picture is pulled down off it (gallery.js). */
 peek(){const last=this.trail.at(-1);if(last){this.finish();this.layer(last.nodes,last.scroll)}}
 /** A page on top of this one; `back` is how the app itself goes back (the edge swipe calls it). `zoom` draws it
  *  growing out of something instead (0 to 1). */
 push(render,back,zoom){
   if(!this.p.page||!this.entry){render();return}
   this.finish()
   const nodes=[...this.app.childNodes].filter(v=>!v.matches?.('.scrim')),scroll=this.scrolls()
   render()
   this.trail.push({nodes,scroll,back})
   if(this.trail.length>8)this.trail.shift()
   if(calm()||this.main.move.busy)return
   const under=this.layer(nodes,scroll)
   if(zoom){this.zoom(zoom,0,1);return}
   const t=this.turning=new Move({x:this.W},at=>this.shift(this.page,under,at.x))
   t.set({x:this.W}).go({x:0},{response:.34},()=>this.finish())
 }
 zoom(draw,from,to){
   const t=this.turning=new Move({t:from},at=>draw(at.t),.002)
   t.set({t:from}).go({t:to},{response:.36},()=>this.finish())
 }
 /** Back one page. After an edge swipe it carries on from the finger. */
 pop(render,zoom){
   const from=this.held??{x:clamp(this.turning?.at.x??0,0,this.W),v:0};this.held=null
   const old=[...this.app.childNodes].filter(v=>!v.matches?.('.layer,.scrim')),was=this.scrolls()
   this.finish()
   const last=this.trail.pop()
   render()
   this.rescroll(last?.scroll)
   if(calm()||!this.p.page||this.main.move.busy)return
   const over=this.layer(old,was,true)
   for(const n of old)if(n.style)n.style.translate=''
   if(zoom){this.zoom(zoom(over),1,0);return}
   const t=this.turning=new Move({x:from.x},at=>this.shift(over,this.page,at.x))
   t.set({x:from.x}).push({x:Math.max(0,from.v*1000)}).go({x:this.W},{response:.32},()=>this.finish())
 }
 /** Opens straight onto a page that has another behind it. */
 deep(first,then,back){
   first();const nodes=[...this.app.childNodes];this.root()
   then();this.trail.push({nodes,scroll:[],back})
 }
 /** A tab or a fresh start: nothing to go back to. */
 root(){this.finish();if(this.entry)this.entry.trail=[]}
 backDrag(){
   const last=this.trail.at(-1)
   if(!last||!this.page)return null
   this.finish();this.p.keys?.hide()
   const under=this.layer(last.nodes,last.scroll)
   const front=this.page
   let x=0
   const cancel=()=>{
     const t=this.turning=new Move({x},at=>this.shift(front,under,at.x))
     t.set({x}).go({x:0},{response:.32},()=>this.finish())
   }
   return {
     move:dx=>{x=clamp(dx,0,this.W);this.shift(front,under,x)},
     end:vx=>{
       if(vx<-.2||x+vx*150<this.W*.45)return cancel()
       this.held={x,v:vx};last.back();this.held=null
     },
     cancel
   }
 }

 // --- Sheets ---
 /** Shows `scrim` (a full-screen layer) whose first child is the sheet. Up on a spring; down with the finger, a tap
  *  beside it or close(). `away` runs once when it starts to leave. */
 sheet(scrim,{away,host=this.app,still=false}={}){
   scrim.classList.add('scrim')
   const panel=scrim.firstElementChild
   panel.classList.add('sheetCard')
   if(!scrim.isConnected)host.append(scrim)
   // Inside a 393-point page the sheet moves in points; on the glass it moves in pixels and is itself scaled.
   const {S}=this,k=scrim.parentElement.closest('.stack.ios')?S:1,own=scrim.classList.contains('s393')?S:1
   const h=()=>panel.offsetHeight*own+30*S/k
   const m=new Move({y:0},at=>{
     // Past the top it only stretches a little.
     panel.style.translate='0 '+at.y.toFixed(1)+'px'
     scrim.style.setProperty('--dim',clamp(1-at.y/Math.max(1,h())).toFixed(3))
   })
   let gone=false
   const close=(v=0)=>{
     if(gone)return
     gone=true;away?.();scrim.inert=true;scrim.classList.add('leaving')
     m.push({y:Math.max(0,v*1000/k)}).go({y:h()},{response:.34},()=>scrim.remove())
   }
   panel.sheet={
     close,
     drag:()=>{
       m.stop();const from=m.at.y
       return {
         move:(dx,dy)=>{const y=from+dy/k;m.set({y:y>0?y:rubber(y,this.H*.12/k)})},
         end:(vx,vy)=>{if(m.at.y+vy*180/k>h()*.4&&vy>-.1)close(vy);else m.push({y:vy*1000/k}).go({y:0},{response:.36})},
         cancel:()=>m.go({y:0},{response:.36})
       }
     }
   }
   scrim.addEventListener('click',e=>{if(e.target===scrim){e.stopPropagation();close()}})
   const up=()=>{if(!gone)m.go({y:0},{response:.42})},turn=this.turning
   if(still)m.set({y:0})
   else{
     m.set({y:h()})
     // One movement after the other: a page that is still sliding in comes first.
     if(turn&&host===this.page&&turn.at.x>this.W*.12)run(()=>this.turning===turn&&turn.at.x>this.W*.12||(up(),false));else up()
   }
   return panel.sheet
 }

 // --- Holding: a menu grows out of what you hold ---
 hold(node,x,y){
   // Holding the island opens it up.
   if(node.dataset.hold==='island'){this.p.status.expand(true);return {move(){},end(){},cancel(){}}}
   if(this.p.asleep||this.switching)return null
   const items=this.p.holding(node)
   if(!items?.length)return null
   this.shutMenu(true)
   const d=this.display.getBoundingClientRect(),k=this.W/d.width,S=this.S
   const layer=this.menu=el('holdLayer');layer.id='holdMenu'
   const icon=node.querySelector(':scope>.appicon'),r=this.rectOf(icon??node)
   if(icon){
     const lift=el('lift',icon.outerHTML);layer.append(lift)
     lift.style.cssText='left:'+(r.x-r.w/2)+'px;top:'+(r.y-r.h/2)+'px;--k:'+r.w/icon.offsetWidth
   }
   const list=el('holdList',items.map(([label,glyph,,red],i)=>'<button type="button" data-item="'+i+'"'+(red?' class="red"':'')+'><span>'+label+'</span>'+glyph+'</button>').join(''))
   layer.append(list);this.display.append(layer)
   const w=list.offsetWidth*S,h=list.offsetHeight*S,m=12*S
   const px=icon?r.x-r.w/2:(x-d.left)*k-w/2,below=icon?r.y+r.h/2+10*S:(y-d.top)*k+14*S
   const left=clamp(px,m,this.W-w-m),top=below+h<this.H-m*2?below:Math.max(m*4,(icon?r.y-r.h/2-10*S:(y-d.top)*k-14*S)-h)
   list.style.left=left+'px';list.style.top=top+'px'
   const ox=clamp((icon?r.x:(x-d.left)*k)-left,0,w)/S,oy=top>=below?0:h/S
   list.style.transformOrigin='0 0'
   const grow=this.grow=new Move({s:.2,o:0},at=>{
     list.style.transform='translate('+((1-at.s)*ox*S)+'px,'+((1-at.s)*oy*S)+'px) scale('+(at.s*S).toFixed(4)+')'
     layer.style.setProperty('--o',clamp(at.o).toFixed(3))
   },.004)
   grow.set({s:.2,o:0}).go({s:1,o:1},{response:.26,damping:.8})
   let hot=null
   const over=(cx,cy)=>{
     const b=document.elementsFromPoint(cx,cy).find(v=>v.matches?.('.holdList button')&&list.contains(v))??null
     if(b!==hot){hot?.classList.remove('hot');hot=b;hot?.classList.add('hot')}
   }
   const choose=b=>{const f=items[+b.dataset.item][2];this.shutMenu();f()}
   layer.addEventListener('click',e=>{
     e.stopPropagation()
     const b=e.target.closest('.holdList button')
     if(b)choose(b);else this.shutMenu()
   })
   this.p.a.sound.play('ui')
   return {move:over,end:(cx,cy)=>{over(cx,cy);if(hot)choose(hot)},cancel(){}}
 }
 shutMenu(now){
   const layer=this.menu
   if(!layer)return false
   this.menu=null;layer.inert=true;layer.classList.add('leaving')
   const end=()=>{layer.remove();if(!this.menu){this.dim=0;this.behind()}}
   if(now){this.grow?.stop();end()}
   else this.grow.go({s:.3,o:0},{response:.2},end)
   return true
 }

 // --- Which finger does what (fingers.js asks) ---
 zone(e){
   const d=this.display.getBoundingClientRect()
   if(!d.width||this.p.dipped||this.p.asleep)return ''
   const u=(e.clientX-d.left)/d.width*393,v=(e.clientY-d.top)/d.width*393,L=d.height/d.width*393
   if(v>L-25)return 'bar'
   if(this.menu||this.p.call.covers)return ''
   if(v<46)return u>262?'corner':'top'
   if(u<24&&this.trail.length&&!(e.pointerType==='mouse'&&e.target.closest('input,textarea'))&&!this.p.center.open&&!this.p.cover.open)return 'left'
   return ''
 }
 tapped(zone,target){
   if(zone!=='top'||target.closest('button,[role=button]'))return false
   const list=this.lead()
   if(list){Pan.of(list,'y').top();return true}
   return false
 }
 /** The page's own list: the tallest one showing. */
 lead(){
   const host=this.p.cover.open?this.p.cover.el:this.p.page?this.app.querySelector('.sheetCard')??this.page:null
   let best=null
   for(const v of host?.querySelectorAll('.scroll')??[])if(v.scrollHeight>v.clientHeight+1&&/auto|scroll/.test(getComputedStyle(v).overflowY)&&(!best||v.clientHeight>best.clientHeight))best=v
   return best
 }
 pick(t,dx,dy){
   const {p}=this,up=t.axis==='y'&&dy<0,down=t.axis==='y'&&dy>0
   if(this.menu)return null
   if(p.call.covers)return t.zone==='bar'&&up?p.call.lift():null
   if(t.zone==='bar'){
     if(p.center.open)return p.center.drag(true)
     if(p.cover.open)return p.cover.drag(true)
     if(this.switching)return up?{move(){},end:()=>this.leaveDeck()}:this.deckDrag(t)
     if(p.page&&!this.over)return this.homeDrag()
     if(this.over)return up?{move(){},end:()=>p.show('')}:null
     return up?this.liftHome():null
   }
   if(t.zone==='corner'&&down&&!p.center.open)return p.center.drag()
   if(t.zone==='top'&&down&&!p.cover.open&&!p.center.open)return p.cover.drag()
   const banner=t.target.closest('#foodPush')
   if(banner)return p.news.drag(t.axis)
   if(p.center.open)return t.axis==='y'?p.center.drag(true):null
   if(p.cover.open)return p.cover.inner(t,dx,dy)
   if(this.switching)return this.deckDrag(t)
   const sheet=t.target.closest('.sheetCard')
   if(sheet?.sheet)return down&&(!t.vertical||!sheet.contains(t.vertical)||t.vertical.scrollTop<=0)?sheet.sheet.drag():null
   if(t.zone==='left'&&t.axis==='x'&&dx>0)return this.backDrag()
   if(p.keys.open&&down&&t.vertical&&!t.vertical.contains(document.activeElement))document.activeElement?.blur()
   if(!p.page&&down)return this.searchPull()
   return p.appDrag?.(t,dx,dy)??null
 }
 /** Up from the bar on the home screen itself: the app switcher. */
 liftHome(){
   let y=0
   return {move:(dx,dy)=>{y=dy;this.behind(clamp(-dy/(this.H*.3)));},end:()=>{if(-y>this.H*.07&&this.row.length)this.openDeck();else{this.q=null;this.behind()}},cancel:()=>{this.q=null;this.behind()}}
 }
 /** Down anywhere on the home screen: search. */
 searchPull(){
   let y=0
   const pill=$('home').querySelector('.spotlight')
   return {
     move:(dx,dy)=>{y=Math.max(0,dy);const q=clamp(y/(this.H*.16));this.dim=q*.55;this.behind();if(pill)pill.style.scale=String(1+.12*q)},
     end:(vx,vy)=>{if(pill)pill.style.scale='';if(y+vy*120>this.H*.1){this.dim=0;this.p.show('lookup')}else{const m=new Move({q:0},at=>{this.dim=at.q;this.behind()},.01);m.set({q:clamp(y/(this.H*.16))*.55}).go({q:0},{response:.3})}},
     cancel:()=>{this.dim=0;this.behind()}
   }
 }
}
