import { defineMagic } from './mount.js'

export default defineMagic({
images: [(__DSH_ART_PREFIX__ + 'harry-potter/remembrall-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/remembrall-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/remembrall-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/remembrall-4.webp')]
}, function mountRemembrall({paperModule,resource,paperScope,listen,images,isBundledImage}) {
/* Public API: mountComponent(element, options). Options may be patched with update().
   fields: [name, 'one；two', clue?, ...] or ['记忆球',name,tasks,clue,...] or [full markup].
   state.completed is a zero-based index array. taskKeys carries identity across edits/reordering.
   Completed user open/close/check/restore operations emit state snapshots. Host updates are silent.
   skin.labels: name, open, close, list, pending ({n}/{total}), clear, empty, clue, done,
   todo, check, restore, missing, failed. Optional text emblem; preset does not change artwork.
   textures.shell: PNG data URI, local URL/string, URL, Blob/File, HTMLImageElement or ImageBitmap.
   Host-owned bitmaps are never closed. No remote resources are required. */
(()=>{
const SHELL_SRC = (__DSH_ART_PREFIX__ + 'harry-potter/remembrall-1.webp');
const embedded = isBundledImage(SHELL_SRC) || /^data:image\/(?:png|webp)[;,]/i.test(SHELL_SRC);
const defaults={name:'记忆球',open:'展开纸卷',close:'收起纸卷',list:'未竟之事',pending:'尚有 {n} 件未完成',clear:'诸事已了',empty:'暂无待办',clue:'线索',done:'已完成',todo:'待完成',check:'标记完成',restore:'恢复待办',missing:'尚未嵌入球壳原图',failed:'原图无法显示'};
const artCSS=`
:host{display:block;max-width:100%;min-width:0;color-scheme:light dark}
*{box-sizing:border-box}[hidden]{display:none!important}
.r{--ink:#422b21;--dim:#796042;--gold:#9a713b;--red:#942f31;--line:#a585556b;--page:#f3e6c6;--shine:#fff9e7;--low:#d7bc85;--shade:#4c2a1747;--max:450px;max-width:680px;margin:auto;min-width:0;text-align:center;font:16px/1.8 'Iowan Old Style','Baskerville','Songti SC','STSong','Noto Serif CJK SC',SimSun,serif;color:var(--ink);overflow-wrap:anywhere;word-break:normal;isolation:isolate}
.r.dark{--ink:#f2e2c4;--dim:#d3bc96;--gold:#dfa962;--red:#ff9d8a;--line:#d5a66173;--page:#362a22;--shine:#483729;--low:#241c1a;--shade:#0009;color-scheme:dark}
.r.quiet{--max:367px}.r.stream{--max:290px;font-size:15px}
button{margin:0;min-width:0;max-width:100%;border:0;padding:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;overflow-wrap:anywhere;white-space:normal}
button:focus-visible{outline:2px solid var(--red);outline-offset:3px}button:disabled{cursor:default}
.txt{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;min-width:0}
.title{display:flex;justify-content:center;align-items:center;gap:.7em;padding:1px 18px;font-size:1.32em;font-weight:500;letter-spacing:.145em;line-height:1.55;margin:0}
.title:before,.title:after{content:'';flex:0 1 44px;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}.title:after{transform:scaleX(-1)}
.emblem{color:var(--gold);font-size:.8em;letter-spacing:.08em;line-height:1.6;padding-inline:12px;margin-bottom:.35em}
.trigger{display:block;margin:0 auto;width:min(100%,var(--max));position:relative;border-radius:12px;user-select:none;outline-offset:-3px!important}
.stage{position:relative;width:100%;display:block;aspect-ratio:1/1;isolation:isolate;pointer-events:none}
.stage:before,.stage:after{content:'';position:absolute;left:13%;top:86.8%;height:10%;width:74%;z-index:0;background:radial-gradient(ellipse closest-side,var(--shade),transparent);opacity:.72}
.stage:after{top:89.1%;height:5%;left:28%;width:44%;opacity:1}
.dark .stage:before{background:radial-gradient(ellipse closest-side,#edc58145,#0008 48%,transparent)}
/* 1024 atlas, r=423. Fixed cut r=397; the 26px annulus belongs only to the photograph. */
.vessel,.shell,.mist{display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
.vessel{z-index:1;overflow:hidden;clip-path:circle(38.76953125% at 50% 50%);-webkit-clip-path:circle(38.76953125% at 50% 50%);contain:strict}
.mist{opacity:0;transform-origin:50% 50%}.vessel.full .mist{opacity:1}
.shell{z-index:2;object-fit:contain}.stage:not(.ready)>*,.stage:not(.ready):before,.stage:not(.ready):after{visibility:hidden}
.trigger.no-art{margin-top:.6em}.fallback{display:block;font-size:.88em;line-height:1.6;color:var(--dim);padding:8px 12px}
.status{margin:0;padding:0 14px;color:var(--dim);font-size:.94em;letter-spacing:.07em;line-height:1.65}
.status.pending{color:var(--red)}.cmd{display:flex;align-items:center;justify-content:center;gap:9px;font-size:.86em;color:var(--dim);letter-spacing:.08em;min-height:44px;padding:4px 12px}
.cmd:after{content:'';width:7px;height:7px;border:solid var(--gold);border-width:0 1px 1px 0;transform:translateY(-2px) rotate(45deg);flex:none}.trigger[aria-expanded=true] .cmd:after{transform:translateY(2px) rotate(225deg)}.trigger:hover .cmd{color:var(--red)}
.scroll{position:relative;width:min(calc(100% - 44px),475px);margin:13px auto 23px;text-align:start;padding:19px clamp(16px,5%,27px) 24px;background:linear-gradient(90deg,var(--low),transparent 2%,transparent 98%,var(--low)),linear-gradient(180deg,var(--low),transparent 17px,transparent calc(100% - 18px),var(--low)),linear-gradient(108deg,var(--page),var(--shine) 58%,var(--page));box-shadow:0 9px 16px -11px var(--shade),inset 0 0 0 1px var(--line);color:var(--ink)}
.scroll:before,.scroll:after{content:'';position:absolute;left:-9px;right:-9px;height:11px;border-radius:5px;border:1px solid var(--line);background:linear-gradient(90deg,var(--gold) 3px,transparent 3px calc(100% - 3px),var(--gold) calc(100% - 3px)),linear-gradient(var(--low),var(--shine) 32%,var(--page) 52%,var(--low) 95%);box-shadow:0 3px 5px -2px var(--shade)}.scroll:before{top:-6px}.scroll:after{bottom:-6px}
.heading{margin:0;display:flex;justify-content:space-between;align-items:baseline;gap:10px;line-height:1.65;padding:0 0 8px;font-size:.96em;font-weight:600;letter-spacing:.09em;border-bottom:3px double var(--line)}.count{font:italic 14px Georgia,serif;color:var(--dim);white-space:nowrap;letter-spacing:.04em}
ul{list-style:none;margin:0;padding:0}.row{display:grid;grid-template-columns:40px minmax(0,1fr);align-items:start;margin-left:-9px;border-bottom:1px solid var(--line)}.check{width:40px;min-height:46px;display:grid;place-items:center;align-self:start}.mark{display:grid;width:18px;height:18px;border:1.2px solid var(--gold);border-radius:50%;place-items:center;color:var(--red)}.check[aria-pressed=true] .mark:after{content:'';width:10px;height:5px;border:solid currentColor;border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-50deg)}.check:hover .mark{border-color:var(--red)}.task{padding:9px 0;cursor:pointer;line-height:1.75;min-height:46px;touch-action:manipulation}.checked .task{text-decoration:line-through;text-decoration-color:var(--line);color:var(--dim)}.hint{font-size:.92em;line-height:1.85;margin:16px 0 0}.cue{color:var(--red);letter-spacing:.12em;font-size:.94em;margin-right:1em}.void{margin:.7em 0 0;color:var(--dim)}
.stream .title,.quiet .title{font-size:1.13em}.stream .scroll{margin-top:7px}.stream .cmd{min-height:38px}.stream .status{font-size:.93em}
@media(forced-colors:active){.mark{border:1px solid ButtonText}.scroll{border:1px solid CanvasText}.check[aria-pressed=true] .mark:after{border-color:ButtonText}}
`;
const textCSS=`:host{display:block;max-width:680px;margin:auto}.r{color:inherit;font:inherit;overflow-wrap:anywhere;text-align:start}.r.dark{color-scheme:dark}.txt{white-space:pre-wrap;user-select:text}.title,.heading,.hint,.void{font-size:1em;margin:.6em 0}.count{margin-inline-start:1em}button{font:inherit;color:inherit;background:none;border:1px solid currentColor;padding:.35em .7em;cursor:pointer;min-height:44px;touch-action:manipulation;max-width:100%;white-space:normal;overflow-wrap:anywhere}ul{list-style:none;padding:0;margin:0}.row{display:flex;gap:.65em;align-items:baseline;padding:.32em 0}.task{min-width:0;cursor:pointer}.check{flex:none;max-width:45%}.checked .task{text-decoration:line-through}.cue{margin-inline-end:1em}.status,.cmd{display:block}[hidden]{display:none!important}`;
function parse(input){
 let s=String(input).trim();
 if(s.startsWith('【')&&s.endsWith('】'))s=s.slice(1,-1);
 const a=s.split(/[｜|]/).map(x=>x.trim());
 if(a.length<3||a[0]!=='记忆球')throw new Error('请使用【记忆球｜器物名｜待办1；待办2｜线索】。');
 return [a[1],a[2],a.slice(3).join('｜')];
}
function model(fields){
 let f=Array.isArray(fields)?fields.slice():[fields??''];
 if(f.length===1&&/[｜|]/.test(String(f[0])))f=parse(f[0]);
 else if(f.length>3&&f[0]==='记忆球')f=f.slice(1);
 const split=v=>String(v??'').split(/[；;]/).map(t=>t.trim()).filter(Boolean);
 const items=Array.isArray(f[1])?f[1].map(t=>String(t).trim()).filter(Boolean):split(f[1]);
 const seen=new Map();const keys=items.map(t=>{const n=seen.get(t)||0;seen.set(t,n+1);return JSON.stringify([t,n])});
 return {name:String(f[0]??'').trim(),items,keys,clue:String(f[2]??'').trim()};
}
function selected(s,keys){
 const from=Array.isArray(s.taskKeys)?s.taskKeys:keys;
 const allowed=new Set(keys),out=new Set();
 for(const x of Array.isArray(s.completed)?s.completed:[]){const k=Number.isInteger(x)?from[x]:x;if(allowed.has(k))out.add(k)}return out;
}
const node=(name,cls='',value)=>{const el=document.createElement(name);if(cls)el.className=cls;if(value!=null)el.textContent=value;return el};
function button(cls){const b=node('button',cls);b.type='button';return b}
// Three small transparent ink plates, rendered offline during manufacture.
// No shell pixels are sampled. No render loop, displacement filter or per-instance noise.
let plates=null;
// 三张独立烟层在制造阶段预计算并压缩，运行阶段仅按需解码共享贴图。
function ink(){return plates||(plates=[(__DSH_ART_PREFIX__ + 'harry-potter/remembrall-2.webp'),(__DSH_ART_PREFIX__ + 'harry-potter/remembrall-3.webp'),(__DSH_ART_PREFIX__ + 'harry-potter/remembrall-4.webp')]);}
const mounts=new WeakMap();
function mountComponent(root,options={}){
 if(!root||typeof root.append!=='function')throw new TypeError('需要有效的挂载节点');
 mounts.get(root)?.dispose();
 const host=node('div'),shadow=host.attachShadow({mode:'open'}),style=node('style'),wrap=node('section','r');
 shadow.append(style,wrap);root.append(host);
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let opt={},L={},data=model([]),state={},done=new Set(),opened=false,read=false,dead=false,plain=false;
 let io=null,near=false,ready=false,loading=false,failed=false,started=false,first=true,epoch=0,release=null,src=null;
 let title,emblem,trigger,stage,vessel,fallback,cmd,status,scroll,list,heading,count,clue,empty,rows=[],layers=[],clips=[],layerTicket=0,layerReady=false,full=false;
 const visible=()=>near&&!document.hidden;
 const reduced=()=>!!opt.reducedMotion||!!media?.matches;
 const report=()=>({...state,completed:data.keys.map((k,i)=>done.has(k)?i:-1).filter(i=>i>=0),taskKeys:data.keys.slice(),open:opened,read});
 function stopClips(){for(const c of clips){c.onfinish=null;c.cancel()}clips=[]}
 function settle(){stopClips();if(vessel)vessel.classList.toggle('full',full)}
 function motion(target,pulse=false){
  if(!layerReady||!ready||!visible()||reduced()||typeof layers[0]?.animate!=='function'){settle();return}
  const current=clips.length?layers.map(el=>{const v=getComputedStyle(el);return {opacity:Number(v.opacity),transform:v.transform}}):null;
  stopClips();vessel.classList.toggle('full',target);
  layers.forEach((el,i)=>{
   if(pulse&&i<2)return;
   const dir=i===1?-1:1,rest={opacity:1,transform:'translate(0%,0%) rotate(0deg) scale(1)'};
   const up=[current?.[i]||{opacity:0,transform:`translate(${dir*8}%,36%) rotate(${dir*74}deg) scale(.25,.16)`},
    {offset:.34,opacity:.72,transform:`translate(${-dir*7}%,19%) rotate(${-dir*32}deg) scale(.68,.51)`},
    {offset:.73,opacity:1,transform:`translate(${dir*2}%,3%) rotate(${dir*10}deg) scale(.98,.92)`},rest];
   const away=[current?.[i]||rest,{offset:.46,opacity:.43,transform:`translate(${dir*3}%,-6%) rotate(${dir*13}deg) scale(1.08,1.02)`},{opacity:0,transform:`translate(${-dir*5}%,-18%) rotate(${-dir*26}deg) scale(1.14,1.23)`}];
   const stir=[current?.[i]||rest,{opacity:.62,transform:'translate(-4%,12%) rotate(-23deg) scale(.86)'},{opacity:1,transform:'translate(3%,-2%) rotate(11deg) scale(1.02)'},rest];
   const clip=el.animate(pulse?stir:target?up:away,{duration:pulse?790:target?870+i*96:1060-i*81,easing:target?'cubic-bezier(.24,.05,.23,1)':'cubic-bezier(.32,.02,.35,1)',iterations:1,fill:'none'});
   clips.push(clip);clip.onfinish=()=>{clip.onfinish=null;clips=clips.filter(x=>x!==clip)};
  });
 }
 function syncMist(animate=false,pulse=false){
  if(plain||!ready||!visible()){settle();return}
  if(!layers.length&&full){
   const ticket=++layerTicket;
   layers=ink().map(url=>{const el=node('img','mist');el.alt='';el.draggable=false;el.src=url;vessel.append(el);return el});
   Promise.all(layers.map(el=>el.decode?el.decode().catch(()=>{}):Promise.resolve())).then(()=>{
    if(dead||ticket!==layerTicket)return;layerReady=true;
    if(animate&&full&&visible())motion(true);else settle();
   });return;
  }
  if(!layerReady)return;
  if(animate)motion(full,pulse);else settle();
 }
 function clearArt(){
  epoch++;layerTicket++;io?.disconnect();io=null;near=false;stopClips();release?.();release=null;
  if(stage)stage.replaceChildren();ready=loading=failed=started=layerReady=false;layers=[];vessel=null;
 }
 function noShell(msg){failed=true;loading=false;stage.hidden=true;trigger.classList.add('no-art');fallback.hidden=false;fallback.textContent=msg}
 function startArt(){
  if(plain||started||!visible()||dead)return;started=true;
  const token=epoch;let texture=src;
  if(texture==null&&!embedded){noShell(L.missing);return}
  loading=true;vessel=node('span','vessel');vessel.setAttribute('aria-hidden','true');stage.append(vessel);
  let resource=null,origin=null,element=null;
  const clean=()=>{if(element){element.onload=null;element.onerror=null}if(origin){origin.removeEventListener('load',loadedSource);origin.removeEventListener('error',fail);origin=null}if(resource){URL.revokeObjectURL(resource);resource=null}};
  release=clean;
  function fail(){if(dead||epoch!==token)return;clean();noShell(L.failed)}
  function show(){
   if(dead||epoch!==token)return;clean();loading=false;ready=true;stage.classList.add('ready');
   const enter=first&&full&&!read&&visible();first=false;if(visible())read=true;syncMist(enter);
  }
  function loadedSource(){if(dead||epoch!==token)return;const url=origin.currentSrc||origin.src;if(url)element.src=url;else fail()}
  try{
   if(typeof ImageBitmap!=='undefined'&&texture instanceof ImageBitmap){
    // A caller-supplied bitmap has no URL: present it exactly once, never in a frame loop.
    const canvas=node('canvas','shell'),scale=Math.min(1,1024/Math.max(texture.width,texture.height));canvas.width=Math.round(texture.width*scale);canvas.height=Math.round(texture.height*scale);
    if(!canvas.width||!canvas.height)throw new Error('Closed bitmap');canvas.getContext('2d').drawImage(texture,0,0,canvas.width,canvas.height);stage.append(canvas);show();return;
   }
   const img=node('img','shell');element=img;img.alt='';img.draggable=false;img.decoding='async';img.referrerPolicy='no-referrer';
   img.onload=()=>img.naturalWidth?show():fail();img.onerror=fail;stage.append(img);
   if(texture==null){img.src = SHELL_SRC;}
   else if(texture instanceof HTMLImageElement){origin=texture;if(origin.currentSrc||origin.src)loadedSource();else{origin.addEventListener('load',loadedSource);origin.addEventListener('error',fail)}}
   else if(texture instanceof Blob){resource=URL.createObjectURL(texture);img.src=resource}
   else if((typeof texture==='string'||texture instanceof URL)&&String(texture).trim()){img.src=String(texture)}
   else fail();
  }catch(_){fail()}
 }
 function visibility(){
  if(dead||plain)return;
  if(!visible()){if(started)first=false;settle();return}
  if(!started)startArt();else if(ready){read=true;first=false;syncMist(false)}
 }
 function observe(){
  if(plain)return;
  if(src==null&&!embedded){started=true;noShell(L.missing);return}
  if('IntersectionObserver' in window){const mark=epoch;io=new IntersectionObserver(entries=>{
    if(dead||epoch!==mark)return;const last=entries[entries.length-1];const next=last.isIntersecting&&last.intersectionRatio>0;
    if(next!==near){near=next;visibility()}
   },{threshold:[0,.0001]});io.observe(stage);
  }else{near=true;visibility()}
 }
 function mediaChange(){if(reduced())settle()}
 function build(){
  style.textContent=plain?textCSS:artCSS;wrap.replaceChildren();
  title=node('h2','title');title.id='title';wrap.setAttribute('aria-labelledby','title');
  emblem=node('div','emblem txt');trigger=button('trigger');trigger.setAttribute('aria-controls','paper');
  stage=null;fallback=null;
  if(!plain){stage=node('span','stage');stage.setAttribute('aria-hidden','true');fallback=node('span','fallback txt');fallback.hidden=true;trigger.append(stage,fallback);wrap.append(emblem)}
  status=node('span','status txt');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  cmd=node('span','cmd txt');trigger.append(status,cmd);scroll=node('section','scroll');scroll.id='paper';scroll.setAttribute('aria-labelledby','heading');
  heading=node('h3','heading');heading.id='heading';count=node('span','count');list=node('ul');empty=node('p','void txt');clue=node('p','hint');scroll.append(heading,list,empty,clue);wrap.append(title,trigger,scroll);
 }
 function buildRows(){
  const frag=document.createDocumentFragment();rows=data.items.map((t,i)=>{
   const li=node('li','row'),b=button('check'),label=node('label','task txt',t),mark=node('span','mark');
   b.id='c'+i;b.dataset.index=String(i);label.htmlFor=b.id;label.dir='auto';mark.setAttribute('aria-hidden','true');b.append(mark);li.append(b,label);frag.append(li);return {li,b,mark};
  });list.replaceChildren(frag);
 }
 function drawRow(i){const row=rows[i],yes=done.has(data.keys[i]);row.li.classList.toggle('checked',yes);row.b.setAttribute('aria-pressed',String(yes));row.b.setAttribute('aria-label',`${yes?L.restore:L.check}：${data.items[i]}`);row.b.title=yes?L.restore:L.check;if(plain)row.mark.textContent=yes?L.done:L.todo}
 function drawStatus(){
  const n=data.items.length,left=n-done.size;
  const message=!n?L.empty:!left?L.clear:String(L.pending).replace(/\{n\}/g,left).replace(/\{total\}/g,n);
  if(status.textContent!==message)status.textContent=message;status.classList.toggle('pending',left>0);
  count.textContent=`${done.size} / ${n}`;cmd.textContent=opened?L.close:L.open;trigger.setAttribute('aria-expanded',String(opened));
  trigger.setAttribute('aria-label',`${data.name||L.name}，${message}，${cmd.textContent}`);scroll.hidden=!opened;
 }
 function drawText(){
  wrap.className='r '+(opt.dark?'dark ':'')+(['quiet','stream'].includes(opt.mode)?opt.mode:'book');
  title.replaceChildren(node('span','txt',data.name||L.name));emblem.textContent=opt.skin?.labels?.emblem??'';emblem.hidden=!emblem.textContent;
  heading.replaceChildren(node('span','txt',L.list),count);empty.hidden=!!data.items.length;empty.textContent=L.empty;
  clue.hidden=!data.clue;clue.replaceChildren(node('span','cue txt',L.clue),node('span','txt',data.clue));
  if(failed&&fallback)fallback.textContent=src==null&&!embedded?L.missing:L.failed;
  rows.forEach((_,i)=>drawRow(i));drawStatus();
 }
 function toggle(i){
  if(!opened||!rows[i])return;
  const before=full,k=data.keys[i],restore=done.has(k);if(restore)done.delete(k);else done.add(k);
  full=done.size<data.items.length;read=true;first=false;drawRow(i);drawStatus();
  if(before!==full||restore)syncMist(true,before&&full);
  emitState();
 }
 function emitState(){state=report();const cb=opt.onStateChange;if(typeof cb==='function')cb(report())}
 function click(e){
  const b=e.target.closest?.('button');if(!b)return;
  if(b===trigger){opened=!opened;read=true;first=false;drawStatus();emitState()}
  else if(b.dataset.index!=null)toggle(Number(b.dataset.index));
 }
 function key(e){if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();opened=false;drawStatus();trigger.focus({preventScroll:true});emitState()}}
 function update(patch={}){
  if(dead)return;
  const oldFull=full,initial=!title,prev=src,wasPlain=plain,oldKeys=data.keys,focus=shadow.activeElement;
  const focusKey=focus?.dataset?.index!=null?oldKeys[Number(focus.dataset.index)]:null;
  const newData='fields' in patch?model(patch.fields):data;
  opt={...opt,...patch};L={...defaults,...(opt.skin?.labels||{})};plain=!!opt.plain;src=opt.textures?.shell??null;
  data=newData;const changed=initial||oldKeys.length!==data.keys.length||oldKeys.some((k,i)=>k!==data.keys[i]);
  if('state' in patch){state={...(patch.state||{})};done=selected(state,data.keys);read=read||!!state.read||!!state.seen;if('open' in state)opened=!!state.open}
  else if(changed){done=new Set(data.keys.filter(k=>done.has(k)))}
  const rebuild=initial||wasPlain!==plain||prev!==src;
  full=done.size<data.items.length;
  if(rebuild){clearArt();build()}
  if(changed||rebuild)buildRows();drawText();
  if(plain){first=false;if(initial||(!wasPlain&&!(patch.state&&'open' in patch.state))){opened=true;drawStatus()}}
  else if(rebuild)observe();
  else if(oldFull!==full){if(!visible()&&started)first=false;syncMist(true)}
  else if(reduced())settle();
  if(focus&&(rebuild||changed)&&!focus.isConnected){const idx=data.keys.indexOf(focusKey);(idx>=0&&opened?rows[idx].b:trigger).focus({preventScroll:true})}
 }
 function inspect(){return {disposed:dead,plain,visible:!plain&&visible(),ready,loading,failed,open:opened,omitted:full,active:clips.filter(c=>c.playState==='running'||c.pending).length,layers:layers.length,underShell:!!(ready&&stage.lastElementChild?.classList.contains('shell')&&vessel===stage.firstElementChild),state:report()}}
 function dispose(){if(dead)return;dead=true;clearArt();wrap.removeEventListener('click',click);wrap.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);media?.removeEventListener?.('change',mediaChange);host.remove();mounts.delete(root);rows=[];opt={};src=null;wrap.replaceChildren()}
 wrap.addEventListener('click',click);wrap.addEventListener('keydown',key);listen(document,'visibilitychange',visibility);media?.addEventListener?.('change',mediaChange);
 const api={update,dispose,inspect};mounts.set(root,api);try{update(options)}catch(e){dispose();throw e}return api;
}
paperModule.mountComponent=mountComponent;
paperModule.Remembrall={parse,hasShell:embedded,sharedPlates:()=>plates?.length||0};
})();
return paperModule.mountComponent
})
