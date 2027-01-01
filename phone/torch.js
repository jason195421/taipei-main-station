import {icon} from './icons.js'
import {nav} from './phone-ui.js'

// 手電筒 (2026-12-20): the handset's rear LED, as in iOS's Control Center when the flashlight is held: one tall
// brightness slider (off at the bottom, then 微弱, 弱, 中, 強, 最強) and the round switch under it. It is the same
// torch as 控制中心 (tools/station.js: on or off and the level), so every control agrees; the game reads the
// level for the beam's power and reach (src/renderer.ts lamp). Day or night.
export const torchSymbol=['手電筒','torch','#3a3d45','#111216','<defs><radialGradient id="torchGlow" cx=".5" cy=".28" r=".62"><stop stop-color="#fff8d8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe9a0" stop-opacity=".28"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs><path fill="url(#torchGlow)" d="M8 0h48L41 26H23Z"/><path fill="#d9dbe0" d="M20 24h24l-3.6 9.4-4.4 4.6v17.4q0 2.6-2.6 2.6h-2.8q-2.6 0-2.6-2.6V38l-4.4-4.6Z"/><path fill="#9a9ca3" d="M20 24h24l-1.2 3.2H21.2Z"/><rect x="29.4" y="41" width="5.2" height="7.4" rx="2.6" fill="#45474e"/><circle cx="32" cy="44.7" r="1.5" fill="#ffd34d"/>']
const names=['關閉','微弱','弱','中','強','最強']
const glyph=on=>icon('lamp').replace('<svg','<svg class="'+(on?'on':'off')+'"')

export class Torch{
 constructor(phone){this.phone=phone}
 get on(){return !!this.phone.a.torch}
 get level(){return this.phone.a.level??5}
 show(){
   const p=this.phone
   p.app.innerHTML='<div class="stack ios torchApp">'+nav('手電筒')+
     '<div class="torchBody"><label class="torchDial"><span class="fill"></span><span class="steps">'+'<i></i>'.repeat(4)+'</span>'+
     glyph(false)+'<input type="range" min="0" max="5" step="1" aria-label="手電筒亮度" aria-orientation="vertical"></label>'+
     '<p class="torchState" aria-live="polite"></p>'+
     '<button type="button" class="torchSwitch" aria-pressed="false" aria-label="手電筒">'+glyph(false)+'</button></div></div>'
   const root=p.app.querySelector('.torchApp'),input=root.querySelector('input')
   // WebKit can deliver the launcher tap to the emerging slider a second time.
   // A fresh pointer or keyboard action works even during the opening transition.
   const opened=performance.now()
   let interacted=false
   const arm=()=>{interacted=true}
   root.addEventListener('pointerdown',arm,{capture:true,once:true})
   root.addEventListener('keydown',arm,{capture:true,once:true})
   const opening=()=>!interacted&&performance.now()-opened<320
   input.addEventListener('input',()=>opening()?this.refresh():this.set(Number(input.value)))
   root.querySelector('.torchSwitch').addEventListener('click',e=>{e.stopPropagation();if(!opening())this.toggle()})
   // A tap on the slider sets the level where it lands (the range input takes drags and the keyboard).
   // Tap the icon to light up immediately. Keep an already lit beam
   // at the level the player picked, including from Control Center.
   if(this.on)this.refresh()
   else this.set(5)
 }
 // 0 is off; 1–5 a level, which also turns it on (dragging the slider up from off lights it, as on iOS).
 set(v){
   const a=this.phone.a
   if(v<=0){if(this.on)a.light(false)}
   else{a.level=v;if(!this.on)a.light(true)}
   this.changed()
 }
 toggle(){
   this.phone.a.light(!this.on)
   this.phone.a.sound.play('ui')
   this.changed()
 }
 changed(){this.phone.update('light')}
 refresh(){
   const root=this.phone.app.querySelector('.torchApp')
   if(!root)return
   const on=this.on,level=this.level,shown=on?level:0
   const input=root.querySelector('input'),button=root.querySelector('.torchSwitch')
   if(+input.value!==shown)input.value=String(shown)
   input.setAttribute('aria-valuetext',names[shown])
   root.style.setProperty('--fill',shown/5*100+'%')
   root.classList.toggle('lit',on)
   root.style.setProperty('--glow',on?String(.18+.16*level):'0')
   const state=root.querySelector('.torchState'),text=on?'亮度：'+names[level]:'已關閉'
   if(state.textContent!==text)state.textContent=text
   if(button.getAttribute('aria-pressed')!==String(on)){
     button.setAttribute('aria-pressed',String(on))
     button.setAttribute('aria-label',on?'關閉手電筒':'開啟手電筒')
   }
 }
}
