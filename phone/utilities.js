import {btn,action,glyph,nav,esc,scroll} from './phone-ui.js'
import {icon} from './icons.js'
import {symbols,appIcon,owner} from './launcher.js'
import {Pan} from './fingers.js'
import {Move} from './motion.js'
import {songs} from './songs.js'
// The phone's own small apps: 時鐘, 行事曆, 指南針, 備忘錄, 提醒事項, 設定, 訊息 and 搜尋. (2026-12-22) Each opens on the thing
// itself, + is where you expect it, a row is deleted by pulling it aside, and what you set really goes off.
// The station's game clock (自動, 營運中 or 收班後), else the device clock.
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const taipeiTime=()=>new Date(clockNow()+28800000).toISOString().slice(11,16)
const localDate=()=>new Date(clockNow()+28800000)
const dayKey=d=>d.toISOString().slice(0,10)
const pad=n=>String(n).padStart(2,'0'),days='日一二三四五六'
const $=s=>document.querySelector(s)
const time=(ms,seconds=false)=>{
 const n=Math.floor(Math.max(0,ms)/1000)
 return (seconds?pad(Math.floor(n/3600))+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60)+(seconds?'':'.'+pad(Math.floor(ms%1000/10)))
}
const world=[['東京','Asia/Tokyo'],['台北','Asia/Taipei'],['倫敦','Europe/London'],['紐約','America/New_York'],['洛杉磯','America/Los_Angeles']]
const titles=['世界時鐘','鬧鐘','碼錶','計時器']
const bar=(items,at)=>'<footer class="tabBar">'+items.map(([id,g,t],i)=>btn(id,glyph(g,25)+'<small>'+t+'</small>',i===at?'active':'')).join('')+'</footer>'
/** Two turning wheels, as in 鬧鐘 and 計時器. */
const wheels=(list)=>'<div class="wheels">'+list.map(([id,n,at,unit])=>'<div class="wheel scroll" data-snap="40" data-wheel="'+id+'" data-at="'+at+'">'+Array.from({length:n},(_,i)=>'<b>'+(unit?i:pad(i))+'</b>').join('')+'</div>'+(unit?'<span>'+unit+'</span>':'')).join('')+'</div>'

// 農曆 and the days people here go by.
const lunar=new Intl.DateTimeFormat('en-u-ca-chinese',{timeZone:'UTC',month:'numeric',day:'numeric'})
const digits='初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十'.split(' ')
const months='正月 二月 三月 四月 五月 六月 七月 八月 九月 十月 十一月 十二月'.split(' ')
const solar={'1-1':'元旦','2-28':'和平紀念日','4-4':'兒童節','5-1':'勞動節','9-28':'教師節','10-10':'國慶日','10-25':'光復節','12-25':'行憲紀念日'}
const moon={'1-1':'春節','1-15':'元宵節','5-5':'端午節','7-7':'七夕','7-15':'中元節','8-15':'中秋節','9-9':'重陽節'}
const solstice={2025:21,2026:22,2027:22,2028:21,2029:21,2030:22}
function moonDay(d){
 try{
   const v=Object.fromEntries(lunar.formatToParts(d).map(p=>[p.type,p.value])),m=parseInt(v.month),day=parseInt(v.day)
   return {m,day,leap:/bis/.test(v.month),text:day===1?(/bis/.test(v.month)?'閏':'')+months[m-1]:digits[day-1]}
 }catch{return {text:''}}
}
function festival(d){
 const m=d.getUTCMonth()+1,day=d.getUTCDate(),l=moonDay(d)
 if(m===12&&day===(solstice[d.getUTCFullYear()]??22))return '冬至'
 const next=moonDay(new Date(+d+864e5))
 if(next.m===1&&next.day===1)return '除夕'
 return solar[m+'-'+day]??(l.leap?'':moon[l.m+'-'+l.day])??''
}

const compass='<div class="dial"><div id="needle"><svg viewBox="0 0 320 320">'+Array.from({length:180},(_,i)=>'<path transform="rotate('+i*2+' 160 160)" d="M160 26v'+(i%15?10:19)+'" stroke="'+(i%15?'#999':'white')+'" stroke-width="1.6"/>').join('')+
 '<path fill="#f33" d="M160 9l-6 12h12Z"/>'+Array.from({length:12},(_,i)=>'<text transform="rotate('+i*30+' 160 160)" x="160" y="63" text-anchor="middle" font-size="14" fill="white">'+i*30+'</text>').join('')+
 Array.from('北東南西',(c,i)=>'<text transform="rotate('+i*90+' 160 160)" x="160" y="90" text-anchor="middle" font-size="23" fill="white">'+c+'</text>').join('')+'</svg></div><i></i></div>'
const row=(id,color,pic,title,info,end)=>btn(id,'<i style="background:'+color+'">'+pic+'</i><b>'+title+'</b><span>'+(info??'')+'</span>'+(end??glyph('ChevronRight',15)),'pref')
const toggle=on=>'<u class="switch '+(on?'on':'')+'" role="switch" aria-checked="'+!!on+'"></u>'

// Kept on this browser when it allows it; otherwise for as long as the page is open.
function read(key,initial){
 try{return JSON.parse(localStorage.getItem('ride.'+key))??initial}catch{return initial}
}
function save(key,data){try{localStorage.setItem('ride.'+key,JSON.stringify(data))}catch{}}
const list=v=>Array.isArray(v)?v:[]
export class Utilities {
 constructor(phone){
   this.phone=phone
   this.tab=0;this.elapsed=0;this.minutes=5;this.laps=[]
   this.month=0;this.date=localDate().getUTCDate()
   this.notes=list(read('notes',null)).filter(v=>typeof v?.text==='string').slice(0,30)
   const old=String(read('memo','')||'');if(!this.notes.length)this.notes=[{text:old,at:Date.now()}]
   this.note=0
   this.tasks=list(read('tasks',[])).filter(v=>typeof v?.text==='string').slice(-40)
   this.alarms=list(read('alarms',null)??[{t:'05:00',label:'首班車',on:false},{t:'18:00',label:'下班',on:false}]).filter(v=>/^\d\d:\d\d$/.test(v?.t)).slice(0,12)
   this.events=list(read('events',[])).filter(v=>/^\d{4}-\d\d-\d\d$/.test(v?.day)&&typeof v.text==='string').slice(-60)
   this.unread=0
   this.thread=[{at:clockNow()-36e5,text:'這裡是台北車站。開放進站和收班的時候，會在這裡通知你。'}]
   phone.app.addEventListener('input',e=>{
     const field=e.target
     const n=field.id==='notes'&&this.notes[this.note];if(n){n.text=field.value;n.at=Date.now();save('notes',this.notes)}
     if(field.id==='lookup')this.found(field.value)
   })
   phone.app.addEventListener('submit',e=>{
     if(!['todo','compose'].includes(e.target.id))return
     e.preventDefault()
     this.submit(e.target)
   })
 }
 get memo(){return this.notes[this.note]?.text??this.notes[0]?.text??''}
 submit(form){
   const field=form.querySelector('input'),text=field.value.trim()
   if(!text)return
   field.value=''
   if(form.id==='todo'){
     this.tasks.push({text,done:false})
     this.tasks=this.tasks.slice(-40)
     save('tasks',this.tasks);this.render()
   }else this.ask(text)
 }
 // --- 訊息: the station says when it opens and closes, and answers what is always the same (2026-12-30, David: in place of the bus app, with its times and fares). ---
 receive(text,old=false){
   const {phone:p}=this
   this.thread.push({at:clockNow(),text});this.thread=this.thread.slice(-40)
   if(p.open&&p.page==='messages'&&!p.asleep){this.render();return}
   if(old)return
   this.unread++;p.news?.post({app:'messages',key:'station',title:'台北車站',text,open:()=>p.show('messages')})
 }
 ask(text){
   const {phone:p}=this
   this.thread.push({at:clockNow(),text,mine:true});this.typing=true
   if(p.page==='messages')this.render()
   setTimeout(()=>{this.typing=false;this.receive(this.answer(text))},700+Math.random()*700)
 }
 answer(text){
   const q=text.replaceAll('臺','台').replace(/\s/g,''),c=window.bl12Clock,all=c?.shared?'線上整晚都有車。':''
   if(/末班|幾點關|收班/.test(q))return all||'末班車 00:49，往頂埔和往南港展覽館都是。00:50 收班。'
   if(/首班|第一班|幾點開/.test(q))return c?.shared?all:'首班車 06:00，往頂埔和往南港展覽館都是。05:50 開放進站。'
   if(/下一?班|幾分|多久|車/.test(q))return this.phone.t.parked?'已收班，首班車 06:00。':'下一班車還有幾分鐘，請看月台上方的顯示器。'
   if(/謝|感恩/.test(q))return '不客氣，路上小心。'
   if(/^(嗨|你好|哈囉|早安|晚安|hi|hello)/i.test(q))return '你好，這裡是台北車站。'
   return '這個要問服務台，可以用「電話」打過去。這裡能查首班車和末班車。'
 }
 // --- Screens ---
 clock(){
   const {tab}=this
   let html='',right=''
   if(!tab)html=world.map(([name],i)=>'<div class="city"><span><small id="offset'+i+'"></small>'+name+'</span><b id="city'+i+'"></b></div>').join('')
   if(tab===1){
     right=action('newalarm','Plus','新增鬧鐘')
     html=this.alarms.map((a,i)=>'<div class="city alarm'+(a.on?' on':'')+'" data-swipe="dropalarm'+i+'">'+btn('editalarm'+i,'<b>'+a.t+'</b><small>'+esc(a.label||'鬧鐘')+'</small>','')+btn('bell'+i,toggle(a.on),'flip',a.t+(a.on?'，關閉':'，開啟'))+'</div>').join('')||'<p class="none">沒有鬧鐘</p>'
   }
   if(tab===2)html='<div id="stopTime"></div><div class="timers">'+btn('lap',this.started||!this.elapsed?'分圈':'重置','lap'+(this.started||this.elapsed?'':' off'))+btn('watch',this.started?'停止':'開始',this.started?'stop':'start')+'</div>'+this.laps.map((n,i)=>'<p class="laprow">第 '+(this.laps.length-i)+' 圈 <b>'+time(n)+'</b></p>').join('')
   if(tab===3){
     const total=this.minutes*60
     html=(this.deadline?'<div class="countdown"><svg viewBox="0 0 280 280"><circle cx="140" cy="140" r="130"/><circle id="arc" cx="140" cy="140" r="130" pathLength="100"/></svg><div id="timerLeft"></div></div>':wheels([['m',181,Math.floor(this.minutes),'分'],['s',60,Math.round(total%60),'秒']]))+
       '<div class="timers">'+btn('timer0','取消','lap'+(this.deadline?'':' off'))+btn('timer',this.deadline?'停止':'開始',this.deadline?'stop':'start')+'</div>'
   }
   return '<nav><i></i><b></b>'+(right||'<i></i>')+'</nav>'+scroll('<h1>'+titles[tab]+'</h1>'+html,'clockBody')+bar(titles.map((t,i)=>['time'+i,['Globe','AlarmClock','TimerReset','Timer'][i],t]),tab)
 }
 calendar(d){
   const month=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+this.month,1)),y=month.getUTCFullYear(),m=month.getUTCMonth()
   const total=new Date(Date.UTC(y,m+1,0)).getUTCDate(),date=Math.min(this.date,total)
   const at=n=>new Date(Date.UTC(y,m,n)),has=n=>this.events.some(e=>e.day===dayKey(at(n)))
   const cells=Array.from({length:total},(_,j)=>{const f=festival(at(j+1));return btn('day'+(j+1),'<b>'+(j+1)+'</b><small>'+(f||moonDay(at(j+1)).text)+'</small>',(date===j+1?'sel ':'')+(this.month===0&&j+1===d.getUTCDate()?'today ':'')+(f?'fest ':'')+(has(j+1)?'has':''))}).join('')
   const day=at(date),f=festival(day),l=moonDay(day),mine=this.events.map((e,i)=>[e,i]).filter(([e])=>e.day===dayKey(day)).sort((a,b)=>a[0].t.localeCompare(b[0].t))
   return '<nav>'+btn('today','今天','plain')+'<b></b>'+action('newevent','Plus','新增行程')+'</nav>'+
     '<div class="month"><h1>'+(m+1)+'月<small>'+y+'</small></h1>'+action('prev','ChevronLeft','上個月')+action('next','ChevronRight','下個月')+'</div>'+
     '<div class="weekdays">'+Array.from(days,c=>'<small>'+c+'</small>').join('')+'</div><div class="days">'+'<i></i>'.repeat(month.getUTCDay())+cells+'</div>'+
     scroll('<p>'+(m+1)+'月'+date+'日　星期'+days[day.getUTCDay()]+'<small>農曆'+months[l.m-1]+digits[l.day-1]+'</small></p>'+(f?'<div class="event fest"><b>'+f+'</b><small>整天</small></div>':'')+mine.map(([e,i])=>'<div class="event" data-swipe="dropevent'+i+'"><b>'+esc(e.text)+'</b><small>'+e.t+'</small></div>').join('')+(f||mine.length?'':'<p class="none">沒有行程</p>'),'calBody')
 }
 /** The date widget on the home screen. */
 dayCard(d){
   const f=festival(d),l=moonDay(d),next=this.events.find(e=>e.day===dayKey(d)&&e.t>=taipeiTime())
   return '<strong>'+(d.getUTCMonth()+1)+'月　星期'+days[d.getUTCDay()]+'</strong><b>'+d.getUTCDate()+'</b><i>'+(f||'農曆'+(l.text??''))+'</i><small>'+(next?next.t+' '+esc(next.text):'今天沒有行程')+'</small>'
 }
 page(id){
   const {phone:p}=this,d=localDate()
   switch(id){
     case 'clock':return this.clock()
     case 'calendar':return this.calendar(d)
     case 'bearing':return compass+'<div id="angle"></div><div id="coord"></div><small>台北市中正區</small>'
     case 'notes':{
       if(this.note<0)return '<nav><i></i><b></b>'+action('newnote','pencil','新增備忘錄')+'</nav>'+scroll('<h1>備忘錄</h1><div class="prefs">'+(this.notes.map((n,i)=>{const [a,...b]=n.text.trim().split('\n');return btn('note'+i,'<span><b>'+esc(a||'新增備忘錄')+'</b><small>'+this.when(n.at)+'　'+esc(b.join(' ')||'沒有其他文字')+'</small></span>','noteRow').replace('<button','<button data-swipe="dropnote'+i+'"')}).join('')||'<p class="none">沒有備忘錄</p>')+'</div>','settingsBody')
       const n=this.notes[this.note]
       return '<nav>'+btn('back',glyph('ChevronLeft'),'round','備忘錄')+'<b></b>'+btn('done','完成','plain')+'</nav><small>'+this.when(n.at,true)+'</small><textarea id="notes" aria-label="備忘錄" spellcheck="false">'+esc(n.text)+'</textarea><footer>'+action('append','CalendarDays','插入日期')+action('insert','pin','插入站名')+action('copy','copy','拷貝')+action('newnote','pencil','新增備忘錄')+'</footer>'
     }
     case 'tasks':return '<nav><i></i><b></b><i></i></nav>'+scroll('<h1>提醒事項 <span>'+this.tasks.filter(r=>!r.done).length+'</span></h1>'+(this.tasks.map((r,i)=>btn('task'+i,'<i>'+(r.done?icon('check',14):'')+'</i><span>'+esc(r.text)+'</span>','task '+(r.done?'done':'')).replace('<button','<button data-swipe="droptask'+i+'"')).join('')||'<p class="none">沒有提醒事項</p>'),'tasks')+'<form id="todo">'+btn('send',glyph('Plus'),'round','新增')+'<input maxlength="100" enterkeyhint="done" data-stay placeholder="新增提醒事項" aria-label="新增提醒事項"></form>'
     case 'settings':{
       const n=Math.round(p.status?.charge??80),q=window.bl12Quality
       return '<nav><i></i><b></b><i></i></nav>'+scroll('<h1>設定</h1><div class="prefs">'+row('silent','#e0574a',icon('silent',19),'靜音模式','',toggle(p.silent))+row('steady','#2f6fd6',icon('tune',19),'減少動態效果','',toggle(p.a.steady))+'</div>'+
         '<div class="prefs">'+row('wallpaper','#2a9d8f',icon('image',19),'桌布')+'<div class="pref"><i style="background:#34a853">'+icon('battery',19)+'</i><b>電池</b><span id="charge">'+n+'%</span></div></div>'+
         '<h2>遊戲</h2><div class="prefs">'+row('quality','#7a4fc0',glyph('Eye',19),'畫質',q?.choice==='auto'?'自動 · 現在是'+q.name:q?.name)+row('clean','#c2553f',glyph('Hush',19),'消音版','',toggle(window.bl12Clean?.on))+'</div>','settingsBody')
     }
     case 'wallpaper':{
       const now=p.wall
       return '<nav>'+btn('back',glyph('ChevronLeft'),'round','設定')+'<b>桌布</b><i></i></nav>'+scroll('<div class="walls">'+p.album.map((s,i)=>'<button type="button" data-do="wall'+i+'" class="'+(now.includes(s.src.slice(-60))?'on':'')+'" aria-label="'+esc(s.caption)+'"><img src="'+s.src+'" alt=""'+(s.at?' style="object-position:'+s.at+'"':'')+'>'+icon('check',16)+'</button>').join('')+'</div>','settingsBody')
     }
     case 'messages':{
       let last=0
       return '<nav><i></i><b><i class="callFace" style="background:#2f6fd6">'+icon('train',21)+'</i>台北車站</b><i></i></nav>'+scroll(this.thread.map(m=>{const gap=m.at-last>9e5;last=m.at;return (gap?'<small>'+this.when(m.at)+'</small>':'')+'<p class="'+(m.mine?'out':'')+'" data-hold="text">'+esc(m.text)+'</p>'}).join('')+(this.typing?'<p class="typing"><i></i><i></i><i></i></p>':''),'conversation')+
         '<div class="chips">'+['首班車','末班車','下一班車'].map(t=>btn('ask-'+t,t)).join('')+'</div><form id="compose"><input maxlength="120" enterkeyhint="send" data-stay aria-label="訊息" placeholder="訊息">'+btn('send',glyph('ArrowUp',20),'send','傳送')+'</form>'
     }
     case 'lookup':return '<div class="results scroll"></div><label class="lookField">'+icon('search',18)+'<input id="lookup" type="search" autocomplete="off" enterkeyhint="search" placeholder="搜尋" aria-label="搜尋"></label>'
   }
 }
 when(at,full){
   const d=new Date(at+28800000),now=localDate(),t=d.toISOString().slice(11,16)
   if(full)return d.getUTCFullYear()+'年'+(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日　'+t
   return dayKey(d)===dayKey(now)?'今天 '+t:(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'
 }
 /** 搜尋: apps, what is in some of them, and your notes. */
 found(text=''){
   const box=$('.results');if(!box)return
   // (2026-12-30: by sound as well, keys.js; and the size of letters says nothing: YBSG.)
   const {keys}=this.phone,is=keys.words.finder(text),q=text.trim().toLowerCase()
   const app=([name,key])=>'<button type="button" class="result app" data-do="'+key+'">'+appIcon(key)+'<span>'+name+'</span></button>'
   if(!q){box.innerHTML='<h2>建議</h2><div class="apps">'+symbols.slice(0,8).map(app).join('')+'</div>';return}
   // Words people use for a page inside an app.
   const also={clock:'鬧鐘 計時器 碼錶 世界時鐘',food:'外送 點餐 早餐 飲料 宵夜',browser:'網頁',cui:'發文',settings:'桌布 靜音 電池 畫質 消音 髒話',photos:'圖片',hours:'時間 時段 白天 晚上 營運 收班 自動 首班車 末班車',messages:'首班車 末班車 通知',me:'角色 人物 變裝 阿嬤 阿公 阿伯 女生 男生'}
   const dishes=this.phone.food.dishes?.(is).slice(0,6)??[],tunes=songs.map(([name,,img],i)=>({name,img,i})).filter(s=>is(s.name)).slice(0,4)
   const apps=symbols.filter(([n,key])=>is(n)||q.length>1&&(also[key]?.split(' ').some(is)||key==='food'&&dishes.length))
   const notes=this.notes.map((n,i)=>[n,i]).filter(([n])=>is(n.text)).slice(0,3)
   const row=(does,face,name,more='')=>'<button type="button" class="result pref" data-do="'+does+'">'+face+'<b>'+esc(name)+'</b><span>'+more+'</span></button>'
   box.innerHTML=(apps.length?'<div class="apps">'+apps.map(app).join('')+'</div>':'')+
     (dishes.length?'<h2>快到了</h2><div class="prefs">'+dishes.map(d=>row('dish-'+d.go,'<img src="'+d.img+'" alt="">',d.name,d.what)).join('')+'</div>':'')+
     (tunes.length?'<h2>音樂</h2><div class="prefs">'+tunes.map(s=>row('tune-'+s.i,'<img src="'+s.img+'" alt="">',s.name)).join('')+'</div>':'')+
     (notes.length?'<h2>備忘錄</h2><div class="prefs">'+notes.map(([n,i])=>'<button type="button" class="result pref" data-do="note'+i+'">'+appIcon('notes')+'<b>'+esc(n.text.trim().split('\n')[0])+'</b><span></span></button>').join('')+'</div>':'')||
     '<p class="none">找不到「'+esc(keys.guess(text).trim())+'」</p>'
 }
 render(){
   const p=this.phone,id=p.page
   if(id==='notes'&&this.note>=0&&!p.sys.trail.length&&p.sys.entry){
     // Straight into the note you were writing, with the list behind it.
     const at=this.note
     p.sys.deep(()=>{this.note=-1;this.draw(id)},()=>{this.note=at;this.draw(id)},()=>this.list())
     return true
   }
   return this.draw(id)
 }
 draw(id){
   const p=this.phone,html=this.page(id)
   if(!html)return false
   const old=p.app.querySelector('.scroll')?.scrollTop,same=p.app.firstElementChild?.classList.contains(id),field=p.app.querySelector('#compose input'),typing=field&&document.activeElement===field,draft=field?.value
   p.app.innerHTML='<div class="stack ios '+id+(['clock','bearing'].includes(id)?' ink':id==='lookup'?'':' paper')+(id==='notes'&&this.note<0?' notesList':'')+'">'+html+'</div>'
   if(id==='messages'){
     this.unread=0;p.badges?.()
     const box=p.app.querySelector('.conversation'),input=p.app.querySelector('#compose input')
     if(draft)input.value=draft
     if(typing)input.focus({preventScroll:true})
     box.scrollTop=box.scrollHeight
   }else if(same&&old)p.app.querySelector('.scroll').scrollTop=old
   if(id==='lookup'){this.found();p.app.querySelector('#lookup').focus({preventScroll:true})}
   if(id==='bearing')this.compass(true)
   for(const w of p.app.querySelectorAll('.wheel'))this.spin(w)
   this.tick(true)
   return true
 }
 spin(w){
   w.scrollTop=+w.dataset.at*40
   w.addEventListener('scroll',()=>{if(w.dataset.wheel==='m'||w.dataset.wheel==='s')this.minutes=this.dialed(w.parentElement)||this.minutes},{passive:true})
   w.addEventListener('wheel',e=>{e.preventDefault();Pan.of(w,'y').snapTo(Math.round(w.scrollTop/40+Math.sign(e.deltaY))*40)},{passive:false})
 }
 dialed(box){const [m,s]=[...box.querySelectorAll('.wheel')].map(v=>Math.round(v.scrollTop/40));return m+(s||0)/60}
 list(){this.phone.sys.pop(()=>{if(!this.notes[this.note]?.text.trim()&&this.notes.length>1){this.notes.splice(this.note,1);save('notes',this.notes)}this.note=-1;this.draw('notes')})}
 openNote(i){this.phone.sys.push(()=>{this.note=i;this.draw('notes')},()=>this.list())}
 open(tab){this.tab=tab;this.render()}
 /** 新增鬧鐘 and 新增行程: a title and a time. */
 sheet(title,{t,label,hint},done){
   const p=this.phone,[h,m]=t.split(':').map(Number),s=document.createElement('section')
   s.className='formSheet s393'
   s.innerHTML='<div><nav>'+btn('','取消','plain cancel')+'<b>'+title+'</b>'+btn('','儲存','plain save')+'</nav>'+wheels([['h',24,h],['n',60,m]])+'<label class="line"><input maxlength="40" enterkeyhint="done" placeholder="'+hint+'" value="'+esc(label)+'" aria-label="'+hint+'"></label></div>'
   for(const b of s.querySelectorAll('[data-do]'))b.removeAttribute('data-do')
   const sheet=p.sys.sheet(s)
   for(const w of s.querySelectorAll('.wheel'))this.spin(w)
   s.querySelector('.cancel').onclick=e=>{e.stopPropagation();sheet.close()}
   s.querySelector('.save').onclick=e=>{
     e.stopPropagation()
     const [hh,mm]=[...s.querySelectorAll('.wheel')].map(v=>Math.round(v.scrollTop/40))
     document.activeElement?.blur();done(pad(hh)+':'+pad(mm),s.querySelector('input').value.trim());sheet.close()
   }
 }
 redraw(){
   // Under an open sheet, which stays where it is.
   const {app}=this.phone,over=[...app.children].filter(v=>v.matches('.scrim'))
   this.render();app.append(...over)
 }
 tap(k,el){
   const p=this.phone,now=Date.now()
   if(k==='send'){const form=el?.closest('form')??p.app.querySelector('form');if(form)this.submit(form);return true}
   if(k.startsWith('ask-')){this.ask(k.slice(4));return true}
   if(k==='done'){document.activeElement?.blur();return true}
   if(k==='copy'){p.keys.copy(this.memo);p.toast('已拷貝');return true}
   if(/^wall\d/.test(k)){p.photoIndex=+k.slice(4);p.action('paper');this.draw('wallpaper');return true}
   if(k==='append'||k==='insert'){
     const field=$('#notes')
     if(!field)return false
     const value=k==='append'?localDate().toISOString().slice(0,10):p.t.r[2]+'　'+p.t.stop.stopName
     field.setRangeText((field.value?'　':'')+value,field.selectionStart,field.selectionEnd,'end')
     field.dispatchEvent(new Event('input',{bubbles:true}))
     return true
   }
   if(/^note\d/.test(k)){const i=+k.slice(4);if(p.page==='notes')this.openNote(i);else{this.note=i;p.show('notes')}return true}
   if(k==='newnote'){
     if(this.note>=0){const n=this.notes[this.note];if(!n.text.trim()){$('#notes')?.focus();return true}}
     this.notes.unshift({text:'',at:now});this.notes=this.notes.slice(0,30);save('notes',this.notes)
     if(this.note>=0){this.note=0;this.draw('notes')}else this.openNote(0)
     $('#notes')?.focus();return true
   }
   if(/^dropnote/.test(k)){this.notes.splice(+k.slice(8),1);save('notes',this.notes)}
   else if(/^droptask/.test(k)){this.tasks.splice(+k.slice(8),1);save('tasks',this.tasks)}
   else if(/^dropalarm/.test(k)){this.alarms.splice(+k.slice(9),1);save('alarms',this.alarms)}
   else if(/^dropevent/.test(k)){this.events.splice(+k.slice(9),1);save('events',this.events);p.date=null}
   else if(k==='today'||k==='next'||k==='prev'){
     this.month=k==='today'?0:this.month+(k==='prev'?-1:1)
     this.date=this.month===0?localDate().getUTCDate():1
   }else if(/^day\d/.test(k))this.date=+k.slice(3)
   else if(/^time\d/.test(k))this.tab=+k.slice(4)
   else if(/^bell\d/.test(k)){const a=this.alarms[+k.slice(4)];a.on=!a.on;a.rang=0;save('alarms',this.alarms)}
   else if(k==='newalarm'||/^editalarm/.test(k)){
     const i=k==='newalarm'?-1:+k.slice(9),a=this.alarms[i]
     this.sheet(a?'編輯鬧鐘':'新增鬧鐘',{t:a?.t??taipeiTime(),label:a?.label??'',hint:'標籤'},(t,label)=>{
       const v={t,label,on:true};if(a)this.alarms[i]=v;else this.alarms.push(v)
       this.alarms.sort((x,y)=>x.t.localeCompare(y.t));save('alarms',this.alarms);this.redraw()
     });return true
   }else if(k==='newevent'){
     const d=localDate(),day=dayKey(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+this.month,this.date)))
     this.sheet('新增行程',{t:taipeiTime(),label:'',hint:'標題'},(t,text)=>{
       this.events.push({day,t,text:text||'行程'});save('events',this.events);p.date=null;this.redraw()
     });return true
   }else if(k==='watch'){if(this.started){this.elapsed+=now-this.started;this.started=0}else this.started=now}
   else if(k==='lap'){if(this.started)this.laps.unshift(this.elapsed+now-this.started);else{this.laps=[];this.elapsed=0}}
   else if(k==='timer0'){if(!this.deadline)return true;this.deadline=0}
   else if(k==='timer'){
     if(this.deadline)this.deadline=0
     else{const box=$('.clock .wheels');if(box)this.minutes=this.dialed(box);this.minutes=Math.min(180,Math.max(1/60,this.minutes||1));this.deadline=now+this.minutes*60000}
   }else if(/^task\d/.test(k)){
     const r=this.tasks[+k.slice(4)];r.done=!r.done;save('tasks',this.tasks)
   }else return false
   this.render()
   return true
 }
 timer(){if(this.phone.page==='clock'&&this.tab===3)this.render()}
 /** Sideways over the month: the one before or after comes along. */
 months(){
   const box=$('.days');if(!box)return null
   const W=this.phone.sys.W,S=this.phone.sys.S,m=new Move({x:0},at=>{box.style.translate=(at.x/S).toFixed(1)+'px 0';box.style.opacity=(1-Math.min(.75,Math.abs(at.x)/W)).toFixed(2)})
   return {
     move:dx=>m.set({x:dx}),
     end:vx=>{
       const d=m.at.x+vx*160<-W*.3?1:m.at.x+vx*160>W*.3?-1:0
       m.push({x:vx*1000}).go({x:-d*W},{response:.26},()=>{
         if(!d)return
         this.tap(d>0?'next':'prev')
         const next=$('.days');if(!next)return
         const n=new Move({x:d*W*.4},at=>{next.style.translate=(at.x/S).toFixed(1)+'px 0';next.style.opacity=(1-Math.min(.75,Math.abs(at.x)/W)).toFixed(2)})
         n.set({x:d*W*.4}).go({x:0},{response:.3})
       })
     },
     cancel:()=>m.go({x:0})
   }
 }
 compass(force=false){
   const degrees=(Math.round(this.phone.a.heading())%360+360)%360
   if(!force&&this.degrees===degrees||!$('#needle'))return
   this.degrees=degrees
   $('#needle').style.transform='rotate('+(-degrees)+'deg)'
   $('#angle').textContent=degrees+'° '+['北','東北','東','東南','南','西南','西','西北'][Math.round(degrees/45)%8]
 }
 tick(force=false){
   const p=this.phone,t=p.t,now=Date.now(),page=p.page
   const ring=(title,text,key)=>{p.news.post({app:'clock',key,title,text,sound:()=>{},open:()=>p.show('clock')});p.a.sound.play('alarm')}
   if(this.deadline&&now>=this.deadline){
     this.deadline=0;ring('計時器','時間到了','timer')
     if(page==='clock'&&this.tab===3)this.render()
   }
   const hhmm=taipeiTime(),today=dayKey(localDate())
   if(this.checked!==hhmm){
     this.checked=hhmm
     for(const a of this.alarms)if(a.on&&a.t===hhmm){a.on=false;save('alarms',this.alarms);ring('鬧鐘',a.t+'　'+(a.label||'鬧鐘'),'alarm');if(page==='clock'&&this.tab===1)this.render()}
     for(const e of this.events)if(e.day===today&&e.t===hhmm)p.news.post({app:'calendar',title:e.text,text:'現在　'+e.t,open:()=>p.show('calendar')})
   }
   if(!p.open&&!force)return
   if(page==='bearing'&&$('#coord')){
     const [lon,lat]=t.coord
     $('#coord').textContent=lat.toFixed(4)+'° N　'+lon.toFixed(4)+'° E'
   }
   if(page==='settings'&&$('#charge')&&p.status)$('#charge').textContent=Math.round(p.status.charge)+'%'
   if(page!=='clock')return
   if($('#stopTime')){this.watch();if(this.started&&!this.run){this.run=setInterval(()=>{if(!this.started||p.page!=='clock'||!p.open||!$('#stopTime')){clearInterval(this.run);this.run=0}else this.watch()},47)}}
   if($('#timerLeft')){const left=this.deadline-now;$('#timerLeft').textContent=time(left+999,left>=36e5).replace(/\.\d+$/,'');$('#arc').style.strokeDasharray=Math.max(.01,left/(this.minutes*600))+' 100'}
   if(!this.tab&&(force||this.minute!==hhmm)){
     this.minute=hhmm
     const game=clockNow(),here=8
     world.forEach(([,timeZone],i)=>{
       const parts=new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',day:'numeric',hourCycle:'h23',timeZoneName:'shortOffset'}).formatToParts(game)
       const read=k=>parts.find(p=>p.type===k)?.value,off=parseFloat((read('timeZoneName')||'').replace('GMT','').replace('−','-')||0),d=off-here,away=+read('day')-localDate().getUTCDate()
       if(!$('#city'+i))return
       $('#city'+i).textContent=read('hour')+':'+read('minute')
       $('#offset'+i).textContent=(away===0?'今天':away===1||away<-20?'明天':'昨天')+(d?'　'+(d>0?'+':'−')+Math.abs(d)+' 小時':'')
     })
   }
 }
 watch(){const el=$('#stopTime');if(el)el.textContent=time(this.elapsed+(this.started?Date.now()-this.started:0))}
}
