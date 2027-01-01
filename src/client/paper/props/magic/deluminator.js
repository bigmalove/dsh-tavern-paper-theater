import { defineMagic } from './mount.js'

export default defineMagic({
css: "\n.dl-folio,.dl-folio *,.dl-folio *::before,.dl-folio *::after{box-sizing:border-box}.dl-folio [hidden]{display:none!important}\n.dl-folio{--paper:#ede6d6;--sheet:#f5eedc;--ink:#25333b;--sub:#4f5755;--metal:#806038;--line:#97744269;--glint:#ffdf9f;--gutter:clamp(16px,6%,45px);--blue:#142331;--halo:rgba(255,217,137,.3);position:relative;isolation:isolate;container-type:inline-size;min-inline-size:0;inline-size:100%;max-inline-size:680px;margin:auto;color:var(--ink);background:linear-gradient(90deg,#7a53100b,transparent 4%,transparent 95%,#7049060d),repeating-linear-gradient(3deg,#88774404 0 1px,transparent 1px 5px),var(--paper);font:400 16px/1.85 'Songti SC','STSong','Noto Serif CJK SC','Source Han Serif SC','SimSun',serif;text-align:start;overflow-wrap:anywhere;line-break:strict;color-scheme:light;outline:none}\n.dl-folio.dl-night{--paper:#1d2b36;--sheet:#2b3740;--ink:#efe7d6;--sub:#d2c8b6;--metal:#dfc194;--line:#d5b78761;--blue:#101c28;--halo:rgba(247,181,87,.15);color-scheme:dark}\n.dl-folio :where(p,h2,figure,blockquote,footer){padding:0;margin:0;border:0;color:inherit;font:inherit;min-width:0}.dl-folio button{appearance:none;border:0;border-radius:0;background:transparent;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;margin:0;padding:0;touch-action:manipulation;user-select:none;white-space:normal;overflow-wrap:anywhere;-webkit-tap-highlight-color:transparent}.dl-folio:focus-visible{outline:2px solid var(--metal);outline-offset:-3px}.dl-folio button:focus-visible{outline:2px solid #ffdda3;outline-offset:4px}.dl-folio ::selection{background:#a77b3e;color:white}\n.dl-mast{padding:1.12em var(--gutter) .85em;display:flex;align-items:center;gap:.85em;font-size:.74em;letter-spacing:.13em;color:var(--metal);line-height:1.55}.dl-mast span{min-inline-size:0}.dl-mast .dl-press{font:600 1em/1.55 Georgia,serif;letter-spacing:.15em}.dl-rule{height:1px;background:currentColor;flex:1;opacity:.45}.dl-stamp{text-align:center;font-size:1.3em;max-width:22%}.dl-intro{text-align:center;padding:.4em var(--gutter) 1.42em}.dl-folio .dl-kicker{font:normal .71em/1.6 Georgia,'Songti SC',serif;letter-spacing:.23em;color:var(--metal);white-space:pre-wrap}.dl-folio h2{font-size:1.8em;font-size:clamp(1.43em,5.5cqi,2em);font-weight:600;letter-spacing:.12em;line-height:1.5;margin:.19em 0 .32em;white-space:pre-wrap;text-wrap:balance}.dl-folio .dl-story{max-width:31em;margin-inline:auto;letter-spacing:.055em;white-space:pre-wrap;text-wrap:pretty;line-height:1.86;color:var(--sub)}\n.dl-plate{position:relative;isolation:isolate;color:#f1dfbd;background:radial-gradient(ellipse at 50% 33%,#31445480,transparent 67%),linear-gradient(99deg,#070e173d,transparent 18% 82%,#070e173d),repeating-linear-gradient(113deg,#c0b59904 0 1px,transparent 1px 4px),var(--blue);box-shadow:inset 0 5px 16px #080c1538;border-block:1px solid #b29a6a}.dl-plate::before,.dl-plate::after{content:'';position:absolute;left:3%;right:3%;height:1px;background:linear-gradient(to right,transparent,#c4ae7c85 15% 85%,transparent);pointer-events:none}.dl-plate::before{top:5px}.dl-plate::after{bottom:5px}\n.dl-world{position:relative;isolation:isolate;width:min(100%,492px);aspect-ratio:935/940;margin:0 auto;direction:ltr;user-select:none;-webkit-user-select:none}.dl-world>*{position:absolute}.dl-world .dl-pool{inset:0;background:radial-gradient(ellipse at 50% 43%,#f6d79419 4%,#fed59c0c 42%,transparent 70%);pointer-events:none}.dl-orbit{border:1px solid #d1b9823d;border-radius:50%;pointer-events:none}.dl-orbit::after,.dl-orbit::before{content:'';position:absolute;border-radius:50%;inset:2.2%;border:1px dashed #d1b98220}.dl-orbit::before{inset:-5%;border:1px solid #d1b98210}.dl-orbit i{position:absolute;width:1px;height:3%;background:#cbb78970;left:50%;top:-1.5%;transform-origin:50% 1716.6667%}.dl-shadow{background:radial-gradient(ellipse,#040912a1 1%,#05091344 38%,transparent 72%);pointer-events:none}.dl-world .dl-image{display:block;position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;object-fit:fill;pointer-events:none;user-select:none;filter:drop-shadow(1px 4px 4px #050c175e)}.dl-body{pointer-events:none;z-index:1}.dl-core{z-index:2;pointer-events:none;background:radial-gradient(ellipse,#fff8ce 0%,#ffe197c4 13%,#f9aa3670 31%,#ee952e28 52%,transparent 72%);mix-blend-mode:screen;border-radius:50%}.dl-world .dl-cap{z-index:3;transform-origin:0% 100%;display:grid;place-items:center;line-height:1.4}.dl-cap:disabled{cursor:default}.dl-cap:focus-visible{border-radius:14% 14% 2% 2%}.dl-world .dl-spark{pointer-events:none;z-index:4;border-radius:50%;background:radial-gradient(circle,#fffcdf 12%,#ffe2a1 35%,#f6be67a8 54%,transparent 71%)}.dl-spark::before,.dl-spark::after{content:'';position:absolute;border-radius:50%;pointer-events:none}.dl-spark::before{inset:-345%;background:radial-gradient(closest-side,#ffdb8791,#ffc96827 42%,#ffce700a 70%,transparent)}.dl-spark::after{inset:-115% 44%;background:linear-gradient(transparent,#fff4cfb5,transparent)}.dl-spark:nth-child(even)::after{inset:46% -125%}\n.dl-folio .dl-placeholder{position:absolute;inset:41% 13% auto;text-align:center;color:#e4d6bc;letter-spacing:.11em;font-size:.92em;line-height:1.8}.dl-folio .dl-placeholder small{display:block;color:#b8b4ab;letter-spacing:.05em;font-size:.87em}.dl-world:not(.dl-ready) .dl-image,.dl-world:not(.dl-ready) .dl-shadow{visibility:hidden}.dl-world.dl-ready .dl-placeholder{display:none}.dl-world:not(.dl-ready) .dl-cap{transform:none!important;outline:1px dashed #e1c59065;outline-offset:-4px;border-radius:45%}.dl-world:not(.dl-ready) .dl-cap:focus-visible{outline:2px solid #ffdda3}.dl-world:not(.dl-ready) .dl-core{mix-blend-mode:normal}\n.dl-controls{position:relative;display:flex;align-items:center;justify-content:center;gap:1em;text-align:center;padding:0 var(--gutter) 1.32em}.dl-controls::before,.dl-controls::after{content:'';height:1px;flex:1;max-width:6em;background:linear-gradient(90deg,transparent,#daba81a8)}.dl-controls::after{transform:scaleX(-1)}.dl-folio .dl-act{min-height:45px;min-inline-size:min(8.8em,95%);max-width:100%;padding:.52em 1.15em .52em 1.38em;letter-spacing:.22em;line-height:1.6;font-weight:600;color:#f5deb2;border-block:1px solid #b99f6c9e;background:linear-gradient(to right,transparent,#e3bc7213,transparent)}.dl-act:focus-visible,.dl-act:active{background:#b894551f}.dl-act[aria-disabled=true]{cursor:default;color:#dbc397}@media(hover:hover){.dl-act:hover{color:#fff1c8;border-color:#dcc192;text-shadow:0 0 .9em #ffd2787d}.dl-cap:hover .dl-image{filter:drop-shadow(1px 4px 5px #070d18a3) brightness(1.05)}}\n.dl-leaf{position:relative;isolation:isolate;margin:1.4em var(--gutter) 1.6em;padding:1.05em 6% 1.22em;background:linear-gradient(108deg,#9d722009,transparent 35%,#d4b57a12),var(--sheet);box-shadow:0 2px 4px #160f0621,0 10px 24px #22180c0d;border-inline-start:2px solid var(--line)}.dl-folio::after{content:'';display:table;clear:both}.dl-leaf::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;background:radial-gradient(ellipse at 50% 0%,var(--halo),transparent 78%);opacity:0}.dl-leaf.dl-lit::before{opacity:1}.dl-folio .dl-caption{display:flex;align-items:center;gap:.8em;color:var(--metal);letter-spacing:.16em;font-size:.76em;line-height:1.6;margin-bottom:.55em}.dl-caption::after{content:'';height:1px;flex:1;background:var(--line)}.dl-folio .dl-hint{color:var(--sub);font-size:.9em;letter-spacing:.06em;line-height:1.8}.dl-folio .dl-message,.dl-folio .dl-by{white-space:pre-wrap;letter-spacing:.06em;user-select:text}.dl-folio .dl-message{font-size:1.06em;line-height:1.95}.dl-folio .dl-by{color:var(--sub);text-align:right;font-size:.94em;margin-top:.45em}.dl-folio .dl-sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n.dl-folio[data-mode=quiet] .dl-mast,.dl-folio[data-mode=stream] .dl-mast{display:none}.dl-folio:is([data-mode=quiet],[data-mode=stream]) .dl-intro{padding-block:1em}.dl-folio[data-mode=stream] .dl-world{max-width:375px}.dl-folio[data-mode=quiet] .dl-orbit::after{display:none}.dl-folio.dl-plain{background:transparent;color:inherit;box-shadow:none;font:inherit;padding:.25em 0}.dl-folio.dl-plain :is(.dl-intro,.dl-leaf){padding:0;text-align:start;box-shadow:none;border:0;background:none;margin:0}.dl-folio.dl-plain :is(.dl-kicker,.dl-story,.dl-message,.dl-by){font:inherit;letter-spacing:normal;margin:0 0 .65em;max-width:none;color:inherit;text-align:start}.dl-folio.dl-plain h2{font-size:1.22em;letter-spacing:normal}.dl-folio.dl-plain .dl-leaf::before{display:none}#preview:has(.dl-plain){padding:1.5em;background:#f3ecdd;color:#26333b}#preview:has(.dl-night.dl-plain){background:#182630;color:#efe5d3}\n@container (max-width:390px){.dl-folio .dl-mast{gap:.55em;font-size:.69em}.dl-folio .dl-intro{padding-bottom:1em}.dl-folio .dl-story{font-size:.94em}.dl-folio .dl-controls{padding-bottom:1em}.dl-folio .dl-leaf{margin-block:1.05em;padding:1em 5%}.dl-folio .dl-placeholder{font-size:.78em}.dl-folio .dl-message{font-size:1em}}\n",
images: [(__DSH_ART_PREFIX__ + 'harry-potter/deluminator-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/deluminator-2.webp')]
}, function mountDeluminator({paperModule,resource,paperScope,listen,images}) {
/* 宿主：保留 deluminator-style 和本脚本。mountComponent(element, options)
   update(patch) 静默合并；state:null 复位。state={open,stored:0..6,revealed}。
   mode:'book'|'quiet'|'stream'|'static'，plain:true 只读全文。dispose() 可重复调用。
   只在下一行替换图片路径为 data:image/webp;base64,... 即可完全内嵌。 */
const PARTS={"body":(__DSH_ART_PREFIX__ + 'harry-potter/deluminator-1.webp'),"cap":(__DSH_ART_PREFIX__ + 'harry-potter/deluminator-2.webp')};
(function(){
const mounts=new WeakMap();
const W=350,H=658, CW=360,CH=280, SEAM=154, CORE=[175,30];
// 所有位置以机身左上为 (0,0)，不读取屏幕像素。左铰轴是盖图本地 (0,280)。
const VIEW=[-300,-220,935,940];
// 原位 x,y，二次曲线控制点 x,y，时长，灯芯直径（源图单位）
const LAMPS=[[7,-158,142,-152,530,19],[446,-96,357,33,605,25],[604,196,429,-15,715,21],[510,516,462,120,835,26],[-102,575,-110,190,795,21],[-247,332,12,291,670,24]];
const N=LAMPS.length;
const copy={open:'打开银盖',close:'合上银盖',draw:'吸光',release:'释放',note:'纸页留痕',read:'灯下显字',hint:'打开银盖，吸光再释放，读出纸上的字。',ready:'吸入周围的灯光，再把它还给纸页。',held:'光已收入琥珀。释放它，让字迹显现。',closedHeld:'琥珀里还存着光。打开银盖，再把光释放。',loading:'正在装入银器',missing:'银器图层未就绪',fallback:'仍可开合与收放灯光',help:'点银盖开合，或在道具上按回车、空格。按 Esc 复位。'};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const str=v=>v==null?'':String(v);
function parse(value){
 let a;
 if(Array.isArray(value))a=value.slice();
 else if(value&&typeof value==='object')return [value.type??value.name??'熄灯器',value.title??value['标题'],value.narration??value.scene??value.description??value['场景旁白'],value.hidden??value.secret??value.hiddenText??value['隐藏文字'],value.signature??value.author??value.by??value['署名']??value['可选署名']].map(str);
 else {let s=str(value).trim();if((s.startsWith('【')&&s.endsWith('】'))||(s.startsWith('[')&&s.endsWith(']')))s=s.slice(1,-1);a=s.split(/[｜|]/)}
 if(a.length<5&&str(a[0]).trim()!=='熄灯器')a.unshift('熄灯器');
 return Array.from({length:5},(_,i)=>str(a[i]).trim());
}
function normal(x,base={open:false,stored:0,revealed:false}){
 x=x||{};let n=Number(x.stored??base.stored);
 return {open:!!(x.open??x.isOpen??base.open),stored:Number.isFinite(n)?Math.max(0,Math.min(N,Math.trunc(n))):0,revealed:!!(x.revealed??x.read??base.revealed)};
}
const same=(a,b)=>a.open===b.open&&a.stored===b.stored&&a.revealed===b.revealed;
function rect(el,x,y,w,h){const [left,top,width,height]=VIEW;Object.assign(el.style,{left:(x-left)*100/width+'%',top:(y-top)*100/height+'%',width:w*100/width+'%',height:h*100/height+'%'})}
function mountComponent(root,options={}){
 if(!root||root.nodeType!==1)throw new TypeError('需要一个宿主元素');
 mounts.get(root)?.dispose();
 const doc=root.ownerDocument,win=doc.defaultView,media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
 let opt={...options},state=normal(opt.state),dead=false,visible=true,epoch=0,flight=false,swing=false,waiting=false;
 let labels,fields,plain,still,ready=false,images=[],sources=null,loadId=0,observer;
 const runs=new Set(),clean=[];
 const on=(node,type,fn)=>{node.addEventListener(type,fn);clean.push(()=>node.removeEventListener(type,fn))};
 const el=doc.createElement('article');el.className='dl-folio';el.lang='zh-CN';
 el.innerHTML=`<header class="dl-mast"><span class="dl-press">DSH TAVERN</span><i class="dl-rule"></i><span class="dl-stamp" aria-hidden="true"></span><i class="dl-rule"></i><span>纸上剧场</span></header>
 <div class="dl-intro"><p class="dl-kicker"></p><h2></h2><p class="dl-story"></p></div>
 <figure class="dl-plate"><div class="dl-world"><div class="dl-pool"></div><div class="dl-orbit" aria-hidden="true"></div><div class="dl-shadow"></div><div class="dl-body"></div><div class="dl-core"></div><button class="dl-cap" type="button"></button><div class="dl-placeholder"><span></span><small></small></div></div><div class="dl-controls"><button type="button" class="dl-act"></button></div><p class="dl-sr dl-help"></p><p class="dl-sr dl-live" role="status" aria-live="polite"></p></figure>
 <section class="dl-leaf"><p class="dl-caption"></p><p class="dl-hint"></p><blockquote class="dl-message" dir="auto"></blockquote><footer class="dl-by" dir="auto"></footer></section>`;
 const q=s=>el.querySelector(s),world=q('.dl-world'),body=q('.dl-body'),cap=q('.dl-cap'),core=q('.dl-core'),pool=q('.dl-pool'),orbit=q('.dl-orbit'),button=q('.dl-act'),leaf=q('.dl-leaf'),plate=q('.dl-plate'),controls=q('.dl-controls'),help=q('.dl-help'),live=q('.dl-live'),status=q('.dl-placeholder span'),fallback=q('.dl-placeholder small');
 const title=q('h2'),kicker=q('.dl-kicker'),story=q('.dl-story'),mast=q('.dl-mast'),emblem=q('.dl-stamp'),caption=q('.dl-caption'),hint=q('.dl-hint'),message=q('.dl-message'),by=q('.dl-by');
 rect(body,0,0,W,H);rect(cap,(W-CW)/2,SEAM-CH,CW,CH);rect(core,CORE[0]-113,CORE[1]-91,226,182);rect(orbit,-256,-193,862,870);rect(q('.dl-shadow'),-108,584,566,133);
 for(let i=0;i<24;i++){const tick=doc.createElement('i');tick.style.transform='rotate('+15*i+'deg)';orbit.append(tick)}
 const dots=LAMPS.map(([x,y,cx,cy,duration,d])=>{let node=doc.createElement('i');node.className='dl-spark';node.setAttribute('aria-hidden','true');rect(node,x-d/2,y-d/2,d,d);world.append(node);return node});
 const show=(node,text)=>{if(node.textContent!==text)node.textContent=text;node.hidden=!text};
 function freeImages(){
  ++loadId;ready=false;sources=null;world.classList.remove('dl-ready','dl-failed');
  for(const img of images){img.onload=img.onerror=null;img.removeAttribute('src');img.remove()}images=[];
 }
 function load(){
  if(plain){freeImages();return}
  const next=['body','cap'].map(k=>{const v=opt.textures?.[k];return typeof v==='string'&&v||v?.currentSrc||v?.src||PARTS[k]});
  if(sources&&sources.every((s,i)=>s===next[i]))return;
  freeImages();sources=next;const id=loadId;
  const jobs=next.map((src,i)=>new Promise((resolve,reject)=>{
   const img=doc.createElement('img');images.push(img);img.className='dl-image';img.draggable=false;img.decoding='async';img.alt='';
   img.onload=()=>{if(!img.naturalWidth||!img.naturalHeight){reject();return}if(img.decode)img.decode().then(resolve,reject);else resolve()};img.onerror=reject;
   (i?cap:body).append(img);img.src=src;
  }));
  function done(ok){if(dead||id!==loadId)return;ready=ok;for(const img of images)img.onload=img.onerror=null;world.classList.toggle('dl-ready',ok);world.classList.toggle('dl-failed',!ok);status.textContent=ok?'':labels.missing;root.dispatchEvent(new win.CustomEvent('deluminator-art',{detail:{ready:ok}}))}
  Promise.all(jobs).then(()=>done(true),()=>done(false));
 }
 function paint(){
  const {open,stored,revealed}=state,read=still||(revealed&&!waiting);
  cap.style.transform=open?'rotate(-105deg)':'rotate(0deg)';cap.disabled=still;cap.tabIndex=still?-1:0;
  cap.setAttribute('aria-label',open?labels.close:labels.open);cap.title=still?'':(open?labels.close:labels.open);cap.setAttribute('aria-expanded',String(open));
  button.textContent=!open?labels.open:stored?labels.release:labels.draw;button.setAttribute('aria-disabled',String(flight));
  core.style.opacity=String(open?.29+.71*stored/N:0);pool.style.opacity=String(1-.81*stored/N);
  dots.forEach((dot,i)=>{dot.style.opacity=i<stored?'0':'1'});
  const instruction=stored?(open?labels.held:labels.closedHeld):open?labels.ready:labels.hint;
  show(hint,read?'':instruction);show(caption,plain?'':read?labels.read:labels.note);show(message,read?fields[3]:'');show(by,read?fields[4]:'');
  leaf.hidden=read&&!fields[3]&&!fields[4];leaf.classList.toggle('dl-lit',read&&!plain);leaf.setAttribute('aria-busy',String(waiting));
  const description=(open?'银盖已开':'银盖已合')+'，存光 '+stored+' / '+N+(read?'，纸页可读':'');
  if(!flight&&live.textContent!==description)live.textContent=description;
  plate.setAttribute('aria-label',fields[0]+' · '+description);
 }
 function configure(){
  fields=parse(opt.fields);labels={...copy,...opt.skin?.labels};
  plain=!!opt.plain||opt.mode==='plain';still=plain||['static','readonly','read','print','noninteractive'].includes(opt.mode)||opt.mode===false;
  el.dataset.mode=['book','quiet','stream'].includes(opt.mode)?opt.mode:'book';
  el.classList.toggle('dl-night',!!opt.dark||opt.mode==='quiet');el.classList.toggle('dl-plain',plain);el.tabIndex=still?-1:0;
  el.setAttribute('aria-label',fields[1]||fields[0]||'熄灯器');if(still)el.removeAttribute('aria-keyshortcuts');else el.setAttribute('aria-keyshortcuts','Enter Space Escape');
  mast.hidden=plain;emblem.textContent=str(opt.skin?.emblem??'✧');
  show(kicker,plain?fields[0]:[fields[0],labels.english??'DELUMINATOR'].filter(Boolean).join('  ·  '));show(title,fields[1]);show(story,fields[2]);
  if(plain)plate.remove();else if(!plate.parentNode)el.insertBefore(plate,leaf);
  controls.hidden=still;show(help,still?'':labels.help);fallback.textContent=labels.fallback;
  load();status.textContent=ready?'':world.classList.contains('dl-failed')?labels.missing:labels.loading;paint();
 }
 function canMove(){return !dead&&!still&&!doc.hidden&&visible&&!opt.reducedMotion&&!media?.matches&&typeof cap.animate==='function'}
 // 所有动效都能立即回收；底层样式始终保存目的态，不依赖计时器或动画结束来提交状态。
 function stop(render=true){++epoch;for(const a of runs){a.onfinish=a.oncancel=null;a.cancel()}runs.clear();flight=swing=waiting=false;if(render&&!dead)paint()}
 function play(node,frames,duration,easing='linear'){
  const id=epoch;if(!canMove())return;
  try{const a=node.animate(frames,{duration,easing,iterations:1,fill:'both'});runs.add(a);
   a.onfinish=a.oncancel=()=>{if(dead||id!==epoch)return;a.onfinish=a.oncancel=null;runs.delete(a);a.cancel();if(!runs.size){flight=swing=waiting=false;paint()}};
  }catch(e){/* 不支持的关键帧直接采用目的态 */}
 }
 function paths(i,inward){
  const [x,y,u,v,ms,d]=LAMPS[i],frames=[];
  for(let k=0;k<=16;k++){
   const t=inward?k/16:1-k/16,b=1-t,dx=b*b*x+2*b*t*u+t*t*CORE[0]-x,dy=b*b*y+2*b*t*v+t*t*CORE[1]-y;
   // 位移百分比相对于灯芯自己的宽高；缩放/改变栏宽时路径仍穿过琥珀中心。
   frames.push({offset:k/16,transform:`translate(${100*dx/d}%,${100*dy/d}%) scale(${1-.55*t*t})`,opacity:Math.min(1,(1-t)*7)});
  }
  play(dots[i],frames,ms,inward?'cubic-bezier(.35,.03,.64,.78)':'cubic-bezier(.2,.46,.38,1)');
 }
 function commit(next,action){
  if(dead||still||same(state,next))return;
  const old=state,from=swing&&ready?win.getComputedStyle(cap).transform:null;
  stop(false);state=next;
  const move=canMove();flight=move&&action==='light';waiting=flight&&!next.stored&&!old.revealed;
  swing=move&&action==='lid'&&ready;paint();
  if(swing){const start=from&&from!=='none'?from:`rotate(${old.open?-105:0}deg)`;
   play(cap,[{transform:start,offset:0,easing:'cubic-bezier(.25,.08,.16,1)'},{transform:`rotate(${next.open?-108:0}deg)`,offset:.73,easing:'ease-out'},{transform:`rotate(${next.open?-104:-2}deg)`,offset:.87,easing:'ease-in-out'},{transform:`rotate(${next.open?-105:0}deg)`,offset:1}],next.open?465:350);
  }else if(flight){
   const inward=next.stored>old.stored;
   for(let i=Math.min(old.stored,next.stored);i<Math.max(old.stored,next.stored);i++)paths(i,inward);
   const travel=Math.max(...LAMPS.slice(0,Math.max(old.stored,next.stored)).map(a=>a[4]));
   const a=old.stored/N,b=next.stored/N;
   play(core,[{opacity:.29+.71*a},{opacity:.29+.71*a,offset:inward?.5:.12},{opacity:.29+.71*b}],travel,'ease-in-out');
   play(pool,[{opacity:1-.81*a},{opacity:1-.81*b}],travel,'ease-in-out');
  }
  if(!runs.size&&(swing||flight))stop();
  if(typeof opt.onStateChange==='function')opt.onStateChange({...state});
 }
 function toggle(){commit({...state,open:!state.open},'lid')}
 function act(){if(still||flight)return;if(!state.open)return toggle();commit({open:true,stored:state.stored?0:N,revealed:state.revealed||state.stored>0},'light')}
 function reset(){if(still)return;stop();commit(normal(null),'reset')}
 on(cap,'click',toggle);on(button,'click',act);
 on(el,'keydown',e=>{
  if(still||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();reset();return}
  if(!['Enter',' ','Spacebar'].includes(e.key)&&e.code!=='Space')return;
  if(e.repeat){e.preventDefault();return}
  if(e.target===el){e.preventDefault();toggle()}
 });
 const halt=()=>stop();on(doc,'visibilitychange',()=>{if(doc.hidden)halt()});on(win,'pagehide',halt);
 if(media?.addEventListener)on(media,'change',halt);else if(media?.addListener){media.addListener(halt);clean.push(()=>media.removeListener(halt))}
 function update(patch={}){
  if(dead||!patch)return;
  const next=own(patch,'state')?normal(patch.state,patch.state==null?undefined:state):state;
  const change=!same(next,state)||Object.keys(patch).some(k=>k!=='state'&&k!=='onStateChange'&&opt[k]!==patch[k]);
  opt={...opt,...patch};if(!change)return;stop(false);state=next;configure();
 }
 function dispose(){if(dead)return;dead=true;stop(false);observer?.disconnect();clean.splice(0).forEach(fn=>fn());freeImages();el.remove();mounts.delete(root);opt={}}
 const api={update,dispose};mounts.set(root,api);root.replaceChildren(el);configure();
 if(win.IntersectionObserver){observer=new win.IntersectionObserver(entries=>{if(dead)return;visible=entries[entries.length-1].isIntersecting;if(!visible)halt()});observer.observe(el)}
 return api;
}
paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
