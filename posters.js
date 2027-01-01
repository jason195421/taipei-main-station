// What one points at in the station: the bells, and what can be used by hand. (2026-12-30: no print is a link any more.)
// Use the actual camera basis and occluders from the last rendered frame.
// No callbacks into WebAssembly in a Safari user gesture.
'use strict'
;(() => {
 const canvas=document.getElementById('game')
 const key='bl12.mounts.1'
 let previous=[]
 try{const raw=localStorage.getItem(key);if(raw)previous=raw.split(',').map(Number)}catch{}
 let frame=new Float32Array(0),count=0,when=-1e4
 let onFrame
 const firstView=new Promise(resolve=>{onFrame=resolve})
 let hover=null,target=null,mouseAim=false
 const locked=()=>document.pointerLockElement===canvas
 function prior(i){
   if(i<0){
      try{return crypto.getRandomValues(new Int32Array(1))[0]}catch{return Date.now()|0}
   }
   return Number.isInteger(previous[i])?previous[i]:-1
 }
 function install(order){
   // No history of interactions. Only the previous print indices are
   // required to guarantee a different placement at the next page load.
   try{localStorage.setItem(key,order)}catch{}
 }
 function view(data){
    if(onFrame){requestAnimationFrame(onFrame);onFrame=null}
    if(frame.length<data.length)frame=new Float32Array(data.length+160)
    frame.set(data);count=data.length;when=performance.now()
    window.bl12Phone?.frame(data)
    hint()
 }
 // Cast from the eye through the clicked CSS pixel.
 function hit(px,py){
    if(window.bl12Phone?.open||!count||document.hidden||performance.now()-when>750)return null
    // (2026-12-30, src/small) A rat's or a cockroach's picture is seen from the floor: the same place, from the eyes of whoever does what one does.
    const low=window.bl12Small?.point(px,py)
    if(low){px=low.x;py=low.y}
    const bell=window.bl12Bell?.hit(frame,px,py,count)
    if(bell)return bell
    // After closing, while something is going on (src/night), there is nothing to use.
    if(window.bl12Ads.still)return null
    return window.bl12Things?.hit(frame,px,py,count)||null
 }
 function point(x,y){
    if(locked())return hit(0,0)
    const r=canvas.getBoundingClientRect()
    return hit(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height)
 }
 function aim(){return !locked()&&hover?point(hover.x,hover.y):hit(0,0)}
 function hint(){
    const a=aim()
    const byMouse=!!a&&!!hover&&!locked()
    if(a===target&&mouseAim===byMouse)return
    target=a;mouseAim=byMouse
    window.bl12Bell?.hover(a&&a.kind!=='thing'?a:undefined)
    canvas.classList.toggle('over-ad',byMouse)
    // Pillar service bells already have a dedicated button beside the phone.
    document.body.classList.toggle('aiming',!!a&&a.kind!=='pier'&&!byMouse)
 }
 function open(a){
    if(a?.kind==='thing'){window.bl12Things.press(a);return true}
    if(a?.kind){window.bl12Bell.press(a);return true}
    return false
 }
 function reset(){
    count=0;hover=null;hint()
 }
 canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!locked()&&!e.buttons)hover={x:e.clientX,y:e.clientY}
    else hover=null
 })
 canvas.addEventListener('pointerleave',()=>{hover=null})
 document.addEventListener('pointerlockchange',()=>{
    hover=null;hint()
 })
 window.addEventListener('keydown',e=>{
    if(window.bl12Phone?.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    if(e.target!==canvas&&e.target!==document.body)return
    if(!['Enter','NumpadEnter','KeyF','KeyV'].includes(e.code))hover=null
 },true)
 window.bl12Ads={
    still:false,
    prior,install,view,reset,firstView,
    point,
    touchDown(x,y){hover=null;return point(x,y)},
    tap(ad,x,y){if(ad&&point(x,y)===ad)return open(ad);return false}
 }
})()
