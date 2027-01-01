// Suspending the page pauses the song in place (rest, wake), including the
// progress readout. No requests before play.
import {album,songs} from './songs.js'
const glyph={
 close:'M5.5 3.6 12 10.1 18.5 3.6 20.4 5.5 13.9 12 20.4 18.5 18.5 20.4 12 13.9 5.5 20.4 3.6 18.5 10.1 12 3.6 5.5Z',
 list:'M2 4h3v3H2zM8 4h14v2.5H8zM2 11h3v3H2zM8 11h14v2.5H8zM2 18h3v3H2zM8 18h14v2.5H8z',
 quiet:'M3 9h4l6-5v16l-6-5H3z',
 loud:'M1 9h4l6-5v16l-6-5H1zM13 8l1.5-1.5q5 5.5 0 11L13 16q3.7-4 0-8M17 4.2l1.5-1.5q8.5 9.3 0 18.6L17 19.8q7-7.8 0-15.6',
 loop:'M4 13H1V9q0-5 5-5h9V1l6 4.5-6 4.5V7H6q-2 0-2 2zm16-2h3v4q0 5-5 5H9v3l-6-4.5L9 14v3h9q2 0 2-2z',
 play:'M6 4c0-1.1 1.2-1.6 2-1l14 8c.8.5.8 1.5 0 2L8 21c-.8.6-2 .1-2-1z',
 pause:'M5 4q0-1 1-1h3q1 0 1 1v16q0 1-1 1H6q-1 0-1-1zM14 4q0-1 1-1h3q1 0 1 1v16q0 1-1 1h-3q-1 0-1-1z',
 next:'M21 4v16h-3v-7L5 20q-1 .4-1-1V5q0-1.4 1-1l13 7V4z'
}
const svg=g=>'<svg viewBox="0 0 24 24"><path fill="currentColor" d="'+glyph[g]+'"/></svg>'
export {svg as transportIcon}
const timestamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const total=songs.reduce((n,[,len])=>n+len,0)
export class Playlist{
 constructor(mix){
   this.mix=mix;this.which=0;this.offset=0;this.epoch=0;this.loading=false
   mix.playlist=this
   this.repeat=false;this.notice=()=>{}
   // (2026-12-27, wished for by players, David: w2-w6) Out loud, for everybody round one to hear (src/live/groove.ts); `hush`: not here.
   this.loud=this.hush=false
 }
 /** To the ears, or out of the phone's own small speaker into the hall: thin, all middle, and a little of it back from the walls. (2026-12-29: 2 dB less. Its peaks were cut off, .qa/loud.mjs.) */
 route(at=this.mix.ctx.currentTime){
   const {ctx}=this.mix,out=this.loud&&!this.hush
   if(!this.ways||this.ways.ctx!==ctx){
     const near=this.mix.gain(1),far=this.mix.gain(0),box=ctx.createGain(),filter=(type,frequency,Q,gain=0)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=frequency;f.Q.value=Q;f.gain.value=gain;return f}
     let last=box;for(const f of [filter('highpass',330,.7),filter('highpass',260,.7),filter('peaking',1500,.8,5),filter('lowpass',7200,.7)]){last.connect(f);last=f}
     last.connect(far)
     for(const [time,gain] of [[.043,.20],[.071,.15],[.117,.10]]){const d=ctx.createDelay(.2),g=ctx.createGain(),soft=filter('lowpass',2600,.6);d.delayTime.value=time;g.gain.value=gain;last.connect(d);d.connect(soft);soft.connect(g);g.connect(far)}
     this.ways={ctx,near,far,box}
   }
   this.ways.near.gain.setTargetAtTime(out?0:1,at,.05);this.ways.far.gain.setTargetAtTime(out?.98:0,at,.05)
   return this.ways
 }
 /** Nobody else is to hear it where one is now. */
 still(on){if(on===this.hush)return;this.hush=on;if(this.source)this.route()}
 get seconds(){
   return this.source?this.tape.el.currentTime:this.offset
 }
 /** (2026-12-28) An <audio> unpacks the song as it plays; all of it at once was 48 MB. Every context needs one of its own; an iPhone lets it play
  *  whenever its file has come if it was asked for in the player's tap (load). */
 deck(ctx){
   if(this.tape?.ctx!==ctx){
     if(this.tape){this.tape.el.pause();URL.revokeObjectURL(this.tape.el.src)}
     const el=new Audio();el.setAttribute('playsinline','');el.load()
     // (Paused from outside: a call, the headphones pulled out, the lock screen.)
     el.onpause=()=>{if(el.paused&&this.source&&!this.rested&&!el.ended){this.stop();this.draw()}}
     this.tape={ctx,el,out:ctx.createMediaElementSource(el),which:-1}
   }
   return this.tape
 }
 rest(){this.rested=true;if(this.source)this.tape.el.pause()}
 wake(){this.rested=false;if(this.source&&!this.loading&&this.tape.el.paused)this.tape.el.play().catch(()=>{})}
 stop(){
   this.epoch++;this.loading=false;this.controller?.abort()
   if(!this.source)return
   const t=this.mix.ctx.currentTime,{el,out}=this.tape,{level}=this
   this.offset=this.seconds
   this.mix.music=null
   level.gain.cancelScheduledValues(t)
   level.gain.setTargetAtTime(.0001,t,.009)
   this.source=null
   this.faded=new Promise(done=>setTimeout(()=>{el.pause();out.disconnect(level);level.disconnect();done()},60))
 }
 async play(){
   if(this.mix.muted){this.notice('請先點右上角開啟聲音');return}
   this.mix.enable()
   const ctx=this.mix.ctx
   if(!ctx)return
   const ticket=++this.epoch,which=this.which,tape=this.deck(ctx),{el,out}=tape
   this.loading=true;this.draw()
   try{
     let file
     if(tape.which!==which){
       const ac=this.controller=new AbortController()
       const r=await fetch('phone/sound/song'+(which+1)+'.mp3',{signal:ac.signal})
       if(!r.ok)throw Error('歌曲暫時無法播放')
       file=await r.blob()
     }
     await this.faded
     if(ticket!==this.epoch)return
     if(file){URL.revokeObjectURL(el.src);el.src=URL.createObjectURL(file);tape.which=which}
     this.offset=Math.min(this.offset,Math.max(0,songs[which][1]-.085))
     el.currentTime=this.offset
     const level=this.level=ctx.createGain();level.gain.value=0
     const ways=this.route();level.connect(ways.near);level.connect(ways.box)
     out.connect(level)
     this.source=out;this.mix.music=level
     this.mix.duck(ctx.currentTime)
     el.onended=()=>{
       if(this.epoch!==ticket)return
       out.disconnect(level);level.disconnect();this.mix.music=null
       this.source=null;this.offset=0
       this.which=this.repeat?which:(which+1)%songs.length
       if(!this.mix.muted)this.play();else this.draw()
     }
     if(!this.rested)await el.play()
   }catch{
      if(ticket===this.epoch){this.stop();this.draw();this.notice('歌曲暫時無法播放')}
   }finally{
      if(ticket===this.epoch){this.loading=false;this.draw()}
   }
 }
 /** A call pauses the song; it goes on when the call is over. */
 interrupt(on){
   if(on){if(this.source||this.loading){this.held=true;this.stop();this.draw()}}
   else if(this.held){this.held=false;this.play()}
 }
 act(verb){
   this.held=false
   if(verb==='list')return this.list(!this.listed)
   if(verb==='loop'){this.repeat=!this.repeat;this.draw();return}
   if(verb==='loud'){this.loud=!this.loud;if(this.source)this.route();else if(this.loud&&!this.loading){this.play();return}this.draw();return}
   if(verb.startsWith('pick')){
     const i=Number(verb.slice(4))
     if(!songs[i])return
     this.list(false)
     if(i===this.which&&(this.source||this.loading))return
     this.stop()
     if(i!==this.which)this.offset=0
     this.which=i;this.seeking=false;this.play();return
   }
   if(verb==='play'){
     if(this.source||this.loading)this.stop()
     else{this.play();return}
   }else{
     const resume=this.source||this.loading
     this.stop();this.offset=0
     this.seeking=false
     this.which=(this.which+(verb==='prev'?-1:1)+songs.length)%songs.length
     if(resume){this.play();return}
   }
   this.draw()
 }
 list(open){
   const panel=this.panel
   if(!panel?.isConnected)return
   const box=panel.querySelector('.tracks')
   if(open&&!box.childElementCount){
     box.innerHTML=songs.map(([title,len,img],i)=>'<button data-do="track-pick'+i+'"><img alt="" src="'+img+'"><span>'+title+'</span><time>'+timestamp(len)+'</time></button>').join('')
   }
   this.listed=open
   box.hidden=!open
   panel.querySelector('.record').inert=open
   panel.classList.toggle('listed',open)
   this.draw()
 }
 setVolume(value){
    const slider=this.panel?.querySelector('.volume input')
    if(slider&&slider.isConnected){
       if(+slider.value!==value)slider.value=value
       slider.style.setProperty('--playhead',value+'%')
    }
    if(this.mix.volume===value/100)return
    this.mix.volume=value/100
    if(this.mix.ctx)this.mix.duck(this.mix.ctx.currentTime)
 }
 show(app,notice){
    this.notice=notice
    const btn=(name,label,g)=>'<button data-do="track-'+name+'" aria-label="'+label+'">'+svg(g)+'</button>'
    app.innerHTML='<section class="stack playlist"><div class="albumBar"><i></i><b>'+album+'</b>'+btn('list','曲目','list')+'</div>'+
      '<div class="record"><img alt="" draggable="false"><div class="titleline"><h3></h3><small></small>'+btn('loop','單曲循環','loop')+'</div>'+
      '<div class="playhead"><input type="range" min="0" max="1000" step="1" aria-label="播放位置"><div><span></span><span></span></div></div>'+
      '<div class="transport">'+btn('prev','上一首','next')+btn('play','播放','play')+btn('next','下一首','next')+'</div>'+
      '<div class="volume">'+svg('quiet')+'<input type="range" min="0" max="100" aria-label="音樂音量">'+svg('loud')+'</div>'+
      '<button class="aloud" data-do="track-loud" aria-pressed="false">'+svg('loud')+'<span>擴音</span></button></div><div class="tracks scroll" hidden></div></section>'
    this.panel=app.querySelector('.playlist')
    this.listed=false
    const slider=this.panel.querySelector('.playhead input')
    const vol=this.panel.querySelector('.volume input')
    this.setVolume(Math.round(this.mix.volume*100))
    vol.oninput=()=>this.setVolume(+vol.value)
    let timer,drag=false
    // WebKit may end a touch seek with an input event and no change.
    // Commit the final position once, including a tap on the track.
    const commit=()=>{
       clearTimeout(timer)
       if(!this.seeking||!slider.isConnected)return
       this.seeking=false
       const resume=this.source||this.loading
       this.stop();this.offset=slider.value/1000*songs[this.which][1]
       if(resume)this.play()
       this.draw()
    }
    slider.onpointerdown=e=>{drag=true;slider.setPointerCapture(e.pointerId)}
    slider.oninput=()=>{
       this.seeking=true;this.updateTime();clearTimeout(timer)
       if(!drag)timer=setTimeout(commit,90)
    }
    slider.onpointerup=slider.onlostpointercapture=slider.onpointercancel=()=>{
       drag=false
       clearTimeout(timer);timer=setTimeout(commit,38)
    }
    slider.onchange=commit
    this.seeking=false;this.draw()
 }
 draw(){
    const view=this.panel
    if(!view?.isConnected)return
    const [name,,art,a,b]=songs[this.which]
    view.style.background='linear-gradient(167deg,'+a+','+b+')'
    const img=view.querySelector('img')
    if(img.getAttribute('src')!==art)img.src=art
    view.querySelector('h3').textContent=name
    view.querySelector('small').textContent=String(this.which+1).padStart(2,'0')+'　'+songs[this.which][5]
    view.querySelector('.albumBar b').textContent=this.listed?songs.length+' 首　'+timestamp(Math.round(total)):album
    view.querySelector('[data-do=track-loop]').setAttribute('aria-pressed',String(this.repeat))
    view.querySelector('[data-do=track-loud]').setAttribute('aria-pressed',String(this.loud))
    const list=view.querySelector('[data-do=track-list]')
    list.setAttribute('aria-expanded',String(this.listed))
    list.setAttribute('aria-label',this.listed?'回到播放畫面':'曲目')
    list.innerHTML=svg(this.listed?'close':'list')
    const btn=view.querySelector('[data-do=track-play]'),playing=this.source||this.loading
    btn.innerHTML=svg(playing?'pause':'play')
    btn.setAttribute('aria-label',playing?'暫停':'播放')
    view.classList.toggle('on',!!this.source)
    view.querySelectorAll('.tracks button').forEach((el,i)=>el.setAttribute('aria-current',String(i===this.which)))
    this.updateTime()
 }
 updateTime(){
   if(!this.panel?.isConnected)return
   const slider=this.panel.querySelector('.playhead input')
   const duration=songs[this.which][1]
   if(!this.seeking)slider.value=Math.min(1000,Math.round(this.seconds/duration*1000))
   const now=duration*Number(slider.value)/1000
   slider.style.setProperty('--playhead',slider.value/10+'%')
   const [start,end]=this.panel.querySelectorAll('.playhead span')
   start.textContent=timestamp(now);end.textContent='−'+timestamp(Math.max(0,duration-now))
 }
}
