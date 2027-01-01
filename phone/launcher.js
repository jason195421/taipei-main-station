import {cuiSymbol} from './cui.js'
import {deliverySymbol} from './delivery.js'
import {torchSymbol} from './torch.js'
import {jiaoSymbol} from './jiaobei.js'
import {hoursSymbol} from './hours.js'
import {meSymbol} from './me.js'
// The home screen. (2026-12-22) Every icon is drawn for this phone, on a 64-unit square: name, id, the two colours of
// its ground, and the picture.
const clockNow=()=>window.bl12Clock?.face()??Date.now()
const today=()=>new Date(clockNow()+8*3600000)
export const calendarArt=()=>{const d=today();return '<path fill="#c23b2e" d="M0 0h64v20H0z"/><g fill="#7d1f16"><circle cx="18" cy="6.500" r="2.600"/><circle cx="46" cy="6.500" r="2.600"/></g><text x="32" y="16.800" fill="#fff" font-size="9" font-weight="600" text-anchor="middle">星期'+'日一二三四五六'[d.getUTCDay()]+'</text><text x="32" y="51" fill="#1f4436" font-size="33" font-weight="650" letter-spacing="-1.500" text-anchor="middle">'+d.getUTCDate()+'</text><path fill="#e3d6bd" d="M64 48v16H48z"/><path fill="#c9b894" d="M64 48 48 64V51q0-3 3-3z"/>'}
// (2026-12-30, David) The apps that are ours come first, then those every phone has. The last four are the dock.
export const symbols=[
 deliverySymbol,
 cuiSymbol,
 hoursSymbol, // 時光機 (hours.js): the hour it is down here (2026-12-27)
 // 遊戲 (2026-12-22): no page of its own, it puts the phone away and opens the hall (src/show, phone.js action).
 ['遊戲','games','#2b3856','#131a2c','<rect x="10" y="39" width="44" height="15" rx="6" fill="#f2ead6"/><path fill="#d6c9a8" d="M10 47h44v1q0 6-6 6H16q-6 0-6-6z"/><path d="M25 41V25" stroke="#aeb7c4" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="19" r="9.500" fill="#e8402f"/><path d="M19.500 17.500a6 6 0 0 1 5-4.500" fill="none" stroke="#ffb3a6" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="25" cy="41" rx="6.500" ry="2" fill="#8f845f"/><circle cx="39" cy="44" r="4" fill="#ffb021"/><circle cx="48" cy="43" r="3.400" fill="#22a163"/>'],
 meSymbol, // 換人 (me.js): who one is down here (2026-12-27)
 jiaoSymbol, // 擲筊 (jiaobei.js): what the two blocks said (2026-12-26)
 ['音樂','sound','#2c7a6c','#124a43','<circle cx="29" cy="35" r="21" fill="#10201e"/><g fill="none" stroke="#ffffff1f"><circle cx="29" cy="35" r="17.500"/><circle cx="29" cy="35" r="14.300"/><circle cx="29" cy="35" r="11.200"/></g><circle cx="29" cy="35" r="7.600" fill="#ff8a5c"/><circle cx="29" cy="35" r="1.700" fill="#10201e"/><path d="M53 11v18.500L41 41" fill="none" stroke="#f6ead2" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="53" cy="11" r="4.200" fill="#f6ead2"/><path d="m43.500 36.500 3.600 3.800-7 5.200-2-2.200z" fill="#f6ead2"/>'],
 ['照片','photos','#f8ecd5','#e9d3ad','<g transform="rotate(-10 30 34)"><rect x="10" y="15" width="34" height="39" rx="3" fill="#fff"/><rect x="13" y="18" width="28" height="26" fill="#7a5ea8"/></g><g transform="rotate(7 36 34)"><rect x="19" y="13" width="34" height="40" rx="3" fill="#fff"/><rect x="22" y="16" width="28" height="27" fill="#79c9cf"/><circle cx="42" cy="24" r="4.300" fill="#ffc24d"/><path d="M22 36l8-8 7 7 5-4 8 8v4H22z" fill="#23705f"/></g>'],
 ['行事曆','calendar','#fffaf0','#fffaf0',''],
 ['時鐘','clock','#21506b','#112f44','<circle cx="32" cy="32" r="23.500" fill="#f6ecd6"/><circle cx="32" cy="32" r="23.500" fill="none" stroke="#0a2131" stroke-width="2.400"/><path stroke="#21506b" stroke-width="2.600" stroke-linecap="round" d="M32 12.500v3.600M32 47.900v3.600M12.500 32h3.600M47.900 32h3.600"/><g stroke="#17303f" stroke-linecap="round"><path id="hrs" stroke-width="4" d="M32 32V20"/><path id="min" stroke-width="3" d="M32 32V14.500"/><path id="sec" stroke="#ef6a3a" stroke-width="1.500" d="M32 37V13"/></g><circle cx="32" cy="32" r="2.600" fill="#ef6a3a"/>'],
 ['備忘錄','notes','#5aa07f','#356f56','<rect x="13" y="10" width="33" height="44" rx="4" fill="#fff8e6"/><path d="M19 20h21M19 27.500h21M19 35h14" stroke="#c7b48c" stroke-width="2.200" stroke-linecap="round"/><g transform="rotate(38 44 42)"><rect x="40.500" y="22" width="7.500" height="25" fill="#f5b83d"/><path d="M40.500 47h7.500l-3.750 7.500z" fill="#f7dcae"/><path d="m43 51.800 1.250 2.700 1.250-2.700z" fill="#26352e"/><rect x="40.500" y="18.500" width="7.500" height="4.500" rx="1.500" fill="#e0685c"/></g>'],
 ['提醒事項','tasks','#7a6be6','#4d3fbd','<rect x="12" y="13" width="15" height="15" rx="4.500" fill="#fff"/><path d="m15.500 20.500 3 3 5.500-6" fill="none" stroke="#4d3fbd" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 20.500h18M34 43.500h18" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><rect x="13.400" y="36.900" width="12.200" height="12.200" rx="3.700" fill="none" stroke="#fff" stroke-width="2.800"/>'],
 ['指南針','bearing','#e0ac4d','#a8701c','<circle cx="32" cy="32" r="23" fill="#fff6df"/><circle cx="32" cy="32" r="23" fill="none" stroke="#7c5011" stroke-width="2.400"/><path stroke="#c79c57" stroke-width="2" stroke-linecap="round" d="M32 13.500v3M32 47.500v3M13.500 32h3M47.500 32h3"/><g transform="rotate(34 32 32)"><path d="M32 13.500 37 32H27z" fill="#d2452f"/><path d="M32 50.500 27 32h10z" fill="#274a66"/></g><circle cx="32" cy="32" r="2.500" fill="#fff6df"/>'],
 torchSymbol, // 手電筒 (torch.js): the torch's brightness (2026-12-20)
 ['設定','settings','#93a1b3','#566274','<rect x="11" y="14" width="42" height="16" rx="8" fill="#fff"/><circle cx="45" cy="22" r="5.600" fill="#2fa36b"/><rect x="11" y="35" width="42" height="16" rx="8" fill="#2c3542"/><circle cx="19" cy="43" r="5.600" fill="#dfe6ee"/>'],
 // The dock.
 ['電話','calls','#4a90f0','#1c5dc9','<path transform="translate(8.200 8.200) scale(1.980)" fill="#fff" d="M6.600 2.900c.6-.6 1.600-.6 2.200.1l2.300 2.900c.5.6.5 1.500 0 2.100L9.800 9.600a13.600 13.600 0 0 0 4.600 4.600l1.600-1.300c.6-.5 1.500-.5 2.100 0l2.900 2.300c.7.6.7 1.600.1 2.200l-1.600 1.600c-1 1-2.600 1.400-4 .9C10 18.100 5.900 14 4.100 8.500c-.5-1.400-.1-3 .9-4Z"/>'],
 ['訊息','messages','#ff976f','#ea5733','<path fill="#ffd9c4" d="M28 11h20q9 0 9 9v10q0 9-9 9h-1l1 7-8-7H28q-9 0-9-9V20q0-9 9-9z"/><path fill="#fff" d="M16 20h21q9 0 9 9v9q0 9-9 9H25l-9 8 1-8h-1q-9 0-9-9v-9q0-9 9-9z"/><g fill="#ea5733"><circle cx="18" cy="33.500" r="2.700"/><circle cx="26.500" cy="33.500" r="2.700"/><circle cx="35" cy="33.500" r="2.700"/></g>'],
 ['瀏覽器','browser','#6a7ff0','#3646b4','<g fill="none" stroke="#fff" stroke-width="2.600"><circle cx="31" cy="31" r="20.500"/><ellipse cx="31" cy="31" rx="9" ry="20.500"/><path d="M12.500 23.500h37M12.500 38.500h37"/></g><path d="m35 34 21 7.500-9 4-4 9z" fill="#ffc24d" stroke="#3646b4" stroke-width="2.400" stroke-linejoin="round"/>'],
 ['相機','camera','#4c5260','#23262f','<circle cx="30" cy="35" r="20.500" fill="#c9ced8"/><circle cx="30" cy="35" r="17.500" fill="#12151c"/><circle cx="30" cy="35" r="11.500" fill="#1d3b63"/><circle cx="30" cy="35" r="6.500" fill="#0a0f1a"/><path d="M22 31a9 9 0 0 1 6-5.500" fill="none" stroke="#9fc4ff" stroke-width="2.600" stroke-linecap="round"/><circle cx="52" cy="13" r="4.300" fill="#ff8d3f"/>'],
]
const names=new Map(symbols.map(v=>[v[1],v]))
// Pages that belong to an app.
const owners={wallpaper:'settings',jiaoone:'jiaobei',jiaohow:'jiaobei'}
export const owner=page=>owners[page]??page
export const appName=app=>names.get(owner(app))?.[0]??(app==='lookup'?'搜尋':'')
export function appIcon(app){
 const v=names.get(owner(app))
 if(!v)return '<span class="appicon"></span>'
 const [,id,a,b,art]=v
 return '<span class="appicon" style="background:linear-gradient('+a+','+b+')">'+'<svg viewBox="0 0 64 64" aria-hidden="true">'+(id==='calendar'?calendarArt():art)+'</svg></span>'
}
const button=([name,id],dock)=>'<button aria-label="'+name+'" data-do="'+id+'" data-hold="app">'+appIcon(id)+(dock?'':'<span class="label">'+name+'</span>')+'</button>'
export function launcher(){
 return '<div class="wall"></div><div class="board"><div class="widgets"><button data-do="slides" aria-label="照片"><span class="widget photo"></span><span class="label">照片</span></button><button data-do="calendar" aria-label="行事曆"><span class="widget date"></span><span class="label">行事曆</span></button></div>'+
  '<div id="launcher">'+symbols.slice(0,-4).map(v=>button(v,false)).join('')+'</div>'+
  '<button class="spotlight" data-do="lookup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><circle cx="10" cy="10" r="6.500"/><path d="m15 15 5.500 5.500"/></svg>搜尋</button><div class="dock">'+symbols.slice(-4).map(v=>button(v,true)).join('')+'</div></div>'
}
