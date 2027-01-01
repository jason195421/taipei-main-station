import {calm} from './motion.js'
// 照片 on the home screen (2026-12-30, David: in place of the card that said 營運中; 時光機 stays an app). As on an iPhone: nothing but the picture, edge to edge,
// the app's name under it. There it changes once an hour, here every few seconds, for nobody holds this phone for an hour.
// Your own pictures, the newest first; before you have any, the platform by day and after closing (phone.js views).
const every=6500,fade=1100
export class Slides{
 constructor(phone){this.p=phone;this.el=phone.home.querySelector('.widget.photo');this.next=this.shown=this.newest=null;this.at=0}
 get list(){const {shots,views}=this.p;return shots.length?shots:views.filter(v=>v.y)}
 /** Twice a second while the home screen is in view (phone.js board). */
 tick(){
   if(this.p.asleep||this.p.cover.open)return
   const {list}=this,i=list.indexOf(this.next),now=performance.now(),fresh=list[0]!==this.newest,away=now-this.at>every+2000
   if(!fresh&&i>=0&&(list.length<2||now-this.at<every))return
   this.newest=list[0];this.at=now
   void this.put(list[fresh||i<0?0:(i+1)%list.length],away)
 }
 /** It fades in over the last one, unless nobody was looking (`still`). */
 async put(shot,still){
   this.next=shot
   const img=new Image();img.alt='';img.draggable=false;img.src=shot.src;if(shot.y)img.style.objectPosition='50% '+shot.y
   try{await img.decode()}catch{return}
   if(this.next!==shot)return
   const old=[...this.el.children]
   this.shown=shot;this.el.append(img);this.el.parentElement.setAttribute('aria-label','照片，'+shot.caption)
   const alone=()=>old.forEach(v=>v.remove())
   if(still||calm()||!old.length)alone()
   else img.animate([{opacity:0},{opacity:1}],{duration:fade,easing:'ease-in-out'}).finished.then(alone,alone)
 }
 /** Touched: 照片 opens out of it with that picture, all the others behind it. */
 open(){
   const {p}=this,g=p.gallery_,i=p.album.indexOf(this.shown)
   p.show('photos');if(i<0)return
   p.photoIndex=i
   p.sys.deep(()=>{g.one=g.camera=false;g.grid()},()=>{g.one=true;g.viewer()},()=>g.back())
 }
}
