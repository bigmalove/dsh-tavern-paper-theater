import { defineMagic } from './mount.js'

export default defineMagic({
images: [(__DSH_ART_PREFIX__ + 'harry-potter/magical-two-way-mirror-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-two-way-mirror-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-two-way-mirror-3.webp')]
}, function mountMagicalTwoWayMirror({paperModule,resource,paperScope,listen,images,isBundledImage}) {
/*
  DSH Tavern · 纸上剧场 / 双面镜。仅有下列三个编译入口，值替换为完整 data URL 或原始 Base64。
  同源图对照（上传 2027-01-01，按提供者的实图叠合坐标，不推测物理尺寸）：
  mirror-frame.webp 525×1020 银铜星月框与柄，原幅透明前景；mirror-glass.webp 374×538 银蓝反光，置于 (84,96,356,463)；
  mirror-mist.webp 575×407 透明雾，按同盒采样。孔内椭圆 (8,7,340,447)。未内嵌时不画代替品。
  用法：const m=paperModule.mountComponent(root,{fields,skin:{preset,emblem,labels},textures:{frame,glass,mist,portrait},state,mode,dark,reducedMotion,plain,onStateChange});
  m.update({fields:'【双面镜｜遥岑｜风停了。｜遥岑｜抬头=致你】'}); m.update({state:'reset'}); m.dispose();
  mode: interactive / read / closed / plain。state 可为阶段字符串或上报快照，page 从 0 开始；offset 为阅读锚点。
  onStateChange(snapshot,{type})；完成另发 mirror:complete。mask 为定长低分辨率擦除量，宿主可原样回填。
  preset / emblem 只作宿主元信息，绝不引入其他皮肤、徽图。labels 可覆写下方同名文案。
*/
const mirrorStock=Object.freeze({frame:(__DSH_ART_PREFIX__ + 'harry-potter/magical-two-way-mirror-1.webp'),glass:(__DSH_ART_PREFIX__ + 'harry-potter/magical-two-way-mirror-2.webp'),mist:(__DSH_ART_PREFIX__ + 'harry-potter/magical-two-way-mirror-3.webp')});
(()=>{
const keys=['frame','glass','mist'], sizes={frame:[525,1020,110992],glass:[374,538,41708],mist:[575,407,63000]};
const sample='【双面镜｜岚舟｜雨停了。你那边的月亮，也落在水里了吗？｜岚舟｜抬头=】';
const str=v=>v==null?'':Array.isArray(v)?v.map(str).join('\n'):String(v);
function parse(value){
 if(value==null)value=sample;
 if(typeof value==='object'&&!Array.isArray(value)){
  const get=(...ns)=>{for(const n of ns)if(value[n]!=null)return str(value[n]);return ''};
  return [get('联络对象','contact','name','sender','from','target','who'),get('抬头','heading','title','salutation','header'),get('留言正文','留言','正文','message','body','text','content'),get('落款','signature','sign','footer')];
 }
 let a;
 if(Array.isArray(value))a=value.slice();else{
  let s=String(value);const wrap=s.match(/^\s*[【［\[]([\s\S]*)[】］\]]\s*$/u);
  if(wrap)s=wrap[1];
  if(!/[|｜]/.test(s))return ['','',String(value),''];
  a=[''];for(let i=0;i<s.length;i++){
   const c=s[i];if(c==='\\'&&['|','｜','\\'].includes(s[i+1]))a[a.length-1]+=s[++i];
   else if(c==='|'||c==='｜')a.push('');else a[a.length-1]+=c;
  }
 }
 if(str(a[0]).trim()==='双面镜')a.shift();
 let head='';if(a.length>=3){const last=a[a.length-1];const match=str(last).match(/^\s*(?:抬头|heading|title)\s*[=＝]([\s\S]*)$/i);
  if(match){head=match[1];a.pop()}else if(last&&typeof last==='object'&&!Array.isArray(last)){head=str(last.抬头??last.heading??last.title);a.pop()}else if(Array.isArray(value)&&a.length===4)head=str(a.pop());
 }
 if(a.length<2)return ['' ,head,str(a[0]),''];
 const who=str(a.shift()),sign=a.length>1?str(a.pop()):'';return [who,head,a.map(str).join('｜'),sign];
}
function url(v){if(isBundledImage(v))return v;if(typeof v!=='string'||!v||v.startsWith('@@'))return '';if(/^(?:data:image\/(?:webp|jpeg|png|avif|gif);base64,|blob:)/i.test(v))return v;if(/^UklGR[A-Za-z0-9+/=]+$/.test(v))return 'data:image/webp;base64,'+v;return ''}
const stock=Object.fromEntries(keys.map(k=>[k,url(mirrorStock[k])]));
/* 静图按源共用。仅最后一个使用者离开时释放；纯文本路径不会触发 Image 构造。 */
const cache=new Map();
function retain(src){let e=cache.get(src);if(!e){const image=new Image();image.decoding='async';e={image,n:0};e.done=new Promise(resolve=>{e.finish=ok=>{image.onload=image.onerror=null;resolve(ok?image:null)};image.onload=()=>e.finish(!!image.naturalWidth);image.onerror=()=>e.finish(false);image.src=src});cache.set(src,e)}e.n++;return {done:e.done,release(){if(--e.n===0){cache.delete(src);e.finish(false);e.image.removeAttribute('src')}}}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), num=x=>Number.isFinite(+x)?+x:0;
const W=356,H=463,cx=178,cy=230.5,rx=170,ry=223.5;
const inside=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
/* 以等面积小格累计擦过的透明度，而非鼠标距离或镜框的像素数。每个事件是两采样点间完整圆头线段。 */
const NX=119,NY=155,N=NX*NY,dx=W/NX,dy=H/NY,valid=new Uint8Array(N),threshold=.43;
let total=0;for(let i=0;i<N;i++)if(inside((i%NX+.5)*dx,(Math.floor(i/NX)+.5)*dy)){valid[i]=1;total++}
function makeMask(){const values=new Uint8Array(N);let sum=0;
 function sweep(a,b,r){const vx=b.x-a.x,vy=b.y-a.y,len=vx*vx+vy*vy;
  const x0=Math.max(0,Math.floor((Math.min(a.x,b.x)-r)/dx)),x1=Math.min(NX-1,Math.ceil((Math.max(a.x,b.x)+r)/dx));
  const y0=Math.max(0,Math.floor((Math.min(a.y,b.y)-r)/dy)),y1=Math.min(NY-1,Math.ceil((Math.max(a.y,b.y)+r)/dy));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const q=j*NX+i;if(!valid[q]||values[q]===255)continue;
   const u=(i+.5)*dx-a.x,v=(j+.5)*dy-a.y,t=len?clamp((u*vx+v*vy)/len,0,1):0;
   const d=Math.hypot(u-t*vx,v-t*vy)/r;if(d>=1)continue;
   const f=Math.min(1,(1-d)/.37),alpha=Math.round(255*f*f*(3-2*f));
   if(alpha>values[q]){sum+=alpha-values[q];values[q]=alpha}
  }
 }
 function clear(){sum=0;values.fill(0)}
 function restore(s,amount){clear();if(typeof s==='string'&&s.length===Math.ceil(N/3)*4){try{const raw=atob(s);if(raw.length===N){for(let i=0;i<N;i++)if(valid[i])sum+=(values[i]=raw.charCodeAt(i));return}}catch{}}
  // 无路径的旧宿主只给进度时，以等面积中心椭圆恢复；正常回填保留逐点擦痕。
  if(amount>0)for(let i=0;i<N;i++){if(valid[i]&&(((i%NX+.5)*dx-cx)/rx)**2+(((Math.floor(i/NX)+.5)*dy-cy)/ry)**2<=amount){values[i]=255;sum+=255}}
 }
 return {values,sweep,clear,restore,coverage:()=>sum/(255*total),dump:()=>btoa(String.fromCharCode(...values))};
}
const css=`
:host{display:block;min-width:0;width:100%;font-family:'Songti SC','STSong','Noto Serif CJK SC','Source Han Serif SC',SimSun,Georgia,serif;line-height:normal;text-align:left;letter-spacing:normal;-webkit-text-size-adjust:100%;text-size-adjust:100%}
*{box-sizing:border-box}[hidden]{display:none!important}.unit{--ui:#d4c7ae;--accent:#f1dab4;color:var(--ui);margin:auto;text-align:center;width:100%;outline:none}.unit.light{--ui:#5d5140;--accent:#382713}.prop{position:relative;width:min(100%,var(--mirror-limit,525px),525px);aspect-ratio:525/1020;margin:auto;touch-action:pan-y;user-select:none;-webkit-user-select:none;isolation:isolate;-webkit-tap-highlight-color:transparent}
.frame,.lens,.glass,.hole,.face,.mist,.hot{display:block;position:absolute;pointer-events:none;user-select:none;-webkit-user-drag:none}.frame,.glass,.hole,.face,.mist,.hot{inset:0;width:100%;height:100%}.frame{z-index:4;object-fit:contain;filter:drop-shadow(0 6px 7px #0004)}.lens{left:16%;top:9.411764705882353%;width:67.80952380952381%;height:45.3921568627451%;z-index:1}.glass{object-fit:fill}.hole,.hot{clip-path:ellipse(47.752808988764% 48.272138228942% at 50% 49.784017278618%)}.hole{overflow:clip;isolation:isolate}.face{object-fit:cover;object-position:50% 38%;opacity:.32;mix-blend-mode:luminosity;mask-image:radial-gradient(ellipse closest-side,#000 42%,transparent 100%)}.mist{z-index:2;transform-origin:center}.hot{pointer-events:auto;touch-action:none;cursor:crosshair;z-index:3;outline:none;-webkit-touch-callout:none}.hot:focus-visible{background:radial-gradient(ellipse 47.5% 48% at 50% 49.78%,transparent 94%,#fae5ba91 98%,transparent 100%)}.open .hot{cursor:default;touch-action:pan-y}.closed .hot,.reduced .hot{cursor:pointer;touch-action:pan-y}
.letter,.probe{position:absolute;left:50%;top:49.784017%;transform:translate(-50%,-50%);color:#f5f2e7;line-height:1.52;font-weight:500;text-align:center;overflow:visible;letter-spacing:.014em;white-space:pre-wrap;white-space:break-spaces;overflow-wrap:anywhere;word-break:normal;line-break:auto;hyphens:none;tab-size:2;text-shadow:0 1px 2px #0a1017,0 0 5px #081321,0 0 10px #07121fe6,0 0 14px #b7daec66;opacity:.95}.probe{visibility:hidden!important;transform:none;top:0;left:0;opacity:0}.letter{z-index:1}.letter>div,.probe>div{margin:0;padding:0;display:block;min-width:0}.letter>div+div,.probe>div+div{padding-top:.31em}.letter .who,.probe .who{font-size:1.19em;line-height:1.35;letter-spacing:.09em;color:#fff0cf}.letter .head,.probe .head{color:#e4e9eb}.letter .sign,.probe .sign{font-size:1em;text-align:right;color:#fae8cb;letter-spacing:.07em}.letter .prose,.probe .prose{text-align:justify;text-align-last:auto}.bar{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:1px 6px;margin:4px auto 0;min-height:40px;font:14px/1.55 inherit;font-size:14px;letter-spacing:.055em}.bar button{font:inherit;letter-spacing:inherit;min-height:40px;min-width:40px;padding:4px 8px;border:0;background:none;color:var(--accent);cursor:pointer;touch-action:manipulation}.bar button:disabled{opacity:.34;cursor:default}.bar button:hover:not(:disabled){text-decoration:underline;text-underline-offset:4px}.bar button:focus-visible,.unit:focus-visible{outline:1px solid var(--accent);outline-offset:2px}.bar .turn{font:23px Georgia,serif}.count{font:13px Georgia,serif;letter-spacing:.06em;font-variant-numeric:tabular-nums}.status{font-size:13px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.plain{margin:auto;max-width:36em;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;color:inherit;font-size:17px;line-height:1.9;padding:10px}.plain div:first-child{font-size:1.22em}.plain div+div{margin-top:.75em}.plain .sign{text-align:right}.issue{padding:24px 12px;line-height:1.8;font-size:15px;overflow-wrap:anywhere}
`;
const roles=['who','head','body','sign'];
const segments=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
/* 可见页和测量页同父、同排版。只量当前所需的一小段，游标永不丢弃空白或标点。 */
function paginator(probe,page,parts,width,height){
 const full=parts.join(''),n=full.length;let last=0;const spans=parts.map(t=>{const s=last;last+=t.length;return [s,last]});
 const fs=clamp(width*.073,15,20);const w=Math.floor(width*.72)-2,h=Math.floor(height*.633)-2;
 for(const el of [probe,page]){el.style.width=w+'px';el.style.fontSize=fs+'px'}
 function put(el,start,end){el.replaceChildren();for(let k=0;k<4;k++){
  const lo=Math.max(start,spans[k][0]),hi=Math.min(end,spans[k][1]);if(lo>=hi)continue;
  const line=document.createElement('div');line.className=roles[k];line.dir='auto';line.textContent=full.slice(lo,hi);el.append(line);
  if(k===2&&line.getBoundingClientRect().height>fs*1.52*3.2)line.classList.add('prose');
 }}
 function fits(el){return el.getBoundingClientRect().height<=h&&el.scrollWidth<=el.clientWidth+0.1&&Array.from(el.children).every(d=>d.scrollWidth<=d.clientWidth)}
 function endAt(start){if(start>=n)return n;
  // 指数扩展测量窗口，再在字素边界二分。不是按字数分段，不会把代理对或组合表情拆成两半。
  let extent=16,edges=[];for(;;){const sample=full.slice(start,start+extent);edges=[start];let p=start;
   for(const g of (segments?segments.segment(sample):sample)){p+=segments?g.segment.length:g.length;edges.push(p)}
   if(start+sample.length<n)edges.pop();const hi=edges[edges.length-1];
   put(probe,start,hi);if(!fits(probe))break;if(hi===n)return n;extent*=2;
  }
  let left=0,right=edges.length-1;while(left+1<right){const m=(left+right)>>1;put(probe,start,edges[m]);if(fits(probe))left=m;else right=m}
  if(!left)throw Error('镜面过窄，无法排下一个完整字素，请放宽容器或使用纯文本。');
  const max=edges[left];let cut=max;
  // 优先在末行附近的段尾、句读或词界收笔；若全为长词则保留最大可容纳范围。
  let best=0;for(let j=left;j>0&&edges[j]-start>=(max-start)*.69;j--){const at=edges[j],a=full[at-1],b=full[at]||'';
   if(/[，。！？：；、…）】》」』”’.,!?;:)]/.test(b)||/[（【《「『“‘(]/.test(a))continue;
   const score=(a==='\n'||spans.some(t=>t[1]===at))?5:/[。！？；.!?]/.test(a)?4:/[，、：,;:\s]/.test(a)?3:/[a-z0-9]/i.test(a)&&/[a-z0-9]/i.test(b)?0:1;
   if(score>best){best=score;cut=at;if(best===5)break}
  }
  if(cut!==max){put(probe,start,cut);if(!fits(probe))cut=max}return cut;
 }
 const starts=[0];function extend(i){if(starts[i+1]==null)starts.push(endAt(starts[i]));return starts[i+1]}
 function show(index,anchor){let i=0;index=Math.max(0,Math.floor(num(index)));const target=anchor==null?null:clamp(num(anchor),0,Math.max(0,n-1));
  while(target==null?i<index:starts[i]<target){const e=extend(i);if(e>=n||(target!=null&&e>target))break;i++}
  const end=extend(i),start=starts[i];put(page,start,end);probe.replaceChildren();return {index:i,start,end,more:end<n,fits:fits(page)};
 }
 return {show,full,w,h,fs};
}
const defaults={name:'魔法双面镜',wipe:'拂去镜上薄雾',reveal:'擦亮',close:'合上',reopen:'重开',prev:'上一段',next:'下一段',read:'已读',closed:'镜面已合',help:'拖动擦雾，轻点或按回车、空格直接擦亮。方向键翻读，退出键复位。',missing:'未嵌入原图，请在预览区载入三张原始 WebP。',bad:'贴图无法解码，请检查文件或切换纯文本。'};
const mounts=new WeakMap();
function mountComponent(root,initial={}){
 if(!root||!root.append)throw TypeError('请提供挂载元素');mounts.get(root)?.dispose();
 let opt={},parts=[],sources={},labels={},mode='',dead=false,view=null,phase='initial',read=false,completed=false,index=0,offset=null,more=false,mask=null;
 const wrap=document.createElement('div'),shadow=wrap.attachShadow({mode:'open'}),style=document.createElement('style'),unit=document.createElement('section');
 style.textContent=css;unit.className='unit';unit.lang='zh-CN';unit.setAttribute('role','region');shadow.append(style,unit);root.append(wrap);
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');const reduced=()=>!!(opt.reducedMotion||motion?.matches);
 function status(){return {phase,read,completed,page:index,offset,coverage:completed?1:mask?.coverage()||0,progress:completed?1:Math.min(1,(mask?.coverage()||0)/threshold),mode, ...(mask&&mask.coverage()>0&&!completed?{mask:mask.dump()}:{})}}
 function emit(type){if(dead)return;const state=status();if(type==='complete')root.dispatchEvent(new CustomEvent('mirror:complete',{bubbles:true,composed:true,detail:state}));if(typeof opt.onStateChange==='function')opt.onStateChange(state,{type})}
 function applyState(value){const s=typeof value==='string'?{phase:value}:value||{};let p=s.phase||s.status||s.stage;
  if(p==='reopen'||p==='open'){phase=completed?'read':mask?.coverage()?'wiping':'initial';return}
  if(p==='closed'||p==='close'||s.closed){if(Object.keys(s).length===1){phase='closed';return}}
  if(p==='reset'||p==='initial'||p==='idle'){phase='initial';completed=read=false;index=0;offset=null;mask?.clear();return}
  completed=!!(s.completed||s.complete||s.revealed||s.read||s.isRead||['complete','completed','revealed','read','opened','reopened'].includes(p)||num(s.progress)>=1);
  read=!!(s.read||s.isRead||p==='read'||p==='reopened');index=Math.max(0,Math.floor(num(s.page??s.pageIndex)));offset=s.offset==null?null:Math.max(0,num(s.offset));
  if(completed)mask?.clear();else if(s.mask||s.coverage||s.progress||p==='wiping'){
   mask??=makeMask();mask.restore(s.mask,clamp(num(s.coverage??(num(s.progress)*threshold)),0,threshold));
  }else mask?.clear();
  phase=p==='closed'||p==='close'||s.closed?'closed':completed?(read?'read':'complete'):(mask?.coverage()||p==='wiping')?'wiping':'initial';
 }
 function drawPlain(){const a=document.createElement('article');a.className='plain';a.setAttribute('aria-label',labels.name);parts.forEach((t,i)=>{if(!t)return;const d=document.createElement('div');d.dir='auto';d.className=roles[i];d.textContent=t;a.append(d)});unit.replaceChildren(a)}
 function startView(){
  let stopped=false,ready=false,started=false,visible=!window.IntersectionObserver,job=0,dirty=true,layout=null,lastWidth=0,active=null,loaded=null,ctx=null,mc=null,pixels=null,off=null,io=null,ro=null;
  const removals=[],refs=[],effects=new Set();const listen=(el,key,fn,opts)=>{el.addEventListener(key,fn,opts);removals.push(()=>el.removeEventListener(key,fn,opts))};
  const awake=()=>visible&&!document.hidden&&!stopped;
  unit.innerHTML=`<div class="prop"><div class="lens"><img class="glass" alt="" draggable="false"><div class="hole"><img class="face" alt="" hidden draggable="false"><div class="letter" aria-live="polite" aria-atomic="true"></div><div class="probe" aria-hidden="true"></div><canvas class="mist" aria-hidden="true"></canvas></div><div class="hot" role="button" tabindex="0" aria-describedby="how" aria-keyshortcuts="Enter Space Escape ArrowLeft ArrowRight ArrowUp ArrowDown"></div></div><img class="frame" alt="" draggable="false"></div><div class="bar"><span class="status"></span><button type="button" class="quick"></button><button type="button" class="turn prev">‹</button><span class="count" aria-live="polite"></span><button type="button" class="turn next">›</button><button type="button" class="fold"></button></div><span class="sr" id="how"></span><div class="issue" role="status" hidden></div>`;
  const $=s=>unit.querySelector('.'+s),prop=$('prop'),lens=$('lens'),hot=$('hot'),glass=$('glass'),frame=$('frame'),face=$('face'),canvas=$('mist'),page=$('letter'),probe=$('probe'),bar=$('bar'),prev=$('prev'),next=$('next'),count=$('count'),quick=$('quick'),fold=$('fold'),hint=$('status'),issue=$('issue');
  prop.style.visibility='hidden';bar.hidden=true;mask??=makeMask();
  const opened=()=>completed&&phase!=='closed';
  function cancelFrame(){if(job)cancelAnimationFrame(job);job=0}
  function cancelEffects(){for(const a of effects)a.cancel();effects.clear()}
  function play(el,frames,ms){if(!awake()||reduced()||!el.animate)return;const a=el.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.67,.32,1)'});effects.add(a);a.onfinish=a.oncancel=()=>effects.delete(a)}
  function release(){if(!active)return;const id=active.id;active=null;try{if(hot.hasPointerCapture(id))hot.releasePointerCapture(id)}catch{}}
  function fail(message){release();cancelFrame();cancelEffects();prop.hidden=true;bar.hidden=true;issue.hidden=false;issue.textContent=message}
  function paint(force=false){cancelFrame();if(!ready||(!awake()&&!force)||!dirty)return;dirty=false;
   ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(loaded.mist,0,0,canvas.width,canvas.height);
   if(phase==='closed'||!mask.coverage())return;
   for(let i=0;i<N;i++)pixels.data[i*4+3]=mask.values[i];mc.putImageData(pixels,0,0);
   ctx.globalCompositeOperation='destination-out';ctx.imageSmoothingEnabled=true;ctx.drawImage(off,0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over';
  }
  function queue(){dirty=true;if(!job&&awake())job=requestAnimationFrame(()=>{job=0;paint()})}
  function controls(){const open=opened(),closed=phase==='closed';unit.classList.toggle('open',open);unit.classList.toggle('closed',closed);unit.classList.toggle('reduced',reduced());
   unit.querySelector('#how').textContent=labels.help;hot.setAttribute('aria-label',closed?labels.reopen:open?labels.name+' · '+(index+1):labels.reveal);
   hint.hidden=open;hint.textContent=closed?labels.closed:phase==='wiping'?labels.wipe+' · '+Math.min(99,Math.floor(mask.coverage()/threshold*100))+'%':labels.wipe;
   quick.hidden=open||closed;quick.textContent=labels.reveal;prev.hidden=next.hidden=count.hidden=!open||(!more&&!index);prev.disabled=!index;next.disabled=!more;
   prev.setAttribute('aria-label',labels.prev);next.setAttribute('aria-label',labels.next);prev.title=labels.prev;next.title=labels.next;count.textContent=more?'第 '+(index+1)+' 段':(index+1)+' / '+(index+1);
   fold.textContent=closed?labels.reopen:labels.close;fold.hidden=!open&&!closed;fold.setAttribute('aria-expanded',String(open));
  }
  function paginate(force=false){if(!ready||!opened())return;const width=lens.clientWidth;if(!width||!lens.clientHeight)return;
   if(force||width!==lastWidth||!layout){lastWidth=width;layout=paginator(probe,page,parts,width*340/356,lens.clientHeight*447/463)}
   try{const r=layout.show(index,offset);index=r.index;more=r.more;offset=r.start;if(!r.fits)throw Error('当前文字超出安全排版区，请增大容器或切换纯文本。');issue.hidden=true;
    if(!more)read=true;
   }catch(err){issue.hidden=false;issue.textContent=err.message;page.replaceChildren()}
  }
  function sync(reflow=false,animate=false){if(stopped)return;cancelEffects();cancelFrame();if(reflow)layout=null;if(!ready)return;
   const open=opened();page.style.visibility=open?'visible':'hidden';page.setAttribute('aria-hidden',String(!open));face.hidden=!open||!loaded.portrait;
   canvas.style.opacity=open?'0':'1';if(open){paginate(reflow);if(animate){play(canvas,[{opacity:1,transform:'scale(1)',filter:'blur(0px)'},{opacity:0,transform:'scale(1.055)',filter:'blur(5px)'}],560);play(page,[{opacity:0,filter:'blur(3px)'},{opacity:0,offset:.22},{opacity:.95,filter:'blur(0px)'}],730);if(!face.hidden)play(face,[{opacity:0},{opacity:.32}],640)}}
   else{page.replaceChildren();dirty=true;paint()}
   controls();
  }
  function reveal(){if(stopped||!ready||opened())return;if(phase==='closed'){toggleFold();return}release();if(!reduced())paint();completed=true;phase='complete';index=0;offset=null;mask.clear();sync(true,true);emit('complete')}
  function reset(){release();applyState('reset');sync(true);emit('reset')}
  function toggleFold(){release();const closed=phase==='closed';applyState(closed?'reopen':'closed');sync(false,closed&&completed);emit(closed?'reopen':'close')}
  function turn(step){if(!ready||!opened()||(!step)||(step>0?!more:index===0))return;cancelEffects();index+=step;offset=null;paginate();controls();play(page,[{opacity:.11,filter:'blur(1.5px)'},{opacity:.95,filter:'blur(0px)'}],270);if(shadow.activeElement===null||shadow.activeElement?.disabled)hot.focus({preventScroll:true});emit('page')}
  function key(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!ready)return;
   if(e.key==='Escape'){e.preventDefault();reset();hot.focus({preventScroll:true});return}
   if(/^Arrow(Left|Right|Down|Up)$/.test(e.key)&&opened()){e.preventDefault();turn(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);return}
   if((e.key===' '||e.key==='Enter'||e.key==='Spacebar')&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)reveal()}
  }
  function point(e,r){return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
  function press(e){if(active||!ready||!awake()||e.button!==0||e.isPrimary===false||opened())return;
   const r=hot.getBoundingClientRect(),p=point(e,r);if(!inside(p.x,p.y))return;
   if(phase==='closed'||reduced())return;
   try{hot.setPointerCapture(e.pointerId)}catch{return}
   e.preventDefault();hot.focus({preventScroll:true});active={id:e.pointerId,x:e.clientX,y:e.clientY,p,moved:false,radius:clamp((e.pointerType==='touch'?24:20)*W/r.width,29,46)};phase='wiping';mask.sweep(p,p,active.radius);queue();controls();if(mask.coverage()>=threshold)reveal();
  }
  function move(e){if(!active||active.id!==e.pointerId)return;const box=hot.getBoundingClientRect();if(!box.width||!box.height){release();return}
   const sample=s=>{const p=point(s,box);if(Math.hypot(s.clientX-active.x,s.clientY-active.y)>4)active.moved=true;mask.sweep(active.p,p,active.radius);active.p=p};
   if(e.getCoalescedEvents)for(const s of e.getCoalescedEvents())sample(s);sample(e);queue();controls();if(mask.coverage()>=threshold)reveal();
  }
  function lift(e){if(!active||active.id!==e.pointerId)return;if(e.type==='pointerup')move(e);if(!active)return;
   const tap=e.type==='pointerup'&&!active.moved;release();if(tap)reveal();else{paint();emit('wiping')}
  }
  function pause(){if(!awake()){const held=!!active;release();cancelFrame();cancelEffects();if(held)emit('wiping')}else if(ready){if(!opened())paint();else{paginate();controls()}}}
  function resize(){if(stopped||!ready)return;const width=lens.clientWidth;if(!width||width===lastWidth)return;release();if(opened()){paginate(true);controls()}else lastWidth=width}
  listen(unit,'keydown',key);listen(quick,'click',()=>{hot.focus({preventScroll:true});reveal()});listen(fold,'click',toggleFold);listen(prev,'click',()=>turn(-1));listen(next,'click',()=>turn(1));
  listen(hot,'pointerdown',press);listen(hot,'pointermove',move);for(const t of ['pointerup','pointercancel','lostpointercapture'])listen(hot,t,lift);
  listen(hot,'click',e=>{if(e.detail===0||reduced()||phase==='closed')reveal()});listen(document,'visibilitychange',()=>{pause();startLoad()});
  if(motion?.addEventListener)listen(motion,'change',()=>{release();sync()});
  if(window.ResizeObserver){ro=new ResizeObserver(resize);ro.observe(lens)}else listen(window,'resize',resize);
  if(window.IntersectionObserver){io=new IntersectionObserver(entries=>{if(stopped)return;visible=entries[entries.length-1].isIntersecting;pause();startLoad()});io.observe(prop)}
  if(document.fonts?.addEventListener)listen(document.fonts,'loadingdone',()=>{if(opened()){paginate(true);controls()}});
  async function load(){if(!keys.every(k=>sources[k])){fail(labels.missing);return}
   const ids=[...keys,...(sources.portrait?['portrait']:[])];for(const k of ids)refs.push(retain(sources[k]));
   const imgs=await Promise.all(refs.map(r=>r.done));if(stopped)return;loaded=Object.fromEntries(ids.map((k,i)=>[k,imgs[i]]));
   if(!keys.every(k=>loaded[k])){fail(labels.bad);return}
   // 不缩写镜框或镜片到 Canvas；按原图解码，由浏览器合成。只有雾层需要透明擦除。
   glass.src=loaded.glass.src;frame.src=loaded.frame.src;if(loaded.portrait)face.src=loaded.portrait.src;
   const dpr=clamp(window.devicePixelRatio||1,1,1.25);canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr);off=document.createElement('canvas');off.width=NX;off.height=NY;
   ctx=canvas.getContext('2d');mc=off.getContext('2d');if(!ctx||!mc){fail('浏览器未提供二维绘图，请选纯文本。');return}pixels=mc.createImageData(NX,NY);
   ready=true;prop.style.visibility='visible';bar.hidden=false;sync(true);
  }
  function startLoad(){if(stopped||started||!awake())return;started=true;load().catch(()=>{if(!stopped)fail(labels.bad)})}
 startLoad();
  return {sync,release,stop(){stopped=true;release();cancelFrame();cancelEffects();ro?.disconnect();io?.disconnect();removals.splice(0).forEach(fn=>fn());for(const el of [frame,glass,face])el.removeAttribute('src');refs.splice(0).forEach(r=>r.release());canvas.width=canvas.height=0;if(off)off.width=off.height=0;layout=loaded=pixels=off=ctx=mc=null;unit.replaceChildren()}};
 }
 function update(patch={}){if(dead)return;const before=mode,old=sources;opt={...opt,...patch,skin:{...opt.skin,...patch.skin},textures:patch.textures===null?{}:{...opt.textures,...patch.textures}};
  labels={...defaults,...opt.skin?.labels};unit.setAttribute('aria-label',labels.name);unit.classList.toggle('light',opt.dark===false);unit.dataset.preset=str(opt.skin?.preset);unit.dataset.emblem=str(opt.skin?.emblem);
  const next=parse(opt.fields),changed=next.some((s,i)=>s!==parts[i]);parts=next;mode=opt.plain||opt.mode==='plain'||opt.mode==='text'||opt.state==='plain'?'plain':'mirror';
  if(changed){index=0;offset=null;more=false;read=false;if(phase==='read')phase='complete'}
  if('state'in patch&&patch.state!=='plain')applyState(patch.state);else if('mode'in patch&&['read','complete','closed','reopen','reset','initial'].includes(patch.mode))applyState(patch.mode);
  if(mode==='plain'){view?.stop();view=null;sources={};drawPlain();return}
  sources={};for(const k of [...keys,'portrait'])sources[k]=url(opt.textures[k]??stock[k]);
  if(!view||mode!==before||Object.keys(sources).some(k=>sources[k]!==old[k])){view?.stop();view=startView()}else{view.release();view.sync(changed)}
 }
 function dispose(){if(dead)return;dead=true;view?.stop();view=null;mask=null;sources={};opt={};parts=[];unit.replaceChildren();shadow.replaceChildren();wrap.remove();if(mounts.get(root)===api)mounts.delete(root)}
 const api={update,dispose};mounts.set(root,api);update(initial);return api;
}
paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
