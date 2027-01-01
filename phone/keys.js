import {Move,run,clamp} from './motion.js'
import {icon} from './icons.js'
import {esc} from './phone-ui.js'
// The handset's keyboard (2026-12-22): 注音, ABC and 123, on the phone's own screen instead of the browser's over half of
// the game. A real keyboard still types into the field, and then this one gets out of the way as on iOS.
// Words and characters: bpmf.json, packed from McBopomofo's data (MIT, see SOURCES.md), fetched the first time.
const $=id=>document.getElementById(id)
const rows={
 zh:['ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ','ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ','ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ','ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ⌫'],
 en:['qwertyuiop','asdfghjkl','⇧zxcvbnm⌫'],
 num:['1234567890','-/：；（）$@「」','⇄。，、？！.⌫'],
 sym:['[]{}#%^*+=','_\\|~<>€£¥•','⇄。，、？！.⌫']
}
const initials='ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ',medials='ㄧㄨㄩ',tones='ˊˇˋ˙'
const part=c=>initials.includes(c)?0:medials.includes(c)?1:tones.includes(c)?3:2
const symbols=initials+medials+tones+'ㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ'
// What one looks for in 快到了 and McBopomofo's words don't have (2026-12-30): without them 雞排 came out as two other characters.
const ours='尬電 沖天炮 超派 彩球 那桌 臭豆腐 閃身步 雨傘 浪子 藍白拖 拖鞋 夢碎 泡泡糖 口香糖 天崩 開局 嘔吐袋 珍奶 珍珠奶茶 高級大人 尋仇 雪球 ㄅ級分 小被被 吐司 蛋堡 四貸同堂 蘿蔔糕 脆友 薯餅 鐵板麵 五萬點 雞排 很壞 哆嗦 直達車 鞭炮 剉冰'.split(' ')
const fields='input:not([type=range]):not([type=checkbox]),textarea'

/** Readings to words. A syllable is [initial, medial, final, tone]; what is left out matches anything. */
class Words{
 async load(){
   if(this.ready||this.loading)return
   this.loading=true
   try{
     const r=await fetch(new URL('bpmf.json',import.meta.url));if(!r.ok)throw Error()
     const {k,p}=await r.json()
     this.by=new Map();this.reads=new Map()
     for(const row of k.split('|')){
       const n=row.search(/[\u4e00-\u9fff]/),read=row.slice(0,n),chars=[...row.slice(n)]
       this.by.set(read,chars)
       for(const c of chars){const a=this.reads.get(c);a?a.push(read):this.reads.set(c,[read])}
     }
     this.reads.set('ㄅ',['ㄅ']);this.words=[...p.split(' '),...ours];this.next=new Map()
     for(const w of this.words){const a=this.next.get(w[0]);a?a.push(w):this.next.set(w[0],[w])}
     this.ready=true
   }catch{}
   this.loading=false
 }
 static fits(read,s){
   const tone=tones.includes(read.at(-1))?read.at(-1):'',base=tone?read.slice(0,-1):read,typed=s[0]+s[1]+s[2]
   if(s[3]&&s[3]!==tone&&!(s[3]==='ˉ'&&!tone))return 0
   return base===typed?2:base.startsWith(typed)?1:0
 }
 match(c,s){let n=0;for(const r of this.reads.get(c)??[])n=Math.max(n,Words.fits(r,s));return n}
 /** (2026-12-30) What a search looks for: a test for names, by letters whatever their size, and by sound where a word is still in symbols (ㄐㄧㄆㄞ, or only ㄐㄆ, is 雞排). */
 finder(text){
   const plain=s=>[...s.normalize('NFKC').toLowerCase().replaceAll('臺','台').replace(/\s/g,'')],want=[]
   for(const c of text){
     if(!symbols.includes(c)){want.push(...plain(c));continue}
     const n=part(c);let s=want.at(-1);if(!Array.isArray(s)||s[3]||s.slice(n,3).some(Boolean))want.push(s=['','','','']);s[n]=c
   }
   return name=>{const l=plain(name);return want.length>0&&l.some((_,i)=>want.every((w,j)=>l[i+j]!==undefined&&(Array.isArray(w)?w.join('')===l[i+j]||!!this.reads&&this.match(l[i+j],w)>0:w===l[i+j])))}
 }
 chars(s,most=60){
   const exact=[],loose=[]
   for(const [read,list] of this.by){const n=Words.fits(read,s);if(n===2)exact.push(list);else if(n)loose.push(list)}
   const weave=lists=>{const out=[];for(let i=0;i<24;i++)for(const l of lists)if(l[i])out.push(l[i]);return out}
   return [...new Set([...weave(exact),...weave(loose)])].slice(0,most)
 }
 /** The best whole reading: the longest known word each time, then a character. */
 sentence(list){
   let out='',i=0
   while(i<list.length){
     let hit=''
     for(let n=Math.min(4,list.length-i);n>1&&!hit;n--)hit=this.words.find(w=>w.length===n&&[...w].every((c,j)=>this.match(c,list[i+j])===2))??this.words.find(w=>w.length===n&&[...w].every((c,j)=>this.match(c,list[i+j])))??''
     hit||=this.chars(list[i],1)[0]??list[i].join('')
     out+=hit;i+=[...hit].length||1
   }
   return out
 }
 pick(list){
   if(!this.ready||!list.length)return []
   const n=list.length,out=[],add=(t,used)=>{if(t&&!out.some(v=>v.t===t))out.push({t,used})}
   if(n>1){
     add(this.sentence(list),n)
     for(const w of this.words){if(w.length===n&&[...w].every((c,j)=>this.match(c,list[j])))add(w,n);if(out.length>11)break}
     for(let k=Math.min(n-1,3);k>1;k--){let m=0;for(const w of this.words)if(w.length===k&&[...w].every((c,j)=>this.match(c,list[j])===2)){add(w,k);if(++m>5)break}}
   }
   const chars=this.chars(list[0])
   chars.slice(0,n>1?40:7).forEach(c=>add(c,1))
   if(n===1){
     let m=0
     for(const w of this.words)if(w.length>1&&this.match(w[0],list[0])===2){add(w,1);if(++m>4)break}
     chars.slice(7).forEach(c=>add(c,1))
   }
   return out
 }
 after(text){const last=text.slice(-2),a=(this.next?.get(last[0])??[]).filter(w=>last.length>1&&w.startsWith(last)&&w.length>2).map(w=>w.slice(2)),b=(this.next?.get(last.at(-1))??[]).map(w=>w.slice(1));return [...new Set([...a,...b])].slice(0,16).map(t=>({t,used:0}))}
}

export class Keys{
 constructor(phone){
   this.p=phone;this.open=false;this.page='zh';this.shift=0;this.words=new Words();this.buf=[];this.picks=[]
   const el=this.el=document.createElement('section')
   el.id='keys';el.hidden=true;el.dataset.own='';el.setAttribute('aria-label','鍵盤')
   $('swipe').before(el)
   this.menu=document.createElement('div');this.menu.id='editMenu';this.menu.hidden=true;$('display').append(this.menu)
   this.move=new Move({y:0},at=>{el.style.transform='translate3d(0,'+((1-at.y)*100).toFixed(2)+'%,0)';this.rise(at.y)},.002)
   // The browser's own keyboard stays away from the phone's fields.
   const quiet=()=>{
     phone.app.querySelectorAll(fields).forEach(f=>{if(f.inputMode!=='none')f.inputMode='none'})
     // The page was drawn again under the keys: on with its new field, or away.
     const f=this.field
     if(!f||f.isConnected)return
     const next=f.dataset.stay!==undefined&&f.form&&phone.app.querySelector('#'+f.form.id+' input')
     this.settle();this.field=null
     if(next)next.focus({preventScroll:true});else if(!document.activeElement?.matches?.(fields))this.hide()
   }
   new MutationObserver(quiet).observe(phone.app,{childList:true,subtree:true})
   phone.app.addEventListener('focusin',e=>{if(e.target.matches(fields))this.show(e.target)})
   phone.app.addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement?.matches?.(fields))this.hide()},30))
   // Typing on a real keyboard puts this one away.
   phone.app.addEventListener('keydown',e=>{
     if(!e.isTrusted||!this.open||!e.target.matches(fields)||['Meta','Control','Alt','Shift'].includes(e.key))return
     this.settle();this.lower()
   },true)
   el.addEventListener('mousedown',e=>e.preventDefault())
   this.menu.addEventListener('mousedown',e=>e.preventDefault())
   this.menu.addEventListener('click',e=>{const k=e.target.closest('[data-edit]')?.dataset.edit;if(k){e.stopPropagation();this.edit(k)}})
   const fingers=new Map()
   const at=e=>{const k=document.elementsFromPoint(e.clientX,e.clientY).find(v=>v.dataset?.k&&el.contains(v));return k??null}
   el.addEventListener('pointerdown',e=>{
     if(e.button)return
     const bar=e.target.closest('.picks')
     if(bar){fingers.set(e.pointerId,{bar,x:e.clientX,left:bar.scrollLeft,hit:e.target.closest('[data-pick]')});return}
     const k=at(e);if(!k)return
     k.classList.add('down');this.click()
     const f={k};fingers.set(e.pointerId,f)
     if(k.dataset.k==='⌫'){this.erase();f.wait=setTimeout(()=>{f.again=setInterval(()=>this.erase(),85)},430);f.done=true}
   })
   el.addEventListener('pointermove',e=>{
     const f=fingers.get(e.pointerId);if(!f)return
     if(f.bar){const dx=e.clientX-f.x;if(Math.abs(dx)>6)f.moved=true;if(f.moved)f.bar.scrollLeft=f.left-dx;return}
     if(f.done)return
     const k=at(e)
     if(k!==f.k){f.k?.classList.remove('down');f.k=k;k?.classList.add('down')}
   })
   const lift=e=>{
     const f=fingers.get(e.pointerId);if(!f)return
     fingers.delete(e.pointerId);clearTimeout(f.wait);clearInterval(f.again)
     if(f.bar){if(!f.moved&&f.hit&&e.type==='pointerup'){this.click();this.take(+f.hit.dataset.pick)}return}
     f.k?.classList.remove('down')
     if(e.type==='pointerup'&&!f.done&&f.k)this.type(f.k.dataset.k)
   }
   for(const n of ['pointerup','pointercancel'])window.addEventListener(n,lift,true)
   // (A finger whose lifting never came would go on erasing.)
   this.free=()=>{for(const f of fingers.values()){clearTimeout(f.wait);clearInterval(f.again);f.k?.classList.remove('down')}fingers.clear()}
   // Hold a field, or tap it again: 貼上, 拷貝.
   let hold,was
   phone.app.addEventListener('pointerdown',e=>{
     this.menu.hidden=true
     const f=e.target.closest(fields);if(!f||e.button)return
     was=document.activeElement===f?f.selectionStart:null
     hold=setTimeout(()=>{hold=0;f.focus({preventScroll:true});this.offer(f,e.clientX,e.clientY)},470)
   },true)
   phone.app.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.movementX,e.movementY)>4){clearTimeout(hold);hold=0}},true)
   phone.app.addEventListener('pointerup',e=>{
     const f=e.target.closest(fields)
     setTimeout(()=>this.check(),30)
     if(hold){clearTimeout(hold);hold=0
       if(f&&was!==null&&e.pointerType!=='mouse')setTimeout(()=>{if(f.selectionStart===was)this.offer(f,e.clientX,e.clientY)},30)}
   },true)
   phone.app.addEventListener('contextmenu',e=>{const f=e.target.closest(fields);if(f){e.preventDefault();if(e.pointerType!=='touch')this.offer(f,e.clientX,e.clientY)}})
 }
 click(){this.p.a.sound.play('key')}
 get zh(){return this.page==='zh'}
 show(field){
   if(this.field!==field){this.settle();this.field=field;this.picks=[]}
   if(this.hush)return
   const page=field.type==='number'?'num':field.dataset.keys??this.last??'zh'
   if(!this.open||page!==this.last){this.page=page;this.shift=0}
   this.paint();this.words.load().then?.(()=>this.bar())
   if(this.open)return
   this.open=true;this.el.hidden=false;this.lifted(true)
   this.move.go({y:1},{response:.42})
 }
 lifted(on){
   $('display').classList.toggle('typing',on);this.tall=this.el.offsetHeight||this.tall
   // A list that shows its end keeps showing it.
   const page=this.field?.closest('.stack,.scrim')
   this.ends=[...page?.querySelectorAll('.conversation,.dChat')??[]].filter(v=>on||v.scrollTop>v.scrollHeight-v.clientHeight-4)
 }
 /** The page rises with the keys, frame by frame. */
 rise(y){
   $('display').style.setProperty('--keys',(Math.max(0,y)*(this.tall||0)).toFixed(1)+'px')
   for(const v of this.ends??[])v.scrollTop=v.scrollHeight
   const f=this.field,list=this.open&&f?.closest('.scroll')
   if(list){const a=f.getBoundingClientRect(),b=list.getBoundingClientRect();if(a.bottom>b.bottom-8)list.scrollTop+=a.bottom-b.bottom+14}
 }
 /** Down, with the field still focused (a real keyboard is typing). */
 lower(){
   if(!this.open)return
   this.open=false;this.hush=true;this.lifted(false)
   this.move.go({y:0},{response:.36},()=>{if(!this.open)this.el.hidden=true})
 }
 hide(){
   this.menu.hidden=true;this.settle();this.free()
   if(this.field&&document.activeElement===this.field)this.field.blur()
   if(this.open)this.lower()
   this.hush=false;this.field=null
 }
 // --- Drawing ---
 paint(){
   const {page}=this,go={search:'搜尋',send:'傳送',done:'完成',go:'前往'}[this.field?.enterKeyHint]??(this.field?.tagName==='TEXTAREA'?'換行':'完成')
   const key=k=>{
     const face=k==='⌫'?'<svg viewBox="0 0 24 24"><path d="M9 5h11q2 0 2 2v10q0 2-2 2H9l-7-7zM12 9l6 6m0-6-6 6"/></svg>':k==='⇧'?'<svg viewBox="0 0 24 24" class="'+(this.shift?'full':'')+'"><path d="M12 4 3.500 13H8v6h8v-6h4.500z"/></svg>':k==='⇄'?(page==='num'?'#+=':'123'):page==='en'&&this.shift?k.toUpperCase():k
     return '<button type="button" tabindex="-1" class="'+('⌫⇧⇄'.includes(k)?'grey k'+(k==='⌫'?'del':'mod'):'')+'" data-k="'+esc(k)+'" data-pop="'+('⌫⇧⇄'.includes(k)?'':esc(page==='en'&&this.shift?k.toUpperCase():k))+'" aria-label="'+(k==='⌫'?'刪除':k==='⇧'?'大寫':esc(k))+'">'+face+'</button>'
   }
   this.el.className=page
   this.el.innerHTML='<div class="picks"></div><div class="rows">'+rows[page].map(r=>'<div>'+[...r].map(key).join('')+'</div>').join('')+
     '<div class="base"><button type="button" tabindex="-1" class="grey" data-k="123">'+(page==='num'||page==='sym'?(this.last==='en'?'ABC':'注音'):'123')+'</button><button type="button" tabindex="-1" class="grey" data-k="globe" aria-label="切換鍵盤"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg></button><button type="button" tabindex="-1" data-k="space" class="space">'+(page==='en'?'space':'空格')+'</button><button type="button" tabindex="-1" class="go" data-k="enter">'+go+'</button></div></div>'
   this.bar()
   if(this.open){this.tall=this.el.offsetHeight;this.rise(this.move.at.y)}
 }
 bar(){
   const box=this.el.querySelector('.picks');if(!box)return
   if(this.buf.length)this.picks=this.words.pick(this.buf)
   box.innerHTML=this.picks.map((v,i)=>'<button type="button" tabindex="-1" data-pick="'+i+'"'+(i||!this.buf.length?'':' class="first"')+'>'+esc(v.t)+'</button>').join('')
   box.scrollLeft=0
 }
 // --- Typing ---
 put(text,from,to){
   const f=this.field;if(!f?.isConnected)return
   const number=f.type==='number'
   if(number){f.value=(f.value+text).replace(/\D/g,'');f.dispatchEvent(new Event('input',{bubbles:true}));return}
   if(f.maxLength>0&&f.value.length-((to??f.selectionEnd)-(from??f.selectionStart))+text.length>f.maxLength)return
   f.setRangeText(text,from??f.selectionStart,to??f.selectionEnd,'end')
   f.dispatchEvent(new InputEvent('input',{bubbles:true,data:text}))
   if(f.tagName!=='TEXTAREA')f.scrollLeft=f.scrollWidth
 }
 get raw(){return this.buf.map(s=>s.join('').replace('ˉ','')).join('')}
 /** The symbols stand in the field until a word is chosen. */
 inline(){
   const f=this.field;if(!f)return
   if(this.from==null)this.from=f.selectionStart??f.value.length
   const text=this.raw
   this.put(text,this.from,this.from+(this.shown??0));this.shown=text.length
   if(!text){this.from=null;this.shown=0}
 }
 /** The word as it stands stays, and its suggestions go. */
 settle(){this.buf=[];this.from=null;this.shown=0;this.picks=[];this.bar()}
 /** The cursor was put elsewhere, or the app changed the text: the word being typed is over. */
 check(){
   const f=this.field
   if(this.buf.length&&f&&(f.value.slice(this.from,this.from+this.shown)!==this.raw||f.selectionStart!==this.from+this.shown))this.settle()
 }
 take(i){
   this.check()
   const v=this.picks[i];if(!v)return
   if(!v.used){this.put(v.t);this.picks=this.words.after(v.t);this.bar();return}
   this.buf.splice(0,v.used)
   const f=this.field,from=this.from
   this.put(v.t,from,from+this.shown);this.from=from+v.t.length;this.shown=0
   if(this.buf.length)this.inline();else{this.from=null;this.picks=this.words.after(f.value.slice(0,f.selectionStart))}
   this.bar()
 }
 type(k){
   this.menu.hidden=true;this.check()
   if(k==='123'){if(this.page==='num'||this.page==='sym')this.page=this.last??'zh';else{if(this.buf.length)this.take(0);this.settle();this.last=this.page;this.page='num'}this.picks=[];return this.paint()}
   if(k==='globe'){if(this.buf.length)this.take(0);this.settle();this.page=this.last=this.page==='zh'?'en':'zh';this.picks=[];return this.paint()}
   if(k==='⇧'){this.shift=this.shift?0:1;return this.paint()}
   if(k==='⇄'){this.page=this.page==='num'?'sym':'num';return this.paint()}
   if(k==='space'){if(this.zh&&this.buf.length)return this.take(0);this.picks=[];this.put(' ');return this.bar()}
   if(k==='enter')return this.enter()
   if(!this.zh){this.put(this.shift?k.toUpperCase():k);if(this.shift){this.shift=0;this.paint()}return}
   const n=part(k);let s=this.buf.at(-1)
   if(n===3){if(!s)return;s[3]=k}
   else{
     if(!s||s[3]||s.slice(n,3).some(Boolean))this.buf.push(s=['','','',''])
     s[n]=k
   }
   if(this.buf.length>12)this.take(0)
   this.bar();this.inline()
 }
 /** While a word is still in symbols: the word it would become. */
 guess(text){return this.buf.length&&this.picks[0]?text.replace(this.raw,this.picks[0].t):text}
 erase(){
   this.check()
   if(this.buf.length){
     const s=this.buf.at(-1);for(let i=3;i>=0;i--)if(s[i]){s[i]='';break}
     if(!s.some(Boolean))this.buf.pop()
     if(!this.buf.length)this.picks=[]
     this.bar();return this.inline()
   }
   const f=this.field;if(!f)return
   if(f.type==='number'){f.value=f.value.slice(0,-1);f.dispatchEvent(new Event('input',{bubbles:true}));return}
   const a=f.selectionStart,b=f.selectionEnd
   if(a===b&&!a)return
   const cut=a===b?a-([...f.value.slice(0,a)].at(-1)?.length??1):a
   this.put('',cut,b);this.picks=[];this.bar()
 }
 enter(){
   if(this.buf.length)return this.take(0)
   const f=this.field;if(!f)return
   if(f.tagName==='TEXTAREA'){this.put('\n');return}
   if(f.form)f.form.requestSubmit?.();else f.dispatchEvent(new Event('change',{bubbles:true}))
   if(f.enterKeyHint!=='send'&&f.isConnected&&!f.dataset.stay)f.blur()
 }
 // --- 拷貝 and 貼上 ---
 offer(f,x,y=this.heldY??0){
   this.heldY=y
   if(document.activeElement!==f)f.focus({preventScroll:true})
   const some=f.value.length>0,part=f.selectionStart!==f.selectionEnd
   const items=[part&&['cut','剪下'],part&&['copy','拷貝'],(this.p.clip||navigator.clipboard?.readText)&&['paste','貼上'],some&&!(f.selectionStart===0&&f.selectionEnd===f.value.length)&&['all','全選']].filter(Boolean)
   if(!items.length)return
   this.menu.innerHTML=items.map(([k,t])=>'<button type="button" data-edit="'+k+'">'+t+'</button>').join('')
   this.menu.hidden=false
   const {sys}=this.p,r=sys.rectOf(f),S=sys.S,w=this.menu.offsetWidth*S,d=$('display').getBoundingClientRect()
   let line=r.y-r.h/2,tall=r.h
   if(f.tagName==='TEXTAREA'){
     // Above the line that was held, or the last line when the finger was below the text.
     const css=getComputedStyle(f),pen=(this.pen??=document.createElement('canvas').getContext('2d')),k=r.h/f.offsetHeight
     pen.font=css.font;tall=parseFloat(css.lineHeight)*k
     const rows=f.value.split('\n').reduce((n,s)=>n+Math.max(1,Math.ceil(pen.measureText(s).width/f.clientWidth)),0)
     line+=(parseFloat(css.paddingTop)-f.scrollTop)*k
     line+=clamp(Math.floor((y-d.top-line)/tall),0,rows-1)*tall
   }
   this.menu.style.left=clamp(x-d.left-w/2,8*S,sys.W-w-8*S)+'px'
   this.menu.style.top=(line-50*S<50*S?line+tall+8*S:line-50*S)+'px'
 }
 copy(text){this.p.clip=text;navigator.clipboard?.writeText(text).catch(()=>{})}
 async edit(k){
   const f=this.field??document.activeElement;this.menu.hidden=true
   if(!f?.setRangeText)return
   if(k==='all'){f.select();setTimeout(()=>this.offer(f,innerWidth/2),20);return}
   const text=f.value.slice(f.selectionStart,f.selectionEnd)
   if(k==='copy'||k==='cut'){this.copy(text);if(k==='cut')this.put('');return}
   let t=this.p.clip
   if(!t)try{t=await navigator.clipboard.readText()}catch{t=''}
   if(t)this.put(t)
 }
}
