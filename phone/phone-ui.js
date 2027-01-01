import {icon} from './icons.js'
const shapes={
 ChevronRight:'M9 5l7 7-7 7',Plus:'M4 12h16m-8-8v16',ArrowUp:'M12 20V4m-7 7 7-7 7 7',
 Globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 Clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 AlarmClock:'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 8v5l3 1M2 6l4-4m12 0 4 4M6 19l-2 3m14-3 2 3',
 TimerReset:'M4 9a9 9 0 1 1 0 9M4 5v5h5m3-2v5l3 1',
 Timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 12 3-3',
 CalendarDays:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h.1m5 0h.1m5 0h.1M7 17h.1m5 0h.1',
 Image:'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M14 8h.1',
 Sun:'M16.500 12a4.500 4.500 0 1 1-9 0 4.500 4.500 0 1 1 9 0M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800',Moon:'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z',Spark:'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M5 19l4-4M15 9l4-4',
 Smile:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 14s1.500 2.200 4 2.200S16 14 16 14M9 9.200v.600M15 9.200v.600',
 Snow:'M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500M3.500 10.500 6.800 9.700 6 6.300M20.500 13.500l-3.300.8.8 3.400M20.500 10.500l-3.300-.8.8-3.400M3.500 13.500l3.300.8L6 17.700',
 Eye:'M2 12q10-14 20 0-10 14-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 UserRound:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 22a9 7 0 1 1 18 0',
 Clipboard:'M8 5H4v16h16V5h-4M8 3h8v4H8Z',
 Camera:'M3 6h5l2-3h4l2 3h5v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 ArrowDownToLine:'M12 3v12m-6-6 6 6 6-6M4 20h16',Hush:'M21 15.5V5a2 2 0 0 0-2-2H8.5M3.6 3.6A2 2 0 0 0 3 5v16l4-4h10M2 2l20 20',Trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7'
}
export const glyph=(name,size=23)=>shapes[name]?'<svg style="--glyph:'+size+'px" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[name]+'"/></svg>':icon(name==='ChevronLeft'?'back':name,size).replace('<svg','<svg style="--glyph:'+size+'px"')
export const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const btn=(id,t,cls='',title='')=>'<button type="button" class="'+cls+'" data-do="'+id+'"'+(title?' aria-label="'+esc(title)+'"':'')+'>'+t+'</button>'
export const action=(id,name,title,cls='round',size=23)=>btn(id,glyph(name,size),cls,title)
export const nav=(title,right='<i></i>',left='<i></i>')=>'<nav>'+left+'<b>'+title+'</b>'+right+'</nav>'
export const scroll=(html,cls='')=>'<section class="scroll '+cls+'">'+html+'</section>'
