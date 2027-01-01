import { defineMagic } from './mount.js'

export default defineMagic({
templates: {"locketUI": "\n<style>\n:host{display:block;min-width:0;max-width:100%}*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;letter-spacing:.08em;max-width:100%;white-space:normal;word-break:break-word}button:disabled{cursor:default;opacity:.5}button:focus-visible,[role=button]:focus-visible{outline:2px solid var(--gold);outline-offset:2px}button:hover:not(:disabled){color:var(--gold)}.book{--ink:#332a1e;--gold:#805726;--muted:#605644;--edge:#b09a6a70;--paper:#f2ecdc;--pool:#83998544;--glint:#f7e5ac73;--shade:#48341046;--seal:#705431;display:block;position:relative;isolation:isolate;max-width:100%;min-width:0;overflow-wrap:anywhere;color:var(--ink);font:16px/1.85 'Iowan Old Style',Georgia,'Songti SC','STSong','Noto Serif CJK SC',SimSun,serif;background:radial-gradient(ellipse at 50% 24%,var(--glint),transparent 60%),var(--paper);border:1px solid var(--edge);box-shadow:inset 0 0 0 5px var(--paper),inset 0 0 0 6px var(--edge);padding:25px 0 22px;container-type:inline-size}.book.night{--ink:#eee3c9;--muted:#b5b6a8;--gold:#dbba7d;--edge:#ac935655;--paper:#0b1613;--pool:#2e71585c;--glint:#6a64342b;--shade:#000b;--seal:#b7985c}.book p,.book h2,.book h3{margin:0;font-weight:400}.cap,.foot,.bar,.info,.legend{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.cap,.foot,.bar,.info,.notes,.notice{margin-inline:7%}.cap{justify-content:space-between;color:var(--gold);font-size:12px;letter-spacing:.18em}.cap .brow{flex:1;min-width:0}.scar{flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--edge))}.mark{border:1px solid var(--seal);outline:1px solid var(--edge);outline-offset:2px;padding:2px 7px;font-size:11px;letter-spacing:.12em;max-width:45%;line-height:1.6}.book h2{text-align:center;letter-spacing:.135em;margin:9px 7% 0;padding-left:.135em;font-size:24px;font-size:clamp(22px,4.9cqw,32px);line-height:1.55;text-wrap:balance}.legend{justify-content:center;color:var(--gold);font:10px/2 Georgia,serif;letter-spacing:.26em;margin:3px 8% 0}.legend:before,.legend:after{content:'';height:1px;width:9%;background:var(--edge)}\n/* 固定底壳和铰轴在舞台内的屏幕坐标，只有盖子旋转。无遮挡、无整图切换。 */\n.scene{position:relative;margin:2px auto 0;width:100%;max-width:566px;aspect-ratio:1.45;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline-offset:-9px!important;container-type:inline-size}.scene:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse closest-side at 50% 46%,var(--pool),transparent 100%);pointer-events:none}.scene:after{content:'';position:absolute;left:6%;right:6%;top:50%;height:1px;background:linear-gradient(to right,var(--edge),transparent 8%,transparent 92%,var(--edge));pointer-events:none}.anchor{position:absolute;left:37%;width:39%;aspect-ratio:384/510;top:50%;transform:translateY(-50%);pointer-events:none}.optic,.rig,.base,.lid,.face,.cut,.hot{position:absolute;inset:0}.optic{transform-origin:50% 50%}.rig{perspective:2100px;perspective:360cqw;perspective-origin:4.6875% 50%}.lid{transform-origin:4.6875% 50%;transform-style:preserve-3d}.base,.face{pointer-events:none}.face{-webkit-backface-visibility:hidden;backface-visibility:hidden;transform:rotateY(0deg)}.inside{transform:rotateY(180deg)}.cut{overflow:hidden;pointer-events:none}.cut img{display:block;position:absolute;max-width:none;max-height:none;pointer-events:none;-webkit-user-drag:none}.shell{position:absolute;inset:0;filter:drop-shadow(0 8px 7px var(--shade)) drop-shadow(0 2px 1px var(--shade));pointer-events:none}.face .shell{filter:drop-shadow(0 5px 4px var(--shade))}.hot{pointer-events:auto;clip-path:ellipse(48% 49% at 51% 50%);touch-action:none;cursor:grab}.inside .hot{clip-path:ellipse(48% 49% at 49% 50%)}.dragging .hot{cursor:grabbing}.pin{position:absolute;left:4.6875%;top:50%;width:0;height:0;pointer-events:none}.inside .pin{left:95.3125%}.pulse{position:absolute;width:29%;aspect-ratio:1;left:51.823%;top:46.521%;transform:translate(-50%,-50%);pointer-events:none;border-radius:50%;opacity:0;background:radial-gradient(circle,#ccffcf77 0%,#46f89980 34%,#12d47138 62%,transparent 72%);box-shadow:0 0 1.1em #16bd6d55}.hint,.notice,.copyNote{font:12px/1.7 system-ui,sans-serif;color:var(--muted);text-align:center}.hint{padding:0 6% 13px}.notice{margin-block:18px;min-height:56px}.bar,.info,.foot{justify-content:space-between}.bar{justify-content:center;gap:14px;padding-bottom:16px}.action{border:1px solid var(--seal);color:var(--gold);padding:6px 24px;min-height:43px;font-size:15px;letter-spacing:.18em;background:linear-gradient(100deg,transparent,var(--glint),transparent);box-shadow:inset 0 0 0 3px var(--paper),inset 0 0 0 4px var(--edge)}.action:hover:not(:disabled){border-color:var(--gold);box-shadow:inset 0 0 16px var(--glint)}.info{gap:8px;border-top:1px solid var(--edge);padding-top:14px;align-items:baseline;font:13px/1.8 system-ui,sans-serif}.info .field{flex:1;min-width:0;white-space:pre-wrap}.key{color:var(--gold);font-size:12px;letter-spacing:.12em}.read{color:var(--muted);font-size:12px}.notes{border-top:1px solid var(--edge);margin-top:15px;padding:18px 0 0}.book h3,.foot{color:var(--gold);font-size:13px;letter-spacing:.16em}.ins,.text{white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;line-break:auto;user-select:text}.ins{color:var(--ink);font-size:18px;line-height:1.85;border-left:2px solid var(--seal);padding-left:14px;margin:9px 0 20px!important}.text{margin-top:8px!important;line-height:2;letter-spacing:.025em}.copy{font:12px/1.5 system-ui,sans-serif;padding:8px 10px;border:1px solid var(--edge)}.foot{margin:0}.copyNote{display:block;text-align:right}.plainText{display:block;font:inherit;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;max-width:100%;user-select:text}.book[data-mode=quiet]{background:var(--paper);border-color:transparent;box-shadow:none;padding-block:14px}.book[data-mode=quiet] .legend,.book[data-mode=quiet] .scar,.book[data-mode=stream] .legend{display:none}.book[data-mode=stream]{padding-block:13px;box-shadow:none;font-size:15px}.book[data-mode=stream] .scene{max-width:385px}.book[data-mode=stream] h2{font-size:21px;margin-top:4px}.book[data-mode=stream] .hint{padding-bottom:7px}.book[data-mode=stream] .bar{padding-bottom:10px}.book[data-mode=stream] .info{padding-top:9px}@container(max-width:390px){.cap{gap:7px;letter-spacing:.09em}.cap .brow{flex:2}.scar{flex:.4}.action{padding-inline:18px}.ins{font-size:16px}.hint{font-size:11px}.legend{letter-spacing:.16em}.info{gap:6px}.book h2{margin-top:12px}}\n</style>\n<div class=\"plainText\" hidden></div>\n<article class=\"book\" aria-labelledby=\"title\">\n<div class=\"cap\"><span class=\"brow\"></span><span class=\"scar\"></span><span class=\"mark\"></span></div>\n<h2 id=\"title\"></h2><div class=\"legend\" aria-hidden=\"true\">M E M O R I A</div>\n<div class=\"scene\" role=\"button\" tabindex=\"0\" aria-controls=\"notes\" aria-describedby=\"hint\" aria-keyshortcuts=\"Enter Space Escape\">\n<div class=\"anchor\" aria-hidden=\"true\"><div class=\"optic\"><div class=\"rig\">\n<div class=\"base\"><div class=\"shell\"><div class=\"cut\" data-part=\"core\"></div></div><i class=\"pulse\"></i><i class=\"pin\"></i><div class=\"hot\"></div></div>\n<div class=\"lid\"><div class=\"face cover\"><div class=\"shell\"><div class=\"cut\" data-part=\"cover\"></div></div><i class=\"pin\"></i><div class=\"hot\"></div></div><div class=\"face inside\"><div class=\"shell\"><div class=\"cut\" data-part=\"inside\"></div></div><i class=\"pin\"></i><div class=\"hot\"></div></div></div>\n</div></div></div></div>\n<div class=\"notice\" role=\"status\" hidden></div><div class=\"hint\" id=\"hint\"></div>\n<div class=\"bar\"><button type=\"button\" class=\"action\" aria-controls=\"notes\"></button></div>\n<div class=\"info\"><span class=\"key\"></span><span class=\"field\"></span><span class=\"read\" aria-live=\"polite\"></span></div>\n<section class=\"notes\" id=\"notes\" hidden><div class=\"engraving\"><h3 class=\"insLabel\"></h3><p class=\"ins\" dir=\"auto\"></p></div><div class=\"foot\"><h3 class=\"secLabel\"></h3><button type=\"button\" class=\"copy\"></button></div><p class=\"text\" dir=\"auto\"></p><span class=\"copyNote\" role=\"status\"></span></section>\n</article>\n"},
images: [(__DSH_ART_PREFIX__ + 'harry-potter/horcrux-locket-1.webp')]
}, function mountHorcruxLocket({paperModule,resource,paperScope,listen,images}) {
(() => {
// Original user upload locket-atlas.png, asset_D9xo1NFEW2dnYccm. Replace only the quoted value to inline it.
const ATLAS_SOURCE = (__DSH_ART_PREFIX__ + 'harry-potter/horcrux-locket-1.webp');
// Source windows checked against the three isolated contours. [x,y,width,height]; right and bottom exclusive.
const WINDOWS = {cover:[86,10,384,510],inside:[555,12,384,508],core:[315,517,384,503]};
const keys=Object.keys(WINDOWS), template=resource('locketUI');
const clamp=x=>Math.max(0,Math.min(1,x));
const str=v=>v==null?'':String(v);
const media=()=>window.matchMedia('(prefers-reduced-motion: reduce)');
const mounts=new WeakMap();
function parseLocketTag(input){
 const raw=str(input).trim(),a=raw.indexOf('【挂坠盒'),b=raw.lastIndexOf('】');
 if(a<0||b<a)throw Error('需要完整的【挂坠盒｜名称｜铭文｜秘密｜状态】。');
 const parts=raw.slice(a+1,b).split(/[|｜]/).map(v=>v.trim());
 if(parts.shift()!=='挂坠盒'||parts.length<4)throw Error('请保留四个字段的位置，空值也要留分隔符。');
 const fields=parts.splice(0,4),skin={labels:{}};
 for(const extra of parts){const i=extra.search(/[=＝]/);if(i<0){if(extra)throw Error('附加字段请使用 抬头=… 或 印章=…');continue}const k=extra.slice(0,i).trim(),v=extra.slice(i+1).trim();if(k==='抬头')skin.labels.header=v;else if(k==='印章'){skin.labels.stamp=v;if(skin.emblem==null)skin.emblem=v}else if(k==='徽章')skin.emblem=v;else if(k==='预设'||k==='风格')skin.preset=v;else if(k==='封条')skin.labels.seal=v;else if(k==='副标题')skin.labels.subtitle=v;}
 return {fields,skin};
}
paperModule.parseLocketTag=parseLocketTag;
function localSrc(value){
 const s=typeof value==='string'?value.trim():str(value?.currentSrc||value?.src).trim();
 if(!s)return '';
 if(/^data:image\/(?:png|webp);base64,/i.test(s)||s.startsWith('blob:'))return s;
 try{const u=new URL(s,document.baseURI);if(u.protocol==='file:'&&!u.host)return u.href;if(!/^[a-z][a-z\d+.-]*:|^[/\\]{2}/i.test(s)&&u.origin===location.origin)return u.href;if(value?.tagName==='IMG'&&u.origin===location.origin)return u.href;}catch{}
 return '';
}
function mountComponent(root,initialProps={}){
 if(!root||root.nodeType!==1)throw TypeError('root 必须是宿主元素');
 mounts.get(root)?.dispose();
 const dom=root.shadowRoot||root.attachShadow({mode:'open'});dom.replaceChildren(template.content.cloneNode(true));
 const $=s=>dom.querySelector(s),book=$('.book'),plain=$('.plainText'),scene=$('.scene'),optic=$('.optic'),lid=$('.lid'),base=$('.base'),spark=$('.pulse'),action=$('.action'),notes=$('.notes'),copy=$('.copy'),notice=$('.notice');
 const prefs=media(), listeners=[];
 function on(el,type,fn,options){el.addEventListener(type,fn,options);listeners.push(()=>el.removeEventListener(type,fn,options))}
 let props={fields:[],skin:{},textures:{},mode:'book',dark:false,reducedMotion:false,plain:false},state={open:false,read:false};
 let gone=false,visible=true,observer=null,drag=null,tween=null,glow=null,pos=0,copyToken=0,parts={},ready=false,labels={},values=[];
 const reduced=()=>props.reducedMotion||prefs.matches;
 const unseen=()=>!visible||document.hidden||!root.isConnected;
 const label=(k,d)=>str(labels[k]??d);
 function set(s,v){const el=$(s);if(el.textContent!==v)el.textContent=v}
 function sync(){
  values=Array.from({length:4},(_,i)=>str(props.fields?.[i]));labels=props.skin?.labels||{};
  const [name,ins,secret,status]=values,heading=label('heading',labels.header??labels['抬头']??'纸上剧场'),emblem=str(labels.stamp??props.skin?.emblem??'');
  const nameText=name||label('name','挂坠盒'),statusLabel=label('status','状态'),insLabel=label('inscription','铭文'),secLabel=label('secret','秘密');
  book.hidden=!!props.plain;plain.hidden=!props.plain;
  if(props.plain){plain.textContent=[heading,emblem,nameText,ins&&insLabel+'：'+ins,secret&&secLabel+'：'+secret,status&&statusLabel+'：'+status].filter(Boolean).join('\n');return}
  plain.textContent='';book.classList.toggle('night',!!props.dark);book.dataset.mode=['book','quiet','stream'].includes(props.mode)?props.mode:'book';book.dataset.preset=str(props.skin?.preset);
  set('.brow',heading);set('.mark',emblem);$('.mark').hidden=!emblem;set('#title',nameText);set('.key',statusLabel);set('.field',status);$('.key').hidden=$('.field').hidden=!status;
  set('.read',state.read?label('read','已读'):label('unread','未读'));
  const call=state.open?label('close','合上挂坠盒'):state.read?label('reopen','再次打开'):label('open','打开挂坠盒');
  set('.action',call);for(const el of [scene,action])el.setAttribute('aria-expanded',String(state.open));scene.setAttribute('aria-label',nameText+'，'+call);
  set('#hint',state.open?label('closeHint','轻触或向右拖动合上 · Esc 收起'):label('openHint','轻触或向左拖动 · Enter 开启'));
  notes.hidden=!state.open;$('.engraving').hidden=!ins;set('.insLabel',insLabel);set('.secLabel',secLabel);set('.ins',state.open?ins:'');set('.text',state.open?secret:'');set('.copy',label('copy','复制全文'));copy.disabled=!secret;set('.copyNote','');copyToken++;
 }
 function releaseImages(){for(const p of Object.values(parts)){p.img.onload=p.img.onerror=null;p.img.remove()}parts={};ready=false;}
 function check(){
  if(gone||props.plain)return;
  const failed=keys.filter(k=>parts[k]?.status==='bad');ready=keys.every(k=>parts[k]?.status==='ok');
  scene.hidden=!ready;action.disabled=!ready;$('.bar').hidden=!ready;$('#hint').hidden=!ready;notice.hidden=ready;
  notice.textContent=ready?'':failed.length?'未能读取 '+failed.join(' / ')+'。需要 1024 × 1024 原图或对应的透明纹理。':'正在读取金属部件…';
  root.dataset.art=ready?'ready':failed.length?'error':'loading';
  root.dispatchEvent(new CustomEvent('locket-assets',{detail:{ready,failed}}));
 }
 function loadParts(){
  if(props.plain){releaseImages();root.dataset.art='plain';return}
  for(const k of keys){
   const custom=props.textures?.[k]!=null&&props.textures[k]!=='';
   const src=localSrc(custom?props.textures[k]:(props.atlasSource||ATLAS_SOURCE));
   const prev=parts[k];if(prev&&prev.src===src&&prev.custom===custom)continue;
   if(prev)prev.img.onload=prev.img.onerror=null;
   const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
   const p=parts[k]={img,src,custom,status:'pending'};
   const [x,y,w,h]=custom?[0,0,1,1]:WINDOWS[k],n=custom?1:1024;
   Object.assign(img.style,{left:(-100*x/w)+'%',top:(-100*y/h)+'%',width:(100*n/w)+'%',height:(100*n/h)+'%'});
   const finish=ok=>{if(gone||parts[k]!==p)return;p.status=ok?'ok':'bad';img.onload=img.onerror=null;check()};
   // 用户上传层损坏或不支持时，自动恢复本组件同源预制材质，不让整个道具消失。
   const fallback=()=>{if(gone||parts[k]!==p)return;if(p.usedFallback){finish(false);return}p.usedFallback=true;const [dx,dy,dw,dh]=WINDOWS[k];Object.assign(img.style,{left:(-100*dx/dw)+'%',top:(-100*dy/dh)+'%',width:(102400/dw)+'%',height:(102400/dh)+'%'});img.src=ATLAS_SOURCE;};
   img.onload=()=>{const ok=img.naturalWidth>0&&((custom&&!p.usedFallback)||(img.naturalWidth===1024&&img.naturalHeight===1024));if(ok)finish(true);else fallback()};
   img.onerror=fallback;$('[data-part='+k+']').replaceChildren(img);if(src)img.src=src;else fallback();
  }check();
 }
 // p = angular progress. The body is rigid in object space. The camera widens first, then tracks the expanding silhouette.
 const rot=p=>'rotateY('+(-160*p)+'deg)';
 function view(p){return 'none'}
 function pose(p){pos=clamp(p);lid.style.transform=rot(pos);optic.style.transform=view(pos);base.style.visibility=pos===0?'hidden':'visible';scene.dataset.angle=String(Math.round(160*pos*10)/10)}
 function stopGlow(){if(glow){glow.onfinish=null;glow.cancel();glow=null}}
 function heartbeat(){
  stopGlow();if(reduced()||unseen()||props.plain||!spark.animate)return;
  glow=spark.animate([{opacity:0,offset:0},{opacity:.46,offset:.21},{opacity:.04,offset:.46},{opacity:.32,offset:.68},{opacity:0,offset:1}],{duration:1360,easing:'ease-in-out',iterations:1});
  glow.onfinish=stopGlow;
 }
 function halt(){
  if(!tween)return;const t=tween,f=t.turn.effect.getComputedTiming().progress??0;tween=null;t.turn.onfinish=null;t.turn.cancel();t.camera?.cancel();pose(t.from+(t.to-t.from)*f);
 }
 function complete(to,user){
  if(gone)return;
  if(tween){const t=tween;tween=null;t.turn.onfinish=null;t.turn.cancel();t.camera?.cancel()}
  pose(to);const changed=state.open!==!!to;
  if(changed){state={open:!!to,read:state.read||!!to};sync();if(to&&user)heartbeat();if(user&&typeof props.onStateChange==='function')props.onStateChange({...state})}
 }
 function go(open,user=true){
  if(gone||props.plain)return;
  if(tween&&tween.to===Number(open))return;
  halt();stopGlow();const to=Number(open),from=pos,d=Math.abs(to-from);
  if(d<.001||reduced()||unseen()||!lid.animate){complete(to,user);return}
  base.style.visibility='visible';
  const opts={duration:Math.max(180,810*d),easing:'cubic-bezier(.35,.06,.22,1)',fill:'both'};
  const turn=lid.animate([{transform:rot(from)},{transform:rot(to)}],opts);
  const camera=null;
  tween={turn,camera,to,from,user};turn.onfinish=()=>{if(tween?.turn===turn)complete(to,user)};
 }
 function drop(){const g=drag;drag=null;scene.classList.remove('dragging');if(g&&scene.hasPointerCapture(g.id))scene.releasePointerCapture(g.id);return g}
 function toggle(){if(!ready||props.plain)return;drop();go(tween?!tween.to:!state.open)}
 function cancelDrag(){if(drag){drop();go(state.open,false)}}
 on(scene,'pointerdown',e=>{
  if(drag||!ready||!e.isPrimary||e.button!==0||!e.target.closest('.hot'))return;
  const width=scene.getBoundingClientRect().width;
  const target=tween?!!tween.to:state.open;halt();stopGlow();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,target,span:Math.max(68,width*.49),moved:false};
  scene.setPointerCapture(e.pointerId);scene.classList.add('dragging');
 });
 on(scene,'pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<6)return;drag.moved=true;
  if(!reduced())pose(drag.start-dx/drag.span);
 });
 on(scene,'pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;const g=drop(),dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.moved&&Math.hypot(dx,dy)<7){go(!g.target);return}
  if(Math.abs(dx)<Math.max(12,g.span*.12)){go(g.target);return}
  go(dx<0);
 });
 for(const kind of ['pointercancel','lostpointercapture'])on(scene,kind,e=>{if(e.pointerId===drag?.id)cancelDrag()});
 on(scene,'click',e=>{if(e.detail===0)toggle()});on(action,'click',toggle);
 on(book,'keydown',e=>{
  if(e.key==='Escape'&&(state.open||tween||drag)){e.preventDefault();drop();if(notes.contains(dom.activeElement))action.focus({preventScroll:true});go(false);return}
  if(e.target===scene&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)toggle()}
 });
 on(copy,'click',async()=>{
  if(!state.open||!values[2])return;const token=++copyToken,secret=values[2];let ok=false;
  try{await navigator.clipboard.writeText(secret);ok=true}catch{}
  if(gone||token!==copyToken)return;
  if(!ok){const tmp=document.createElement('textarea');tmp.value=secret;tmp.setAttribute('readonly','');tmp.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';book.append(tmp);tmp.focus({preventScroll:true});tmp.select();tmp.setSelectionRange(0,tmp.value.length);try{ok=document.execCommand('copy')}catch{}tmp.remove();copy.focus({preventScroll:true})}
  set('.copyNote',ok?'已复制秘密全文':'浏览器未授权复制，请长按或选择正文复制。');
 });
 function settle(){if(!unseen()&&!reduced())return;stopGlow();if(drag){drop();pose(Number(state.open))}if(tween)complete(tween.to,tween.user)}
 on(prefs,'change',settle);on(document,'visibilitychange',settle);
 if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>{if(gone)return;visible=entries[entries.length-1].isIntersecting;settle()});observer.observe(root)}
 function update(next={}){
  if(gone)return;const prior=props;
  props={...props,...next};
  if(next.state!=null||!!prior.plain!==!!props.plain||'textures'in next||'atlasSource'in next){
   drop();halt();stopGlow();if(next.state!=null)state={open:!!next.state.open,read:!!next.state.read};pose(Number(state.open));
  }
  sync();loadParts();settle();
 }
 function dispose(){if(gone)return;gone=true;copyToken++;observer?.disconnect();for(const fn of listeners)fn();drop();halt();stopGlow();releaseImages();dom.replaceChildren();delete root.dataset.art;mounts.delete(root)}
 const api={update,dispose};mounts.set(root,api);pose(0);update(initialProps);return api;
}
paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
