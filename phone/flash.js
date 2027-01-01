import {calm} from './motion.js'

// (2026-12-30, David: 「make it exactly like iphone camera app」) 閃光燈 of the 相機: the small white bolt over the picture, as on an iPhone: with an A
// (自動, how it comes), yellow (開啟, or 自動 and it is going to flash), struck out (關閉). One touch goes on to the next, and says which.
// Then what an iPhone does: a little light first, to measure by, a moment of nothing, the flash, and the picture is taken in it. The light is the
// station's own (src/flash.ts asks `level`): what is in the picture is really lit. The front camera has no LED: the screen turns white instead.
// It is this phone's in the game, never the real one's: no camera and no torch of the device is asked for.
const BOLT='M13.3 2.8 6.3 13.2h4.8l-1.3 8 7.3-10.7h-5.1z'
const NAMES={auto:'自動',on:'開啟',off:'關閉'},NEXT={auto:'on',on:'off',off:'auto'}
const picture=mode=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26">'+
  '<path d="'+BOLT+'" fill="currentColor" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"'+(mode==='auto'?' transform="translate(-2.2 -.6)"':'')+'/>'+
  (mode==='off'?'<path d="M4.6 4.7 19.2 19.4" stroke="#000" stroke-width="4.2"/><path d="M4.4 4.5 19.1 19.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>':'')+
  (mode==='auto'?'<circle cx="18" cy="17.6" r="5.6" fill="#000"/><circle cx="18" cy="17.6" r="4.5" fill="currentColor"/><path d="m16.2 19.8 1.8-4.8 1.8 4.8m-3-1.5h2.4" fill="none" stroke="#000" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</svg>'
/** s: how long the first little light stays, when the flash comes, and how long until the next one can. */
const FIRST=.15,THEN=.25,AGAIN=.75
export class Flash{
  mode='auto';level=0
  started=0;asked=false;burnt=0;ready=0
  constructor(phone){this.p=phone}
  /** 自動 flashes in the dark: after closing. (In the memorial's corner only who switches it on.) */
  get due(){return this.mode==='on'||this.mode==='auto'&&!!this.p.a.closed&&!window.bl12Memorial?.here}
  /** Over the picture. */
  html(){return '<div class="camTop"><button data-do="flash" data-mode="'+this.mode+'" aria-label="閃光燈：'+NAMES[this.mode]+'">'+picture(this.mode)+'</button></div>'}
  show(){
    const b=this.p.app.querySelector('.camTop button');if(!b)return
    const due=this.due;b.classList.toggle('due',due)
    if(b.dataset.mode===this.mode)return
    b.dataset.mode=this.mode;b.innerHTML=picture(this.mode);b.setAttribute('aria-label','閃光燈：'+NAMES[this.mode])
  }
  next(){
    this.mode=NEXT[this.mode];this.show()
    const view=this.p.app.querySelector('.camera .view');if(!view)return
    view.querySelector('.flashSays')?.remove()
    const says=document.createElement('span');says.className='flashSays';says.setAttribute('role','status');says.textContent='閃光燈'+NAMES[this.mode]
    view.append(says);setTimeout(()=>says.remove(),1300)
  }
  /** The shutter. */
  press(){
    const {p}=this,now=performance.now()/1000
    if(this.started||p.nextPhoto)return
    if(!this.due||p.page!=='camera'){p.nextPhoto=true;return}
    if(now<this.ready)return
    this.started=now;this.asked=false;this.burnt=0
    if(p.front)this.white(true)
  }
  /** Every picture while the camera is open. */
  step(now){
    this.show()
    if(!this.started)return
    const {p}=this,t=now-this.started,front=p.front
    if(this.burnt){
      this.level=front?0:Math.exp(-(now-this.burnt)/.035)
      if(this.level<.03||now-this.burnt>.3)this.stop(now)
      return
    }
    if(t>THEN+1.5||this.asked&&!p.nextPhoto&&!front)return this.stop(now)
    if(!this.asked&&(t>=THEN||calm()&&!front)){this.asked=true;p.nextPhoto=true}
    this.level=front?0:this.asked?1:t<FIRST?.13*Math.min(1,t/.03):0
  }
  /** The picture has been taken; true if it was in the flash. */
  taken(){if(!this.started)return false;this.burnt=performance.now()/1000;return true}
  stop(now=performance.now()/1000){if(this.started)this.ready=now+AGAIN;this.started=0;this.asked=false;this.burnt=0;this.level=0;this.white(false)}
  /** The screen as the light. */
  white(on){
    const was=this.sheet;this.sheet=undefined
    if(on){this.sheet=document.createElement('i');this.sheet.className='flashSheet';document.getElementById('display').append(this.sheet)}
    was?.remove()
  }
}
