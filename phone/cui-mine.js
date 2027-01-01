import {esc} from './phone-ui.js'

// (2026-12-30, str11nx on Threads: 「希望可以新增拍別人他們有反應、可以發脆的部分 因為我玩的時候被人拍我就拍別人」) 脆 for the pictures you take of the others. A picture knows who is in it and how
// they took it (src/crowd/portrait.ts Sitting, written into the shot by phone.js): what one might write under it, whose face is blurred, and what comes of it.
// Nobody comments (David, 2026-12-18): they like it, write something of their own, or ask for it to be taken down. All of it is made up, and none of it leaves the page.

const rand=(a,b)=>a+Math.random()*(b-a)
const pick=list=>list[Math.floor(Math.random()*list.length)]
const here=at=>at.aboard?'車廂裡':at.up?'穿堂層':'月台上'

// ---- their pictures of you with your phone up: 'snapback' they took one back, 'mutual' both had been filming ----
export const banks={
 captions:{
  snapback:[()=>'他拍我，我就拍他，很公平吧',
    at=>here(at)+'有人拿手機對著我拍，那我也不客氣了',
    ()=>'你拍我、我拍你，這叫禮尚往來',
    ()=>'拍我的人長這樣，大家評評理，我拍得有沒有比較好看',
    at=>here(at)+'有個人舉著手機對著我，我也舉起來，誰也沒先放下',
    ()=>'鏡頭對鏡頭，先笑出來的人輸。我輸了'],
  mutual:[()=>'我在錄他，他在拍我，請問這算合作嗎',
    ()=>'拍到一半發現他也在拍我，笑死',
    at=>here(at)+'兩支手機面對面，誰也沒先收起來',
    ()=>'互拍成功。朋友，記得把我拍瘦一點',
    ()=>'本來想偷偷拍，結果他的鏡頭已經對著我了']
 },
 // (Kept with each post like everybody's; not shown.)
 comments:{
  snapback:['所以誰拍得比較好看','互相標記一下啊','這是什麼攝影師對決','他拿手機的手勢好專業','禮尚往來，合理','下次直接合照啦'],
  mutual:['兩個都交出照片來','互拍的盡頭是互追','笑死，誰先動的手','好想看他那一張','這就是台北的浪漫嗎','先放下的人請喝飲料']
 },
 shotOf:{snapback:'舉著手機拍人的人',mutual:'也舉著手機的人'}
}

// ---- what you might write ----
const WORDS={
 vee:['鏡頭才舉起來，他就比耶了','路人比耶比得比我還自然','謝謝這位願意入鏡的通勤戰友','今日最佳模特兒，獎品是下一班車'],
 look:['跟鏡頭對到眼的那一秒，我們都很尷尬','四目相接，先眨眼的人輸','他看過來了，我假裝在拍跑馬燈'],
 miss:['等車的側臉都很有故事','沒有人知道他在想什麼，我猜是早餐','各有各的目的地'],
 away:['人家不想入鏡，我知道了','下次先問再拍','只拍到後腦勺，也是一種風格'],
 hand:['他說不要拍，所以主角是這隻手','被一隻手擋住的日常','拍謝，下次先問'],
 glare:['這個眼神，我先道歉','我好像不該按下去的'],
 back:['他拍我、我拍他，扯平','互拍成功，請問你的脆是哪一個','本來是我在拍人，現在是我被拍'],
 caught:['偷拍我，被我拍到了吧','他說他只是在看天花板'],
 mutual:['兩支手機面對面，誰也不讓誰','互拍的盡頭是互追','被人拍，我就拍回去'],
 crowd:['一張照片，好幾種心事','大家都有要去的地方'],
 // (They said no after the shutter: it isn't in the picture.)
 no:['人家不想入鏡，我知道了','下次先問再拍','拍謝，下次先問','我好像不該按下去的']
}
/** The one it is of. */
const first=who=>who?.people?.[0]
const NO=['away','hand','glare']
/** What there is to say about them: what the picture shows, not what they did after it (2026-12-30: 「路人比耶比得比我還自然」 stood under one with both hands down). */
const seen=p=>!p.shown||p.shown===p.answer?p.answer:p.shown==='vee'?'vee':p.answer==='vee'?p.shown:NO.includes(p.answer)?'no':p.answer
/** Those in it who would rather not be. */
export const declined=who=>(who?.people??[]).filter(p=>NO.includes(p.answer))
/** A picture nobody would want of themselves on 脆: no words are put in your mouth. */
export function words(who,n=3){
 const p=first(who);if(!p||who.low)return []
 const what=seen(p),list=[...(WORDS[what]??WORDS.miss)]
 if(who.people.length>2&&what==='miss')list.push(...WORDS.crowd)
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list.slice(0,n)
}

// ---- faces ----
/** Whose face is blurred: a student's always; with `on` everybody's. */
export const hidden=(who,on)=>(who?.people??[]).filter(p=>p.r>0&&(on||p.student))
/** The switch is on by itself where somebody said no. */
export const starts=who=>declined(who).some(p=>p.r>0)
/** Big squares over each face, in the picture itself: what is posted holds nothing else. `make` gives a small canvas. */
export function mosaic(canvas,people,make=()=>document.createElement('canvas')){
 const c=canvas.getContext('2d'),{width:w,height:h}=canvas
 for(const p of people){
   // (The whole head, and a little round it: they moved while it was taken.)
   const r=Math.max(7,p.r*h*1.28),x=Math.max(0,Math.floor(p.u*w-r)),y=Math.max(0,Math.floor(p.v*h-r*1.08)),a=Math.min(w,Math.ceil(p.u*w+r))-x,b=Math.min(h,Math.ceil(p.v*h+r*1.08))-y
   if(a<2||b<2)continue
   const small=make();small.width=Math.max(2,Math.round(a/r*3.2));small.height=Math.max(2,Math.round(b/r*3.2))
   const s=small.getContext('2d');s.imageSmoothingEnabled=true;s.imageSmoothingQuality='high';s.drawImage(canvas,x,y,a,b,0,0,small.width,small.height)
   c.save();c.beginPath();c.ellipse(p.u*w,p.v*h,r,r*1.08,0,0,Math.PI*2);c.clip();c.imageSmoothingEnabled=false;c.drawImage(small,0,0,small.width,small.height,x,y,a,b);c.restore()
 }
}

// ---- what comes of it ----
/** How many will like it. */
export function worth(who,blurred){
 const p=first(who);if(!p)return rand(6,90)
 if(who.low)return rand(1,6)
 if(declined(who).length&&!blurred)return rand(3,18)
 return {vee:rand(120,900),back:rand(300,2400),mutual:rand(500,3200),caught:rand(300,1800),look:rand(40,260)}[seen(p)]??rand(12,120)
}
/** What those in it do about it, and when (ms after it is posted): like, mention (a post of theirs), ask (take it down, please), and cross if nobody does. One of each account. */
export function after(who,blurred){
 const plan=[],seen=new Set();let asked=false,wrote=false,at=rand(9000,20000)
 for(const p of who?.people??[]){
   const account=((p.model%24)+24)%24
   if(seen.has(account)||p.answer==='miss')continue
   seen.add(account)
   const no=NO.includes(p.answer),clear=!who.low&&(blurred||p.student)
   if(no&&!clear){
     // One of them asks for all.
     if(!asked){asked=true;plan.push({do:'ask',who:account,id:p.id,at},{do:'cross',who:account,id:p.id,at:at+rand(80000,120000)})}
   }else if(no){if(Math.random()<.6)plan.push({do:'thanks',who:account,id:p.id,at})}
   else{
     if(p.answer!=='look'||Math.random()<.4)plan.push({do:'like',who:account,id:p.id,at})
     if(!wrote&&!blurred&&!p.student&&MENTION[p.answer]&&Math.random()<.5){wrote=true;plan.push({do:'mention',who:account,id:p.id,at:at+rand(15000,40000),answer:p.answer})}
   }
   at+=rand(5000,14000)
 }
 return plan
}
const MENTION={
 vee:['剛剛有人拿手機對著我，我反射動作就比耶，我媽看到會笑死','有人把我發到脆上，還滿好看的，謝謝攝影師','出門前有洗頭，今天被拍算我賺到'],
 back:['他拍我，我也拍他，這樣算認識了嗎','互拍完各自上車，台北人的友情大概就是這樣','被我拍回去，他還笑了，好喔，這個可以'],
 caught:['我只是舉手機看時間，真的','偷拍別人結果被拍，今天的報應來得很快'],
 mutual:['我拍他、他拍我，兩個都發了，請大家投票','跟陌生人互拍，還互相按喜歡，這就是緣分吧']
}
const CROSS=['被陌生人拍還放到網路上，請他拿掉也沒回我，有人遇過嗎','想問一下，本人都說不要了，是不是就該刪掉','拍路人可以，至少先問一聲，或是臉打個馬賽克吧']
export const mention=answer=>pick(MENTION[answer]??MENTION.vee)
export const cross=()=>pick(CROSS)
export const NOTE={like:'喜歡你發的照片',ask:'請你把照片拿掉',thanks:'謝謝你把我的臉遮起來',gone:'謝謝你把照片拿掉'}

// ---- on the post ----
/** Under your own picture: who in it likes it, or who asks, and the two ways to answer. */
export function strip(p,name){
 if(p.ask)return '<div class="cuiAsk"><span><b>'+esc(name(p.ask.who))+'</b> 請你把照片拿掉</span><div>'+(p.faces?.length?'<button type="button" data-cui="blur-'+p.id+'">打馬賽克</button>':'')+'<button type="button" data-cui="gone-'+p.id+'">刪除貼文</button></div></div>'
 return p.fans?.length?'<span class="cuiFans">'+p.fans.slice(0,2).map(n=>'<b>'+esc(name(n))+'</b>').join('、')+' 喜歡這張照片</span>':''
}
