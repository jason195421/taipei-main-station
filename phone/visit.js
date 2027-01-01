import {Move,clamp} from './motion.js'
import {esc} from './phone-ui.js'
import {icon} from './icons.js'
// Two things that come to the handset after closing (2026-12-22, src/night/scenes/phone.ts owns what they mean and when):
// an AirDrop from 「你」, and somebody's live stream of the empty platform. Both can always be put away.
const $=id=>document.getElementById(id)
const waves='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M8.6 15.6a5 5 0 1 1 6.8 0M5.9 18.4a9 9 0 1 1 12.2 0"/><path d="m12 12.4 4 7.6H8Z" fill="currentColor" stroke="none"/></svg>'

export class Visit{
 constructor(phone){
   this.p=phone
   const drop=this.drop=document.createElement('section')
   drop.id='airdrop';drop.hidden=true;drop.setAttribute('role','alertdialog');drop.setAttribute('aria-label','AirDrop')
   drop.innerHTML='<div class="dropCard"><header>'+waves+'<b>AirDrop</b></header><p></p><img alt="" width="360" height="480"><footer><button type="button" data-drop="no">拒絕</button><button type="button" data-drop="yes">接受</button></footer></div>'
   drop.addEventListener('click',e=>{e.stopPropagation();const k=e.target.closest('[data-drop]')?.dataset.drop;if(k)this.answer(k==='yes')})
   this.in=new Move({y:0},at=>{const y=clamp(at.y,0,1.1);drop.style.setProperty('--on',clamp(y*1.3).toFixed(3));drop.firstElementChild.style.transform='scale('+(.86+.14*y).toFixed(4)+')'},.003)
   const live=this.live=document.createElement('section')
   live.id='live';live.hidden=true;live.setAttribute('role','dialog');live.setAttribute('aria-label','直播')
   live.innerHTML='<canvas width="360" height="480"></canvas><header><i class="cuiFace" style="--h:214">'+esc('你')+'</i><span><b>你</b><small></small></span><em>直播</em><button type="button" aria-label="離開直播">'+icon('cross',20)+'</button></header><ol></ol>'
   live.querySelector('button').addEventListener('click',e=>{e.stopPropagation();this.leave()})
   $('display').append(live,drop)
 }
 /** The screen is up, awake, and nothing else has it. */
 get ready(){const p=this.p;return p.open&&!p.asleep&&!p.cover.open&&!p.call.busy&&!p.dipped}
 /** 「你」想要分享…: `on(true|false)` when it is answered. */
 offer(src,on){
   const {drop}=this
   this.on=on;clearTimeout(this.gone)
   drop.querySelector('p').textContent='「你」想要分享一張照片。'
   drop.querySelector('img').src=src
   drop.hidden=false;this.in.set({y:0});this.in.go({y:1},{response:.38,damping:.82})
   this.p.a.sound.play('ding')
 }
 answer(yes){const on=this.on;this.on=undefined;this.shut();on?.(yes)}
 shut(){
   if(this.drop.hidden)return
   this.on=undefined
   this.in.go({y:0},{response:.26},()=>{if(!this.on)this.drop.hidden=true})
 }
 /** The stream, over 脆. `left` when it is put away. The caller draws into the canvas it gets back. */
 watch(left){
   const {live}=this
   this.left=left;live.hidden=false;live.querySelector('ol').innerHTML='';this.watching(1)
   live.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
   return live.querySelector('canvas')
 }
 watching(n){this.live.querySelector('small').textContent=n+' 人正在看'}
 comment(who,text){
   const li=document.createElement('li');li.innerHTML='<b>'+esc(who)+'</b>'+esc(text)
   const list=this.live.querySelector('ol');list.append(li);while(list.children.length>4)list.firstChild.remove()
   li.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
 }
 leave(){
   if(this.live.hidden)return
   const left=this.left;this.left=undefined
   this.live.hidden=true;left?.()
 }
 close(){this.shut();this.left=undefined;this.live.hidden=true}
}
