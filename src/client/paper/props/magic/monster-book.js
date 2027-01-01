import { defineMagic } from './mount.js'

export default defineMagic({
images: [(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/monster-book-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/monster-book-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/monster-book-4.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/monster-book-5.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/monster-book-6.webp')]
}, function mountMonsterBook({paperModule,resource,paperScope,listen,images,isBundledImage}) {
/* 组件可独立取出。只在此处装入原始裁片，绝不使用合图或远程地址。 */
(()=>{
const ART={front:(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-1.webp'),inner:(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-2.webp'),pages:(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-3.webp'),upper:(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-4.webp'),lower:(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-5.webp'),spine:(__DSH_ART_PREFIX__ + 'harry-potter/monster-book-6.webp')};
const keys=Object.keys(ART), pool=new Map(), owners=new WeakMap(), live=new Set();
let mounts=0,unmounts=0,starts=0,releases=0,notified=false;
const watchers=new Set();
function changed(){if(notified||!watchers.size)return;notified=true;queueMicrotask(()=>{notified=false;for(const fn of watchers)fn()})}
function valid(v){return isBundledImage(v)||v instanceof Blob||typeof v==='string'&&/^(?:data:image\/(?:webp|png|jpeg|avif|gif);base64,|blob:)/i.test(v)}
// 可选宿主纹理：复用本地 img/URL，ImageBitmap 仅对调用者给定的图做一次有界转换。
const externalBitmaps=new WeakMap();
function normalizeTexture(v){
 if(typeof HTMLImageElement!=='undefined'&&v instanceof HTMLImageElement)return v.currentSrc||v.src;
 if(typeof URL!=='undefined'&&v instanceof URL)return v.href;
 if(typeof ImageBitmap!=='undefined'&&v instanceof ImageBitmap){
  if(!externalBitmaps.has(v))externalBitmaps.set(v,new Promise((resolve,reject)=>{
   const c=document.createElement('canvas'),scale=Math.min(1,1024/Math.max(v.width,v.height));c.width=Math.round(v.width*scale);c.height=Math.round(v.height*scale);
   if(!c.width||!c.height){reject(Error('closed bitmap'));return}
   try{c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.toBlob(blob=>{c.width=c.height=0;blob?resolve(blob):reject(Error('texture decode failed'))},'image/webp',.92)}
   catch(e){c.width=c.height=0;reject(e)}
  }));
  return externalBitmaps.get(v)
 }
 return v
}
// 相同字符串或同一 Blob 只享有一份 URL；外部交来的 blob: 属于宿主。
function acquire(source){let slot=pool.get(source);if(!slot){const owned=source instanceof Blob;slot={url:owned?URL.createObjectURL(source):source,owned,n:0};pool.set(source,slot)}slot.n++;starts++;let used=true;return {url:slot.url,drop(){if(!used)return;used=false;releases++;if(!--slot.n){if(slot.owned)URL.revokeObjectURL(slot.url);pool.delete(source)}changed()}}}
function parseFields(raw){
 let a=raw;if(Array.isArray(a)&&a.length===1&&/^\s*【/.test(String(a[0])))a=a[0];
 if(typeof a==='string'){
  const s=a.trim();if(!s.startsWith('【')||!s.endsWith('】'))throw Error('请使用完整的【妖怪书｜书名｜正文｜边注】标记。');
  const pieces=s.slice(1,-1).split(/[｜|]/);if(pieces.shift().trim()!=='妖怪书'||pieces.length<2)throw Error('标记须以“妖怪书”开始，至少包含书名和正文。');
  const name=pieces.shift(),note=pieces.length>1?pieces.pop():'';a=[name,pieces.join('｜'),note];
 }
 if(!Array.isArray(a))a=[];if(a.length>=3&&a[0]==='妖怪书')a=a.slice(1);
 return [0,1,2].map(i=>String(a[i]??''));
}
const labels={group:'互动书',stroke:'轻抚书脊',hint:'沿左侧书脊上下轻抚',locked:'请先轻抚书脊',calm:'已安静，轻点封面',open:'翻开',close:'合起',page:'书页',more:'展开全文',less:'收起全文',note:'边注',reading:'轻点纸角翻页',readingOne:'阅读中',prev:'上一页',next:'下一页',loading:'正在装订…',missing:'缺少可用裁片，已切换为文字阅读。',controls:'阅读操作',done:'已阅'};
const style=`
:host{display:block;min-width:0;max-width:100%;container-type:inline-size}
*{box-sizing:border-box} [hidden]{display:none!important}
.book{--fg:#312d24;--sub:#655440;--accent:#844629;--rim:#a88b62;--button:#344d41;--on:#fff9e9;--paper:#371e11;--sep:#b99a70;--soft:#eadcc2;--zoom:1.14;--progress:0;--relax:0%;font:15px/1.65 system-ui,'Microsoft YaHei',sans-serif;color:var(--fg);position:relative;min-width:0;max-width:100%;isolation:isolate;overflow-wrap:anywhere;color-scheme:light}
.book.dark{--fg:#faeaca;--sub:#decdb1;--rim:#b59a6b;--accent:#e7b87d;--button:#dbbd85;--on:#1e2822;--sep:#9a8059;--soft:#384039;color-scheme:dark}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;text-align:center;touch-action:manipulation}button:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.book button:disabled{cursor:default}
.stage{position:relative;width:100%;overflow:hidden;overflow:clip;isolation:isolate;padding-block:calc(37.5cqi * var(--zoom));visibility:hidden}
.ready .stage{visibility:visible}
/* 舞台中心是视窗坐标；装订轴始终是书座局部坐标 (0,50%)。只有镜头和前封转动。 */
.rig{position:absolute;left:50%;top:50%;width:39%;aspect-ratio:450/740;transform-origin:0 0;transform:scale(var(--zoom)) translate(-58%,-52%);isolation:isolate}
.open .rig{transform:scale(1) translate(-10%,-52%)}
.art,.pages,.leaf,.face,.spine,.shade{position:absolute;inset:0;width:100%;height:100%;margin:0}
.art{display:block;pointer-events:none;user-select:none;-webkit-user-drag:none;object-fit:fill;max-width:none}
.pages{width:110%;top:5.2%;z-index:1}
.pages>.art{filter:drop-shadow(2px 6px 5px #1c0e085e)}
.shade{pointer-events:none;inset:2% 5% 4% 1%;width:auto;height:auto;background:linear-gradient(90deg,#3216078c,transparent 15%,#1e0c0333 89%,#3119077d);border-radius:5%;opacity:.92}
.open .shade{opacity:.21}
.lower{z-index:2;left:98%;top:3.3%;width:26.8%;height:98.6%;filter:drop-shadow(2px 4px 3px #1a090970)}
.leaf{z-index:3;transform-origin:0 50%;transform-style:preserve-3d;transform:perspective(2600px) rotateY(0deg);pointer-events:none}
.open .leaf{transform:perspective(2600px) rotateY(-174deg)}
.face{display:block;appearance:none;-webkit-appearance:none;border:0;overflow:visible;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:translateZ(1px);pointer-events:auto;user-select:none;border-radius:4%}
.front>.art{filter:drop-shadow(1px 4px 3px #25110877)}
.inner{transform:rotateY(180deg) translateZ(1px);pointer-events:none}
.inner>.art{filter:drop-shadow(-1px 6px 5px #27140a55)}
.open .front{pointer-events:none}.open .inner{pointer-events:auto}
.emblem{position:absolute;inset:35% 22%;overflow:auto;display:grid;place-items:center;color:#ecc183;font:600 clamp(13px,3.8cqi,26px)/1.45 'Songti SC',serif;text-shadow:0 1px 2px #281206;white-space:pre-wrap;opacity:.8}
.upper{left:78%;width:30.7%;top:-.5%;height:101%;transform:translateZ(2px) translateX(var(--relax));transform-origin:30% 50%;filter:drop-shadow(2px 1px 2px #240d0780)}
.spine{z-index:4;left:-12.5%;width:20.5%;height:104%;top:-.8%;border-radius:25%;touch-action:none;cursor:ns-resize;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.spine .art{filter:drop-shadow(2px 1px 2px #1b0b0666)}.tamed .spine{pointer-events:none;touch-action:auto}
.spine:focus-visible,.face:focus-visible{outline:2px solid #f4c980;outline-offset:1px;box-shadow:0 0 0 4px #42260d}
.track{position:absolute;left:-24%;height:62%;width:2px;top:19%;border-radius:8px;background:var(--rim);pointer-events:none;opacity:.75}.track:before,.track:after{content:'';position:absolute;width:7px;height:7px;left:-3px;border:solid var(--accent);border-width:1px 1px 0 0;transform:rotate(-45deg);top:0}.track:after{top:auto;bottom:0;transform:rotate(135deg)}.track i{position:absolute;background:var(--accent);left:-1px;top:0;width:4px;height:100%;transform-origin:top;transform:scaleY(var(--progress))}.tamed .track{display:none}
.turn .rig,.turn .leaf{transition:transform .86s cubic-bezier(.38,.04,.19,1)}.turn .shade{transition:opacity .65s}.turn .upper{transition:transform .32s ease-out}
.copy{position:absolute;inset:8% 19% 12% 11%;opacity:0;pointer-events:none;overflow:clip;touch-action:pan-y;color:var(--paper);padding:0;user-select:text;-webkit-user-select:text;font:clamp(13px,2.52cqi,18px)/1.73 'Songti SC','Noto Serif CJK SC',SimSun,serif;outline-offset:1px;white-space:pre-wrap;overflow-wrap:anywhere}
.open .copy{opacity:1;pointer-events:auto}.turn.open .copy{transition:opacity .3s .34s}.turn:not(.open) .copy{transition:opacity .13s}.copy:focus-visible{outline:1px dotted #794930;outline-offset:2px}
 /* 版心是真实单张纸面；探针与显示拥有相同的字体、宽高、段落样式。 */
 .page-ink,.page-measure{position:absolute;inset:0 3% 0 1%;display:flow-root;overflow:visible;box-sizing:border-box}
 .page-measure{visibility:hidden;pointer-events:none;user-select:none;z-index:-1}
 .copy.numbered .page-ink,.copy.numbered .page-measure{bottom:29px}
 .page-nav{position:absolute;left:0;right:1%;bottom:0;height:27px;display:flex;align-items:center;justify-content:space-between;gap:1px;color:#795030}
 .page-nav button{display:grid;place-items:center;font:600 18px/1 Georgia,serif;color:#71472a;position:relative;flex:0 0 28px;min-height:27px;touch-action:manipulation;border-radius:2px}
 .page-nav button:disabled{opacity:0;pointer-events:none}.page-nav button:not(:disabled):hover,.page-nav button:focus-visible{color:#4c2815;background:#d2a46636}
 .page-nav .page-count{flex:1;white-space:nowrap;text-align:center;font:11px/1.2 Georgia,serif;font-variant-numeric:tabular-nums;letter-spacing:0;color:#805336}
 .page-nav .next{background:linear-gradient(225deg,#c6975d20,transparent 50%)}.page-nav .prev{background:linear-gradient(135deg,#c6975d20,transparent 50%)}
 .page-ink [data-cont='true'],.page-measure [data-cont='true']{margin-top:0}.page-ink aside[data-cont='true'],.page-measure aside[data-cont='true']{border:0;padding-top:0}
 .page-ink.tight h2,.page-measure.tight h2{padding-bottom:.15em;margin-bottom:.2em}.page-ink.tight aside,.page-measure.tight aside{margin-top:.2em;padding-top:.1em}
 @container(max-width:350px){.page-nav button{flex-basis:23px}.page-nav .page-count{font-size:10px}}
 /* 真正单张纸叶沿原书脊旋转；重用现有原纸纹，无合图替换。 */
 .flip-sheet,.flip-under{position:absolute;left:0;top:5.2%;width:110%;height:100%;z-index:6;transform-origin:0 50%;transform-style:preserve-3d;backface-visibility:hidden;pointer-events:none;clip-path:polygon(1% 1%,93% 1%,94% 92%,1% 94%);isolation:isolate}
 .flip-under{z-index:5}.flip-sheet .art,.flip-under .art{object-fit:fill}.flip-sheet .copy,.flip-under .copy{opacity:1!important;pointer-events:none!important;transition:none!important}
 .flip-sheet .glaze{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#3c1b1044,transparent 18%,#fff3d41a 70%,#77522a25)}
.text h2,.text p,.text aside{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.text h2{font-size:1.28em;line-height:1.42;font-weight:700;text-align:center;letter-spacing:.025em;padding-bottom:.62em;margin-bottom:.76em;border-bottom:1px solid #99613080}.text p{text-align:start}.text aside{margin-top:1.25em;padding-top:.75em;border-top:1px solid #96643477;font-size:.92em;line-height:1.65}.text aside b{display:block;font-size:.86em;letter-spacing:.12em;margin-bottom:.35em}
.dark .pages>.art{filter:brightness(.78) sepia(.14) drop-shadow(2px 6px 6px #0008)}.dark .copy{color:#211409}
.actions{display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 10px;text-align:center}.hint{font-size:14px;color:var(--sub);min-height:1.6em;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}.steps{display:inline-flex;gap:7px;align-items:center}.steps i{width:8px;height:8px;border:1px solid var(--accent);transform:rotate(45deg)}.steps i.ok{background:var(--accent)}.buttons{display:flex;flex-wrap:wrap;gap:9px;justify-content:center}.buttons button{min-height:44px;border:1px solid var(--rim);padding:8px 17px;border-radius:4px}.buttons .main{background:var(--button);color:var(--on);border-color:var(--button);min-width:8.4em;letter-spacing:.06em}.buttons button:hover{filter:brightness(1.1);box-shadow:0 2px 4px #20140920}
.full{font:17px/1.95 'Songti SC','STSong',SimSun,serif;color:var(--fg);max-width:36em;margin:22px auto 0;padding:22px clamp(14px,5cqi,36px);border-block:1px solid var(--sep);background:transparent;user-select:text}.full h2{font-size:1.45em;border:0;padding:0;margin-bottom:1em}.full aside{color:var(--sub);border-color:var(--sep)}.fallback{font-size:13px;color:var(--accent);text-align:center;margin:1em}.plain .full{margin-top:12px;border:0}.quiet .hint{font-size:13px}.quiet .full{line-height:1.95}.stream .full{line-height:2.05}.stream.open .rig{transform:scale(.92) translate(-10%,-52%)}
@container(max-width:560px){.book{--zoom:1.31}}@container(max-width:425px){.book{--zoom:1.5}.buttons button{padding-inline:13px}.full{font-size:16px}}@container(max-width:350px){.book{--zoom:1.55}.copy{inset:8% 18% 12% 10%;line-height:1.58}.hint{font-size:13px}}
@media(prefers-reduced-motion:reduce){.turn *{transition:none!important}}
`;
const template=document.createElement('template');
template.innerHTML=`<style>${style}</style><section class="book" role="group">
<div class="fallback" role="status" hidden></div>
<div class="stage"><div class="rig">
 <div class="pages"><img draggable="false" class="art" data-key="pages" alt=""><div class="shade"></div><article class="copy text" id="page" tabindex="0"><div class="page-ink"></div><div class="page-measure" aria-hidden="true" inert></div><nav class="page-nav" aria-label="书页导航" hidden><button class="prev" type="button" aria-label="上一页" title="上一页">‹</button><span class="page-count" aria-live="polite"></span><button class="next" type="button" aria-label="下一页" title="下一页">›</button></nav></article></div>
 <img draggable="false" class="art lower" data-key="lower" alt="">
 <div class="leaf"><button class="face front" type="button"><img draggable="false" class="art" data-key="front" alt=""></button><button class="face inner" type="button"><img draggable="false" class="art" data-key="inner" alt=""><span class="emblem" aria-hidden="true"></span></button><img draggable="false" class="art upper" data-key="upper" alt=""></div>
 <button type="button" class="spine" aria-describedby="hint"><img draggable="false" class="art" data-key="spine" alt=""><span class="track" aria-hidden="true"><i></i></span></button>
</div></div>
<div class="actions"><div class="hint" id="hint" role="status" aria-live="polite"><span class="steps" aria-hidden="true"><i></i><i></i><i></i></span><span class="message"></span></div><div class="buttons"><button class="main" type="button" aria-controls="page" aria-describedby="hint"></button><button class="more" type="button" aria-controls="all"></button></div></div>
<article class="full text" id="all" tabindex="-1" hidden></article></section>`;
function makeText(node){const h=document.createElement('h2'),p=document.createElement('p'),aside=document.createElement('aside'),b=document.createElement('b'),n=document.createElement('span');aside.append(b,n);node.append(h,p,aside);return (a,l)=>{h.textContent=a[0];h.hidden=!a[0];p.textContent=a[1];b.textContent=l.note;n.textContent=a[2];aside.hidden=!a[2];node.setAttribute('aria-label',a[0]||l.page)}}
function normalize(s={}){const count=Math.max(0,Math.min(3,Math.floor(Number(s.strokes)||0))),opened=!!s.opened,read=!!(s.read||opened),tamed=!!(s.tamed||read||count===3);return {tamed,strokes:tamed?3:count,opened,read,page:Math.max(0,Math.floor(Number(s.page)||0)),pageOffset:s.pageOffset==null?null:Math.max(0,Math.floor(Number(s.pageOffset)||0))}}
function mountComponent(root,options={}){
 if(!root||!root.replaceChildren)throw TypeError('需要可挂载的根元素');
 let fields=parseFields(options.fields),opt={mode:'book',...options},state=normalize(opt.state??{tamed:opt.mode==='quiet',opened:opt.mode==='stream'});
 owners.get(root)?.dispose();const host=document.createElement('div');host.style.cssText='display:block;min-width:0;max-width:100%';const shadow=host.attachShadow({mode:'open'});shadow.append(template.content.cloneNode(true));root.replaceChildren(host);
 const $=s=>shadow.querySelector(s),book=$('.book'),stage=$('.stage'),rig=$('.rig'),leaf=$('.leaf'),front=$('.front'),inner=$('.inner'),spine=$('.spine'),upper=$('.upper'),lower=$('.lower'),page=$('.copy'),full=$('.full'),actions=$('.actions'),main=$('.main'),more=$('.more'),status=$('.message'),fallback=$('.fallback'),steps=$('.steps');
 const ink=$('.page-ink'),measure=$('.page-measure'),nav=$('.page-nav'),prevPage=$('.prev'),nextPage=$('.next'),pageCount=$('.page-count'),setFull=makeText(full),images=new Map(Array.from(shadow.querySelectorAll('img'),img=>[img.dataset.key,img]));
 const events=new AbortController(),mq=matchMedia('(prefers-reduced-motion: reduce)'),leases=new Map(),moves=new Set();
 let l,visible=false,inView=false,attempted=false,ready=false,failed=false,disposed=false,epoch=0,played=!!(state.strokes||state.read),drag=null,expanded=opt.mode==='stream',io=null,autoCount=0,scrollFallback=null;
 let pageList=[],pageVersion=0,layoutKey='',pageObserver=null,pageFlip=null,pageSwipe=null,paging=false,pagingMs=0;
 const listen=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:events.signal});
 const reduced=()=>!!(opt.reducedMotion||mq.matches),canTurn=()=>visible&&ready&&!opt.plain&&!reduced()&&opt.mode!=='stream';
 function notify(reason){changed();if(!disposed&&typeof opt.onStateChange==='function')opt.onStateChange({...state},reason)}
 function texts(){l={...labels,...opt.skin?.labels};pageVersion++;setFull(fields,l);page.setAttribute('aria-label',fields[0]||l.page);$('.emblem').textContent=String(opt.skin?.labels?.emblem??'');book.setAttribute('aria-label',l.group+(fields[0]?' · '+fields[0]:''));actions.setAttribute('aria-label',l.controls)}
 function paint(){
  if(disposed)return;const {tamed,strokes,opened}=state,plain=!!opt.plain||failed,show=ready&&!plain;
  book.classList.toggle('ready',show);book.classList.toggle('tamed',tamed);book.classList.toggle('dark',!!opt.dark);book.classList.toggle('open',opened);book.classList.toggle('plain',plain);book.classList.toggle('stream',opt.mode==='stream');book.classList.toggle('quiet',opt.mode==='quiet');
  stage.hidden=plain;actions.hidden=plain;fallback.hidden=!failed||!!opt.plain;fallback.textContent=l.missing;book.setAttribute('aria-busy',String(!show&&!plain&&visible));
  book.style.setProperty('--relax',(-strokes*2.25)+'%');book.style.setProperty('--progress',String(strokes/3));spine.disabled=tamed;spine.hidden=false;spine.setAttribute('aria-label',l.stroke+' '+strokes+'/3');spine.setAttribute('aria-hidden',String(tamed));
  for(const [b,on,txt] of [[front,!opened,tamed?l.open:l.locked],[inner,opened,l.close]]){b.tabIndex=on?0:-1;b.setAttribute('aria-hidden',String(!on));b.setAttribute('aria-label',txt);b.setAttribute('aria-controls','page');b.setAttribute('aria-expanded',String(opened))}
  front.setAttribute('aria-disabled',String(!tamed));page.inert=!opened;page.tabIndex=opened?0:-1;page.setAttribute('aria-hidden',String(!opened));
  steps.hidden=tamed||!ready;[...steps.children].forEach((e,i)=>e.classList.toggle('ok',i<strokes));
  status.textContent=!show?l.loading:opened?(pageList.length>1?l.reading:l.readingOne):tamed?(state.read?l.done+' · '+l.open:l.calm):l.hint+' · '+strokes+' / 3';
  main.disabled=!show;main.textContent=opened?l.close:tamed?l.open:l.stroke;main.setAttribute('aria-expanded',String(opened));more.hidden=!opened;more.textContent=expanded?l.less:l.more;more.setAttribute('aria-expanded',String(expanded));full.hidden=!(plain||opened&&expanded);watchPages();changed();
 }
 // 可见而且展开才重新排版。实测浏览器字体及版心，把正文分成互不重叠的真实页。
 const seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
 function blocks(){let base=0;return fields.map((text,kind)=>{const bounds=seg?Array.from(seg.segment(text),e=>e.index):(()=>{let p=0;return Array.from(text,ch=>{const old=p;p+=ch.length;return old})})();bounds.push(text.length);const b={kind,text,bounds,total:bounds.length-1,base};base+=text.length;return b}).filter(b=>b.total)}
 function fragment(b,a,z){const start=b.bounds[a],end=b.bounds[z];return{kind:b.kind,start:b.base+start,end:b.base+end,text:b.text.slice(start,end),cont:a>0}}
 function paintFragments(root,chunks){root.replaceChildren(...chunks.map(c=>{const el=document.createElement(c.kind===0?'h2':c.kind===1?'p':'aside');el.dataset.part=String(c.kind);el.dataset.start=String(c.start);el.dataset.end=String(c.end);if(c.cont)el.dataset.cont='true';if(c.kind===2){if(!c.cont){const label=document.createElement('b');label.textContent=l.note;el.append(label)}const span=document.createElement('span');span.textContent=c.text;el.append(span)}else el.textContent=c.text;return el}))}
 function measured(chunks){paintFragments(measure,chunks);return measure.clientHeight>0&&measure.clientWidth>0&&measure.scrollHeight<=measure.clientHeight&&measure.scrollWidth<=measure.clientWidth}
 function naturalCut(b,a,z){if(z>=b.total||z<=a+1)return z;const unit=i=>b.text.slice(b.bounds[i],b.bounds[i+1]),latin=x=>/[A-Za-z0-9]/.test(x);if(latin(unit(z-1))&&latin(unit(z))){let j=z;while(j>a&&latin(unit(j-1)))j--;if(j>a&&j-a>=Math.max(1,Math.floor((z-a)*.55)))z=j}while(z>a+1&&/^[，、。！？；：）】》」』〉…％,.;:!?)]/u.test(unit(z)))z--;return z}
 function packPages(bs){let current=[],pages=[];const flush=()=>{if(current.length){pages.push({chunks:current,start:current[0].start,end:current.at(-1).end});current=[]}};for(const b of bs){let a=0;while(a<b.total){const test=z=>measured([...current,fragment(b,a,z)]);let lo=a,hi=Math.min(b.total,a+32);while(test(hi)){lo=hi;if(lo===b.total)break;hi=Math.min(b.total,a+Math.max(32,(hi-a)*2))}if(lo<b.total){while(hi-lo>1){const m=lo+Math.floor((hi-lo)/2);if(test(m))lo=m;else hi=m}}if(lo===a){if(current.length){flush();continue}measure.classList.add('tight');ink.classList.add('tight');if(test(a+1))lo=a+1;else{measure.classList.remove('tight');ink.classList.remove('tight');return null}}const z=naturalCut(b,a,lo);current.push(fragment(b,a,z));a=z;if(a<b.total)flush()}}flush();return pages.length?pages:[{chunks:[],start:0,end:0}]}
 function clearPageTurn(){if(!pageFlip)return;const item=pageFlip;pageFlip=null;if(item.animation){item.animation.onfinish=item.animation.oncancel=null;item.animation.cancel()}for(const el of item.nodes)el.remove()}
 function showPage(i,anchor=true){if(!pageList.length)return;i=Math.max(0,Math.min(pageList.length-1,i));const item=pageList[i];paintFragments(ink,item.chunks);state.page=i;if(anchor)state.pageOffset=item.start;const numbered=pageList.length>1;page.classList.toggle('numbered',numbered);nav.hidden=!numbered;prevPage.disabled=i===0;nextPage.disabled=i===pageList.length-1;prevPage.setAttribute('aria-label',l.prev);prevPage.title=l.prev;nextPage.setAttribute('aria-label',l.next);nextPage.title=l.next;pageCount.textContent=numbered?(i+1)+' / '+pageList.length:'';page.setAttribute('aria-label',(fields[0]||l.page)+(numbered?' · '+l.page+' '+(i+1)+' / '+pageList.length:''));if(state.opened)status.textContent=numbered?l.reading:l.readingOne}
 function paginate(){if(paging||disposed||!visible||!ready||!state.opened||opt.plain||failed)return;const font=getComputedStyle(page),key=[pageVersion,page.clientWidth,page.clientHeight,font.font,font.lineHeight].join('|');if(key===layoutKey&&pageList.length)return;if(!page.clientWidth||!page.clientHeight)return;paging=true;const begin=performance.now();clearPageTurn();try{measure.classList.remove('tight');ink.classList.remove('tight');page.classList.remove('numbered');const bs=blocks(),whole=bs.map(b=>fragment(b,0,b.total));if(measured(whole))pageList=[{chunks:whole,start:0,end:whole.at(-1)?.end||0}];else{page.classList.add('numbered');pageList=packPages(bs)||[];if(!pageList.length){expanded=true;full.hidden=false;nav.hidden=true;ink.replaceChildren();status.textContent=l.more;return}}const anchor=state.pageOffset;let i=anchor==null?state.page:pageList.findIndex(e=>anchor>=e.start&&anchor<e.end);if(i<0)i=anchor==null?0:pageList.length-1;showPage(i,false);if(anchor==null)state.pageOffset=pageList[state.page].start;layoutKey=key}finally{measure.replaceChildren();pagingMs=performance.now()-begin;paging=false;changed()}}
 function stopPageObserver(){pageObserver?.disconnect();pageObserver=null}
 function watchPages(){if(!visible||!ready||!state.opened||opt.plain||failed){stopPageObserver();return}if(!pageObserver&&typeof ResizeObserver==='function'){pageObserver=new ResizeObserver(paginate);pageObserver.observe(page)}paginate()}
 function paperOverlay(chunks,moving){const sheet=document.createElement('div');sheet.className=moving?'flip-sheet':'flip-under';sheet.setAttribute('aria-hidden','true');sheet.inert=true;const art=images.get('pages').cloneNode(false);art.removeAttribute('data-key');art.alt='';const text=document.createElement('div');text.className='copy text'+(pageList.length>1?' numbered':'');const content=document.createElement('div');content.className='page-ink';paintFragments(content,chunks);text.append(content);sheet.append(art,text);if(moving){const g=document.createElement('div');g.className='glaze';sheet.append(g)}rig.append(sheet);return sheet}
 function changePage(delta){if(disposed||!state.opened||!ready||opt.plain||!pageList.length)return;const old=state.page,target=Math.max(0,Math.min(pageList.length-1,old+Math.trunc(delta)));if(old===target)return;clearPageTurn();if(canTurn()&&typeof Element.prototype.animate==='function'){const forward=target>old,nodes=[];if(!forward)nodes.push(paperOverlay(pageList[old].chunks,false));const sheet=paperOverlay(pageList[forward?old:target].chunks,true);nodes.push(sheet);const a=sheet.animate(forward?[{transform:'perspective(1800px) rotateY(0deg)'},{transform:'perspective(1800px) rotateY(-174deg)'}]:[{transform:'perspective(1800px) rotateY(-174deg)'},{transform:'perspective(1800px) rotateY(0deg)'}],{duration:520,easing:'cubic-bezier(.32,.08,.2,.98)',iterations:1,fill:'both'});pageFlip={animation:a,nodes};a.onfinish=a.oncancel=()=>{if(pageFlip?.animation!==a)return;clearPageTurn();changed()}}showPage(target);if(shadow.activeElement===prevPage&&prevPage.disabled||shadow.activeElement===nextPage&&nextPage.disabled)page.focus({preventScroll:true});notify('page')}
 function abortDrag(){if(!drag)return;const id=drag.id;drag=null;if(spine.hasPointerCapture?.(id))spine.releasePointerCapture(id);book.style.setProperty('--progress',String(state.strokes/3))}
 function stopMoves(){for(const a of moves){a.onfinish=a.oncancel=null;a.cancel()}moves.clear()}
 function animations(){return book.getAnimations?book.getAnimations({subtree:true}):Array.from(moves)}
 function settle(){abortDrag();touchTap=null;pageSwipe=null;clearPageTurn();book.classList.remove('turn');stopMoves();for(const a of animations())a.cancel();changed()}
 function enable(){if(canTurn()){void leaf.offsetWidth;book.classList.add('turn')}}
 // 只播放一段 880ms 的局部动作；没有时钟、绘图循环或书座摇动。
 function struggle(){
  if(!visible||!ready||played||opt.plain)return;played=true;if(reduced()||state.tamed||state.strokes||opt.mode!=='book'||!leaf.animate)return;
  const times=[0,.17,.28,.41,.58,.7,.84,1];
  function run(el,values){const a=el.animate(values.map((transform,i)=>({transform,offset:times[i],easing:'cubic-bezier(.24,.11,.28,1)'})),{duration:880,iterations:1});moves.add(a);a.onfinish=a.oncancel=()=>{moves.delete(a);changed()}}
  run(leaf,[0,-10,-2,-4,-7,-1,-2,0].map(d=>`perspective(2600px) rotateY(${d}deg)`));
  run(upper,[0,-12,4,-2,-7,2,-1,0].map(d=>`translateZ(2px) translateX(${d}%)`));
  run(lower,[0,6,-2,1,4,-1,0,0].map(d=>`translateX(${d}%)`));autoCount++;changed();
 }
 function free(){clearPageTurn();stopPageObserver();++epoch;for(const img of images.values()){img.onload=img.onerror=null;img.removeAttribute('src')}for(const ref of leases.values())ref.drop();leases.clear();attempted=ready=failed=false;changed()}
 function load(){
  if(!visible||disposed||opt.plain||attempted)return;attempted=true;const token=++epoch;let pending=6;
  function fail(){if(disposed||token!==epoch)return;settle();free();failed=attempted=true;paint()}
  function bind(k,src,canFallback){
   if(token!==epoch||disposed)return;try{src=normalizeTexture(src)}catch(_){src=null}if(src&&typeof src.then==='function'){src.then(v=>bind(k,v,canFallback),()=>canFallback?bind(k,ART[k],false):fail());return}if(!valid(src)){if(canFallback)return bind(k,ART[k],false);return fail()}
   const img=images.get(k);let ref;try{ref=acquire(src)}catch{if(canFallback)return bind(k,ART[k],false);return fail()}
   leases.set(k,ref);img.decoding='async';
   function current(){return !disposed&&token===epoch&&leases.get(k)===ref}
   function bad(){if(!current())return;img.onerror=img.onload=null;img.removeAttribute('src');leases.delete(k);ref.drop();if(canFallback)bind(k,ART[k],false);else fail()}
   function ok(){if(!current())return;if(!img.naturalWidth)return bad();img.onerror=img.onload=null;if(--pending===0){ready=true;paint();enable();struggle()}}
   img.onerror=bad;img.onload=()=>{if(img.decode)img.decode().then(ok,bad);else ok()};img.src=ref.url;
  }
  for(const k of keys){const value=opt.textures?.[k];bind(k,value??ART[k],value!=null&&value!==ART[k])}changed();
 }
 function visibility(){if(disposed)return;const next=inView&&!document.hidden&&!opt.plain;if(visible===next)return;visible=next;if(!visible){settle();stopPageObserver()}else{load();enable();struggle();watchPages()}changed()}
 function observe(){
  io?.disconnect();io=null;scrollFallback?.abort();scrollFallback=null;inView=visible=false;if(opt.plain)return;
  if('IntersectionObserver' in window){io=new IntersectionObserver((entries,obs)=>{if(disposed||io!==obs)return;const e=entries[entries.length-1];inView=e.isIntersecting&&e.intersectionRect.width>0&&e.intersectionRect.height>0;visibility()},{threshold:[0,.001]});io.observe(book)}
  else{const ac=scrollFallback=new AbortController(),test=()=>{const r=book.getBoundingClientRect();inView=r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;visibility()};for(const name of ['resize','scroll'])listen(window,name,test,{capture:true,passive:true,signal:ac.signal});test()}
 }
 function stroke(){if(disposed||state.tamed||!ready||opt.plain)return;stopMoves();played=true;state.strokes++;const last=state.strokes===3;if(last){state.tamed=true;abortDrag()}paint();if(last&&shadow.activeElement!==main)main.focus({preventScroll:true});notify(last?'tamed':'stroke')}
 function turn(opened){if(disposed||!ready||opt.plain||state.opened===opened)return;if(!state.tamed){status.textContent=l.locked+' · '+state.strokes+' / 3';return}abortDrag();stopMoves();clearPageTurn();played=true;state.opened=opened;if(opened)state.read=true;expanded=opened&&opt.mode==='stream';paint();main.focus({preventScroll:true});notify(opened?'open':'close')}
 // WebView/Chromium 可在书脊触控捕获后的首个轻点吞掉合成 click。
 // 对按钮小范围 touch pointerup 直接确认，并去重其后浏览器合成的 click；移动/滚动取消。
 let touchTap=null,ignoreSyntheticUntil=0;
 function activateButton(el,fn){
  listen(el,'pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary!==false&&e.button===0)touchTap={el,id:e.pointerId,x:e.clientX,y:e.clientY}},{passive:true});
  listen(el,'pointercancel',e=>{if(touchTap?.id===e.pointerId)touchTap=null},{passive:true});
  listen(el,'pointerup',e=>{if(!touchTap||touchTap.el!==el||touchTap.id!==e.pointerId)return;const tap=touchTap;touchTap=null;
   if(!el.disabled&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<=10){ignoreSyntheticUntil=performance.now()+700;fn()}
  },{passive:true});
  listen(el,'click',e=>{if(e.detail>0&&performance.now()<ignoreSyntheticUntil&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents||!e.pointerType)){e.preventDefault();return}fn()});
 }
 activateButton(prevPage,()=>changePage(-1));activateButton(nextPage,()=>changePage(1));activateButton(main,()=>state.tamed?turn(!state.opened):stroke());activateButton(front,()=>turn(true));activateButton(inner,()=>turn(false));activateButton(more,()=>{expanded=!expanded;paint();if(expanded){full.focus({preventScroll:true});full.scrollIntoView({block:'nearest',behavior:'instant'})}});
 // 横划纸页时不抢纵向阅读滚动，纸角按钮亦可直接翻页。
 listen(page,'pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary!==false&&state.opened&&!e.target.closest('button'))pageSwipe={id:e.pointerId,x:e.clientX,y:e.clientY}},{passive:true});
 listen(page,'pointercancel',e=>{if(pageSwipe?.id===e.pointerId)pageSwipe=null},{passive:true});
 listen(page,'pointerup',e=>{if(!pageSwipe||pageSwipe.id!==e.pointerId)return;const start=pageSwipe;pageSwipe=null;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>Math.max(33,page.clientWidth*.24)&&Math.abs(dx)>1.55*Math.abs(dy)){const selection=shadow.getSelection?.()||window.getSelection?.();if(!selection||selection.isCollapsed)changePage(dx<0?1:-1)}},{passive:true});
 // 仅窄脊使用触控捕获。其余区域的滚动、选择、键盘翻页由浏览器处理。
 listen(spine,'pointerdown',e=>{if(state.tamed||!ready||drag||e.button!==0||e.isPrimary===false)return;const rect=spine.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,limit:Math.max(32,rect.height*.25),width:rect.width};spine.setPointerCapture(e.pointerId);e.preventDefault();spine.focus({preventScroll:true})});
 function track(e){if(!drag||e.pointerId!==drag.id)return;const dy=Math.abs(e.clientY-drag.y),dx=Math.abs(e.clientX-drag.x);if(dx>Math.max(32,drag.width*1.55)){abortDrag();return}const pct=Math.min(1,dy/drag.limit);book.style.setProperty('--progress',String((state.strokes+pct)/3));if(pct>=1&&dy>dx*1.5){drag.y=e.clientY;drag.x=e.clientX;stroke()}}
 listen(spine,'pointermove',track);listen(spine,'pointerup',e=>{if(drag?.id===e.pointerId){track(e);abortDrag()}});for(const t of ['pointercancel','lostpointercapture'])listen(spine,t,abortDrag);listen(spine,'click',e=>{if(e.detail===0)stroke()});
 listen(book,'keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||opt.plain||!ready)return;if(e.key==='Escape'){turn(false);return}if(state.opened&&['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)){e.preventDefault();changePage(e.key==='ArrowLeft'||e.key==='PageUp'?-1:1);return}if(!e.target.closest('button'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!state.tamed){e.preventDefault();stroke()}}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight')}});
 listen(document,'visibilitychange',visibility);listen(window,'resize',paginate,{passive:true});if(document.fonts?.addEventListener)listen(document.fonts,'loadingdone',()=>{layoutKey='';paginate()});listen(window,'pagehide',()=>{visible=false;settle()});listen(window,'pageshow',visibility);listen(mq,'change',()=>{settle();enable()});for(const t of ['transitionrun','transitionend','transitioncancel'])listen(book,t,changed);
 function update(patch={}){
  if(disposed)return;const has=k=>Object.prototype.hasOwnProperty.call(patch,k),next=has('fields')?parseFields(patch.fields):fields;
  const reload=has('textures')||has('plain')&&!!patch.plain!==!!opt.plain,immediate=reload||has('state')||has('mode')||has('reducedMotion');if(immediate)settle();if(reload)free();
  const different=has('fields')&&next.some((v,i)=>v!==fields[i]);opt={...opt,...patch};fields=next;if(has('state')){state=normalize(patch.state||{});if(state.read||state.strokes)played=true;layoutKey=''}else if(different){state.page=0;state.pageOffset=null;layoutKey=''}
  if(has('mode')||has('state'))expanded=opt.mode==='stream'&&state.opened;
  if(has('fields')||has('skin'))texts();paint();if(reload)observe();if(immediate){enable();struggle()}changed();
 }
 function inspect(){return {state:{...state},mode:opt.mode,ready,visible,disposed,plain:!!opt.plain,failed,expanded,observing:!!(io||scrollFallback),images:leases.size,animations:disposed?0:animations().filter(a=>a.playState==='running'||a.pending).length,struggles:autoCount,reducedMotion:reduced(),pages:pageList.length,pageIndex:state.page,pagingObserver:!!pageObserver,pagingMs}}
 function dispose(){if(disposed)return;disposed=true;settle();stopPageObserver();pageList=[];io?.disconnect();io=null;scrollFallback?.abort();scrollFallback=null;events.abort();free();visible=inView=false;live.delete(api);if(owners.get(root)===api)owners.delete(root);host.remove();host.shadowRoot.replaceChildren();opt={};fields=[];unmounts++;changed()}
 const api={update,dispose,inspect};live.add(api);owners.set(root,api);mounts++;texts();paint();observe();changed();return api;
}
mountComponent.stats=()=>{const v=[...live].map(c=>c.inspect()),count=k=>v.reduce((n,s)=>n+Number(s[k]),0);return {mounted:live.size,mounts,unmounts,visible:count('visible'),observers:count('observing'),ready:count('ready'),failed:count('failed'),images:count('images'),urls:pool.size,owned:[...pool.values()].filter(x=>x.owned).length,acquired:starts,released:releases,animations:count('animations'),struggles:count('struggles'),pagingObservers:count('pagingObserver')}};
mountComponent.subscribe=fn=>{watchers.add(fn);return ()=>watchers.delete(fn)};
mountComponent.parseFields=parseFields;mountComponent.embedded=keys.every(k=>valid(ART[k]));paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
