import {glyph,esc} from './phone-ui.js?v=595b4a013b'
import {book,bind,turn} from './book.js?v=595b4a013b'
// 設定 → 隱私 (2027-01-01, David: "in the settings we should also document our privacy … what things are collect, what things are not, for the online we should also document, they
// should have different privacy disclosure"; then: "dont make it too plain text make it more readable like a book app"). Every sentence here has been held against the code: whoever
// keeps or sends something new writes it down here as well. Nobody is counted (David, 1 January 2027: "delete this feature"). The version with others brings its own
// sentences (window.bl12Privacy, src/online/privacy.ts): none of them is in this file. New characters: tools/book/face.py. Checked by tools/qa/privacy.mjs.
/** The book, page by page (book.js says what may stand on one). */
export const pages=(more=window.bl12Privacy)=>[
 {cover:'<span class="scene'+(more?' faces':'')+'">'+(more?.cover??'')+'</span><strong>隱私</strong><em>'+esc(more?.intro??'這個遊戲記了什麼、\n沒記什麼，都寫在這裡。')+'</em>'},
 {contents:true},
 ...more?.first??[],
 {title:'留在你這裡的',gist:more?.near??'只存在你的瀏覽器裡',plate:'dusk',body:[
   more?.stays??'這些只存在你現在用的瀏覽器裡，不會傳給我們：',
   [['gear','設定、你變成誰、上次站在哪裡'],['Spark','遊戲的成績和進度，還有擲筊的紀錄'],['pencil','手機裡的備忘錄、提醒事項、鬧鐘、行程，還有瀏覽器的收藏'],['image','用相機拍的照片，最新的 12 張'],...more?.kept??[]]]},
 {of:'留在你這裡的',body:[{h:'什麼時候會不見'},[['call','脆的貼文和通話紀錄，關掉分頁就沒了。'],['trash','想全部刪掉，就到瀏覽器的設定，清除這個網站的資料。'],['image','照片也可以在「照片」裡一張一張刪。']]]},
 {title:'我們沒有拿的',gist:'沒有帳號，沒有 Cookie',plate:'empty',body:[
   [['people','沒有帳號，不會問你的真名、電話或 Email','not'],['Cookie','沒有 Cookie，也沒有用來認出你的編號','not'],['pencil','你寫的備忘錄、拍的照片、聽的歌，都不會傳給我們','not'],['Camera','不會用到你真的相機、麥克風和定位。遊戲裡的相機，拍的是遊戲的畫面','not']]]},
 {title:'網路',gist:'誰會看到你的 IP 位址',plate:'bridge',body:[
   [['Globe','遊戲放在 Cloudflare 的主機上。只要連上這個網站，Cloudflare 就會看到你的 IP 位址，上網都是這樣。我們不會把它存下來。'],
    ['search','手機裡的「瀏覽器」打開的是真的網站，搜尋用的是 Google。到了那裡，就照那些網站的規定。']]]},
 {of:'網路',body:[{h:'寫 Email 給我們'},[['mail','你寫 Email 給我們的時候，我們會看到你的 Email，還有你寫了什麼，只用來回你。我們是在 Gmail 裡看的。']]],end:'2027 年 1 月 1 日'}
]
/** Everything that can be read on some pages, as plain text. */
export const said=list=>list.map(p=>[p.cover?.replace(/<[^>]+>/g,' '),p.title,p.mark,p.gist,p.end,...(p.body??[]).map(v=>typeof v==='string'?v:Array.isArray(v)?v.map(x=>x[1]).join('\n'):v.tags?.join('、')??v.h??v.small??v.html.replace(/<\/?span[^>]*>/g,'').replace(/<[^>]+>/g,'\n'))].filter(Boolean).join('\n')).join('\n')
let at=0
export const privacy=()=>book(pages(),{name:'隱私',verb:'privacy',at,tint:window.bl12Privacy?'others':''})
/** It has just been drawn. again: it was there already. */
export function opened(phone,again){
 const box=phone.app.querySelector('.book');if(!again)box.dataset.at=at=0
 bind(phone,box,n=>{at=n})
}
export function act(phone,what){
 return turn(phone.app.querySelector('.book'),what)
}
