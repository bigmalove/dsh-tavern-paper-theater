import { defineMagic } from './mount.js'

export default defineMagic({
images: [(__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-4.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-5.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-6.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-7.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-8.webp')]
}, function mountMagicalContractScroll({paperModule,resource,paperScope,listen,images}) {
(() => {
const ASSETS = Object.freeze({
  paper: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-1.webp'),
  paperTop: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-2.webp'),
  paperMid: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-3.webp'),
  paperBottom: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-4.webp'),
  topRoller: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-5.webp'),
  bottomRoller: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-6.webp'),
  seal: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-7.webp'),
  pen: (__DSH_ART_PREFIX__ + 'harry-potter/magical-contract-scroll-8.webp')
});
const trigger = '魔法契约';
const slots = ['paper','seal','pen','topRoller','bottomRoller','paperMid'];
const text = v => v == null ? '' : String(v);
const present = v => text(v).trim() !== '';
const clamp = (v,l,h) => Math.max(l,Math.min(h,v));
const make = (tag,cls='',value) => {
  const el = document.createElement(tag);
  if (cls) el.className=cls;
  if (value != null) el.textContent=value;
  return el;
};
function readTag(input) {
  let a;
  if (Array.isArray(input) && !(input.length===1 && /^\s*【魔法契约[｜|】]/.test(input[0]))) {
    a=input.map(text);
    if (a[0]===trigger && a.length>=5 && !/^(风格|抬头|印章|封条|徽章)=/.test(a[4])) a.shift();
  } else {
    const raw=text(Array.isArray(input)?input[0]:input).trim();
    a=(raw.startsWith('【') && raw.endsWith('】') ? raw.slice(1,-1) : raw).split(/[｜|]/);
    if (a[0]?.trim()===trigger) a.shift();
  }
  const fields=[], labels={}; let preset='',emblem='';
  for(const part of a){
    const m=part.match(/^\s*(风格|抬头|印章|封条|徽章)\s*[=＝]([\s\S]*)$/);
    if(!m){ if(fields.length<4) fields.push(part); continue; }
    const val=m[2].trim();
    if(m[1]==='风格') preset=val;
    else if(m[1]==='徽章') emblem=val;
    else labels[m[1]]=val;
  }
  return {fields,skin:{preset,emblem,labels}};
}
function content(p){
  const parsed=readTag(p.fields||[]), skin=p.skin||{};
  const l={...parsed.skin.labels,...skin.labels};
  const label=(key,...names)=>{
    for(const n of [key,...names]) if(Object.prototype.hasOwnProperty.call(l,n)) return text(l[n]);
    return '';
  };
  const [title='',party='',body='',credit='']=parsed.fields;
  return {title,party,body,credit,head:label('抬头','heading','header','kicker'),
    stamp:label('印章','seal','stamp'),tie:label('封条','ribbon','band','strip'),
    emblem:text(skin.emblem ?? label('徽章','emblem')) || (skin.emblem==null?parsed.skin.emblem:''),
    sign:label('签署','sign')||'执笔签署',hint:label('签名','signature')||'签名',
    confirm:label('确认','confirm')||'签署落印',cancel:label('取消','cancel')||'取消',
    open:label('展开','open')||'展开契约',close:label('收起','close')||'卷起契约'};
}
const css=`
.dsh-contract{display:block;position:relative;isolation:isolate;container-type:inline-size;width:100%;max-width:948px;min-width:0;margin-inline:auto;box-sizing:border-box;overflow-wrap:anywhere;text-align:start;line-height:1.75;font-family:'Songti SC','STSong','Noto Serif CJK SC','SimSun',Georgia,serif;--ink:#382114;--red:#762d1b;--ochre:#785224;--gold:#a97634;--shade:#28140352;--base:clamp(15px,3.05cqw,20px);--space:clamp(14px,3.5cqw,28px);-webkit-text-size-adjust:100%}
.dsh-contract *,.dsh-contract *::before,.dsh-contract *::after{box-sizing:border-box;min-width:0}
.dsh-contract [hidden]{display:none!important}
.dsh-contract[data-night]{--ink:#302016;--red:#662116;--shade:#08030098}
.dsh-contract[data-night] .mc-stock{filter:brightness(.85) sepia(.09)}
.dsh-contract[data-night] .mc-rod img{filter:brightness(.86) drop-shadow(0 .65cqw .65cqw var(--shade))}
.dsh-contract[data-mode=stream]{--space:clamp(12px,2.7cqw,24px)}
.dsh-contract :is(button,textarea){font:inherit;letter-spacing:inherit;color:inherit;border:0;margin:0;border-radius:0;background:none;padding:0;appearance:none;box-shadow:none;text-transform:none;white-space:normal;overflow-wrap:anywhere}
.dsh-contract button{cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.dsh-contract :focus-visible{outline:2px solid #ad7724;outline-offset:2px}
.dsh-contract img{display:block;margin:0;padding:0;width:100%;height:auto;max-width:none;border:0;pointer-events:none;user-select:none;-webkit-user-drag:none}
.dsh-contract .mc-reel{position:relative;display:flow-root;padding-block:2.5cqw 3.5cqw;color:var(--ink);overflow-anchor:none}
.dsh-contract .mc-rod{display:grid;place-items:center;width:100%;position:relative;z-index:4;aspect-ratio:948/88;line-height:1.1;font-size:clamp(12px,2.8cqw,17px);color:#60341b;touch-action:pan-y;outline-offset:-2px}
.dsh-contract .mc-rod img{position:absolute;inset:0;height:100%;object-fit:fill;filter:drop-shadow(0 .6cqw .52cqw var(--shade))}
.dsh-contract .mc-pull{aspect-ratio:947/86;cursor:ns-resize;touch-action:none}
.dsh-contract .mc-pull::after{content:'';position:absolute;inset:-.4cqw 2% -3.4cqw;min-height:43px}
.dsh-contract .mc-rod span{position:relative;z-index:1;letter-spacing:.14em;text-shadow:0 1px 1px #fff8}
.dsh-contract .mc-rod.mc-missing{color:inherit;background:#efdebc;border:1px solid #ab844b;min-height:40px}
.dsh-contract .mc-bay{position:relative;display:flow-root;margin:-2.35cqw auto;width:73.8%;height:4.95cqw;overflow:clip}
.dsh-contract .mc-bay.mc-free{height:auto;overflow:visible}
.dsh-contract .mc-page{position:relative;display:flex;flex-direction:column;gap:var(--space);margin:0;width:100%;min-height:100.875cqw;padding:15.8cqw 7.45cqw 14.6cqw;font-size:var(--base);line-height:1.85;color:var(--ink);touch-action:pan-y pinch-zoom;user-select:text;-webkit-user-select:text}
.dsh-contract .mc-stock,.dsh-contract .mc-middle{position:absolute;inset:0;pointer-events:none;z-index:-1;user-select:none}
.dsh-contract .mc-stock{isolation:isolate;box-shadow:0 .9cqw 1.6cqw -.6cqw var(--shade)}
.dsh-contract .mc-stock::before{content:'';position:absolute;inset:.8% 1.5%;background:#f2dfbc;z-index:-2}
.dsh-contract .mc-stock.mc-ready::before{display:none}
.dsh-contract .mc-stock img{position:absolute;left:0;width:100%;height:15.1573cqw;top:0}
.dsh-contract .mc-stock .mc-whole{height:100%}
.dsh-contract .mc-stock .mc-end{top:auto;bottom:0}
.dsh-contract .mc-middle{inset:calc(15.1573cqw - .7px) 0;background-position:center top;background-repeat:no-repeat round;background-size:100% auto}
.dsh-contract .mc-custom{position:absolute;inset:0;border-style:solid;border-width:15.1573cqw 0;border-color:transparent;border-image-repeat:stretch round}
.dsh-contract :is(.mc-head,.mc-title,.mc-party,.mc-body,.mc-credit,.mc-legend,.mc-name,.mc-fact){display:block;margin:0;padding:0;border:none;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;hyphens:manual;unicode-bidi:plaintext;color:inherit;font:inherit;text-transform:none;text-align:inherit;max-width:100%}
.dsh-contract .mc-header{text-align:center;display:grid;gap:clamp(5px,1.5cqw,14px);line-height:1.55}
.dsh-contract .mc-header .mc-head,.dsh-contract .mc-legend{font-size:.82em;letter-spacing:.12em;color:var(--ochre);text-align:center;line-height:1.6}
.dsh-contract .mc-header .mc-emblem{font-family:'Kaiti SC','KaiTi',serif;font-size:1.06em;color:var(--red);letter-spacing:.14em}
.dsh-contract .mc-header .mc-title{font-size:clamp(21px,5.2cqw,39px);line-height:1.4;font-weight:700;color:var(--red);letter-spacing:.075em;text-wrap:balance;text-shadow:0 1px #fff6}
.dsh-contract .mc-header .mc-party{font-size:.96em;letter-spacing:.035em;font-weight:600}
.dsh-contract .mc-body{line-height:1.93;letter-spacing:.02em;cursor:text;text-align:start}
.dsh-contract .mc-footer{display:flex;flex-direction:column;margin-top:auto;gap:calc(var(--space)*.52);text-align:center;position:relative}
.dsh-contract .mc-credit{font-size:1.05em;text-align:end;line-height:1.65;font-family:'Kaiti SC','KaiTi',serif}
.dsh-contract .mc-desk{display:flex;align-items:center;gap:3%;min-height:clamp(64px,14cqw,98px);position:relative}
.dsh-contract .mc-line{flex:1 1 45%;border-bottom:1px solid #946531a1;font-size:.93em;min-height:42px;color:#714324;padding:.2em;touch-action:pan-y}
.dsh-contract .mc-line:is(:hover,:focus-visible,.mc-over){color:var(--red);border-color:var(--red);background:#fff3ba55}
.dsh-contract .mc-quill{flex:1 1 52%;display:grid;place-items:center;min-height:48px;touch-action:pan-y;cursor:grab;position:relative;z-index:2;color:var(--ochre)}
.dsh-contract .mc-quill img{transform:rotate(-12deg);transform-origin:50% 50%;filter:drop-shadow(1px 3px 1.5px #3e1c0770)}
.dsh-contract .mc-quill.mc-lift{cursor:grabbing;pointer-events:none}
.dsh-contract .mc-quill.mc-lift img{filter:drop-shadow(2px 7px 3px #35190673)}
.dsh-contract .mc-form{display:grid;gap:.6em;margin:0;position:relative;font-size:max(16px,var(--base))}
.dsh-contract .mc-entry{display:grid;text-align:start;position:relative;border-bottom:1px solid #98622f;background:#fffcdf50}
.dsh-contract .mc-entry::after,.dsh-contract .mc-entry textarea{grid-area:1/1;display:block;width:100%;font:inherit;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;padding:.32em;letter-spacing:normal;resize:none;overflow:hidden;color:var(--ink)}
.dsh-contract .mc-entry::after{content:attr(data-copy) ' ';visibility:hidden;pointer-events:none}
.dsh-contract .mc-entry textarea::placeholder{color:#775237;opacity:.9}
.dsh-contract .mc-actions{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:.35em 1em}
.dsh-contract .mc-actions button{min-height:40px;font-size:.9em;color:var(--ochre);padding:.25em .45em}
.dsh-contract .mc-actions button[type=submit]{border:1px solid #8a4e29;color:var(--red);font-weight:600}
.dsh-contract .mc-actions button:disabled{opacity:.48;cursor:default}
.dsh-contract .mc-written{position:relative;text-align:center}
.dsh-contract .mc-name{font:italic 1.36em/1.5 'Kaiti SC','KaiTi','STKaiti',Georgia,serif;letter-spacing:.035em;color:#3c241b;text-align:center}
.dsh-contract .mc-writer{position:absolute;top:.76em;left:0;width:67%;transform-origin:1% 50%;z-index:3;filter:drop-shadow(1px 3px 2px #35190665)}
.dsh-contract .mc-wax{width:clamp(56px,15cqw,118px);max-width:66%;aspect-ratio:270/273;align-self:center;position:relative;transform:rotate(-7deg);filter:drop-shadow(1px 3px 1.6px #49180759)}
.dsh-contract .mc-wax img{height:100%;object-fit:contain}
.dsh-contract .mc-edge{position:absolute;bottom:5.1cqw;left:4.7%;z-index:2;pointer-events:none;user-select:none;color:#fff1a1;text-shadow:0 0 2px #ffbf29,0 0 6px #ce8100,0 1px 1px #763c00;font:600 clamp(13px,3cqw,26px)/1.85 serif;writing-mode:vertical-rl;letter-spacing:.5em;opacity:0}
.dsh-contract .mc-right{left:auto;right:4.7%}
.dsh-contract .mc-live{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
.dsh-contract .mc-plain{font:inherit;user-select:text;-webkit-user-select:text;touch-action:pan-y pinch-zoom;color:inherit}
.dsh-contract .mc-plain .mc-fact+.mc-fact{margin-top:.8em}
.dsh-contract .mc-plain h2.mc-fact{font-size:1.25em;font-weight:700}
`;
let serial=0;
function mountComponent(root,props={}){
  let p={...props}, words=content(p), dead=false;
  const stateOf = (v={},prev={open:false,signed:false,signature:''}) => ({
    open:!!(v?.open??prev.open), signed:!!(v?.signed??prev.signed),
    signature:v?.signed===false?'':text(v?.signature??prev.signature)
  });
  let state=stateOf(p.state);
  const box=make('div','dsh-contract'), style=make('style','',css), id='dsh-deed-'+(++serial);
  box.lang='zh-CN'; box.append(style); root.append(box);
  const life=new AbortController(), pref=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let events,io,ro,unsub,frameSource,frameOK=true,inView=!('IntersectionObserver' in window),pageOn=true;
  let reel,bay,page,stock,top,bottom,foot,desk,line,pen,penImg,form,entry,input,confirm,writing,name,wax,waxImg,live,legend,edges;
  let openDOM=false,editing=false,drag=null,busy=null,draft='',layoutKey='',customBad=false;
  let inputFrame=null,applyDrag=()=>{};
  const animations=new Set(), loaders=new Map();
  const visible=()=>!dead && inView && frameOK && pageOn && !document.hidden;
  const instant=()=>!visible() || p.reducedMotion || pref?.matches || p.mode==='quiet' || p.mode==='stream' || !box.animate;
  const listen=(node,type,fn,opts={})=>node.addEventListener(type,fn,{...opts,signal:events.signal});
  const globalOn=(node,type,fn)=>node.addEventListener(type,fn,{signal:life.signal});
  const focus=(el)=>el?.focus({preventScroll:true});
  function fact(parent,cls,value,tag='p'){
    if(!present(value)) return;
    const el=make(tag,cls,value); el.dir='auto'; parent.append(el); return el;
  }
  function button(cls,label,parent){
    const b=make('button',cls); b.type='button'; b.setAttribute('aria-label',label); b.title=label; parent.append(b);return b;
  }
  function img(parent,cls=''){
    const im=make('img',cls); im.alt='';im.draggable=false;im.decoding='async';im.loading='lazy';parent.append(im);return im;
  }
  function source(key){
    if(!slots.includes(key))return '';
    const v=p.textures?.[key];
    const u=typeof v==='string'?v.trim():v?.tagName==='IMG'?(v.currentSrc||v.getAttribute('src')||''):'';
    return /^(?:javascript|vbscript):/i.test(u)?'':u;
  }
  // Only mounted, needed layers own image requests. No canvas or raster cache.
  function forget(key){const job=loaders.get(key);if(!job)return;job.im.onload=job.im.onerror=null;job.im.removeAttribute('src');loaders.delete(key);}
  function forgetPaper(){for(const key of [...loaders.keys()])if(key.startsWith('paper'))forget(key);layoutKey='';}
  // Release decoded assets and CSS backgrounds on closure/offscreen; reconstruct only from the supplied static images.
  function releaseInnerArt(){
    forgetPaper();forget('pen');forget('seal');
    stock?.replaceChildren();stock?.classList.remove('mc-ready');
  }
  function releaseAllArt(){releaseInnerArt();forget('topRoller');forget('bottomRoller');}
  function request(key,im,ok,fail,override=source(key),fallback=ASSETS[key]){
    if(!visible()||p.plain||loaders.has(key))return;
    const job={im,custom:!!override};loaders.set(key,job);
    const done=()=>{im.onload=im.onerror=null;};
    im.onload=()=>{if(dead||job!==loaders.get(key))return;done();ok?.(im,job.custom);};
    im.onerror=()=>{
      if(dead||job!==loaders.get(key))return;
      if(job.custom&&fallback){job.custom=false;im.src=fallback;return;}
      done();im.hidden=true;fail?.();
    };
    im.hidden=false;im.src=override||fallback;
  }
  const urlValue=u=>'url("'+u.replace(/["\\\n\r\f]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0'))+'")';
  function paperArt(){
    if(!visible()||p.plain||!openDOM||!page?.isConnected)return;
    const width=page.offsetWidth;if(!width)return;
    const custom=!customBad&&source('paper');
    const kind=custom?'custom':(page.offsetHeight>width*965/706+2||source('paperMid'))?'slices':'single';
    if(layoutKey===kind)return;
    forgetPaper();layoutKey=kind;stock.replaceChildren();stock.classList.remove('mc-ready');
    const ready=()=>stock.classList.add('mc-ready');
    if(kind==='custom'){
      const layer=make('div','mc-custom');stock.append(layer);
      request('paper',new Image(),im=>{
        const slice=Math.min(45,100*145/706*im.naturalWidth/Math.max(1,im.naturalHeight));
        layer.style.borderImageSlice=slice+'% 0 fill';layer.style.borderImageSource=urlValue(im.src);ready();
      },()=>{customBad=true;layoutKey='';paperArt();},custom,null);
    }else if(kind==='single'){
      request('paper',img(stock,'mc-whole'),ready,()=>{layoutKey='slices';forget('paper');stock.replaceChildren();slices();},'');
    }else slices();
    function slices(){
      let left=3;const hit=()=>{if(!--left)ready();};
      const mid=make('div','mc-middle');stock.append(mid);
      request('paperTop',img(stock),hit);
      request('paperBottom',img(stock,'mc-end'),hit);
      request('paperMid',new Image(),im=>{mid.style.backgroundImage=urlValue(im.src);hit();});
    }
  }
  function art(){
    if(p.plain||!visible()||!reel)return;
    for(const [k,b] of [['topRoller',top],['bottomRoller',bottom]]){
      request(k,b.querySelector('img'),null,()=>{b.classList.add('mc-missing');rodLabels();});
    }
    if(!openDOM)return;
    paperArt();
    if(!state.signed||busy?.type==='sign')request('pen',penImg,null,()=>{pen.setAttribute('aria-label',words.sign);if(!state.signed)pen.append(make('span','',words.hint));});
    if(state.signed||editing)request('seal',waxImg,null,()=>{wax.hidden=true;});
  }
  function rodLabels(){
    const opened=busy?.type==='roll'?busy.to:state.open;
    for(const b of [top,bottom]){
      const label=opened?words.close:words.open;
      b.setAttribute('aria-expanded',String(opened));b.setAttribute('aria-controls',id);
      b.setAttribute('aria-label',label+(b===bottom?'，可上下拖动':''));b.title=label;
      b.querySelector('span').textContent=b.classList.contains('mc-missing')?label:(!opened&&b===top&&!openDOM&&Array.from(words.tie).length<=12?words.tie:'');
    }
  }
  function footState(){
    const signed=state.signed;
    desk.hidden=signed||editing;form.hidden=!editing||signed;
    writing.hidden=!signed;name.textContent=signed?state.signature:'';name.hidden=!present(name.textContent);
    wax.hidden=!signed||waxImg.hidden;legend.hidden=!signed||!present(words.stamp);
    if(!signed&&penImg.parentNode!==pen){penImg.className='';pen.append(penImg);}
  }
  function staticPose(){
    if(dead||p.plain||!reel)return;
    openDOM=state.open;
    bay.style.removeProperty('height');bay.classList.toggle('mc-free',state.open);
    page.hidden=!state.open;page.inert=!state.open;
    if(!state.open){editing=false;releaseInnerArt();}
    if(state.signed && penImg.parentNode===writing){penImg.remove();forget('pen');}
    footState();rodLabels();art();
  }
  function animate(el,keys,options){
    const anim=el.animate(keys,{fill:'both',easing:'ease-out',...options});animations.add(anim);return anim;
  }
  function stopFX(){for(const a of animations){a.onfinish=a.oncancel=null;a.cancel();}animations.clear();}
  // A single transaction owns all its effects. A visibility cut settles, never replays it.
  function settle(){
    const op=busy;busy=null;stopFX();if(!op||dead)return;
    const changed=op.type==='sign'||op.to!==state.open;
    if(op.type==='roll')state={...state,open:op.to};
    staticPose();
    if(op.type==='sign'){live.textContent='已签署';if(visible()&&op.focus)focus(writing);}
    if(op.type==='roll'&&!state.open&&op.follow&&visible()&&top.getBoundingClientRect().top<0){
      top.scrollIntoView({block:'nearest',behavior:'instant'});focus(top);
    }
    if(changed && typeof p.onStateChange==='function')p.onStateChange({...state});
  }
  function measure(){
    const w=box.getBoundingClientRect().width;
    const low=w*.0495, full=Math.max(low,page.getBoundingClientRect().height);
    const cap=Math.min(full,Math.max(270,Math.min(860,w*1.16,window.innerHeight*.86)));
    return {low,full,cap:full<=cap*1.24?full:cap};
  }
  function expose(){
    openDOM=true;page.hidden=false;page.inert=true;bay.classList.remove('mc-free');
    rodLabels();art();return measure();
  }
  function roll(to,start,follow=false){
    if(dead||p.plain||busy||drag)return;
    if(to===state.open && start==null)return;
    const current=start??bay.getBoundingClientRect().height;
    busy={type:'roll',to,follow};
    if(!to)editing=false;
    if(instant()){settle();return;}
    const {low,full,cap}=expose();
    // The same lower rod follows the clipping edge in normal flow. Long sheets
    // leave the short reveal at once, then lay out at their intrinsic height.
    let from=clamp(current,low,full),end=to?cap:low;
    if(!to&&from>cap)from=cap;
    if(to&&from>cap)end=Math.min(full,from+Math.min(180,cap*.35));
    if(Math.abs(end-from)<2){settle();return;}
    bay.style.height=from+'px';
    const duration=clamp(170+Math.abs(end-from)*.48,185,510);
    const a=animate(bay,[{height:from+'px'},{height:end+'px'}],{duration,easing:to?'cubic-bezier(.19,.65,.23,1)':'cubic-bezier(.44,0,.28,1)'});
    a.onfinish=settle;
  }
  function beginSign(){
    if(busy||dead||!state.open||state.signed||editing||drag)return;
    editing=true;input.value=draft;entry.dataset.copy=draft;confirm.disabled=!present(draft);
    footState();art();focus(input);
  }
  function dismiss(){editing=false;footState();focus(line);}
  function sign(ev){
    ev.preventDefault();if(!editing||busy||state.signed||!present(input.value))return;
    const needsFocus=form.contains(paperScope.activeElement);
    busy={type:'sign',focus:needsFocus};state={open:true,signed:true,signature:input.value};
    draft='';entry.dataset.copy='';input.value='';editing=false;
    footState();art();
    if(instant()){settle();return;}
    penImg.className='mc-writer';writing.append(penImg);
    const strokes=[[0,0,6,-30],[.14,12,-6,-27],[.23,16,7,-31],[.39,27,-4,-21],[.51,32,5,-26],[.67,46,-5,-32],[.75,54,4,-23],[.87,62,-1,-26],[1,67,-23,-34]];
    animate(penImg,strokes.map(([offset,x,y,r])=>({offset,opacity:offset===1?0:1,transform:`translate(${x}%,${y}px) rotate(${r}deg)`})),{duration:630,easing:'linear'});
    if(state.signature.length<160)animate(name,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:535,easing:'linear'});
    edges.forEach((edge,i)=>{
      const side=i?1:-1;
      animate(edge,[{opacity:0,transform:`translate(${side*50}%,24%)`},{opacity:1,offset:.32},{opacity:.86,offset:.66},{opacity:0,transform:`translate(${side*50}%,-86%)`}],{delay:145+i*60,duration:765,easing:'ease-in-out'});
    });
    const landing=animate(wax,[
      {transform:'translateY(-72%) scale(1.46) rotate(13deg)',opacity:0,filter:'drop-shadow(7px 16px 7px #3b11064a)'},
      {offset:.3,opacity:1},{offset:.7,transform:'translateY(0) scale(.95) rotate(-8deg)',filter:'drop-shadow(0 1px 1px #49180777)'},
      {offset:.85,transform:'translateY(-2%) scale(1.025) rotate(-6deg)'},
      {transform:'translateY(0) scale(1) rotate(-7deg)',opacity:1,filter:'drop-shadow(1px 3px 1.6px #49180759)'}
    ],{delay:550,duration:445,easing:'cubic-bezier(.37,.05,.54,1)'});
    landing.onfinish=settle;
  }
  function cancelInputFrame(){
    if(!inputFrame)return;
    const frame=inputFrame;inputFrame=null;
    if(frame.source)frame.source.cancelAnimationFrame(frame.id);else window.cancelAnimationFrame(frame.id);
  }
  function requestInputFrame(){
    if(inputFrame||!drag)return;
    const f=p.frames,source=f&&typeof f.requestAnimationFrame==='function'&&typeof f.cancelAnimationFrame==='function'?f:null;
    const pending={source,id:null};inputFrame=pending;
    const run=()=>{if(inputFrame!==pending)return;inputFrame=null;if(!dead&&drag?.latest&&visible())applyDrag(drag.latest);};
    pending.id=source?source.requestAnimationFrame(run):window.requestAnimationFrame(run);
  }
  function release(){
    cancelInputFrame();
    const d=drag;if(!d)return;drag=null;
    if(d.type==='rod'&&bottom.hasPointerCapture?.(d.id))bottom.releasePointerCapture(d.id);
    if(d.type==='pen'){pen.style.transform='';pen.classList.remove('mc-lift');line.classList.remove('mc-over');}
    return d;
  }
  function abandon(){if(release())staticPose();}
  function bindInteractions(){
    let skipRod=false,skipPen=false;
    listen(top,'click',()=>roll(!state.open));
    listen(bottom,'click',e=>{if(e.detail&&skipRod){skipRod=false;return;}roll(!state.open,undefined,true);});
    for(const rod of [top,bottom])listen(rod,'keydown',e=>{
      if(!['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key))return;
      e.preventDefault();roll(['ArrowDown','ArrowRight'].includes(e.key),undefined,rod===bottom);
    });
    listen(box,'keydown',e=>{
      if(e.key!=='Escape'||e.isComposing)return;
      e.preventDefault();if(drag){abandon();return;}
      if(busy){settle();return;}if(editing){dismiss();return;}
      if(state.open){focus(top);roll(false,undefined,true);}
    });
    listen(line,'click',beginSign);
    listen(pen,'click',e=>{if(e.detail&&skipPen){skipPen=false;return;}beginSign();});
    listen(input,'input',()=>{draft=input.value;entry.dataset.copy=draft;confirm.disabled=!present(draft);});
    listen(input,'keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!confirm.disabled)form.requestSubmit();}});
    listen(form,'submit',sign);listen(form.querySelector('[type=button]'),'click',dismiss);
    const start=(e,type)=>{
      if(type==='rod')skipRod=false;else skipPen=false;
      if(!e.isPrimary||e.button!==0||busy||drag)return;
      drag={type,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,base:bay.getBoundingClientRect().height};
      if(type==='rod'){try{bottom.setPointerCapture(e.pointerId);}catch{}}
      else{drag.rect=pen.getBoundingClientRect();drag.lineRect=line.getBoundingClientRect();drag.deskRect=desk.getBoundingClientRect();}
    };
    listen(bottom,'pointerdown',e=>start(e,'rod'));
    listen(pen,'pointerdown',e=>start(e,'pen'));
    // Measure once per gesture; merge high-frequency samples into one frame.
    applyDrag=e=>{
      const d=drag;if(!d||d.id!==e.pointerId)return;
      let dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.moved){
        if((d.type==='rod'?Math.abs(dy):Math.hypot(dx,dy))<5)return;
        d.moved=true;
        if(d.type==='rod'){skipRod=true;d.sizes=expose();}
        else{skipPen=true;pen.classList.add('mc-lift');}
      }
      if(d.type==='rod'){
        const {low,full}=d.sizes;
        d.height=clamp(d.base+dy,low,full);bay.style.height=d.height+'px';
      }else{
        const r=d.lineRect,b=d.deskRect;
        dx=clamp(dx,b.left-d.rect.left,b.right-d.rect.right);dy=clamp(dy,-36,36);
        pen.style.transform=`translate(${dx}px,${dy}px)`;
        const tip=d.rect.left+dx,tipY=d.rect.top+d.rect.height*.5+dy+d.rect.width*.10;
        d.hit=(tip>=r.left-8&&tip<=r.right+4&&tipY>=r.top-15&&tipY<=r.bottom+15)||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
        line.classList.toggle('mc-over',d.hit);
      }
    };
    listen(window,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      drag.latest={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY};requestInputFrame();
    },{passive:true});
    listen(window,'pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      cancelInputFrame();if(drag.latest)applyDrag({pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY});
      const d=release();if(!d.moved)return;
      if(d.type==='pen'){if(d.hit)beginSign();return;}
      const distance=d.height-d.base, threshold=clamp(box.clientWidth*.105,26,74);
      const target=state.open?distance>-threshold:distance>=threshold;
      roll(target,d.height,true);
    },{capture:true});
    const lost=e=>{if(drag?.id===e.pointerId)abandon();};
    listen(window,'pointercancel',lost);listen(bottom,'lostpointercapture',lost);listen(window,'blur',abandon);
  }
  function clearView(){
    release();applyDrag=()=>{};events?.abort();ro?.disconnect();ro=null;stopFX();
    for(const k of [...loaders.keys()])forget(k);
    layoutKey='';customBad=false;openDOM=false;reel=null;box.replaceChildren(style);
    bay=page=stock=top=bottom=foot=desk=line=pen=penImg=form=entry=input=confirm=writing=name=wax=waxImg=live=legend=edges=null;
  }
  function draw(){
    clearView();events=new AbortController();words=content(p);
    box.dataset.mode=p.mode||'book';box.toggleAttribute('data-night',!!p.dark||p.mode==='quiet');
    if(p.plain){
      const a=make('article','mc-plain');box.append(a);
      for(const value of [words.emblem,words.head])fact(a,'mc-fact',value);
      fact(a,'mc-fact',words.title,'h2');
      for(const value of [words.party,words.body,words.credit,words.tie,state.signed?state.signature:'',state.signed?words.stamp:''])fact(a,'mc-fact',value);
      return;
    }
    reel=make('section','mc-reel');reel.setAttribute('aria-label',trigger);box.append(reel);
    function roller(cls){const b=button('mc-rod '+cls,words.open,reel);img(b);b.append(make('span'));return b;}
    top=roller('mc-fixed');bay=make('div','mc-bay');reel.append(bay);bottom=roller('mc-pull');
    page=make('article','mc-page');page.id=id;bay.append(page);
    stock=make('div','mc-stock');stock.setAttribute('aria-hidden','true');page.append(stock);
    const head=make('header','mc-header');
    const glyphs={compass:'✥',star:'✦',anchor:'⚓',wing:'❧',crown:'♛',seal:'◎',gear:'⚙',crest:'✧',none:''};
    fact(head,'mc-head mc-emblem',Object.hasOwn(glyphs,words.emblem)?glyphs[words.emblem]:words.emblem);fact(head,'mc-head',words.head);
    fact(head,'mc-title',words.title,'h2');fact(head,'mc-party',words.party);
    if(head.childElementCount)page.append(head);
    fact(page,'mc-body',words.body,'div');
    foot=make('footer','mc-footer');page.append(foot);
    fact(foot,'mc-credit',words.credit);fact(foot,'mc-legend',words.tie);
    desk=make('div','mc-desk');foot.append(desk);
    line=button('mc-line',words.sign,desk);line.textContent=words.sign;
    pen=button('mc-quill',words.sign+'，也可拖至签名处',desk);penImg=img(pen);
    form=make('form','mc-form');form.autocomplete='off';foot.append(form);
    entry=make('div','mc-entry');input=make('textarea');input.rows=1;input.placeholder=words.hint;input.setAttribute('aria-label',words.hint);input.dir='auto';input.value=draft;entry.dataset.copy=draft;entry.append(input);
    const actions=make('div','mc-actions');form.append(entry,actions);
    const cancel=button('',words.cancel,actions);cancel.textContent=words.cancel;
    confirm=button('',words.confirm,actions);confirm.type='submit';confirm.textContent=words.confirm;confirm.disabled=!present(draft);
    writing=make('div','mc-written');writing.tabIndex=-1;name=make('div','mc-name');name.dir='auto';writing.append(name);
    wax=make('div','mc-wax');waxImg=img(wax);waxImg.alt=words.stamp||'蜡印';
    legend=make('div','mc-legend',words.stamp);foot.append(writing,wax,legend);
    edges=['ᚠᚢᚱᚷᛞ','ᛟᛇᚲᚨᛉ'].map((r,i)=>{const el=make('span','mc-edge'+(i?' mc-right':''),r);el.setAttribute('aria-hidden','true');page.append(el);return el;});
    live=make('div','mc-live');live.setAttribute('role','status');reel.append(live);
    bindInteractions();staticPose();
    if('ResizeObserver' in window){ro=new ResizeObserver(paperArt);ro.observe(page);}else listen(window,'resize',paperArt);
  }
  function visibility(){
    if(dead)return;
    if(!visible()){abandon();settle();releaseAllArt();}else art();
  }
  function watchFrames(f){
    if(f===frameSource)return;
    unsub?.();unsub=null;frameSource=f;frameOK=true;
    if(!f)return;
    const read=()=>typeof f.visible==='function'?f.visible():f.visible;
    frameOK=read()!==false;
    if(typeof f.onVisibility==='function'){
      const off=f.onVisibility(value=>{if(dead||frameSource!==f)return;frameOK=(typeof value==='boolean'?value:read())!==false;visibility();});
      if(typeof off==='function')unsub=off;else if(typeof off?.unsubscribe==='function')unsub=()=>off.unsubscribe();
    }
  }
  globalOn(document,'visibilitychange',visibility);
  globalOn(window,'pagehide',()=>{pageOn=false;visibility();});globalOn(window,'pageshow',()=>{pageOn=true;visibility();});
  if(pref?.addEventListener)globalOn(pref,'change',()=>{if(pref.matches){abandon();settle();}});
  if('IntersectionObserver' in window){
    io=new IntersectionObserver(records=>{if(dead)return;inView=records[records.length-1].isIntersecting;visibility();},{threshold:0});io.observe(box);
  }
  watchFrames(p.frames);draw();
  function update(next={}){
    if(dead)return;
    // A parent reflecting our report need not disturb selection or rebuild art.
    const reflected=next.state && stateOf(next.state,state);
    if(Object.keys(next).every(k=>k==='onStateChange'||k==='state')&&(!reflected||Object.keys(state).every(k=>reflected[k]===state[k]))){p={...p,...next};return;}
    abandon();settle();if(dead)return;
    const previous=words;p={...p,...next};
    if(next.state!=null)state=stateOf(next.state,state);
    const incoming=content(p);
    if(incoming.title!==previous.title||incoming.party!==previous.party||incoming.body!==previous.body){editing=false;draft='';}
    if(state.signed||!state.open||p.plain)editing=false;
    watchFrames(p.frames);draw();
  }
  function dispose(){
    if(dead)return;
    const pending=busy;busy=null;
    if(pending?.type==='roll'&&pending.to===state.open)pending.to=null;
    const report=pending&&pending.to!==null?p.onStateChange:null;
    if(pending?.type==='roll'&&pending.to!==null)state={...state,open:pending.to};
    dead=true;life.abort();io?.disconnect();io=null;unsub?.();unsub=null;frameSource=null;
    clearView();box.remove();draft='';p={};words=null;
    if(typeof report==='function')report({...state});
  }
  return {update,dispose};
}
mountComponent.trigger=trigger;
mountComponent.parse=readTag;
paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
