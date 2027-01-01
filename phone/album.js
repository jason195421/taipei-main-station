import {declined} from './cui-mine.js'
// In-game Photos only. Keep the last twelve captures on this browser.
// IndexedDB may be disabled. The in-memory roll still works in that case.
const limit=12
const valid=s=>s&&typeof s.caption==='string'&&typeof s.file==='string'&&
  typeof s.src==='string'&&/^data:image\/(jpeg|png);base64,[a-z0-9+/]+=*$/i.test(s.src)

export function cameraRoll(phone){
  const shots=phone.shots
  const refresh=()=>{
    if(phone.page==='photos')phone.gallery()
    const last=phone.app.querySelector('.shutterRow .last')
    if(last)last.innerHTML=shots[0]?'<img src="'+shots[0].src+'" alt="">':''
  }
  let db
  // Captures made before restoration finishes take precedence over older shots.
  const ready=new Promise(resolve=>{
    try{
      const open=indexedDB.open('bl12.photos',1)
      open.onupgradeneeded=()=>open.result.createObjectStore('roll',{keyPath:'id'})
      open.onerror=open.onblocked=()=>resolve()
      open.onsuccess=()=>{
        db=open.result
        db.onversionchange=()=>{db.close();db=undefined}
        const read=db.transaction('roll').objectStore('roll').getAll()
        read.onerror=()=>resolve()
        read.onsuccess=()=>{
          const older=read.result.filter(valid).sort((a,b)=>b.time-a.time)
          shots.push(...older)
          change(null,shots.splice(limit))
          if(older.length)refresh()
          resolve()
        }
      }
    }catch{resolve()}
  })
  function change(add,remove){
    if(!db||!add&&!remove.length)return
    try{
      const tx=db.transaction('roll','readwrite'),store=tx.objectStore('roll')
      if(add)store.put(add)
      for(const shot of remove)store.delete(shot.id)
      tx.onabort=()=>phone.a.notice('儲存空間不足，照片只保留到離開為止')
    }catch{/* Storage unavailable. Keep the in-memory roll. */}
  }
  return {
    ready,
    add(src,caption,file){
      const time=Date.now(),shot={src,caption,file,time,id:time+'-'+Math.random()}
      shots.unshift(shot)
      const removed=shots.splice(limit)
      phone.photoIndex=0
      refresh()
      void ready.then(()=>change(shot,removed))
      return shot
    },
    remove(i){
      if(i<0||i>=shots.length)return
      const removed=shots.splice(i,1)
      // (2026-12-30) 「拍什麼拍，刪掉。」 And it is: whoever is in it and would rather not be sees that (src/crowd/pictured.ts).
      for(const p of declined(removed[0].who))window.bl12Social?.told?.(p.id,'thanks')
      phone.photoIndex=Math.max(0,Math.min(i,shots.length-1))
      refresh()
      void ready.then(()=>change(null,removed))
    }
  }
}
