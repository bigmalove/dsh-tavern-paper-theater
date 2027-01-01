import { defineMagic } from './mount.js'

export default defineMagic({
images: [(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-4.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-5.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-6.webp')]
}, function mountGringottsVault({paperModule,resource,paperScope,listen,images}) {
(function(){
const ASSETS={frame:(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-1.webp'),door:(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-2.webp'),interior:(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-3.webp'),gear:(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-4.webp'),key:(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-5.webp'),bolt:(__DSH_ART_PREFIX__ + 'harry-potter/gringotts-vault-6.webp')};
const names=Object.keys(ASSETS), clean=x=>typeof x==='string'?x.trim():'';
function parseVaultMarkup(input){
  const match=String(input??'').match(/【\s*金库门\s*(?:[|｜]([^】]*))?】/u);
  if(!match)throw new SyntaxError('请使用【金库门｜名称｜所有者｜秘密｜状态｜抬头=…｜印章=…】');
  const fields=['','','',''],skin={preset:'gringotts',labels:{}};let i=0;
  for(const s of (match[1]||'').split(/[|｜]/u)){
    const m=s.trim().match(/^(抬头|印章|徽章|风格|预设|封条|副标题)\s*[=＝]([\s\S]*)$/u);
    if(m){const value=m[2].trim();if(m[1]==='印章'){skin.labels.stamp=value;if(!skin.emblem)skin.emblem=value}else if(m[1]==='徽章')skin.emblem=value;else if(m[1]==='风格'||m[1]==='预设')skin.preset=value;else if(m[1]==='抬头')skin.labels.title=skin.labels.header=value;else if(m[1]==='封条')skin.labels.seal=value;else skin.labels.subtitle=value}
    else if(i<4)fields[i++]=s.trim();
  }
  return {fields,skin};
}
const css=`
:host{display:block;min-width:0;max-width:100%;font:15px/1.65 'Songti SC','STSong','Noto Serif CJK SC',SimSun,serif;text-align:left;overflow-wrap:anywhere;letter-spacing:normal;isolation:isolate}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}button{color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;overflow-wrap:anywhere;max-width:100%}button:focus-visible{outline:3px solid var(--sea);outline-offset:3px}button:disabled{cursor:default;opacity:.6}
.book{--ink:#36291d;--muted:#705737;--gold:#79501e;--line:#94713e63;--paper:#f8f0da;--edge:#e5d4ad;--sea:#135744;--well:#ab833d26;--cta:#154c3c;--on:#fff1cd;--shade:#4a321522;position:relative;color:var(--ink);background:radial-gradient(ellipse at 45% 34%,var(--paper) 25%,transparent 96%),linear-gradient(111deg,var(--paper),var(--edge));border:1px solid var(--line);border-radius:10px;padding:clamp(12px,3.5%,26px);box-shadow:0 12px 32px #0c090616,inset 0 0 0 4px var(--paper),inset 0 0 0 5px var(--line)}
.book.dark{--ink:#f5e5c3;--muted:#cbb995;--gold:#e5bb76;--line:#ba94546b;--paper:#192724;--edge:#0e1716;--sea:#a6e0c6;--well:#d5b05d19;--cta:#e1bc79;--on:#261e10;--shade:#0006}
.book:before,.book:after{content:'◆';position:absolute;color:var(--gold);font:10px/1 Georgia;top:5px;left:6px}.book:after{left:auto;right:6px}.head{text-align:center;padding:4px 3% 0}.kicker,.divider{display:flex;justify-content:center;align-items:center;gap:12px;font-size:13px;color:var(--gold);letter-spacing:.16em}.kicker:before,.kicker:after,.divider:before,.divider:after{content:'';height:1px;background:linear-gradient(to right,transparent,var(--line));flex:1}.kicker:after,.divider:after{transform:rotate(180deg)}h2,p{margin:0}h2{font-size:clamp(21px,4.6vw,32px);line-height:1.35;letter-spacing:.065em;font-weight:600;margin:8px 0 6px;text-wrap:balance}.meta{display:flex;gap:5px 17px;align-items:center;justify-content:center;flex-wrap:wrap;color:var(--muted);font-size:14px}.meta small,.story small{font:12px/1.6 system-ui,sans-serif;letter-spacing:.1em;color:var(--muted);margin-right:6px}.meta b{font-weight:500}.seal{border:1px solid var(--line);color:var(--sea);font:600 12px/1.4 'Songti SC',serif;letter-spacing:.1em;padding:3px 8px;border-radius:3px;box-shadow:inset 0 0 0 2px var(--paper),inset 0 0 0 3px var(--line)}
.stage{position:relative;container-type:inline-size;width:100%;aspect-ratio:816/544;isolation:isolate;touch-action:pan-y;user-select:none;-webkit-user-select:none;margin:10px 0 4px;overflow:hidden;overflow:clip;background:radial-gradient(ellipse 64% 67% at 36% 49%,var(--well),transparent 82%)}
.world{position:absolute;inset:0;pointer-events:none;--u:.55px}.world *{pointer-events:none}.world img{display:block;width:100%;height:100%;object-fit:fill;user-select:none;-webkit-user-drag:none}.world i,.world div{position:absolute}.floor{border-radius:50%;background:radial-gradient(ellipse,#10090070,transparent 70%)}.well{border-radius:50%;overflow:hidden;background:#150d08}.well .dusk{inset:0;background:linear-gradient(90deg,#0f0805ca,#0d0603)}.well:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 calc(34 * var(--u)) calc(10 * var(--u)) #130902ce;border-radius:50%}.frame{filter:drop-shadow(0 calc(6 * var(--u)) calc(5 * var(--u)) #10090370)}
.arm,.cast{transform-origin:100% 50%}.arm,.disc{transform-style:preserve-3d}.cast{pointer-events:none}.cast:before{content:'';display:block;width:88.083%;height:100%;border-radius:50%;background:#0b0602;box-shadow:0 calc(8 * var(--u)) calc(17 * var(--u)) calc(6 * var(--u)) #0a0403}
.front,.back{inset:0;border-radius:50%;overflow:hidden;background:#352318;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 0 calc(3 * var(--u)) #81552d}.back{transform:translateZ(calc(-20 * var(--u))) rotateY(180deg)}.back img{filter:brightness(.76) saturate(.85)}.back:after,.front:after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 calc(9 * var(--u)) #1309049c;pointer-events:none}.back:after{background:linear-gradient(112deg,#f2c78028,transparent 35%,#160d075e);box-shadow:inset 0 0 0 calc(4 * var(--u)) #ae79364f,inset 0 0 calc(28 * var(--u)) #090503}
.rim{left:50%;top:50%;width:calc(20 * var(--u));height:calc(34.5 * var(--u));margin:calc(-17.25 * var(--u)) 0 0 calc(-10 * var(--u));background:linear-gradient(90deg,#57341b,#e2b36d 7%,#84502a 13%,#422715 19%,#92643a 39%,#ad7742 61%,#4a2d1d 73%,#241508 81%,#c18e50 90%,#674123);backface-visibility:hidden}
.link{background:linear-gradient(#26170c,#af7942 12%,#e5b66d 20%,#82603b 32%,#4d301e 74%,#ac7944 83%,#24160b 96%);border-radius:15%;transform:translateZ(calc(-10 * var(--u)))}.gear,.bolt,.key{filter:drop-shadow(0 calc(4 * var(--u)) calc(3 * var(--u)) #130902bb)}.glow{border-radius:50%;background:radial-gradient(ellipse,#fbffcfbb 0%,#64ffb880 10%,#28eaad27 42%,transparent 70%);opacity:0}.key{transform-origin:2% 50%}.glint{inset:0;background:linear-gradient(102deg,transparent 30%,#ffe5a949 55%,transparent 72%);opacity:0}
.hint{color:var(--gold);text-align:center;font-size:13px;letter-spacing:.13em;line-height:1.35}.hint:before{content:'✦';display:block;font-size:.82em;line-height:1.5}.hot{position:absolute;z-index:3;display:block;border:0;background:transparent;border-radius:50%;min-height:44px;padding:0;top:50.37%;left:66%;width:31.5%;height:25%;transform:translateY(-50%);touch-action:none;-webkit-tap-highlight-color:transparent}.hot:hover{box-shadow:0 0 0 1px var(--line);background:#dba6500a}.hot.leaf{left:62%;height:59%;width:35%;transform:translateY(-50%);clip-path:ellipse(50% 50%)}.hot.leaf:focus-visible{outline:none;box-shadow:inset 0 0 0 3px var(--sea)}.loading{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-size:14px;padding:12px;color:var(--muted)}
.actions{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line);padding:15px 2% 2px}.phase{font-size:14px;display:flex;gap:8px;align-items:center;color:var(--muted)}.phase:before{content:'✦';color:var(--sea)}.quick{border:1px solid var(--line);border-radius:5px;background:var(--cta);color:var(--on);padding:9px 22px;min-height:44px;font-weight:600;letter-spacing:.07em;box-shadow:inset 0 0 0 3px var(--cta),inset 0 0 0 4px #82613470,0 3px 8px var(--shade)}.quick:hover{filter:brightness(1.08)}.quick:active{box-shadow:inset 0 1px 4px #100c0659}.story{margin:18px 2% 3px;padding:13px 5% 15px;background:var(--well);border-block:1px solid var(--line)}.story p{font-size:16px;white-space:pre-wrap;line-height:1.95;letter-spacing:.025em;margin-top:6px}.story small{color:var(--gold);margin:0}.quiet,.stream{box-shadow:none}.quiet:before,.quiet:after,.stream:after,.stream:before,.quiet .hint{display:none}.quiet .stage{background:none}.stream{padding:12px}.stream h2{font-size:21px}.stream .head{text-align:left}.stream .meta,.stream .kicker{justify-content:flex-start}.stream .kicker:before{display:none}.stream .stage{max-width:510px;margin:4px auto}.stream .actions{padding-top:9px}.stream .story{margin-top:9px}.text{white-space:pre-wrap;line-height:1.85;color:inherit}
@supports(width:1cqw){.world{--u:calc(100cqw / 816)}.hint{font-size:clamp(11px,2.5cqw,15px)}}
@media(max-width:420px){.actions{padding:12px 0 2px;gap:7px}.phase{font-size:13px;gap:4px}.quick{padding:8px 13px;font-size:14px}.meta{font-size:13px;gap:4px 10px}.story{padding:10px}.story p{font-size:15px}}
`;
let active=null;const mounts=new WeakMap();
function mountComponent(root,initialProps={}){
  if(!root||typeof root.replaceChildren!=='function')throw new TypeError('需要可挂载的根元素');
  mounts.get(root)?.dispose();const host=document.createElement('div'),shadow=host.attachShadow({mode:'open'});
  root.replaceChildren(host);
  let p={fields:[],skin:{},textures:{},mode:'book',dark:false,plain:false,reducedMotion:false},open=false,read=false,target=false,dead=false,ui=null,loading=null,ready=false,run=null,near=true,lastReport='',life=null,io=null,drag=null,suppressTap=false,nextKeyStart=null;
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const labels={title:'魔法金库',owner:'所有者',status:'状态',secret:'金库藏品',open:'快捷开门',reopen:'再次开启',close:'合上金库',cancel:'取消开启',key:'轻触钥匙',locked:'封印未启',unsealed:'金库已开',read:'已读 · 已合门',opening:'术法启封中',closing:'正在复位'};
  const L=k=>{const v=p.skin?.labels?.[k]??(k==='title'?p.skin?.labels?.header:undefined);return typeof v==='string'?v.trim():labels[k]};
  const F=()=>[0,1,2,3].map(i=>clean(p.fields?.[i]));
  const paused=()=>document.hidden||!near;
  const reduced=()=>!!p.reducedMotion||!!motion?.matches||!Element.prototype.animate;
  function mark(){
    const data={phase:p.plain?'plain':run?(target?'opening':'closing'):(open?'open':'closed'),open:String(open),read:String(read),ready:p.plain?'plain':ready?'true':loading?'loading':'error'};
    for(const k in data)if(host.dataset[k]!==data[k])host.dataset[k]=data[k];
  }
  function write(el,value){el.textContent=value||'';el.hidden=!value}
  function render(){
    mark();const [name,owner,secret,status]=F(),emblem=clean(p.skin?.labels?.stamp??p.skin?.emblem).replace(/^none$/i,'');
    if(p.plain){const line=(k,v)=>v&&[L(k),v].filter(Boolean).join('：');shadow.querySelector('.text').textContent=[L('title'),name,line('owner',owner),line('status',status),emblem,line('secret',secret)].filter(Boolean).join('\n');return}
    const u=ui;u.book.className='book '+(['book','quiet','stream'].includes(p.mode)?(p.mode==='book'?'':p.mode):'')+(p.dark?' dark':'');
    u.book.setAttribute('aria-label',name||L('title')||'魔法金库门');
    write(u.title,L('title'));write(u.name,name);write(u.owner,owner);write(u.status,status);write(u.emblem,emblem);
    write(u.ownerLabel,L('owner'));write(u.statusLabel,L('status'));u.owner.parentElement.hidden=!owner;u.status.parentElement.hidden=!status;
    u.meta.hidden=!(owner||status||emblem);u.head.hidden=!name&&!L('title')&&u.meta.hidden;
    u.actions.hidden=false;u.quick.disabled=u.hot.disabled=!ready;u.hot.hidden=!ready;u.world.hidden=!ready;u.loading.hidden=ready;
    const showing=open&&!run,action=target?(run?'cancel':'close'):(read?'reopen':'open');
    const button=L(action)||labels[action];u.quick.textContent=button;u.hot.setAttribute('aria-label',showing?button:((L('key')||'术法钥匙')+' · '+button));
    u.hot.classList.toggle('leaf',showing);write(u.hint,L('key'));u.hint.hidden=!L('key')||!!run||open;
    for(const btn of [u.hot,u.quick])btn.setAttribute('aria-expanded',String(showing));
    u.stage.setAttribute('aria-busy',String(!!run||!!loading));
    write(u.phase,loading?'原画载入中':!ready?'等待原图':run?L(target?'opening':'closing'):L(open?'unsealed':read?'read':'locked'));
    u.story.hidden=!showing||!secret;write(u.secretLabel,L('secret'));write(u.secret,showing?secret:'');
  }
  function build(){
    shadow.innerHTML='<style>'+css+'</style>'+(p.plain?'<div class="text"></div>':`<article class="book">
      <header class="head"><div class="kicker"></div><h2></h2><div class="meta"><span><small class="owner-label"></small><b class="owner"></b></span><span><small class="status-label"></small><b class="status"></b></span><span class="seal"></span></div></header>
      <div class="stage"><div class="world" aria-hidden="true" hidden></div><div class="loading" role="status">正在预解码原画…</div><button type="button" class="hot" aria-controls="contents" disabled></button></div>
      <div class="actions"><span class="phase" role="status" aria-live="polite"></span><button type="button" class="quick" aria-controls="contents" disabled></button></div>
      <section class="story" id="contents" aria-live="polite" hidden><div class="divider"><small></small></div><p></p></section></article>`);
    if(p.plain)return;
    const q=s=>shadow.querySelector(s);
    const u=ui={book:q('.book'),head:q('.head'),title:q('.kicker'),name:q('h2'),meta:q('.meta'),owner:q('.owner'),ownerLabel:q('.owner-label'),status:q('.status'),statusLabel:q('.status-label'),emblem:q('.seal'),stage:q('.stage'),world:q('.world'),hot:q('.hot'),quick:q('.quick'),actions:q('.actions'),loading:q('.loading'),phase:q('.phase'),story:q('.story'),secret:q('.story p'),secretLabel:q('.story small'),slots:[]};
    // All registration geometry is expressed in the immutable 816 × 544 plate.
    function node(parent,cls,rect,base=[816,544],asset){
      const e=document.createElement('div');e.className=cls;parent.append(e);
      if(rect){const [x,y,w,h]=rect;Object.assign(e.style,{left:x/base[0]*100+'%',top:y/base[1]*100+'%',width:w/base[0]*100+'%',height:h/base[1]*100+'%'})}
      if(asset){e.dataset.asset=asset;u.slots.push(e)}return e;
    }
    const w=u.world;node(w,'floor',[9,476,506,67]);
    const well=node(w,'well',[96,106,330,336]);node(well,'interior',[-5,-5,340,346],[330,336],'interior');u.dusk=node(well,'dusk');
    node(w,'frame',[12,14,515,513],undefined,'frame');
    const a=[91,101,386,346],d=[340,346];u.cast=node(w,'cast',a);u.arm=node(w,'arm',a);
    u.links=[63,263].map(y=>node(u.arm,'link',[290,y,96,20],[386,346]));
    const disc=node(u.arm,'disc',[0,0,340,346],[386,346]);
    // Elliptic bronze edge, 32 tangent strips. The hinge stays at (477,274); only this child rotates.
    for(let n=0;n<32;n++){
      const theta=2*Math.PI*n/32,x=169.8*Math.cos(theta),y=172.8*Math.sin(theta),normal=Math.atan2(169.8*Math.sin(theta),172.8*Math.cos(theta));
      const strip=node(disc,'rim');strip.style.transform=`translate3d(calc(${x} * var(--u)),calc(${y} * var(--u)),calc(-10 * var(--u))) rotateZ(${normal}rad) rotateY(90deg)`;
    }
    node(disc,'back',null,d,'door');const face=node(disc,'front',null,d,'door');
    u.bolts=[ [21,99,90,30],[4,158,90,30],[21,217,90,30] ].map(r=>node(face,'bolt',r,d,'bolt'));
    u.gear=node(face,'gear',[110,112.75,120,120.5],d,'gear');u.glow=node(face,'glow',[126,129,88,88],d);u.glint=node(face,'glint');
    u.key=node(w,'key',[553,221.5,226,105],undefined,'key');u.hint=node(w,'hint',[537,345,258,100]);
    life=new AbortController();const listen=(obj,event,handler)=>obj?.addEventListener(event,handler,{signal:life.signal});
    const engage=()=>{active=host};listen(host,'focusin',engage);listen(u.quick,'click',toggle);listen(u.hot,'click',e=>{if(suppressTap){suppressTap=false;e.preventDefault();return}toggle()});
    // 只有钥匙/门叶的热区接管触摸，手指水平带动钥匙，旁处仍可纵向阅读。
    listen(u.hot,'pointerdown',e=>{if(!ready||run||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,span:Math.max(48,u.key.getBoundingClientRect().width),moved:false,last:rest};active=host;u.hot.setPointerCapture(e.pointerId)});
    listen(u.hot,'pointermove',e=>{if(!drag||drag.id!==e.pointerId||run)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<6&&!drag.moved)return;drag.moved=true;if(e.cancelable)e.preventDefault();if(!open&&!reduced()){drag.last=magic(Math.max(-131.2,Math.min(0,dx/drag.span*100)),-9);u.key.style.transform=drag.last}});
    function release(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;let g=drag;drag=null;if(u.hot.hasPointerCapture(e.pointerId))u.hot.releasePointerCapture(e.pointerId);if(!g.moved||cancel){pose(open);return}const dx=e.clientX-g.x;suppressTap=true;setTimeout(()=>{suppressTap=false},0);if(dx<=-17){if(!open)nextKeyStart=g.last;go(!target)}else pose(open)}
    listen(u.hot,'pointerup',release);listen(u.hot,'pointercancel',e=>release(e,true));listen(u.hot,'lostpointercapture',e=>release(e,true));
    listen(document,'keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||(!target&&!run))return;if(active!==host)return;if(target){e.preventDefault();go(false)}});
    listen(document,'visibilitychange',sleep);listen(motion,'change',()=>{if(reduced()&&run)finish()});
    near=true;
    if('IntersectionObserver' in window){io=new IntersectionObserver(entries=>{if(dead||ui!==u)return;near=entries[entries.length-1].isIntersecting;sleep()});io.observe(u.stage)}
    if(!window.CSS?.supports('width','1cqw')){
      const size=()=>w.style.setProperty('--u',u.stage.getBoundingClientRect().width/816+'px');size();
      if('ResizeObserver' in window){u.resize=new ResizeObserver(size);u.resize.observe(u.stage)}else listen(window,'resize',size);
    }
    pose(open);loadArt();
  }
  function stopLoad(){if(!loading)return;const j=loading;loading=null;j.ctrl.abort();for(const url of j.urls)URL.revokeObjectURL(url);j.urls.clear()}
  function localURL(value,j){
    if(value instanceof Blob){if(!/^image\/(png|webp)$/i.test(value.type))throw Error('format');const url=URL.createObjectURL(value);j.urls.add(url);return url}
    const s=clean(value?.tagName==='IMG'?(value.currentSrc||value.src):value);if(/^data:image\/(?:webp|png);base64,/i.test(s))return s;
    const url=new URL(s,document.baseURI);
    if(url.protocol==='blob:'&&url.origin===location.origin)return url.href;
    if(!/\.(?:png|webp)$/i.test(url.pathname))throw Error('format');
    if(url.protocol==='file:'&&location.protocol==='file:'&&!url.hostname)return url.href;
    if(/^https?:$/.test(url.protocol)&&url.origin===location.origin&&!url.username&&!url.password)return url.href;
    throw Error('local images only');
  }
  function decode(src,j){
    const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
    const signal=j.ctrl.signal;
    return new Promise((yes,no)=>{
      if(signal.aborted){no(Error('cancelled'));return}
      const off=()=>{img.onload=img.onerror=null;signal.removeEventListener('abort',cancel)};
      const cancel=()=>{off();img.removeAttribute('src');no(Error('cancelled'))};
      const fail=()=>{off();no(Error('decode'))};
      const ok=()=>{if(signal.aborted)return;if(!img.naturalWidth||!img.naturalHeight){fail();return}off();yes(img)};
      signal.addEventListener('abort',cancel,{once:true});img.onerror=fail;
      if(!img.decode)img.onload=ok;img.src=src;if(img.decode)img.decode().then(ok,fail);
    });
  }
  async function loadArt(){
    stopLoad();const u=ui,j=loading={ctrl:new AbortController(),urls:new Set()};const overrides=p.textures||{};
    const missing=[],fallback=[];ready=false;u.loading.textContent='正在预解码原画…';render();
    const pictures={};
    await Promise.all(names.map(async k=>{
      if(overrides[k]){try{pictures[k]=await decode(localURL(overrides[k],j),j);return}catch{fallback.push(k)}}
      if(j.ctrl.signal.aborted)return;
      try{pictures[k]=await decode(ASSETS[k],j)}catch{missing.push(k)}
    }));
    if(dead||loading!==j||ui!==u)return;
    // Reuse the decoded original; repeated instances never replace children such as the face ornaments.
    if(!missing.length){
      const uses=new Set(),jobs=u.slots.map(async slot=>{const k=slot.dataset.asset,source=pictures[k];if(!uses.has(k)){uses.add(k);return [slot,source]}return [slot,await decode(source.src,j)]});
      try{
        const pairs=await Promise.all(jobs);if(dead||loading!==j||ui!==u)return;
        for(const [slot,img] of pairs){slot.querySelector(':scope > img')?.remove();slot.prepend(img)}ready=true;
      }catch{if(dead||loading!==j)return;missing.push('door','bolt')}
    }
    if(missing.length)u.loading.textContent='未能读取 '+missing.map(k=>'vault-'+k+'.webp').join('、')+'。请从提词台选择本地同源原图。';
    host.dataset.fallback=fallback.join(',');host.dataset.missing=missing.join(',');stopLoad();render();
  }
  // Every moving property is transform or opacity. No requestAnimationFrame, intervals, layout reads or idle loops.
  const ease='cubic-bezier(.42,.04,.23,1)',heavy='cubic-bezier(.48,.015,.18,.99)';
  const swing=n=>`perspective(calc(3264 * var(--u))) rotateY(${n}deg)`;
  const shift=n=>`translateX(${n}%)`,turn=n=>`rotate(${n}deg)`;
  const magic=(x=0,z=-9,r=0,s=1)=>`translateX(${x}%) rotateZ(${z}deg) rotateX(${r}deg) scale(${s})`;
  const rest=magic(),insert=magic(-131.2,0,0,.90),twist=magic(-131.2,-32,52,.9);
  function score(forward){
    const u=ui,T=forward?4250:2020,tracks=[];
    function t(el,prop,...points){tracks.push({el,prop,points})}
    const rot=(el,...pts)=>t(el,'transform',...pts),fade=(el,...pts)=>t(el,'opacity',...pts);
    if(forward){
      rot(u.key,[0,rest],[530,magic(-103,-2,0,.98),heavy],[825,insert],[1020,insert],[1500,twist,heavy],[1680,magic(-131.2,-28,40,.90)],[1930,magic(-129,-6,8,.92)],[2500,rest,heavy]);
      fade(u.key,[0,1],[2190,1],[2510,0]);fade(u.glow,[0,0],[700,0],[985,.94],[1370,.4],[1810,.82],[2450,0]);
      rot(u.gear,[0,turn(0)],[945,turn(0)],[1560,turn(-77),heavy],[1840,turn(-96)],[2090,turn(-88.6)],[2260,turn(-90)]);
      u.bolts.forEach((b,i)=>{const a=1710+i*231;rot(b,[0,shift(0)],[a,shift(0)],[a+300,shift(57),heavy],[a+415,shift(53)])});
      rot(u.arm,[0,swing(0)],[2670,swing(0)],[2950,swing(6)],[4110,swing(141.1),heavy],[T,swing(140)]);
      rot(u.cast,[0,swing(0)],[2670,swing(0)],[3600,swing(89)]);fade(u.cast,[0,.56],[2720,.56],[3580,0]);
      fade(u.dusk,[0,1],[2850,1],[3960,0]);fade(u.glint,[0,0],[2810,0],[3140,.8],[3520,0]);
      u.links.forEach(el=>fade(el,[0,0],[2670,0],[2870,1]));
    }else{
      rot(u.arm,[0,swing(140)],[1180,swing(2),heavy],[1300,swing(0)]);rot(u.cast,[0,swing(89)],[500,swing(89)],[1300,swing(0)]);fade(u.cast,[0,0],[570,0],[1300,.56]);
      fade(u.dusk,[0,0],[210,0],[1200,1]);fade(u.glint,[0,0],[550,0],[920,.55],[1220,0]);u.links.forEach(el=>fade(el,[0,1],[1110,1],[1300,0]));
      u.bolts.forEach((b,i)=>{const a=1300+(2-i)*116;rot(b,[0,shift(53)],[a,shift(53)],[a+280,shift(0),heavy])});
      rot(u.gear,[0,turn(-90)],[1380,turn(-90)],[1880,turn(2.5),heavy],[T,turn(0)]);
      fade(u.glow,[0,0],[1610,0],[1810,.45],[T,0]);rot(u.key,[0,rest],[1440,magic(9,-12)],[T,rest]);fade(u.key,[0,0],[1480,0],[T,1]);
    }
    return {T,tracks};
  }
  function pose(on){if(!ui)return;for(const {el,prop,points} of score(true).tracks)el.style[prop]=points[on?points.length-1:0][1]}
  function stop(){const r=run;run=null;if(r)for(const a of r.anims){a.onfinish=null;a.cancel()}}
  function finish(){
    if(!run||dead)return;const changed=target!==open;stop();open=target;if(open)read=true;pose(open);render();
    const signature=String(open)+'/'+read;
    if(changed&&signature!==lastReport){lastReport=signature;if(typeof p.onStateChange==='function')p.onStateChange({open,read})}
  }
  function sleep(){if(!run)return;for(const a of run.anims){if(paused())a.pause();else a.play()}}
  function toggle(){if(!ready||dead||p.plain)return;active=host;go(!target)}
  function go(to){
    if(to===target)return;target=to;
    if(run){
      if(reduced()){finish();return}
      const r=run,time=Number(r.anims[0]?.currentTime)||0,sign=target===r.forward?1:-1;
      if((sign<0&&time<=1)||(sign>0&&time>=r.T-1)){finish();return}
      for(const a of r.anims){a.pause();a.currentTime=time;a.playbackRate=sign*(target?1:1.65)}
      render();sleep();return;
    }
    const {T,tracks}=score(to),r=run={anims:[],T,forward:to};if(to&&nextKeyStart){const keyTrack=tracks.find(t=>t.el===ui.key&&t.prop==='transform');if(keyTrack)keyTrack.points[0][1]=nextKeyStart}nextKeyStart=null;
    if(reduced()){finish();return}
    try{
      for(const {el,prop,points} of tracks){
        const pts=points.slice();if(pts[pts.length-1][0]<T)pts.push([T,pts[pts.length-1][1]]);
        const frames=pts.map(([at,v],i)=>({offset:at/T,[prop]:String(v),easing:pts[i+1]?.[2]||ease}));
        const a=el.animate(frames,{duration:T,fill:'both',iterations:1});r.anims.push(a);a.pause();a.currentTime=0;a.playbackRate=to&&read?1.65:1;
      }
      r.anims[0].onfinish=()=>{if(run===r&&r.anims[0].playState==='finished')finish()};
      render();sleep();
    }catch{finish()}
  }
  function clear(){drag=null;suppressTap=false;nextKeyStart=null;stop();stopLoad();life?.abort();life=null;io?.disconnect();io=null;ui?.resize?.disconnect();ui=null;ready=false;if(active===host)active=null;shadow.replaceChildren()}
  function update(next={}){
    if(dead)return;
    const oldPlain=!!p.plain,first=!shadow.firstChild;p={...p,...next};
    const reset=next.state&&typeof next.state==='object';
    if(reset){stop();if(typeof next.state.open==='boolean')open=next.state.open;if(typeof next.state.read==='boolean')read=next.state.read;target=open;lastReport=''}
    if(first||oldPlain!==!!p.plain){clear();target=open;build();render();return}
    if(!p.plain){
      if(reset)pose(open);
      if('textures' in next){stop();target=open;pose(open);loadArt()}
      if(run&&reduced()){finish();return}
    }
    render();
  }
  function dispose(){if(dead)return;dead=true;clear();host.remove();p={};if(mounts.get(root)===api)mounts.delete(root)}
  const api={update,dispose};mounts.set(root,api);update(initialProps);return api;
}
paperModule.mountComponent=mountComponent;paperModule.parseVaultMarkup=parseVaultMarkup;
})();
return paperModule.mountComponent
})
