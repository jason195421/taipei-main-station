import {cameraRoll} from './album.js'
import {Slides} from './slides.js'
import {fingers,Pan} from './fingers.js'
import {Move,calmBy,calm,clamp,rubber} from './motion.js'
import {System} from './system.js'
import {Status} from './status.js'
import {News} from './news.js'
import {Cover} from './cover.js'
import {Keys} from './keys.js'
import {Calls} from './calls.js'
import {Gallery} from './gallery.js'
import {Glass} from './glass.js'
import {ControlCenter} from './control-center.js'
import {HandsetBrowser} from './browser.js'
import {Utilities} from './utilities.js'
import {glyph} from './phone-ui.js'
import {Playlist} from './playlist.js'
import {icon} from './icons.js'
import {launcher,owner,appName,appIcon} from './launcher.js'
import {foley,foleyFile,stands} from './foley.js'
import {Cui} from './cui.js'
import {Delivery} from './delivery.js'
// (2026-12-20) 手電筒, the torch's own app (on/off and brightness), and the call screen (src/night).
import {Torch} from './torch.js'
import {Flash} from './flash.js'
// (2026-12-31) .5 1 2 5 and the wheel of the camera.
import {Zoom,NEAREST,FURTHEST} from './zoom.js'
import {Call} from './call.js'
import {Jiao} from './jiaobei.js'
import {Hours} from './hours.js'
import {Me} from './me.js'
// (2026-12-22) 收班後: AirDrop from 「你」 and a stream of the empty platform (src/night/scenes/phone.ts).
import {Visit} from './visit.js'
// (2026-12-22) One phone, one way to move: the gestures, windows, pages and sheets are system.js for every app; the apps
// only draw their screens and say where back goes.
// The station's game clock (自動, 營運中 or 收班後), else the device clock.
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const taipeiTime=()=>new Date(clockNow()+28800000).toISOString().slice(11,16)
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const act=(action,label,cls='',title='')=>'<button data-do="'+action+'" class="'+cls+'" '+(title?'aria-label="'+esc(title)+'"':'')+'>'+label+'</button>'
const kept=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{return null}}

// The platform mixer must remain suspended overnight. Use a separate
// context for explicit handset gestures and music, under the same master mute.
class HandsetAudio{
 volume=.59
 constructor(actions){this.actions=actions;stands().then(()=>setTimeout(()=>foleyFile().catch(()=>{}),4000))}
 get muted(){return this.actions.muted}
 enable(){
   if(this.muted||document.hidden||!window.AudioContext||window.stationLoad.failed)return
   mobileWeb.playback('phone')
   if(!this.ctx){
     try{this.ctx=new AudioContext()}catch{mobileWeb.playback('phone',false);return}
     this.output=this.ctx.createGain()
     this.output.connect(this.ctx.destination)
   }
   if(!this.draw&&!this.learning)this.learning=foley(this.ctx).then(draw=>this.draw=draw,()=>{}).finally(()=>this.learning=null)
   this.output.gain.value=1
   if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
   this.playlist?.wake()
 }
 gain(level){
   const g=this.ctx.createGain()
   g.gain.value=level;g.connect(this.output);return g
 }
 duck(at){this.music?.gain.setTargetAtTime(this.volume,at,.025)}
 // With the platform mixer (src/audio.ts): a fresh context made inside the
 // player's tap. A playing song stops on the old one and starts on the new one.
 rebuild(){
   if(!this.ctx)return
   const song=this.playlist?.source?this.playlist:null
   song?.stop()
   this.music=null
   this.ctx.close().catch(()=>{})
   this.ctx=null
   this.enable()
   if(song)song.play()
 }
 suspend(){
   mobileWeb.playback('phone',false)
   if(!this.ctx)return
   this.output.gain.value=0
   this.playlist?.rest()
   this.ctx.suspend().catch(()=>{})
 }
 // The silent switch: keys, the lock, the shutter and notifications. Music, calls and alarms still sound, as on iOS.
 play(name){
   if(this.muted||this.silent?.()&&['key','lock','shutter','ding'].includes(name))return
   this.enable()
   if(name==='ui')name='button'
   if(!this.ctx)return
   // The very first one may come while its file is still on the way: a moment late is fine, later than that is not.
   if(!this.draw){const asked=performance.now();this.learning?.then(()=>{if(this.draw&&performance.now()-asked<300)this.play(name)});return}
   const take=this.draw(name)
   if(!take)return
   // (2026-12-24) In the silence after closing its sleeve is a rustle, not a hiss at the ear.
   const s=this.ctx.createBufferSource(),g=this.gain(take.gain*(this.actions.closed&&(name==='up'||name==='down')?.5:1))
   s.buffer=take.buffer;s.playbackRate.value=take.rate;s.connect(g);s.start();s.onended=()=>g.disconnect()
 }
}
/** How far out the front camera goes (the iPhone 17's is wider than what it shows at first), and its two arrows. The round button of two half circles. All drawn after Apple's own screenshots. */
const WIDE=.75
const pair=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const WIDER=pair('M10.300 10.300 5 5m0 5.100V5h5.100M13.700 13.700 19 19m0-5.100V19h-5.100'),CLOSER=pair('M4.700 4.700 10.200 10.200m0-5.300v5.300H4.900M19.300 19.300 13.800 13.800m0 5.300v-5.300h5.300')
const TURN='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5.900 7.400A7.700 7.700 0 0 1 19.500 10.300M18.100 16.600A7.700 7.700 0 0 1 4.500 13.700" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/><path d="M16.900 10.500h5.600l-2.800 3.900zM7.100 13.500H1.500l2.800-3.900z" fill="currentColor" stroke="currentColor" stroke-width=".7" stroke-linejoin="round"/></svg>'
export function mount(a){
 let toast
 a.notice=(s,time=2400)=>{
   clearTimeout(toast);$('notice').textContent=s
   toast=setTimeout(()=>$('notice').textContent='',time)
 }
 a.sound=new HandsetAudio(a)
 const p=new Phone(a)
 fingers($('buttons'));fingers($('utility'))
 $('phone').hidden=false
 $('phone').onclick=()=>p.press()
 $('phoneIcon').innerHTML=icon('phone')
 setInterval(()=>{if(!document.hidden)p.update('time')},500)
 return p
}

class Phone {
 constructor(actions){
   this.t={ready:true,epoch:1,coord:[121.517415,25.04631],
      r:['','','BL12'],stop:{stopName:'台北車站'},dest:'南港展覽館',path:{bearing:()=>this.bearing||0},
      get parked(){return actions.closed},get lamp(){return actions.torch},
      get label(){return actions.closed?'已收班':'板南線'},
      get daylight(){const h=new Date(clockNow()+28800000).getUTCHours();return +(h>=6&&h<18)}}
   this.a=actions;this.a.heading=()=>this.bearing*180/Math.PI||0;this.open=false;this.page='';this.history=[]
   calmBy(()=>!!actions.steady)
   this.silent=kept('bl12.silent')==='1';actions.sound.silent=()=>this.silent
   this.player=new Playlist(actions.sound)
   this.player.notice=message=>this.toast(message)
   this.browser=new HandsetBrowser(this)
   this.shots=[];this.photoIndex=0
   this.views=[{src:'phone/Wall.webp',caption:'台北黃昏',file:'Taipei-Sunset.webp'},
     // The platform at 時光機's two hours (hours.js). `y`: what a square shows of them (slides.js).
     {src:'phone/hours-day.webp',caption:'板南線月台',file:'Taipei-BL12.webp',y:'74%'},
     {src:'phone/hours-night.webp',caption:'收班後的月台',file:'Taipei-BL12-Night.webp',y:'74%'}]
   this.zoom=1;this.reach=1;this.front=false;this.lastShot=0
   this.zooms=new Zoom({now:()=>this.zoom,set:z=>this.lens(z),tick:()=>this.a.sound.play('key')})
   this.app=$('apps');this.home=$('home');this.home.innerHTML=launcher()
   this.cover=new Cover(this);this.news=new News(this);this.calls=new Calls(this)
   this.sys=new System(this);this.gallery_=new Gallery(this);this.roll=cameraRoll(this);this.slides=new Slides(this)
   this.utilities=new Utilities(this)
   this.keys=new Keys(this)
   this.call=new Call(this) // 來電 (2026-12-20, src/night: 「未知號碼」)
   this.visit=new Visit(this)
   this.cui=new Cui(this) // 脆: the riders' feed
   this.food=new Delivery(this,actions.food) // 快到了: the delivery app
   this.torch=new Torch(this) // 手電筒
   this.flash=new Flash(this) // 閃光燈 of the camera (2026-12-30)
   this.jiao=new Jiao(this) // 擲筊
   this.hours=new Hours(this) // 時光機
   this.me=new Me(this) // 換人
   const wall=kept('bl12.wall');this.paper(/^data:image\//.test(wall)||this.views.some(v=>v.src===wall)?wall:null)
   const surface=$('surface'),display=$('display')
   const fit=()=>{
     if(!surface.clientWidth)return
     const scale=surface.clientWidth/393
     display.style.setProperty('--screen-scale',scale)
     display.style.setProperty('--logical-height',surface.clientHeight/scale+'px')
   }
   if(window.ResizeObserver)new ResizeObserver(fit).observe(surface)
   else window.addEventListener('resize',fit)
   fit()
   this.status=new Status(this)
   this.center=new ControlCenter(this)
   this.body();this.glass=new Glass(this)
   // The phone can dip just below our gaze. The only active target on
   // the exposed rim is a lift, never an icon behind the player's finger.
   this.rim=document.createElement('button')
   this.rim.id='liftHand'
   this.rim.setAttribute('aria-label','抬起手機')
   $('hand').append(this.rim)
   this.rim.onclick=()=>{this.pinned=true;this.dip(false)}
   this.touches=new Set()
   this.rest=0
   $('hand').addEventListener('pointerdown',e=>{
     this.touches.add(e.pointerId)
     if(this.status.wide&&!e.target.closest('#island'))this.status.expand(false)
     // Touching the app that was swiped to makes it the newest.
     if(this.app.contains(e.target))this.sys.front()
     if(this.aside&&!this.aside.red.contains(e.target)&&!this.aside.row.contains(e.target))this.aside.shut()
   },true)
   $('hand').addEventListener('pointermove',e=>{
     if(!this.dipped&&e.pointerType==='mouse')this.rest=performance.now()+800
   },true)
   const release=e=>{
     if(this.touches.delete(e.pointerId))this.rest=performance.now()+1250
   }
   for(const name of ['pointerup','pointercancel'])window.addEventListener(name,release,true)
   // A picture that can't be loaded leaves its space empty, and comes back with the network.
   $('display').addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.closest('.food'))e.target.classList.add('lost')},true)
   $('display').addEventListener('load',e=>{if(e.target.tagName==='IMG')e.target.classList.remove('lost')},true)
   window.addEventListener('online',()=>{for(const img of $('display').querySelectorAll('img.lost'))img.src=img.src})
   window.addEventListener('blur',()=>this.touches.clear())
   fingers($('hand'),this.sys)
   this.pulls()
   $('hand').onclick=e=>{
     const btn=e.target.closest('[data-do]')
     if(btn){this.action(btn.dataset.do,btn);return}
     const call=e.target.closest('[data-call]')
     if(call&&this.app.contains(call))this.calls.dial(call.dataset.call)
   }
   $('swipe').onclick=()=>this.homeKey()
   window.addEventListener('resize',()=>requestAnimationFrame(()=>{
     this.fitRim()
     this.sys.finish();if(this.page)this.sys.main.clear()
     if(this.page==='browser')this.browser.fit()

   }))
   this.sys.sync();this.badges()
   this.update('time')
 }
 appIcon(app){return appIcon(app)}
 app_(){return owner(this.page)}
 /** What the camera's flash gives now, 0 to 1 (src/flash.ts). */
 get flare(){return this.flash.level}
 /** 時光機's card lies on the lock screen of the phone in the hand (src/renderer.ts draws it). */
 get waits(){return !!this.hours?.note&&!window.bl12Memorial?.here}
 // --- The case: the side button, the volume keys (over the ones in the picture) and the screen going dark. ---
 body(){
   const dark=this.dark=document.createElement('button');dark.id='dark';dark.type='button';dark.hidden=true;dark.setAttribute('aria-label','喚醒螢幕')
   dark.onclick=()=>this.wake();$('surface').append(dark)
   const hud=this.hud=document.createElement('div');hud.id='hud';hud.innerHTML='<i></i>';$('display').append(hud)
   for(const [id,title,run] of [['volUp','調高音量',()=>this.volume(1)],['volDown','調低音量',()=>this.volume(-1)],['sideKey','側邊按鈕',()=>this.asleep?this.wake():this.sleep()]]){
     const b=document.createElement('button');b.type='button';b.id=id;b.className='caseKey';b.setAttribute('aria-label',title);b.title=title
     b.onclick=run;$('hand').append(b)
   }
 }
 volume(d){
   // In the camera the volume keys are the shutter.
   if(this.page==='camera'&&!this.asleep&&!this.center.open){this.flash.press();return}
   const v=clamp(Math.round(this.a.sound.volume*16)+d,0,16)/16
   this.player.setVolume(Math.round(v*100));this.center.refresh()
   this.hud.style.setProperty('--v',v*100+'%');this.hud.classList.add('on')
   clearTimeout(this.hudTimer);this.hudTimer=setTimeout(()=>this.hud.classList.remove('on'),1300)
 }
 sleep(){
   this.keys.hide();this.removeModal();this.sys.shutMenu(true);this.center.toggle(false,true);this.news.hide()
   this.asleep=true;this.locked=true
   this.a.sound.play('lock')
   this.dark.hidden=false;void this.dark.offsetWidth;this.dark.classList.add('on')
   clearTimeout(this.dimmed);this.dimmed=setTimeout(()=>{if(this.asleep)this.cover.toggle(true,true)},calm()?0:190)
 }
 wake(){
   if(!this.asleep)return
   clearTimeout(this.dimmed);this.asleep=false
   if(!this.cover.open)this.cover.toggle(true,true)
   this.cover.refresh();this.update('time')
   this.dark.classList.remove('on')
   clearTimeout(this.darkTimer);this.darkTimer=setTimeout(()=>{if(!this.asleep)this.dark.hidden=true},calm()?0:240)
 }
 quiet(on=!this.silent){
   this.silent=on;kept('bl12.silent',on?'1':'0')
   this.status.alert(icon(on?'silent':'bell'),on?'靜音':'鈴聲');this.center.refresh();this.status.draw()
 }
 // The bar at the bottom, pressed: out of whatever is in front, then home, then the phone down.
 homeKey(){
   if(this.sys.shutMenu())return
   if(this.center.open)this.center.toggle(false)
   else if(this.cover.open)this.cover.toggle(false)
   else if(this.sys.switching)this.sys.leaveDeck()
   else if(this.page)this.show('')
   else this.toggle(false)
 }
 /** Pull a list down past 54 points and let go: it stays open, turning, until the app has looked. */
 pulls(){
   const spokes='<svg viewBox="0 0 24 24">'+Array.from({length:8},(_,i)=>'<path d="M12 3v5" transform="rotate('+i*45+' 12 12)" style="--n:'+i+'"/>').join('')+'</svg>'
   const wheel=el=>{
     let w=el.parentElement.querySelector(':scope>.spin')
     if(!w){w=document.createElement('div');w.className='spin';w.innerHTML=spokes;el.before(w);w.style.top=el.offsetTop+'px'}
     return w
   }
   this.app.addEventListener('give',e=>{
     const el=e.target
     if(el.dataset?.refresh===undefined)return
     const d=e.detail
     if(d<=0){el.parentElement?.querySelector(':scope>.spin')?.remove();return}
     wheel(el).style.setProperty('--p',clamp(d/54).toFixed(2))
   },true)
   this.app.addEventListener('refresh',e=>{
     const el=e.target,w=wheel(el);w.classList.add('going')
     const page=this.page
     setTimeout(async()=>{
       try{if(this.page===page)await this.refresh(el.dataset.refresh)}catch{}
       if(el.isConnected)Pan.of(el,'y').settle(0,0)
       else{const now=this.app.querySelector('[data-refresh]');if(now){const pan=Pan.of(now,'y');pan.give(46);wheel(now).classList.add('going');requestAnimationFrame(()=>pan.settle(0,0))}}
     },720)
   },true)
 }
 refresh(what){return what==='cui'?this.cui.renew():null}
 /** A finger on the open app that is neither a list nor the system's (system.js pick). */
 appDrag(t,dx,dy){
   if(t.axis==='x'){
     const row=t.target.closest('[data-swipe]')
     if(row&&(dx<0||row===this.aside?.row))return this.rowDrag(row)
     if(this.page==='calendar'&&t.target.closest('.days'))return this.utilities.months()
     if(this.page==='me')return this.me.drag(this.sys.S)
   }
   return null
 }
 /** A row pulled to the left shows 刪除; all the way, it goes at once. */
 rowDrag(row){
   if(this.aside&&this.aside.row!==row)this.aside.shut()
   const {S}=this.sys,W=row.offsetWidth,wide=82
   let a=this.aside
   if(!a){
     const red=document.createElement('button');red.type='button';red.className='rowRed';red.dataset.do=row.dataset.swipe;red.innerHTML='<span>刪除</span>'
     red.style.cssText='top:'+row.offsetTop+'px;height:'+row.offsetHeight+'px'
     row.before(red);row.classList.add('aside')
     const m=new Move({x:0},at=>{row.style.translate=at.x.toFixed(1)+'px 0';red.style.width=Math.max(0,-at.x)+'px'})
     a=this.aside={row,red,m,shut:()=>{if(this.aside===a)this.aside=null;m.go({x:0},{response:.32},()=>{red.remove();row.classList.remove('aside')})}}
   }
   const from=a.m.stop().read().x
   return {
     move:x=>{const to=from+x/S;a.m.set({x:to>0?rubber(to,60):to})},
     end:vx=>{
       const to=a.m.at.x+vx/S*150
       if(to<-W*.62){a.m.push({x:vx*1000/S}).go({x:-W},{response:.28},()=>{this.aside=null;this.action(row.dataset.swipe)});return}
       if(to<-wide*.55)a.m.push({x:vx*1000/S}).go({x:-wide},{response:.34});else a.shut()
     },
     cancel:()=>a.shut()
   }
 }
 /** What holding something offers: [label, picture, action, red]. */
 holding(el){
   const kind=el.dataset.hold,go=(page,then)=>()=>{this.from=el;this.show(page);then?.()}
   if(kind==='app'){
     const f=this.food,c=this.cui,u=this.utilities,m=this.player
     return {
       food:f.last?[['再來一份',icon('refresh'),()=>f.act('again')]]:[],
       cui:[['發文',icon('pencil'),go('cui',()=>c.compose())],['提到你',icon('people'),go('cui',()=>c.act('tab-1'))]],
       sound:[[m.source?'暫停':'播放',icon('play'),()=>m.act('play')],['下一首',icon('down'),()=>m.act('next')],['曲目',icon('list'),go('sound',()=>m.list(true))]],
       photos:[...(this.shots.length?[['最新一張',icon('image'),go('photos',()=>{this.photoIndex=0;this.look()})]]:[]),['拍照',glyph('Camera'),go('camera')]],
       calendar:[['今天',glyph('CalendarDays'),go('calendar')]],
       clock:[['開始計時',glyph('Timer'),go('clock',()=>u.open(3))],['碼錶',glyph('TimerReset'),go('clock',()=>u.open(2))],['鬧鐘',glyph('AlarmClock'),go('clock',()=>u.open(1))]],
       notes:[['繼續寫',icon('pencil'),go('notes',()=>$('notes')?.focus())],...(u.memo?[['拷貝',icon('copy'),()=>{this.keys.copy(u.memo);this.toast('已拷貝')}]]:[])],
       tasks:[['新增',glyph('Plus'),go('tasks',()=>this.app.querySelector('#todo input')?.focus())]],
       torch:[...[[5,'最強'],[3,'中'],[1,'微弱']].map(([n,t])=>[t,icon('lamp'),()=>this.torch.set(n)]),...(this.a.torch?[['關閉',icon('cross'),()=>this.torch.set(0)]]:[])],
       settings:[['桌布',icon('image'),go('settings',()=>this.show('wallpaper'))],[this.silent?'開啟鈴聲':'靜音模式',icon(this.silent?'bell':'silent'),()=>this.quiet()]],
       calls:[['打給台北車站',icon('call'),go('calls',()=>this.calls.dial('station'))]],
       messages:[['末班車幾點',icon('train'),go('messages',()=>this.utilities.ask('末班車'))]],
       browser:[['新分頁',glyph('Plus'),go('browser',()=>this.browser.manage('add'))]],
       camera:[['拍照',glyph('Camera'),go('camera',()=>{this.nextPhoto=true})]],
       hours:this.hours.holding(),
       me:[],
       jiaobei:window.bl12Blocks?.out?[['收起來',icon('down'),()=>this.jiao.act('put')]]:[['怎麼擲',icon('list'),go('jiaobei',()=>this.show('jiaohow'))]],
       bearing:[]
     }[el.dataset.do]
   }
   if(kind==='photo'){
     const i=+el.dataset.i,own=i<this.shots.length
     return [['分享',icon('share'),()=>{this.photoIndex=i;this.share()}],['設為桌布',icon('image'),()=>{this.photoIndex=i;this.action('paper')}],...(own?[['刪除',icon('trash'),()=>{this.roll.remove(i)},true]]:[])]
   }
   if(kind==='text'){const text=(el.dataset.text??el.textContent).trim();return [['拷貝',icon('copy'),()=>{this.keys.copy(text);this.toast('已拷貝')}]]}
   if(kind==='post')return this.cui.holding(el)
   return null
 }
 badges(){
   const {food:f,cui:c,calls,news}=this
   if(!f||!c)return
   const about=c.posts.filter(p=>p.about&&!p.seen).length
   const n={cui:about,food:+(f.hungry||news.has('food')),calls:calls.missed,messages:this.utilities.unread??0,clock:+news.has('clock'),hours:+news.has('hours'),me:+news.has('me')}
   let all=0
   for(const [app,count] of Object.entries(n)){
     const el=this.home.querySelector('[data-hold="app"][data-do="'+app+'"]');if(!el)continue
     const label=count>9?'9+':String(count)
     if(count)el.dataset.badge=label;else delete el.dataset.badge
     el.setAttribute('aria-label',appName(app)+(count?app==='cui'?'，'+count+' 則提到你的新貼文':app==='calls'?'，'+count+' 通未接來電':'，有新通知':''))
     all+=count
   }
   const button=$('phone')
   // (2026-12-26) One number: all that is new in there, the sum of the red ones on its icons.
   if(all)button.dataset.cui=all>9?'9+':all;else delete button.dataset.cui
 }
 /** Down by itself, because something falls into the hands. */
 lower(){if(this.open){this.toggle(false);this.fell=performance.now()}}
 /** Its own button and key. (Whoever wanted it down in the very moment it went by itself doesn't get it back up for that.) */
 press(){if(this.open||performance.now()-(this.fell??-1e9)>600)this.toggle()}
 toggle(value=!this.open){
   this.a.raise(value)
   if(!value){
     if(this.call.busy)this.call.press(this.call.state==='ringing'?'decline':'end')
     this.center.toggle(false,true);this.keys.hide();this.sys.shutMenu(true)
     if(this.cover.open&&!this.locked)this.cover.toggle(false,true)
     if(this.sys.switching)this.sys.leaveDeck(true)
   }
   this.open=value
   this.center.placeSpeaker()
   this.touches.clear()
   this.pinned=false;this.since=0;this.clearAt=0;this.rest=performance.now()+1250
   this.dip(false)
   document.body.classList.toggle('raised',value);$('hand').inert=!value
   $('phone').setAttribute('aria-expanded',value);$('phoneIcon').innerHTML=icon(value?'down':'phone')
   if(this.page==='browser'){if(value&&!this.browser.root)this.browser.open();else if(!value)this.browser.close()}
   if(value){this.hours.fetch();this.fitRim();if(this.asleep)this.wake();this.update('resume')}
   else{document.activeElement?.blur();this.removeModal()}
   this.a.sound.play(value?'up':'down')
   this.news.raised(value)
 }

 fitRim(){
   if(!this.open)return
   // Layout coordinates ignore the current CSS transform. A sliding
   // phone must never trigger its own return by moving clear of the glass.
   const hand=$('hand'),w=hand.offsetWidth
   this.glassLeft=(hand.offsetLeft+w*.065)/innerWidth
   this.glassTop=(hand.offsetTop+w*.014)/innerHeight
   this.glassBottom=(hand.offsetTop+w*1.18)/innerHeight
   // (Upright only its rim is left to see: the buttons stand there.)
   hand.style.setProperty('--drop',Math.round(innerHeight-hand.offsetTop-w*.036-(innerHeight>innerWidth?1:49))+'px')
 }
 dip(yes){
   if(yes===this.dipped)return
   this.dipped=yes
   $('hand').classList.toggle('dipped',yes)
   $('surface').inert=yes
 }
 sightline(x0,y0,x1,y1,score){
   if(!this.open)return
   const now=performance.now()
   const margin=(this.dipped||this.pinned) ? .065 : .018
   const overlap=score>0&&x1+margin>this.glassLeft&&y1>this.glassTop-margin&&
      y0<this.glassBottom+margin&&x0<.94&&y0<.92
   if(overlap){
     this.clearAt=now+850
     if(!this.since)this.since=now
   }else{
     this.since=0
     if(now>=this.clearAt)this.pinned=false
   }
   if(this.touches.size||this.pinned||now<this.rest||document.hidden)return
   if(this.page||this.center.open||this.cover.open||this.asleep||this.sys.switching||this.modal||now>=this.clearAt)this.dip(false)
   else if(this.since&&now-this.since>190)this.dip(true)
 }
 frame(data){
   if(!this.open||this.page!=='camera'){this.view=null;if(this.flash.started)this.flash.stop()}
   if(!this.open)return
   this.glass.frame(data)
   if(this.page==='bearing'){this.bearing=Math.atan2(data[3],data[5]);this.utilities.compass()}
   if(this.page==='camera'&&!this.center.open&&!this.asleep&&!this.cover.open&&!document.hidden){this.flash.step(performance.now()/1000);this.renderView($('game'),performance.now()/1000)}
   else if(this.flash.started)this.flash.stop()
 }
 key(e){
   if(this.dipped){this.dip(false);this.pinned=true}
   if(this.asleep){this.wake();return}
   if(e.code==='KeyQ')return this.center.toggle()
   if(e.code==='Escape'||e.code==='Backspace'){
     if(this.sys.shutMenu())return
     if(this.center.open)this.center.toggle(false)
     else if(this.cover.open)this.cover.toggle(false)
     else if(this.sys.switching)this.sys.leaveDeck()
     else if(this.back())return
     else if(this.page)this.show('')
     else this.toggle(false)
   }else if(e.code==='Enter'&&!this.page&&!this.center.open)this.show('food')
 }
 /** One step back inside the app, if there is one. */
 back(){
   if(this.modal){this.removeModal();return true}
   const sheet=this.app.querySelector('.scrim:not(.leaving)>.sheetCard')
   if(sheet?.sheet){sheet.sheet.close();return true}
   if(!this.page)return false
   if(this.page==='sound'&&this.player.listed){this.player.list(false);return true}
   if(this.page==='food'&&this.food.back())return true
   if(this.page==='photos'&&this.gallery_.back())return true
   if(this.sys.trail.length){this.sys.trail.at(-1).back();return true}
   return false
 }
 /** Opens an app or one of its pages ('' is the home screen). `how`: 'pop' goes back to it. */
 show(page,how){
   const from=this.from;this.from=null
   this.dip(false)
   if(this.asleep)this.wake()
   this.locked=false
   if(this.cover.open)this.cover.toggle(false)
   this.center.toggle(false,true);this.sys.shutMenu(true);this.keys.hide();this.removeModal()
   const {sys}=this,was=this.page,app=owner(page)
   if(sys.switching)sys.leaveDeck(!!page)
   if(!page){if(was)this.leave();this.update('time');return}
   if(was&&owner(was)===app){
     if(was===page){this.mount(page);return}
     if(how==='pop')sys.pop(()=>this.mount(page))
     else sys.push(()=>this.mount(page),()=>this.show(was,'pop'))
     return
   }
   this.stopPage()
   if(page==='lookup'){if(was)this.leave();this.mount(page);sys.spot(true);return}
   const spot=was==='lookup',rect=spot?sys.origin(app,from):null
   if(spot){this.page='';sys.at=0}
   if(page==='camera'&&was==='photos'&&this.gallery_.camera)sys.into='.shutterRow .last'
   const old=was&&!spot?sys.shelve():null,entry=sys.enter(app)
   // An app opens where you left it, unless a page of it was asked for.
   const again=entry.page&&page===app
   if(again)page=entry.page;else if(entry.page!==page){entry.trail=[];entry.scroll=null}
   if(again)this.resume(entry);else this.mount(page)
   this.news.clear(app)
   if(old)sys.across(entry,old,from);else sys.open(entry,from,rect)
   sys.sync();this.status.news()
 }
 /** Draws a page into the open app. */
 mount(page,fresh=true){
   this.page=page;this.app.inert=false;this.app.classList.add('active')
   if(page==='calendar'&&fresh){this.utilities.month=0;this.utilities.date=new Date(clockNow()+28800000).getUTCDate()}
   $('display').classList.toggle('light',page==='browser')
   if(page==='browser')this.browser.open()
   else if(page==='sound')this.player.show(this.app,m=>this.toast(m))
   else if(page==='camera')this.camera()
   else if(page==='photos'){if(this.fromCamera){this.fromCamera=false;this.photoIndex=0;this.gallery_.one=this.gallery_.camera=true;this.gallery_.viewer()}else if(fresh)this.gallery_.show();else this.gallery_.render()}
   else if(page==='cui')this.cui.show(fresh)
   else if(page==='food')this.food.show()
   else if(page==='torch')this.torch.show()
   else if(page.startsWith('jiao'))this.jiao.show(page)
   else if(page==='hours')this.hours.show()
   else if(page==='me')this.me.show()
   else if(page==='calls')this.calls.show()
   else this.mini()
   this.sys.sync()
 }
 /** An app you come back to: the page and its place, and a sheet that was open (a post half written) still open. */
 resume(entry){
   const over=entry.sheets??[];entry.sheets=null
   this.mount(entry.page,false);this.sys.rescroll(entry.scroll)
   for(const [v,top,lists] of over){
     if(!this.app.contains(v))(top?this.app:this.sys.page).append(v)
     for(const [n,at] of lists)n.scrollTop=at
   }
 }
 /** Before an app leaves the screen. The browser's frame would reload if it were moved. */
 stopPage(){
   this.sys.finish()
   if(this.page==='browser')this.browser.close()
   this.removeModal(true)
 }
 /** To the home screen; the window carries on from the finger. */
 leave(speeds){
   this.stopPage()
   const was=this.page;this.page=''
   $('display').classList.remove('light')
   this.sys.close(speeds,was)
   this.sys.sync();this.status.news();this.update('time')
 }
 leaveTo(){
   this.stopPage()
   const was=this.page;this.page=''
   $('display').classList.remove('light')
   this.sys.shelve(was);this.sys.sync();this.status.news()
 }
 /** The system moves the windows itself (along the bar, from the switcher). */
 swap(entry){
   this.stopPage()
   const was=this.page
   if(was)this.sys.shelve(was)
   this.sys.at=this.sys.row.indexOf(entry)
   this.app.classList.add('active')
   this.resume(entry)
   this.news.clear(entry.app);this.sys.sync();this.status.news()
 }
 /** Flicked out of the switcher. */
 quit(app){
   if(app==='sound'&&(this.player.source||this.player.loading))this.player.act('play')
   if(app==='food'&&!(this.food.order&&!this.food.order.done))this.food.reset()
   if(app==='cui')this.cui.reset()
   if(app==='photos')this.gallery_.one=false
   if(app==='clock')this.utilities.tab=0
 }
 update(msg){
   // 遊戲 is open and the clock is not the player's own (src/show/hours.ts).
   // (Online the hall is lent open all night, but the time is the real one: the phone goes on, and there is no last train to speak of.)
   const shared=!!window.bl12Clock?.shared
   if(window.bl12Clock?.lent&&!shared)return
   // (What the station said of one's own hour, not read yet, is no news there.)
   if(shared!==!!this.shared){this.shared=shared;const it=this.news?.pending;if(shared&&it?.key==='station'){this.utilities.unread=Math.max(0,this.utilities.unread-1);this.news.remove(it)}}
   if(msg==='hours'&&shared)this.opened=true
   else if(msg==='hours'){const text=this.t.parked?'今日營運結束，首班車 06:00。':'開放進站，末班車 00:49。';this.utilities.receive(text,!this.opened||this.hours.went);this.opened=true}
   if(msg==='time')this.hours.tell()
   if(msg==='time'||msg==='resume'){this.utilities.tick();this.status.tick();this.cover.time()}
   if(!this.open)return
   this.center.refresh()
   if(this.page==='torch')this.torch.refresh()
   if(this.page==='hours')this.hours.refresh()
   if(!this.page||this.sys.flying.size)this.board()
   if(this.page==='settings'&&msg!=='time'&&msg!=='resume')this.mini(this.page)
   if((msg==='time'||msg==='resume')&&this.page==='sound')this.player.updateTime()
 }
 /** The home screen's living parts: the clock and calendar icons and the two widgets. */
 board(){
   const now=new Date(clockNow()+28800000),t=this.t
   const s=now.getUTCSeconds(),m=now.getUTCMinutes()+s/60,h=now.getUTCHours()+m/60
   $('display').classList.toggle('midnight',t.daylight<.5)
   for(const [id,a] of [['sec',s*6],['min',m*6],['hrs',h*30]])this.home.querySelector('#'+id)?.setAttribute('transform','rotate('+a.toFixed(1)+' 32 32)')
   this.slides.tick()
   if(this.date!==now.getUTCDate()){
     this.date=now.getUTCDate()
     this.home.querySelector('[data-do="calendar"][data-hold] .appicon').outerHTML=appIcon('calendar')
     this.home.querySelector('.date').innerHTML=this.utilities.dayCard(now)
   }
 }
 /** A choice from the bottom of the screen: items are [action, text]. */
 menu(title,detail,items){
   this.app.querySelector('.hint')?.remove()
   this.removeModal(true)
   const m=this.modal=document.createElement('section')
   m.className='sheetMenu s393';m.innerHTML='<div><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small><section>'+items.map(([k,s,red])=>act(k,esc(s),red?'red':'')).join('')+'</section>'+act('cancel','取消')+'</div>'
   this.sys.sheet(m,{away:()=>{if(this.modal===m)this.modal=null}})
 }
 removeModal(now){
   const m=this.modal;if(!m)return
   this.modal=null
   if(now)m.remove();else m.firstElementChild.sheet.close()
 }
 toast(s,duration=1850){
   const host=this.page?this.app:$('display')
   host.querySelector('.hint')?.remove()
   const el=document.createElement('div');el.className='hint';el.textContent=s;host.appendChild(el);setTimeout(()=>el.remove(),duration)
 }

 action(key,btn){
   const [verb,arg]=key.split('-'),n=+arg
   this.a.sound.play('ui')
   this.removeModal()
   if(this.home.contains(btn)||btn?.closest('.shutterRow,.results'))this.from=btn
   if(this.page==='camera'&&key==='photos')this.fromCamera=this.shots.length>0
   if(this.utilities.tap(key,btn)){this.from=null;return}
   switch(verb){
     case 'cancel':return
     case 'games':{const no=window.bl12Games?.open();if(no)this.toast(no);else this.toggle(false);return}
     case 'back':
       // (2026-12-26) A page of 擲筊 that a message has opened goes back to 擲筊, not home.
       if(this.back())return
       if(/^jiao(one|how)$/.test(this.page)){this.sys.root();return this.mount('jiaobei')}
       return this.show('')
     case 'calls':if(arg===undefined)break;this.calls.tab=n;return this.calls.render()
     case 'jiao':return this.jiao.act(arg)
     case 'silent':this.quiet();return this.mini('settings')
     case 'steady':this.a.motion();return this.mini('settings')
     // (2026-12-29) 消音版: src/clean.ts
     case 'clean':{const c=window.bl12Clean;if(!c)return;c.set(!c.on);this.mini('settings');if(c.on)this.toast('髒話會消音，字幕用○代替',2600);return}
     case 'hours':if(!arg)break;return this.hours.go(arg)
     case 'me':if(!arg)break;return this.me.act(arg)
     case 'quality':{
       const q=window.bl12Quality,mark=(k,t)=>['quality-'+k,t+(q?.choice===k?' ✓':'')]
       if(!arg)return this.menu('畫質','',[mark('auto','自動（建議）'),mark('high','高'),mark('middle','中'),mark('low','低')])
       q?.set(arg)
       return this.mini('settings')
     }
     case 'remove':
       if(arg==='yes'){const last=this.shots.length===1;this.roll.remove(this.photoIndex);if(last&&this.gallery_.one)this.gallery_.back();return}
       return this.menu('這張照片會從手機上刪除','',[['remove-yes','刪除照片',true]])
     case 'track':return this.player.act(arg)
     // Out of the search: a song plays, a dish opens in 快到了.
     case 'tune':this.show('sound');return this.player.act('pick'+arg)
     case 'dish':this.show('food');return this.food.act(key.slice(5))
     case 'shutter':this.flash.press();return
     case 'flash':this.flash.next();return
     case 'flip':return this.flip()
     case 'wide':this.lens(this.reach>.9?WIDE:1);return
     case 'photo':this.photoIndex=n;if(this.gallery_.one)return this.gallery_.viewer(true);return this.look(btn)
     case 'slides':return this.slides.open()
     case 'roll':return this.gallery_.all()
     case 'share':return this.share()
     case 'cuidel':return this.cui.drop(n)
     case 'send':{const s=this.album[this.photoIndex];if(arg==='cui'){this.show('cui');return this.cui.compose(s.src)}
       if(arg==='save'){const a=document.createElement('a');a.href=s.src;a.download=s.file;a.click();return}
       break}
     case 'paper':{
       const photo=this.album[this.photoIndex]
       this.paper(photo.src);kept('bl12.wall',photo.src.length<9e5?photo.src:null)
       return this.toast('已設為桌布')
     }
   }
   return this.show(key)
 }
 paper(src){
   const wall=this.home.querySelector('.wall')
   this.wall='url("'+(src||'phone/Wall.webp').replace(/["\\\n]/g,'')+'")'
   wall.style.backgroundImage=this.wall;wall.style.backgroundPosition=(this.views.find(v=>v.src===src)?.at??'50%')+' 50%'
 }
 look(btn){this.gallery_.open(btn)}
 /** 分享 for the photo on show. */
 share(){
   const s=this.album[this.photoIndex]
   this.removeModal(true)
   const m=this.modal=document.createElement('section')
   m.className='shareSheet s393'
   m.innerHTML='<div><header><img src="'+s.src+'" alt=""><span><b>'+esc(s.caption)+'</b><small>1 張照片</small></span>'+act('cancel',icon('cross'),'round','關閉')+'</header><div class="shareApps">'+act('send-cui',appIcon('cui')+'<span>脆</span>')+'</div><section>'+act('paper','<span>設為桌布</span>'+icon('image'))+act('send-save','<span>下載</span>'+glyph('ArrowDownToLine'))+'</section></div>'
   this.sys.sheet(m,{away:()=>{if(this.modal===m)this.modal=null}})
 }
 // Capture only the in-game canvas. No device camera, microphone or
 // geolocation access. The contact sheet lasts for this ride tab.
 camera(){
   this.nextPhoto=false
   // (As an iPhone does: put away for a minute, it begins again with the camera on its back at 1×. Back from the picture just taken it is as it was.)
   if(performance.now()/1000-this.lastShot>60){this.front=false;this.zoom=this.reach=1}
   // (2026-12-31) The screen of an iPhone 17 Pro, iOS 26: the flash at the upper right, the lenses in the picture, the shutter by itself under it, and at the bottom the last picture, the mode and the
   // round button that turns the camera round, at any hour (2026-12-22 to 12-30: after closing only).
   this.app.innerHTML='<div class="stack ios camera ink">'+this.flash.html()+
     '<div class="view" data-own><canvas id="viewfinder" width="540" height="720" aria-label="拖曳環顧"></canvas>'+this.zooms.html()+act('wide','','reach','自拍範圍')+'</div>'+
     '<div class="trigger">'+act('shutter','','','快門')+'</div>'+
     '<div class="shutterRow">'+act('photos',this.shots.length?'<img src="'+this.shots[0].src+'" alt="">':'','last','照片')+'<div class="modes"><b>照片</b></div>'+act('flip',TURN,'flip','切換前後鏡頭')+'</div></div>'
   const vf=$('viewfinder'),view=vf.parentNode,down=new Map()
   this.zooms.mount(view);this.lens(this.front?this.reach:this.zoom)
   let gap=0,from=1
   const spread=()=>{const [a,b]=[...down.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])},near=()=>this.front?this.reach:this.zoom
   vf.onpointerdown=e=>{
     if(e.button||down.size>1)return
     down.set(e.pointerId,[e.clientX,e.clientY]);try{vf.setPointerCapture(e.pointerId)}catch{}
     if(down.size===2){gap=spread();from=near();this.zooms.halt()}
   }
   vf.onlostpointercapture=vf.onpointerup=vf.onpointercancel=e=>down.delete(e.pointerId)
   vf.onpointermove=e=>{
     const at=down.get(e.pointerId);if(!at)return
     if(down.size===2){down.set(e.pointerId,[e.clientX,e.clientY]);if(gap>8)this.lens(from*spread()/gap);return}
     // (In a mirror what is behind one goes along with the finger when one turns the other way.)
     const scale=69/vf.getBoundingClientRect().width/near()*(this.front?-1:1)
     this.a.look((e.clientX-at[0])*scale,(e.clientY-at[1])*scale)
     down.set(e.pointerId,[e.clientX,e.clientY])
   }
   vf.onwheel=e=>{e.preventDefault();this.zooms.halt();this.lens(near()*Math.exp(-e.deltaY*(e.ctrlKey?.012:.003)))}
 }
 /** The camera on the back, .5× to 25×; the front one from as wide as it goes to 3×. By the row and its wheel, two fingers, or the wheel of a mouse. */
 lens(z){
   const view=this.app.querySelector('.camera .view');if(!view)return
   view.classList.toggle('self',this.front)
   if(this.front){
     this.reach=clamp(z,WIDE,3);const wide=this.reach<.9,b=view.querySelector('.reach')
     if(b.dataset.wide!==String(wide)){b.dataset.wide=wide;b.innerHTML=wide?CLOSER:WIDER;b.setAttribute('aria-label',wide?'拉近自拍':'拉遠自拍')}
     return
   }
   this.zoom=clamp(z,NEAREST,FURTHEST);this.zooms.draw(this.zoom)
 }
 flip(){
   this.zooms.halt();this.front=!this.front;this.lens(this.front?this.reach:this.zoom)
   if(calm())return
   $('viewfinder')?.animate([{transform:'perspective(900px) rotateY(88deg)',filter:'blur(14px)'},{transform:'none',filter:'blur(9px)',offset:.62},{transform:'none',filter:'none'}],{duration:430,easing:'cubic-bezier(.2,.75,.3,1)'})
   this.app.querySelector('.flip svg')?.animate([{transform:'none'},{transform:'rotate(180deg)'}],{duration:380,easing:'cubic-bezier(.3,.1,.2,1)'})
 }
 /** What the camera sees that isn't in the view (src/lens.ts): the front one always, the other wider than the view and from a little over 2× on, where cut out of it there would be nothing sharp left; a picture that is kept already from 1× on. */
 get sees(){
   if(!this.open||this.page!=='camera')return null
   const {front,zoom,nextPhoto}=this
   return front||zoom<.995||zoom>(nextPhoto?1.005:2.05)?{front,zoom:front?this.reach:zoom,large:!!nextPhoto,white:front&&!!this.flash.started}:null
 }
 renderView(road,t){
   if(this.view||!this.nextPhoto&&t-this.lastShot<.057)return
   this.lastShot=t
   // The next picture of the station is drawn first without the hand that holds this phone, and this is asked for then, before that hand comes on top (src/renderer.ts draw).
   // Without enabling preserveDrawingBuffer or touching WebGL state. `box`: where the picture of the lens asked for (sees) lies.
   this.view=box=>{
     this.view=null
     const vf=$('viewfinder')
     if(!vf||!this.open||this.page!=='camera')return
     const {front}=this,w=box?box.w:Math.min(road.width,.75*road.height)/this.zoom,h=box?box.h:w/.75,x=box?box.x:(road.width-w)*.5,y=box?box.y:(road.height-h)*.5
     const draw=(dst,mirror)=>{
       const c=dst.getContext('2d',{alpha:false});c.setTransform(mirror?-1:1,0,0,1,mirror?dst.width:0,0);c.drawImage(road,x,y,w,h,0,0,dst.width,dst.height)
     }
     // (As on an iPhone: in the finder one sees oneself as in a mirror, in the picture as the others do, and what is written behind one can be read.)
     if(!this.nextPhoto){draw(vf,front);return}
     this.nextPhoto=false
     const still=document.createElement('canvas')
     still.width=Math.min(1200,Math.ceil(w/3)*3);still.height=still.width*4/3
     draw(still)
     const src=still.toDataURL('image/jpeg',.93)
     const shot=this.roll.add(src,this.t.r[2]+'　'+this.t.stop.stopName+'　'+taipeiTime(),'Taipei-'+Date.now()+'.jpg')
     const flash=this.flash.taken()
     vf.animate([{opacity:.47},{opacity:1}],{duration:180})
     this.a.sound.play('shutter')
     // Brief thumb pressure and release. The viewfinder and the saved frame
     // keep their exact aim, including when taking several shots in a row.
     if(!calm())this.shot=performance.now()
     // (A selfie is of nobody else: who stands before one isn't in it.)
     if(front){draw(vf,true);this.offer();return}
     // (2026-12-20) 收班後的北車 (src/night): the still and its crop of the view (this frame, before the next).
     const wide=Math.min(road.width,.75*road.height)/this.zoom,detail={src,width:wide/road.width,height:wide/.75/road.height,silent:!!this.a.sound.silent?.(),flash}
     window.dispatchEvent(new CustomEvent('bl12photo',{detail}))
     // (2026-12-30) Who is in it (src/crowd/pictured.ts); it goes to 脆 from here in one touch.
     if(detail.who){shot.who=detail.who;this.offer()}
     // The viewfinder after the still: the night may have drawn the view again (src/night/still.ts). Through a lens of its own the next one shows it.
     if(!box)draw(vf)
   }
 }
 /** 發到脆, for a few seconds after a picture of somebody. */
 offer(){
   const view=this.app.querySelector('.camera .view');if(!view)return
   view.querySelector('.toCui')?.remove()
   view.insertAdjacentHTML('beforeend',act('send-cui',appIcon('cui')+'<span>發到脆</span>','toCui'))
   const el=view.lastElementChild;setTimeout(()=>el.remove(),6000)
 }
 get album(){return this.shots.concat(this.views)}
 gallery(){this.gallery_.render()}
 mini(){this.utilities.render()}
}
