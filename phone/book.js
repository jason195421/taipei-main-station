import {Move,clamp} from './motion.js?v=595b4a013b'
import {glyph,esc,btn} from './phone-ui.js?v=595b4a013b'
// A small book on the phone (2027-01-01, David on 隱私: "dont make it too plain text make it more readable like a book app"): a cover, what is in it, and pages that fit the screen and
// turn under the finger. The fold stays under it, as with paper; what lies behind shows as it lifts. Styles: book.css. Whoever makes one gives the pages (privacy.js) and keeps the place.
// (The last four characters stay together: no line with one of them alone. `text-wrap:pretty` does that too, but leaves every line ragged in Chinese.)
export const clean=t=>{const c=[...t],n=c.length>9&&!/[\w ]/.test(c.at(-5))?4:0;return esc(c.slice(0,c.length-n).join(''))+(n?'<span class="tail">'+esc(c.slice(-n).join(''))+'</span>':'')}
/** What may stand on a page: a text; a list of [picture, text]; {tags}; {h}; {html}; {small}. */
const piece=v=>typeof v==='string'?'<p>'+clean(v)+'</p>'
  :Array.isArray(v)?'<ul>'+v.map(([pic,t,cls])=>'<li'+(cls?' class="'+cls+'"':'')+'><i>'+glyph(pic,20)+'</i><span>'+clean(t)+'</span></li>').join('')+'</ul>'
  :v.tags?'<div class="tags">'+v.tags.map(t=>'<b>'+esc(t)+'</b>').join('')+'</div>'
  :v.h?'<h2>'+esc(v.h)+'</h2>':v.small?'<p class="fine">'+esc(v.small)+'</p>':v.html
const numerals='一二三四五六七八九'
/** pages: {cover} once, {contents} once, then {title,gist,plate,body} for a chapter and {of,body} for another page of it; mark: a line of its own among the contents. */
export function book(pages,{name,verb,at,tint=''}){
 const chapters=pages.map((p,i)=>({...p,i})).filter(p=>p.title||p.mark);let n=0
 const number=new Map(chapters.filter(p=>p.title).map(p=>[p.i,numerals[n++]]))
 const leaf=(p,i)=>p.cover?'<div class="front">'+btn(verb+'-next',p.cover,'jacket','翻開')+'</div>'
   :p.contents?'<h1>目錄</h1><ol>'+chapters.map(c=>'<li>'+btn(verb+'-p'+c.i,'<i>'+(number.get(c.i)??glyph(c.pic,20))+'</i><span><b>'+esc(c.title??c.mark)+'</b><small>'+esc(c.gist)+'</small></span><u>'+(c.i+1)+'</u>')+'</li>').join('')+'</ol>'
   :(p.plate?'<div class="plate '+p.plate+'">'+(p.art??'')+'</div>':'')+(p.title?'<h1><i>第'+number.get(i)+'章</i>'+esc(p.title)+'</h1>':'')+p.body.map(piece).join('')+(p.end?'<p class="end">'+esc(p.end)+'</p>':'')
 return '<div class="book '+tint+'" data-own data-at="'+at+'">'+pages.map((p,i)=>'<article class="leaf'+(p.cover?' outside':p.contents?' contents':'')+'" style="z-index:'+(pages.length-i)+'" aria-label="'+(i+1)+'／'+pages.length+'">'+leaf(p,i)+'</article>').join('')+'<i class="cast"></i><i class="flap"></i></div>'+
   '<nav>'+btn('back',glyph('ChevronLeft'),'round','設定')+'<b>'+name+'</b>'+btn(verb+'-p1',glyph('list',21),'round','目錄')+'</nav>'+
   '<footer>'+btn(verb+'-prev',glyph('ChevronLeft',19),'round','上一頁')+'<small></small>'+btn(verb+'-next',glyph('ChevronRight',19),'round','下一頁')+'</footer>'
}
const open=new WeakMap()
/** Gives a book that was just drawn its fingers. moved(page): it has come to rest there. */
export function bind(phone,box,moved){
 const leaves=[...box.querySelectorAll('.leaf')],last=leaves.length-1,flap=box.querySelector('.flap'),cast=box.querySelector('.cast'),foot=box.parentElement.querySelector('footer'),W=393
 let shown=-1
 // A page that is too long for this screen (a fallback typeface, a phone of another shape) is set a little smaller.
 const fit=()=>{for(const l of leaves){l.style.removeProperty('--set');for(let k=.97;k>.74&&l.scrollHeight>l.clientHeight+1;k-=.03)l.style.setProperty('--set',k.toFixed(2))}}
 const m=new Move({x:+box.dataset.at||0},({x})=>{
   const i=Math.floor(clamp(x,0,last)+.0005),t=clamp(x-i),on=t>.001
   leaves.forEach((l,j)=>{l.style.visibility=j===i||on&&j===i+1?'':'hidden';l.style.clipPath=on&&j===i?'inset(0 '+(W*t).toFixed(1)+'px 0 0)':''})
   flap.style.visibility=cast.style.visibility=on?'visible':'hidden'
   if(on){
     flap.style.zIndex=last-i+2;cast.style.zIndex=last-i
     flap.style.transform='translate3d('+(W*(1-2*t)).toFixed(1)+'px,0,0) scaleX('+Math.max(.001,t).toFixed(4)+')'
     cast.style.transform='translate3d('+(W*(1-t)).toFixed(1)+'px,0,0)';cast.style.opacity=Math.min(1,(1-t)*3).toFixed(3)
   }
   const near=Math.round(clamp(x,0,last));if(near===shown)return
   shown=near;foot.querySelector('small').textContent=(near+1)+' / '+(last+1);box.style.setProperty('--read',(near/last).toFixed(3));box.dataset.at=near
   foot.firstElementChild.disabled=near===0;foot.lastElementChild.disabled=near===last;box.parentElement.classList.toggle('shut',near===0);moved?.(near)
 },.002)
 const go=(to,v=0)=>m.push({x:v}).go({x:clamp(to,0,last)},{response:.46})
 /** Far away in the book: as if one page were turned. */
 const jump=to=>{to=clamp(to,0,last);const now=Math.round(m.at.x);if(Math.abs(to-now)>1)m.set({x:to+(to>now?-1:1)});go(to)}
 fit();m.set({x:clamp(+box.dataset.at||0,0,last)});document.fonts?.ready.then(()=>{if(box.isConnected)fit()})
 open.set(box,{go:jump,at:()=>Math.round(m.s.x.to)})
 let hand=null
 const x=e=>e.clientX/phone.sys.S,y=e=>e.clientY/phone.sys.S
 box.addEventListener('pointerdown',e=>{
   if(e.button||hand||phone.sys.zone(e))return
   const button=e.target.closest('button');hand={id:e.pointerId,x:x(e),y:y(e),from:m.stop().read().x,button,axis:'',track:[[e.timeStamp,x(e)]]}
   if(!button)try{box.setPointerCapture(e.pointerId)}catch{}
 })
 box.addEventListener('pointermove',e=>{
   const h=hand;if(h?.id!==e.pointerId)return
   const dx=x(e)-h.x,dy=y(e)-h.y;h.track.push([e.timeStamp,x(e)]);if(h.track.length>8)h.track.shift()
   if(!h.axis&&Math.hypot(dx,dy)>7){h.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';h.x+=h.axis==='x'?dx:0;return}
   if(h.axis!=='x')return
   // One page at a time: to the next one or to the one before.
   const to=clamp(h.from-dx/W,Math.ceil(h.from-1),Math.floor(h.from+1));m.set({x:clamp(to,0,last)})
 })
 const up=e=>{
   const h=hand;if(h?.id!==e.pointerId)return
   hand=null
   // (A finger that rested before it was lifted has no speed: then a third of the page is enough.)
   const a=h.track.find(t=>e.timeStamp-t[0]<90),b=h.track.at(-1),v=a&&a!==b?(a[1]-b[1])/Math.max(8,b[0]-a[0])/W*1000:0,at=m.at.x,d=at-h.from
   if(h.axis==='x'){go(Math.abs(v)>.55?(v>0?Math.ceil(at-.001):Math.floor(at+.001)):h.from%1===0?h.from+(Math.abs(d)>.33?Math.sign(d):0):Math.round(at),clamp(v,-7,7));return}
   if(h.axis||h.button||e.type!=='pointerup'){if(at%1)go(Math.round(at));return}
   // A tap: on the right it goes on, on the left back.
   const u=(e.clientX-box.getBoundingClientRect().left)/phone.sys.S/W;go(Math.round(at)+(u>.58?1:u<.3?-1:0))
 }
 for(const n of ['pointerup','pointercancel'])box.addEventListener(n,up)
 let wheeled=0
 box.addEventListener('wheel',e=>{
   e.preventDefault();e.stopPropagation();const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,now=performance.now()
   if(Math.abs(d)>12&&now-wheeled>520){wheeled=now;go(Math.round(m.s.x.to)+Math.sign(d))}
 },{passive:false})
}
/** next, prev or p7. */
export function turn(box,to){const b=box&&open.get(box);if(b)b.go(to==='next'?b.at()+1:to==='prev'?b.at()-1:+to.slice(1))}
