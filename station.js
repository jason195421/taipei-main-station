// Browser gestures own cursor lock and Web Audio activation. The renderer reads the
// input buffers from Update, outside the browser's event dispatch stack.
'use strict'
;(() => {
// The game clock. 自動 follows Taipei time. 營運中 and 收班後 shift the clock by whole
// hours into service (12:30–18:20) or into the closed hours (00:55–05:40), so the
// timetable, boards, lighting and the phone all agree. The shift only changes when
// the shifted time leaves that window. Storage is optional.
const clock=(()=>{
  const key='bl12.clock',H=3600000,listeners=new Set()
  let mode='auto',offset=0
  // (2026-12-22) 收班後的北車 (src/night/dawn.ts) moves its own clock on: the night ends at 05:50, whatever the hour is
  // outside, or begins again. For this visit only, and until a period is chosen.
  let moved=false
  try{const saved=localStorage.getItem(key);if(saved==='day'||saved==='night')mode=saved}catch{}
  const minute=ms=>((ms+8*H)%86400000+86400000)%86400000/60000
  const open=m=>m>=380||m<30,shut=m=>m>=55&&m<340
  function fit(real,fresh){
    if(mode==='auto'){offset=0;return}
    const inside=mode==='day'?open:shut
    if(!fresh&&inside(minute(real+offset)))return
    const m=minute(real)
    // 營運中 moves 00:30–06:20 forward 12 hours. 收班後 moves the hour to 01:xx.
    offset=inside(m)?0:mode==='day'?12*H:Math.round((60+m%60-m+1440)%1440)*60000
  }
  // 遊戲 (src/show/hours.ts) plays in the open station at any hour, and a level about the dark in the closed one: for as
  // long as the hall is open the clock is moved on on top of the player's own choice. Nothing is saved.
  let lent=0,lending=''
  const closes=ms=>{const m=minute(ms);return m>=50&&m<350}
  // (2026-12-29, David: "We also shouldn't change the time in online mode right") 上線 (src/online/clock.ts): one time for everybody, Taipei's, by the room's clock. Nobody's own choice
  // counts there, and nobody can make one; it is there again as they leave.
  let common
  const base=()=>{if(common)return common();const real=Date.now();if(!moved)fit(real,false);return real+offset}
  return {
    get mode(){if(common)return 'auto';if(!moved)return mode;const m=minute(Date.now()+offset);return m>=350||m<50?'day':'night'},
    /** To `at` (minutes past midnight in Taipei, fractions too), the next time it comes round. */
    move(at){
      if(common)return
      const real=Date.now(),m=minute(real+offset)
      offset+=Math.round(((at-m)%1440+1440)%1440*60000);moved=true
    },
    now(){return base()+lent},
    /** What a clock shows: online the real time, though the station is as open as by day. */
    face(){return common?common():this.now()},
    share(now){common=now;if(lending)this.lend(lending)},
    get shared(){return !!common},
    get lent(){return !!lending},
    /** 'open', 'shut' or '' (the player's own time again). True if that moved the clock. */
    lend(how){
      const was=lent,t=base(),m=minute(t),day=24*H
      lending=how
      // Open, with trains (from 06:20) and at least an hour to go; or shut, with half an hour to go.
      if(how==='open')lent=closes(t)||closes(t+65*60000)||m>=350&&m<380?12*H:0
      else if(how==='shut'){lent=closes(t)&&closes(t+H/2)?0:(120-m+1440)%1440*60000;if(!closes(t+lent))lent+=day}
      else lent=0
      return lent!==was
    },
    /** The hour that choice would lead to, without going there (the phone's 時光機). */
    peek(value){const real=Date.now(),was=[mode,offset];mode=value;fit(real,true);const at=real+offset;[mode,offset]=was;return at},
    set(value){
      if(common||!['auto','day','night'].includes(value)||value===this.mode)return
      moved=false;mode=value;fit(Date.now(),true)
      try{if(mode==='auto')localStorage.removeItem(key);else localStorage.setItem(key,mode)}catch{}
      for(const f of listeners)try{f(mode)}catch{}
    },
    listen(f){listeners.add(f)}
  }
})()
window.bl12Clock=clock
const canvas=document.getElementById('game')
const boot=window.stationLoad
if(boot.failed)return
if(!window.bl12Ads){boot.fail('Station scripts unavailable');return}
const ads=window.bl12Ads
const pad=document.getElementById('pad'),stick=document.getElementById('stick')
const volume=document.getElementById('volume'),body=document.body
const touchDevice=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
// (2026-12-30) Which of the two one plays with is what one did last, not what the machine could do: a laptop with a touch screen had the stick on
// it all the time, and no letters on its buttons. (`touch`: the stick; without it the keys stand on the buttons, tools/station.css.)
const byHand=on=>{if(body.classList.contains('touch')!==on&&(on||!move))body.classList.toggle('touch',on)}
body.classList.toggle('touch',touchDevice&&!matchMedia('(pointer:fine)').matches)
window.addEventListener('pointerdown',e=>{if(e.pointerType)byHand(e.pointerType!=='mouse')},true)
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))byHand(false)},{capture:true,passive:true})
const axes=window.bl12Touch=[0,0,0,0,0,0,0,0,0,0,touchDevice?1:0]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let steady=null
function syncMotion(){axes[34]=Number(steady??motion.matches)}
motion.addEventListener?.('change',syncMotion)
syncMotion()
const MOVE_X=0,MOVE_Y=1,YAW=2,PITCH=3,ACTIVE=4,LOCK=5,RUNNING=6,RECOVERY=7,MUTE=8,FAST=9
let audio, away=document.hidden, muted=false, failures=0, retryId=0, checkedAt=0, wasInterrupted=false
// iPhone Safari can hand back a context after a background tab that never sounds
// again: resume() stays pending, or it reports running with a stopped clock. From
// the return until the context runs with its clock moving, the next real tap, click
// or key replaces it with a fresh one made inside that gesture (src/audio.ts).
let rebuildAudio, rebuilding=false, doubt=null, rebuilds=0, left=false
let heardDay=false, nightClock, nightRebuilds=0
let closed=false, torch=false, restoreLamp=false, start=-1, end=-1, cutoff, parkTimer
let told
const screen={x:0,y:0,w:0,h:0}
// The simulation owns occupancy, world hit tests and food. JS supplies discrete
// and held commands and the same touch targets and shortcuts on desktop and phone.
let onboard=false,meal=-1,canSit=false,atSeat=false
const $ride=id=>document.getElementById(id)
const chair=$ride('chair'),bite=$ride('bite'),toss=$ride('toss')
function order(n,x,y){
  if(!onboard&&((n<3&&!canSit&&!atSeat)||n===6||n===7))return
  // An order on its way to the game goes first (deliver): both use the one slot.
  if(axes[43]>20)return
  if(n===5||n===8)endBite(true)
  axes[43]=n
  if(n===2){
    axes[44]=x/canvas.clientWidth;axes[45]=y/canvas.clientHeight
    // (2026-12-30, src/small) The picture is seen from the floor: where a person who stands there has that place.
    const at=window.bl12Small?.point(2*axes[44]-1,1-2*axes[45]);if(at){axes[44]=(at.x+1)/2;axes[45]=(1-at.y)/2}
  }
  canvas.focus({preventScroll:true})
}
chair.onclick=()=>order(1)
// (2026-12-22) Throw what is in hand where you look (src/player/swing.ts). Held, the arm draws back and it goes harder;
// let go, it flies; the same finger turns the view meanwhile. A key or a plain click is a light throw. [48]: 1 while
// held, 2 never mind.
let pulling=null,pulled=0
function pull(source,x=0,y=0){
  if(pulling||meal<1||toss.hidden||axes[35])return
  pulling={source,x,y};axes[48]=1
  toss.classList.add('held')
  order(8)
}
function letGo(source,cancel=false){
  if(!pulling||source!==undefined&&pulling.source!==source)return
  pulling=null;pulled=performance.now();axes[48]=cancel?2:0
  toss.classList.remove('held')
}
toss.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  e.preventDefault()
  try{toss.setPointerCapture(e.pointerId)}catch{/* capture is optional */}
  pull(e.pointerId,e.clientX,e.clientY)
})
toss.addEventListener('pointermove',e=>{
  if(pulling?.source!==e.pointerId)return
  const size=Math.min(canvas.clientWidth,canvas.clientHeight)||1
  axes[YAW]+=(e.clientX-pulling.x)*(axes[34]?78:107)/size
  axes[PITCH]+=(pulling.y-e.clientY)*(axes[34]?68:93)/size
  pulling.x=e.clientX;pulling.y=e.clientY
})
for(const kind of ['pointerup','pointercancel','lostpointercapture'])toss.addEventListener(kind,e=>letGo(e.pointerId,kind==='pointercancel'))
toss.addEventListener('contextmenu',e=>e.preventDefault())
// A screen reader's click, not the one tools/phone/fingers.js sends after a touch lets go.
toss.onclick=e=>{if(e.detail===0&&performance.now()-pulled>600){axes[48]=0;order(8)}}
// (2026-12-18) Breakfast is ordered on the phone (快到了, phone/delivery.js), no bag: the app asks for the drop
// (21–26) and the game brings it down as soon as the hands are free. A lit torch is put down for it and comes
// back once the breakfast is gone, as the bag used to do. (2026-12-26) There is one order at a time: what still waits is replaced.
// (2026-12-28) 臭豆腐, 20 in the app, is food; the bag that several things come in is 30.
const good=id=>id>10&&id<15||id>16&&id!==20
function deliver(id){
  // (2026-12-25) What isn't food comes from src/goods.ts.
  // (2026-12-31: always. A dish that was sent again in that very picture isn't in `state` yet; then both were on their way, and neither came.)
  if(good(id)){axes[43]=20;window.bl12Goods?.deliver(id);return}
  window.bl12Goods?.cancel()
  endBite(true)
  if(torch){restoreLamp=closed;setLight(false)}
  // (2026-12-27) 鐵板麵 and 雞排, 15 and 16 in the app, are the kit's twelfth and thirteenth (src/player/meal.ts names), 臭豆腐 its fourteenth.
  axes[43]=20+(id===20?14:id>14?id-3:id)
}
function openFood(){
  const p=window.bl12Phone
  if(!p)return
  if(document.pointerLockElement)document.exitPointerLock()
  p.food.open()
}

// A hold is sampled by the game when a gesture ends. A short tap starts
// immediately and stays a single action even on a low frame rate phone.
let biteSource=null,dwell=0
function endBite(cancel=false){
  clearTimeout(dwell);dwell=0
  if(cancel&&axes[43]===4)axes[43]=0
  biteSource=null;axes[46]=0
  bite.classList.remove('held')
}
function startBite(source){
  if(meal<1||axes[35]||biteSource!==null)return
  biteSource=source;axes[46]=meal
  bite.classList.add('held')
  order(4)
}
function holdScene(press){
  if(meal<1||!press||axes[35]||biteSource!==null)return
  const id=meal
  clearTimeout(dwell)
  dwell=setTimeout(()=>{
    if((press===mousePress||press===tap)&&!press.moved&&meal===id){
      press.held=true;startBite(press)
    }
  },275)
}
function leaveScene(press,cancel=false){
  if(press&&press===biteSource)endBite(cancel)
  else {clearTimeout(dwell);dwell=0}
}
bite.addEventListener('pointerdown',e=>{
  if(e.button!==0||biteSource!==null)return
  e.preventDefault()
  bite.setPointerCapture(e.pointerId)
  startBite(e.pointerId)
})
bite.addEventListener('pointermove',e=>{
  if(e.pointerId!==biteSource)return
  const r=bite.getBoundingClientRect()
  if(e.clientX<r.left-14||e.clientX>r.right+14||e.clientY<r.top-14||e.clientY>r.bottom+14)endBite(true)
})
for(const kind of ['pointerup','pointercancel','lostpointercapture'])
  bite.addEventListener(kind,e=>{if(e.pointerId===biteSource)endBite(kind!=='pointerup')})
bite.addEventListener('contextmenu',e=>e.preventDefault())
// Enter and screen reader activation do not produce pointer events.
bite.onclick=e=>{if(e.detail===0&&meal>0&&biteSource===null)order(4)}
function rideTap(x,y){
  if(window.bl12Memorial?.blocks('tap')||window.bl12Duel?.blocks('tap'))return false
  if(axes[35]||(!onboard&&!canSit&&meal<0))return false
  if(meal>0&&!airborne){order(4);return true}
  if(!atSeat&&canSit&&y>canvas.clientHeight*.46){order(2,x,y);return true}
  return false
}
// The ride array (src/journey.ts): [106] the hands (0 free, 1 food, 2 an empty), [107] the order (1 waiting, 2 in the air, 3 it could not be brought).
const state=new Float32Array(108)
let uiState,airborne=false
window.bl12Ride=data=>{
  state.set(data)
  onboard=data[0]>=0
  canSit=data[6]>=0
  atSeat=(data[5]>=0||data[7]>0)
  const available=data[47]>0
  const oldMeal=meal
  meal=available?data[20]:-1
  airborne=data[107]===2
  if(oldMeal!==meal)endBite(true)
  // Closing can catch either a meal or a two-handed extinguisher in use.
  // Wait for the release animation before reaching for the flashlight.
  // (2026-12-22) Nor while an order from 快到了 is still coming down to free hands: its model may just be loading.
  // (2026-12-22) A lit torch keeps an order up in the air for ever: down with it once more.
  if(data[107]===1&&torch&&!axes[35]&&!window.bl12Memorial?.here){restoreLamp=closed;setLight(false)}
  if(meal<0&&available&&restoreLamp&&data[107]!==1&&!(axes[43]>20)){
    restoreLamp=false
    if(closed&&!axes[35])setLight(true)
  }
  if(!window.bl12Trip)window.bl12Trip=state
  // Subtitles: src/captions.ts.
  const ui=Number(onboard)+2*canSit+4*atSeat+8*available+16*(meal+1)+128*data[21]+1024*data[22]+2048*airborne
  if(uiState!==ui){
    uiState=ui
    body.classList.toggle('onboard',onboard)
    chair.hidden=!atSeat&&!canSit
    chair.classList.toggle('up',atSeat)
    chair.setAttribute('aria-label',atSeat?'起身':'坐下')
    chair.title=(atSeat?'起身':'坐下')+' (C)'
    chair.querySelector('span').textContent=atSeat?'起身':'坐下'
    // In the air the parcel isn't in hand yet: the bite button waits for the catch.
    bite.hidden=meal<=0||airborne
    body.classList.toggle('holding',meal>0)
    bite.classList.toggle('busy',!data[22])
    bite.title=!data[21]?(meal===6?'點一下插吸管，按住直接喝':meal>6?'點一下掀蓋，按住直接吃':'點一下拆開，按住直接吃'):
      meal===6?'點一下喝一口，按住連續喝':'點一下吃一口，按住繼續吃'
    bite.setAttribute('aria-description',bite.title)
    bite.setAttribute('aria-label',meal===6?'按住喝':'按住吃')
    body.classList.toggle("breakfast",meal>=0)
    extras=''
  }
  breakfastExtras(data)
  eatSlots()
  if(meal>0)bite.style.setProperty('--step',data[100]===3||data[100]===4?String(data[101]):'0')
}
// (2026-12-18) The eat and throw buttons keep both their slots from the order (快到了 sets foodOrder) through the
// drop and the meal until the empty is gone. The row: [seat][alarm] [mouth][throw] [spray][throw it][take / put
// back] [phone]. What can come and go mid-meal (seat, alarm) sits left of the pair, so nothing in the row moves
// under a finger; the fire extinguisher's buttons, right of it, are offered only to empty hands and never move when
// the pair goes. After the throw the two slots stay until the phone goes up or no seat or alarm is left for their
// going to shift (station.css: .eatSlots).
let slots=false
const passing=['chair','alarm','serviceBell']
function eatSlots(){
  // (2026-12-30: not while it waits at one's side in a snow fight, src/online/snow.ts: the snow's key stands there.)
  if(body.classList.contains('aside'))slots=false
  else if(meal>0||state[106]>0||state[107]>0||body.classList.contains('foodOrder'))slots=true
  else if(slots&&(body.classList.contains('raised')||!passing.some(id=>{const b=$ride(id);return b&&!b.hidden})))slots=false
  body.classList.toggle('eatSlots',slots)
}
// (2026-12-18) The throw button and its aim mark; once only the empty is left the bite button goes.
let extras=''
function breakfastExtras(data){
  const aim=meal>0?data[102]:0,use=meal>0?data[105]:0
  const key=[aim,use,meal].join()
  if(key===extras)return
  extras=key
  toss.hidden=!aim
  toss.classList.toggle('target',aim===2)
  toss.setAttribute('aria-label',aim===2?'丟向乘客':'丟地上')
  toss.title=toss.getAttribute('aria-label')+' (T)'
  body.classList.toggle('tossing',aim>0)
  body.classList.toggle('tossTarget',aim===2)
  if(meal>0&&use===3){
    bite.hidden=true
    endBite(true)
  }
}

// The hours come from the same timetable used by the simulation. Suppress a queued
// Safari resume if it fires before the first frame after an overnight sleep.
function quiet(){
  const minute=(Math.floor(clock.now()/60000)+480)%1440
  return !onboard&&(closed||(minute>=start&&minute<end))
}
function park(){
  clearTimeout(parkTimer);parkTimer=0
  if(quiet()&&audio?.state==='running'){
    wasInterrupted=true
    try{audio.suspend().catch(()=>{})}catch{}
  }
}
function silence(){
  mobileWeb.playback("station",false)
  clearTimeout(retryId);checkedAt++
  axes[RUNNING]=0
  if(audio?.state!=='running')return
  // A sleeping tab may still have active audio when the deadline fires.
  if(document.hidden||!closed){park();return}
  // The mixer has already stopped all sources here. Allow its 400 ms startup
  // retry to retire before parking the now silent mixer for the night.
  if(!parkTimer)parkTimer=setTimeout(park,850)
}
function setLight(on){
  if(on&&meal>=0){endBite(true);if(!(axes[43]>20))axes[43]=5}
  torch=!!on
  axes[36]=+torch
  // Control Center can close before the next handset clock tick.
  const phone=window.bl12Phone
  if(phone?.page==='torch')phone.torch.refresh()
}
function onPhone(x,y){
  if(meal>=0||axes[35]||(!closed&&!torch)||axes[LOCK]||screen.w<=0)return false
  const box=canvas.getBoundingClientRect()
  return Math.abs(x-box.left-screen.x*box.width)<=Math.max(22,screen.w*box.width)&&
         Math.abs(y-box.top-screen.y*box.height)<=Math.max(22,screen.h*box.height)
}
// The phone in the hand: its torch; or, touched where 時光機's card lies on its glass (2026-12-27), it comes up with that.
function touchPhone(y){
  const phone=window.bl12Phone,box=canvas.getBoundingClientRect(),low=(y-box.top-screen.y*box.height)/(screen.h*box.height)
  if(phone?.waits&&low>.38&&low<.77)phone.hours.meet()
  else setLight(!torch)
}
// (2026-12-20) The torch's brightness, 1 (dim, short) to 5 (bright, far), set in the 手電筒 app (phone/torch.js);
// 4 is the torch as it always was. The game reads 0 while the torch is off.
let lampLevel=5
window.bl12Torch=(x,y,w,h)=>{
  screen.x=x;screen.y=y;screen.w=w;screen.h=h
  return torch?lampLevel:0
}
window.bl12Hours=(night,from,to)=>{
  start=from;end=to
  closed=night;body.classList.toggle('closed',night)
  restoreLamp=night&&(meal>=0||!!window.bl12Hands)
  screen.w=0;setLight(night&&!restoreLamp)
  clearTimeout(cutoff);clearTimeout(parkTimer);parkTimer=0
  if(closed){
    // Closing on a player who's already listening must not wait for another gesture. Only the
    // daytime mixer parks. The existing handset output carries the whole overnight scene.
    if(!muted&&!away&&(audio?.state==='running'||heardDay))window.bl12Phone?.a.sound.enable()
    silence()
  }else{
    // Web Audio can continue after a tab stops drawing frames.
    const day=86400000,t=(clock.now()+28800000)%day
    cutoff=setTimeout(()=>{if(quiet())silence()},(from*60000-t+day)%day+1)
    returned()
  }
  updateButton()
  // The hall's borrowed hours are not the phone's business, nor the return to the player's own.
  if(!clock.lent&&told!==night+' '+from){told=night+' '+from;window.bl12Phone?.update('hours')}
  nightPhone()
}
// After closing the phone is the light: lowered, it stays in hand with the torch on (src/journey.ts walk).
// (2026-12-20) 收班後的北車 (src/night): the station no longer raises it when the lights go out (or on a night
// start), so it no longer lowers it in the morning either; the player raises it to film. The day is unchanged.
let raisedForNight=false
function nightPhone(){
  if(!window.bl12Phone)return
  raisedForNight=closed
}
function updateButton(){
  volume.classList.toggle('off',muted)
  const title=muted?'開啟聲音':'靜音'
  volume.setAttribute('aria-label',title);volume.title=title
  volume.setAttribute('aria-pressed',String(!muted))
}
function stateChanged(){
  if(!audio)return
  const running=audio.state==='running'
  // A tap can both start playback and open a poster link. On Safari the
  // first resume can finish after the station tab has already disappeared.
  if(quiet()){silence();return}
  if(running&&(document.hidden||muted||away)){
    axes[RUNNING]=0;wasInterrupted=true
    try{audio.suspend().catch(()=>{})}catch{}
    updateButton()
    return
  }
  axes[RUNNING]=running?1:0
  if(running){
    heardDay=true
    if(wasInterrupted)axes[RECOVERY]++
    wasInterrupted=false
    failures=0;clearTimeout(retryId)
  }else{
    wasInterrupted=true
    if(!document.hidden&&!away&&!muted&&failures<3){
      clearTimeout(retryId);retryId=setTimeout(()=>wake(false),350+400*failures)
    }
  }
  updateButton()
}
function unproven(){
  if(!audio||!doubt)return false
  if(audio.state==='running'&&audio.currentTime>doubt.t+.05){doubt=null;return false}
  return performance.now()-doubt.at>150
}
function wake(gesture,activation=gesture){
  if(muted||away||document.hidden||boot.failed)return
  if(gesture)failures=0
  const handset=window.bl12Phone?.a.sound
  if(quiet()){
    if(!handset||!gesture)return
    // Use the same trusted pointer-up, touch-end, click and key activations as the daytime mixer.
    // A WebKit route change can leave 'running' with a frozen clock, or a pending resume().
    const ctx=handset.ctx
    if(activation&&ctx&&nightClock?.ctx===ctx&&performance.now()-nightClock.at>400&&
       ctx.currentTime<=nightClock.t+.004&&nightRebuilds<2){
      nightRebuilds++;handset.rebuild()
    }else if(!ctx||ctx.state!=='running'||!handset.output.gain.value)handset.enable()
    const live=handset.ctx
    if(live&&(!nightClock||live!==nightClock.ctx||live.currentTime>nightClock.t+.004)){
      nightClock={ctx:live,t:live.currentTime,at:performance.now()}
    }
    return
  }
  mobileWeb.playback('station')
  if(activation&&rebuildAudio&&rebuilds<2&&unproven()){
    rebuilds++
    rebuilding=true;rebuildAudio();rebuilding=false
    handset?.rebuild()
    doubt={t:audio.currentTime,at:performance.now()}
  }else if(handset?.ctx&&handset.ctx.state!=='running')handset.enable()
  if(!audio)return
  if(audio.state==='closed'){updateButton();return}
  if(audio.state!=='running'){
    if(!gesture&&failures>=3)return
    failures++
    // Call resume synchronously inside the actual gesture, including touchend.
    // Safari may defer a foreground resume until the next user activation.
    try{audio.resume().then(stateChanged,updateButton)}catch{updateButton()}
    updateButton()
  }else if(!axes[RUNNING]||gesture)stateChanged()
}
function returned(){
  away=document.hidden
  if(left&&!away&&audio){left=false;rebuilds=0;doubt={t:audio.currentTime,at:performance.now()}}
  const phone=window.bl12Phone?.a.sound
  if(!muted&&!away&&phone?.ctx)phone.enable()
  if(quiet()){
    if(!away&&phone?.ctx){
      nightClock={ctx:phone.ctx,t:phone.ctx.currentTime,at:performance.now()}
      nightRebuilds=0
    }
    silence();return
  }
  if(muted||!audio||document.hidden)return
  failures=0;wake(false)
  // Safari can report running with a frozen clock after a route interruption.
  // Only rebuild that transport if its actual sample clock stopped advancing.
  const mark=++checkedAt, t=audio.currentTime
  setTimeout(()=>{
    if(mark!==checkedAt||document.hidden||muted||quiet())return
    if(audio.state!=='running'){wake(false);return}
    if(audio.currentTime<=t+.004){
      try{audio.suspend().then(()=>wake(false),()=>{})}catch{}
    }
  },650)
}
window.bl12Bind=(ctx,rebuild)=>{
  audio?.removeEventListener('statechange',stateChanged)
  audio=ctx;axes[ACTIVE]=1;rebuildAudio=rebuild
  if(audio){audio.addEventListener('statechange',stateChanged);stateChanged();if(!rebuilding)wake(false)}
  updateButton()
}
function toggleSound(){
  muted=!muted
  nightClock=undefined
  axes[MUTE]=Number(muted)
  if(!muted)wake(true)
  else{
    checkedAt++;clearTimeout(retryId)
    axes[RUNNING]=0
    mobileWeb.playback('station',false)
    audio?.suspend().catch(()=>{})
    window.bl12Phone?.a.sound.suspend()
  }
  updateButton()
  window.bl12Phone?.center.refresh()
}
// Resume on any press. Only a user activation (HTML's list, which Safari follows)
// may replace a context that did not come back.
const activation=e=>e.type==='touchend'||e.type==='click'||e.type==='keydown'||e.type==='mousedown'||
  e.type==='pointerdown'&&e.pointerType==='mouse'||e.type==='pointerup'&&e.pointerType!=='mouse'
for(const name of ['touchstart','pointerdown','pointerup','mousedown','touchend','click','keydown'])window.addEventListener(name,e=>{
  if(e.isTrusted&&e.code!=='KeyV'&&!e.target.closest?.('#volume,[for=volume]'))wake(true,activation(e))
},{passive:true,capture:true})
volume.addEventListener('click',()=>{toggleSound();canvas.focus({preventScroll:true})})
// Performances take over canvas gestures. Drop the previous gesture at either
// boundary so a held key, delayed pointer lock or second finger cannot leak out.
let motionLocked=false
window.bl12Movement={
  // The tap that opens 遊戲 after closing lets the station's own sound in as well: iPhone Safari asks for a gesture, and by the
  // time the hall is lit (src/show/hours.ts) the gesture is over.
  hear(){if(audio&&audio.state==='suspended'&&!muted&&!away)audio.resume().catch(()=>{})},
  get locked(){return motionLocked},
  set locked(on){
    if(motionLocked===on)return
    motionLocked=on
    reset()
    pad.hidden=on
    if(on&&document.pointerLockElement===canvas)document.exitPointerLock()
  }
}
// (2026-12-30) The browser would not give the mouse (a frame that forbids it): then a click does what it did before there was a lock.
// (Right after Esc every browser refuses for a second: once is no answer.)
let refusals=0
const refused=()=>refusals>1||!canvas.requestPointerLock
function denied(){
  refusals++;pointerLock()
}
function pointerLock(){
  const was=axes[LOCK]
  axes[LOCK]=Number(document.pointerLockElement===canvas)
  if(axes[LOCK])refusals=0
  // The mouse is let go of (Esc, the phone, a page over the station): what was being drawn back is not thrown when the key comes up.
  else if(was){endBite(true);letGo(undefined,true);window.dispatchEvent(new Event('bl12:letgo'))}
  axes[YAW]=axes[PITCH]=0
  body.classList.toggle('locked',!!axes[LOCK])
  leaveScene(mousePress,true)
  mousePress=null
  // A delayed grant can arrive with the phone up, which needs a cursor. (Not breakfast any more: Space eats, T throws.)
  if(axes[LOCK]&&(motionLocked||axes[35]))document.exitPointerLock()
  else if(axes[LOCK])canvas.focus()
}
document.addEventListener('pointerlockchange',pointerLock)
document.addEventListener('pointerlockerror',denied)
let mousePress
canvas.addEventListener('pointerdown',e=>{
  canvas.focus({preventScroll:true})
  // (2026-12-19) 博愛座保衛戰 (src/duel): in the fight the mouse buttons strike; nothing else happens on the view.
  if(motionLocked||window.bl12Duel?.pointer(e,true))return
  if(e.pointerType==='mouse'&&e.button===0&&window.bl12Things?.finger(-1,0,e.clientX,e.clientY))return
  if(e.pointerType==='mouse'&&e.button===0){
    if(!axes[LOCK])canvas.setPointerCapture(e.pointerId)
    mousePress={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:!!axes[35],
      phone:onPhone(e.clientX,e.clientY),ad:ads.point(e.clientX,e.clientY)}
    if(!mousePress.ad?.kind){if(axes[LOCK]||refused())holdScene(mousePress)}
    else if(window.bl12Hands)e.stopImmediatePropagation()
  }
})
function cancelMouse(e){if(e.pointerId===mousePress?.id){leaveScene(mousePress,true);mousePress=null}}
canvas.addEventListener('pointercancel',cancelMouse)
canvas.addEventListener('lostpointercapture',cancelMouse)
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&window.bl12Things?.finger(-1,1,e.clientX,e.clientY))return
  const p=mousePress
  if(!p||p.id!==e.pointerId||axes[LOCK])return
  if(!p.moved&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<=4)return
  if(!p.moved)leaveScene(p,true)
  p.moved=true
  const scale=(axes[34]?79.52:112)/Math.min(canvas.clientWidth,canvas.clientHeight)
  axes[YAW]+=(e.clientX-p.lastX)*scale;axes[PITCH]-=(e.clientY-p.lastY)*scale
  p.lastX=e.clientX;p.lastY=e.clientY
})
canvas.addEventListener('pointerup',e=>{
  if(window.bl12Duel?.pointer(e,false))return
  if(e.pointerType==='mouse'&&window.bl12Things?.finger(-1,2,e.clientX,e.clientY))return
  if(e.pointerId!==mousePress?.id)return
  const press=mousePress;mousePress=null
  leaveScene(press)
  if(press.moved||press.held||axes[35])return
  if(e.pointerType!=='mouse'||e.button!==0||!press||!window.platform)return
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>4)return
  // Somebody can step in front of it between down and up.
  if(press.ad?.kind){ads.tap(press.ad,e.clientX,e.clientY);return}
  if(axes[LOCK]&&(onboard||canSit||meal>=0)){
    // A captured pointer reports its old lock location. Aim with the
    // centre of the view, even when the last click was on the platform.
    rideTap(canvas.clientWidth*.5,canvas.clientHeight*.5)
    return
  }
  if(press.phone){touchPhone(e.clientY);return}
  // (2026-12-30) A free mouse on the station takes hold of the view and does nothing else, whatever the hands hold and wherever one could sit: the
  // same click ate the breakfast, sat down or caught the mouse, and nobody could tell which. Eating and sitting have their buttons and keys, and the caught mouse.
  if((axes[LOCK]||refused())&&rideTap(e.clientX,e.clientY))return
  if(axes[LOCK])return
  // Browsers in restricted frames keep drag look if pointer lock is denied. (The event tells of a refusal; a promise as well, in some.)
  try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{denied()}
})
document.addEventListener('mousemove',e=>{
  if(!axes[LOCK]||motionLocked)return
  const dx=e.movementX||0,dy=e.movementY||0
  const sensitivity=axes[34] ? .074 : .106
  axes[YAW]+=dx*sensitivity;axes[PITCH]-=dy*sensitivity
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
let move=null,look=null,tap=null
function center(){
  pad.classList.remove('engaged')
  pad.style.left=pad.style.top=pad.style.bottom=''
  stick.style.transform=''
  axes[MOVE_X]=axes[MOVE_Y]=axes[FAST]=0;move=null
}
function reset(){
  endBite(true);letGo(undefined,true)
  center();look=null;mousePress=null;tap=null;ads.reset()
  clearKeys();axes[YAW]=axes[PITCH]=0
}
function beginMove(t){
  const x=t.clientX,y=t.clientY,r=pad.getBoundingClientRect(),radius=r.width/2
  let a=r.left+radius,b=r.top+radius
  if(Math.hypot(x-a,y-b)>radius*1.16){
    a=x;b=y
    pad.style.left=(x-radius)+'px';pad.style.top=(y-radius-pad.offsetHeight+r.height)+'px';pad.style.bottom='auto'
  }
  pad.classList.add('engaged')
  move={id:t.identifier,x:a,y:b,r:radius*.63}
  steer(t)
}
function steer(t){
  const dx=t.clientX-move.x,dy=t.clientY-move.y,d=Math.hypot(dx,dy)
  const x=dx/Math.max(.1,d),y=dy/Math.max(.1,d),r=Math.min(move.r,d)
  const power=Math.max(0,Math.min(1,(d/move.r-.10)/.9))
  axes[MOVE_X]=x*power;axes[MOVE_Y]=-y*power
  move.at=performance.now()
  axes[FAST]=d>move.r*2.08?1:0
  stick.style.transform='translate3d('+x*r+'px,'+y*r+'px,0)'
}
// Reserve a possible visit until it resolves as a tap or a gesture. A
// deliberate swipe (including one that returns to its starting position)
// or a second finger hands the original position back to the controls.
function startGesture(id,x,y,left){
  if(left&&!move)beginMove({identifier:id,clientX:x,clientY:y})
  else if(!look)look={id,x,y}
}
function releaseTap(){
  const q=tap;leaveScene(q,true);tap=null
  if(q)startGesture(q.id,q.x,q.y,q.left)
}
// (2026-12-25) A finger whose lifting never came (a system gesture, a message over the page, an app's own browser) kept the stick pressed
// down and no other finger could take it. What lies on the glass is in every touch event: whoever isn't, has let go.
const aside=new Map()
function lifted(e){
  const there=id=>{for(const list of [e.touches,e.changedTouches])for(const t of list)if(t.identifier===id)return true;return false}
  if(move&&!there(move.id))center()
  if(look&&!there(look.id))look=null
  if(tap&&!there(tap.id)){leaveScene(tap,true);tap=null}
  for(const [id,at] of aside)if(!there(id)){aside.delete(id);window.bl12Things?.finger(id,2,...at)}
}
function touch(e){
  lifted(e)
  if(e.type==='touchcancel'&&e.target===canvas){leaveScene(tap,true);tap=null}
  // A thumb on the walking stick is independent of a food tap or hold.
  // Keep cancelling ordinary world taps when starting a multi-touch drag.
  if(e.touches.length>1&&tap&&meal<0)releaseTap()
  if(e.target!==canvas)return
  // (2026-12-19) 博愛座保衛戰: no walking, looking or tapping on the view during the fight (a tap skips the K.O.).
  if(motionLocked||window.bl12Duel?.blocks('touch')){
    e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()
    if(move)center();look=null;if(tap){leaveScene(tap,true);tap=null}
    return
  }
  // Keep native touch entrypoints out of JSPI callbacks. Our own
  // audio unlock below runs before propagation is stopped.
  e.stopImmediatePropagation()
  if(e.cancelable)e.preventDefault()
  const width=canvas.clientWidth,size=Math.min(width,canvas.clientHeight)
  for(const t of e.changedTouches){
    const id=t.identifier,x=t.clientX,y=t.clientY
    if(e.type==='touchstart'){
      body.classList.add('touch')
      const r=pad.getBoundingClientRect()
      const onPad=Math.hypot(x-(r.left+r.width*.5),y-(r.top+r.height*.5))<r.width*.58
      // (2026-12-23) A finger on what is being used right now (src/things) moves the hand on it, not the view.
      if(!onPad&&e.touches.length===1&&window.bl12Things?.finger(id,0,x,y)){aside.set(id,[x,y]);continue}
      const hit=!axes[35]&&ads.touchDown(x,y)
      const poster=(hit?.kind||!onboard&&meal<0)&&hit
      const left=onPad||(!axes[35]&&x<width*.44)
      const phone=onPhone(x,y)
      const foodFinger=meal>=0&&move&&!tap&&!left&&!look
      if((e.touches.length===1||foodFinger)&&!onPad&&(phone||poster||(onboard||canSit||meal>=0)&&!axes[35])){
        tap={id,x,y,left,poster,phone,start:performance.now()}
        if(!poster?.kind)holdScene(tap)
      }
      else{
        // (A thumb put on the stick while another has lain on it without moving: that one is a ghost.)
        if(onPad&&move&&performance.now()-move.at>700)center()
        startGesture(id,x,y,left)
      }
    }else if(e.type==='touchmove'){
      if(aside.has(id))aside.set(id,[x,y])
      if(window.bl12Things?.finger(id,1,x,y)||aside.has(id))continue
      if(tap?.id===id&&Math.hypot(x-tap.x,y-tap.y)>8)releaseTap()
      // (2026-12-25) The window changed its size, or something held them for a moment, and all was let go: the finger that still lies there
      // goes on from where it is, instead of a stick that is dead until it is lifted.
      if(move?.id!==id&&look?.id!==id&&tap?.id!==id)startGesture(id,x,y,!axes[35]&&x<width*.44)
      if(move?.id===id)steer(t)
      if(look?.id===id){
        axes[YAW]+=(x-look.x)*(axes[34]?78:107)/size
        axes[PITCH]+=(look.y-y)*(axes[34]?68:93)/size
        look.x=x;look.y=y
      }
    }else{
      if(window.bl12Things?.finger(id,2,x,y)){aside.delete(id);continue}
      aside.delete(id)
      if(move?.id===id)center()
      if(look?.id===id)look=null
      if(tap?.id===id){
        leaveScene(tap,e.type!=='touchend')
        if(!tap.held&&e.type==='touchend'&&performance.now()-tap.start<520&&Math.hypot(x-tap.x,y-tap.y)<=8){
           if(tap.poster?.kind)ads.tap(tap.poster,x,y)
           else if(tap.phone)touchPhone(y)
           else rideTap(x,y)
        }
        tap=null
      }
    }
  }
}
for(const kind of ['touchstart','touchmove','touchend','touchcancel'])
  window.addEventListener(kind,touch,{capture:true,passive:false})
const held=new Set()
function syncKeys(){
  const k=code=>Number(held.has(code))
  axes[37]=k('KeyD')-k('KeyA')+k('ArrowRight')-k('ArrowLeft')
  axes[38]=k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown')
  axes[39]=k('KeyE')-k('KeyQ')
  axes[40]=k('PageDown')-k('PageUp')
  axes[42]=k('ShiftLeft')||k('ShiftRight')
}
function clearKeys(){held.clear();syncKeys();axes[41]=0}
window.addEventListener('keyup',e=>{if(window.bl12Online?.key(e)){e.stopImmediatePropagation();return}window.bl12Duel?.key(e.code,false,e);if(e.code===biteSource)endBite();letGo(e.code);held.delete(e.code);
  // (A Mac says nothing of the other keys that come up while ⌘ is down.)
  if(e.key==='Meta')held.clear();syncKeys()},true)
document.addEventListener('focusin',e=>{if(e.target.isContentEditable||e.target.matches('input:not([type=range]),textarea,select,iframe'))clearKeys()})
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
  // (2026-12-30) The online edition's own keys, and all of them while a name is typed (src/online/index.ts).
  const net=window.bl12Online?.key(e)
  if(net){if(net!=='typed')e.preventDefault();e.stopImmediatePropagation();return}
  // (2026-12-19) 余家昶先生紀念角 (src/memorial): in its zone only 獻花 (H) and the story (I) are kept, and during the
  // flower shot only walking, sound, fullscreen and steady; the rest is ignored here and in the extinguisher's and the
  // alarm's own handlers, which come after this one.
  if(window.bl12Games?.key(e)){e.preventDefault();e.stopImmediatePropagation();return}
  if(window.bl12Memorial?.blocks(e.code)){e.preventDefault();e.stopImmediatePropagation();return}
  // (2026-12-19) 博愛座保衛戰 (src/duel): 1/2 answer her; the active fight handles attacks, movement and Escape.
  const p=window.bl12Phone
  if(e.target.isContentEditable||e.target.matches?.('textarea,select,input:not([type=range])')){
    if(e.code==='Escape')e.target.blur()
    return
  }
  if(window.bl12Duel?.key(e.code,true,e)){e.preventDefault();e.stopImmediatePropagation();return}
  if(e.target.matches?.('input[type=range]')&&!e.code.startsWith('Key')&&e.code!=='Tab')return
  if(e.code==='Tab'||e.code.startsWith('Arrow')||['Home','PageUp','PageDown'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  byHand(false)
  if(p&&window.platform&&['KeyP','Tab'].includes(e.code)){p.press();return}
  if(p?.open&&['Escape','Backspace','Enter','KeyQ'].includes(e.code)){
    if(e.code==='Enter'&&e.target.closest?.('button'))return
    e.preventDefault();p.key(e);return
  }
  if(!p?.open){
    let n=0
    if((atSeat||canSit)&&e.code==='KeyC'||atSeat&&e.code==='KeyE')n=1
    // (2026-12-18) B opens 快到了 on the phone (the bag's key).
    if(e.code==='KeyB'&&p){e.preventDefault();openFood();return}
    if(meal>0&&!airborne&&e.code==='Space'){e.preventDefault();startBite(e.code);return}
    if(meal>0&&!toss.hidden&&e.code==='KeyT'){e.preventDefault();pull(e.code);return}
    if(n){e.preventDefault();order(n);return}
  }
  if(e.code==='Home'&&!motionLocked)axes[41]=1
  if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageDown','PageUp'].includes(e.code)){
    if(!motionLocked){held.add(e.code);syncKeys()}
  }
  if(e.code==='KeyM'){steady=!axes[34];syncMotion();return}
  if(e.code==='KeyV'){toggleSound();return}
  if(e.code==='KeyF'){
    if(document.fullscreenElement)document.exitFullscreen()
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})
    else window.platform?.SetFullscreen(1)
  }
},true)
window.addEventListener('blur',reset)
window.addEventListener('resize',reset)
function background(){
  reset();checkedAt++;clearTimeout(retryId)
  away=true;left=true;doubt=null;axes[RUNNING]=0
  window.bl12Phone?.a.sound.suspend()
  if(!audio)return
  wasInterrupted=true
  if(audio.state==='running'){
    try{audio.suspend().catch(()=>{})}catch{}
  }
}
window.addEventListener('stationlost',()=>{
  muted=true;axes[MUTE]=1;silence();background()
})
window.addEventListener('pagehide',background)
window.addEventListener('pageshow',returned)
window.addEventListener('focus',returned)
document.addEventListener('visibilitychange',()=>{if(document.hidden)background();else returned()})
document.addEventListener('resume',returned)
updateButton()
// Keep the handset independent of the station startup and feeds.
// (2026-12-24) A second try: without it there was no phone until the page was loaded again.
const handset=()=>import('./phone/phone.js')
handset().catch(()=>new Promise(r=>setTimeout(r,1200)).then(handset)).then(({mount})=>{
  window.bl12Phone=mount({
    get closed(){return closed},get torch(){return torch},
    get muted(){return muted},get steady(){return !!axes[34]},
    motion(){steady=!axes[34];syncMotion()},
    lamp:()=>setLight(!torch),
    // (2026-12-20) 手電筒 (phone/torch.js): on or off, and the brightness, shared with 控制中心.
    light:on=>setLight(on),
    get level(){return lampLevel},
    set level(n){lampLevel=Math.max(1,Math.min(5,Math.round(n)))},
    look(x,y){axes[YAW]-=x;axes[PITCH]+=y},
    // 快到了 (phone/delivery.js): the hands, the drop, and where the food goes.
    food:{root:'phone/',at:'station',
      state:()=>{
        const goods=window.bl12Goods?.state()
        return {ready:!!window.bl12Trip,good:goods?.hands,pantry:state[106]||(goods?.hands?1:0),pending:goods?.coming||state[107],quiet:!!(window.bl12Memorial?.here||goods?.quiet),over:!!goods?.over,night:closed}
      },
      prepare:id=>{if(good(id))window.bl12Goods?.prepare(id)},
      deliver,
      where:()=>window.bl12Social?.place().text??'台北車站 · 板南線月台'},
    raise(on){
      // (2026-12-26, Sweep) What the hands hold goes down first; the phone waits for that (phone/phone.css).
      body.classList.toggle('making',on&&(meal>=0||!!window.bl12Goods?.state().hands))
      if(on&&meal>=0){endBite(true);if(!(axes[43]>20))axes[43]=5}
      // (2026-12-18) Lowered at night with breakfast put away: the torch goes down so it comes back to the hand.
      // (2026-12-22) The same for an order that waits for free hands.
      if(!on&&torch&&(state[106]>0&&meal<0||state[107]===1)){restoreLamp=closed;torch=false}
      axes[35]=+on
      if(axes[LOCK])document.exitPointerLock()
      // Keep the other thumb's stick and any active look drag.
      if(mousePress)mousePress.moved=true
      tap=null;ads.reset();setLight(torch)
    }
  })
  nightPhone()
}).catch(error=>console.error('Handset unavailable',error))
})()
