import { defineMagic } from './mount.js'

export default defineMagic({
images: [(__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-4.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-5.webp')]
}, function mountMagicalSuitcase({paperModule,resource,paperScope,listen,images}) {
const PARTS={"body":(__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-1.webp'),"lidOut":(__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-2.webp'),"lidIn":(__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-3.webp'),"latchLeft":(__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-4.webp'),"latchRight":(__DSH_ART_PREFIX__ + 'harry-potter/magical-suitcase-5.webp')};
function parseSuitcaseFields(f){
 const text=x=>x==null?'':String(x).replace(/\r\n?/g,'\n').trim();
 if(typeof f==='string'){
  let t=text(f),m=t.match(/[【［\[]\s*魔法手提箱\s*[|｜]([\s\S]*)[】］\]]/);
  f=(m?m[1]:t.replace(/^魔法手提箱\s*[|｜]/,'')).split(/[|｜]/);
 }
 if(Array.isArray(f)){
  let a=f.map(text);if(a[0]==='魔法手提箱'&&a.length>=5)a.shift();
  if(a.length>4)a=[a[0],a[1],a.slice(2,-1).join('｜'),a[a.length-1]];
  while(a.length<4)a.push('');return a;
 }
 f=f||{};return [f.name??f.title??f.caseName??f['箱名'],f.narration??f.scene??f.intro??f['场景旁白'],f.body??f.content??f.text??f['正文']??f['内容']??f.secret??f.list??f['箱中清单或隐藏正文'],f.extra??f.note??f.signature??f.sign??f['附加字段']??f['备注/署名']].map(text);
}
/* left/right 表示对应锁扣已拨开，open 表示箱盖目标状态，explored/read 为开启历史。输入兼容旧存档的 expanded 标记，但不再提供任何额外内容触发状态。 */
function mountComponent(root,initial={}){
 const host=document.createElement('div');root.appendChild(host);
 const dom=host.attachShadow({mode:'open'}), abort=new AbortController();
 const on=(el,ev,fn,options={})=>el.addEventListener(ev,fn,{...options,signal:abort.signal});
 const $=id=>dom.getElementById(id),keys=Object.keys(PARTS), limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 dom.innerHTML=`<style>
 :host{display:block;min-width:0;container-type:inline-size}*{box-sizing:border-box}[hidden]{display:none!important}
 .case{--paper:#fbf7eaf2;--fg:#243e33;--ink:#3b382b;--muted:#735f42;--line:#c2a87a;--gold:#94632c;--btn:#244438;--on:#fff6df;--stroke:#dcccb0;--haze:#e4cd985e;--btn2:#365749;--inkpad:#f5ebd4;--shade:#49341c26;--font:'Songti SC','STSong','Noto Serif CJK SC','Source Han Serif SC','SimSun',serif;position:relative;isolation:isolate;border:1px solid var(--line);outline:1px solid var(--stroke);outline-offset:-6px;padding:clamp(16px,4cqw,30px) clamp(10px,3.2cqw,23px) clamp(17px,3.7cqw,25px);background:radial-gradient(ellipse at 50% 61%,var(--haze),transparent 68%),var(--paper);color:var(--ink);font:16px/1.8 var(--font);overflow-wrap:anywhere;box-shadow:0 9px 26px #3829100a}
 .case.dark{color-scheme:dark;--paper:#1a2924;--fg:#f7ecd2;--ink:#e1d9bf;--muted:#ccb993;--line:#907544;--gold:#dfb573;--btn:#ebd09b;--on:#20372c;--stroke:#504d36;--haze:#b6a36314;--btn2:#ffe2ae;--inkpad:#282e23;--shade:#05070577}
 .case[data-mode=quiet],.case[data-mode=stream]{outline:none;border:0;box-shadow:none;background:var(--paper);padding:13px 8px}.case[data-mode=stream] .table{max-width:395px}.case[data-mode=quiet] .compass{opacity:.66}.case:not([data-mode=book]) .fin{display:none}
 .fin{position:absolute;width:13px;height:13px;border:1px solid var(--gold);border-width:1px 0 0 1px;top:9px;left:9px}.fin:after{content:'';width:4px;height:4px;position:absolute;top:3px;left:3px;transform:rotate(45deg);background:var(--gold)}.b{left:auto;right:9px;transform:rotate(90deg)}.c{top:auto;bottom:9px;transform:rotate(-90deg)}.d{top:auto;left:auto;right:9px;bottom:9px;transform:rotate(180deg)}
 h2,h3,p{margin:0}.heading{text-align:center;padding:1px 12px 0}.ticket{display:flex;align-items:center;justify-content:center;gap:12px;color:var(--gold);font:600 11px/1.5 Georgia,var(--font);letter-spacing:.24em}.ticket:before,.ticket:after{content:'';height:1px;width:min(14%,61px);background:linear-gradient(90deg,transparent,var(--line))}.ticket:after{transform:rotate(180deg)}h2{font-size:clamp(22px,5.1cqw,33px);letter-spacing:.09em;line-height:1.4;color:var(--fg);padding-top:7px;font-weight:600;text-wrap:balance}.table{width:100%;max-width:532px;margin:0 auto;position:relative}.loft{display:grid;align-items:center;justify-items:stretch}.loft:before{content:'';display:block;grid-area:1/1;width:100%;aspect-ratio:597/348;pointer-events:none}.story{grid-area:1/1;min-width:0;position:relative;text-align:center;display:flex;flex-direction:column;align-items:center;gap:clamp(8px,2.4cqw,16px);padding:12px 0 16px}.story.away{visibility:hidden}.compass{width:clamp(108px,39cqw,207px);display:block;height:auto;color:var(--gold)}.compass text{font:12px Georgia,serif;fill:currentColor}.prose{max-width:34em;margin:12px auto 0;font-size:clamp(14px,3cqw,17px);line-height:1.95;letter-spacing:.035em;white-space:pre-wrap;text-align:start;overflow-wrap:anywhere;word-break:break-word;user-select:text}.prose:empty{display:none}.bodybox{width:100%;aspect-ratio:597/273;position:relative;isolation:isolate}.bodybox:before{content:'';position:absolute;width:106%;left:-3%;top:87%;height:21%;background:radial-gradient(ellipse at center,var(--shade) 0%,var(--shade) 28%,transparent 70%);pointer-events:none}
 .rig{position:absolute;left:0;top:0;width:597px;height:273px;transform-origin:0 0;user-select:none;-webkit-user-select:none;touch-action:pan-y pinch-zoom}.rig img,.well,.face,.lock,.hit{display:block;position:absolute;left:0;top:0;margin:0;border:0;padding:0;background:none;max-width:none;pointer-events:none;-webkit-user-drag:none}.rig img{width:100%;height:100%}.well{width:597px;height:273px;clip-path:polygon(68px 17px,517px 17px,567px 151px,24px 151px)}.face{width:479px;height:339px;transform-origin:0 0}.face img:nth-child(2){transform:scaleY(-1)}.lock{width:113px;transform-origin:56.5px 14px}.lock img{position:static;height:auto}.hit{pointer-events:auto;touch-action:pan-y pinch-zoom;cursor:pointer;border:0;border-radius:14px;appearance:none}.hit:disabled{pointer-events:none}.bolt{width:94px;height:96px;top:109px}.bolt:focus-visible,.bolt:enabled:hover{outline:3px solid #ffe2a6;outline-offset:-4px;background:#fbe09812}.hit.lid{width:597px;height:510px;top:-350px;cursor:grab}.hit.lid:active{cursor:grabbing}.hit.lid:focus-visible{background:#fdeaac38}.hit.rig.focused .face{filter:drop-shadow(0 0 4px #fbbc4b)}
 .wait{position:absolute;left:3%;right:3%;top:44%;text-align:center;color:var(--muted);font-size:14px}.loading .bodybox,.loading .story{visibility:hidden}.loading .wait{display:block}.wait{display:none}.panel{text-align:center;margin:clamp(17px,4.6cqw,30px) auto 0;max-width:520px}.hint{color:var(--muted);font:13px/1.7 system-ui,sans-serif;margin:0 auto 12px;letter-spacing:.045em}.row{display:flex;gap:clamp(5px,1.6cqw,11px);align-items:stretch;justify-content:center;flex-wrap:wrap}button{cursor:pointer;font:inherit;touch-action:manipulation;color:inherit}button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--gold);outline-offset:3px}.cmd{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border:1px solid var(--line);background:transparent;border-radius:5px;padding:7px clamp(9px,2.8cqw,20px);font:600 14px/1.4 var(--font);letter-spacing:.05em;color:var(--fg)}.cmd:hover:not(:disabled){background:var(--inkpad)}.cmd:disabled{cursor:default;color:var(--muted);border-color:var(--stroke);opacity:.8}.cmd.main:not(:disabled){background:var(--btn);color:var(--on);border-color:var(--btn)}.cmd.main:enabled:hover{background:var(--btn2)}.catch{color:var(--gold)}.catch[aria-pressed=true]{border-style:dashed;color:var(--muted)}.catch[aria-pressed=true] .bow{transform:translate(3px,-2px) rotate(26deg);transform-origin:13px 10px}.cmd svg{flex:none}.main{min-width:31%}.cmd span{min-width:0}.case[data-mode=stream] .panel{margin-top:13px}
 .contents{margin:18px auto 0;max-width:34em;border-top:1px solid var(--line);padding:17px 0 0;min-width:0}.contenttext,.extra,.plain p{white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;user-select:text}.contenttext{line-height:1.95}.extra,.sign{margin-top:1em;font-size:.93em;color:var(--muted)}.contents .row,.plain .row{justify-content:flex-end;margin-top:12px;align-items:center}.contents .cmd,.plain .cmd{font-size:13px;min-height:40px;padding:6px 12px}.plain{max-width:34em;margin:0 auto;user-select:text}.plain p{margin:1.25em 0}.plain .line{border-top:1px solid var(--line);padding-top:1.2em}.feedback{display:block;color:var(--muted);font:13px/1.6 system-ui;text-align:center}.feedback:not(:empty){margin-top:10px}
 @container(max-width:400px){.cmd{padding:6px 9px;letter-spacing:0;font-size:13px;gap:4px}.prose{line-height:1.75;max-width:96%;letter-spacing:.025em}.hint{font-size:12px;letter-spacing:.01em}.ticket{font-size:10px}.compass{width:32cqw}.story{gap:7px;padding:9px 0 13px}.catch svg{width:15px}.contents{font-size:15px}.panel{margin-top:16px}}
 </style>
 <article id="case" class="case" aria-labelledby="name"><i class="fin"></i><i class="fin b"></i><i class="fin c"></i><i class="fin d"></i>
 <header class="heading"><div class="ticket" id="emblem"></div><h2 id="name"></h2><p class="prose" id="narration"></p></header>
 <div id="visual"><div class="table" id="stage">
 <div class="loft"><div class="story" id="story">
 <svg class="compass" viewBox="0 0 244 132" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">
 <path d="M1 65H66M178 65h65M38 61l4 4-4 4-4-4zM206 61l4 4-4 4-4-4z" opacity=".65"/>
 <g transform="translate(122 65)"><circle r="50" stroke-dasharray="1 4"/><circle r="45" opacity=".6"/><circle r="36" opacity=".4"/><ellipse rx="82" ry="24" transform="rotate(-21)" stroke-dasharray="78 5 1 6" opacity=".6"/><g id="rays"></g><circle r="6" fill="var(--paper)"/><circle r="2" fill="currentColor"/></g>
 <path d="M45 28l1.6 6L53 36l-6.4 1.6L45 44l-1.6-6.4L37 36l6.4-2zM201 88l1.7 6 6 2-6 1.5-1.7 6-1.7-6-6-1.5 6-2z" fill="currentColor"/><circle cx="56" cy="96" r="2.6" fill="currentColor"/><circle cx="189" cy="34" r="2.6" fill="currentColor"/></svg>
 </div></div>
 <div class="bodybox" id="box"><div class="rig" id="rig">
 <img id="body" width="597" height="273" alt="磨旧的焦糖色皮箱，黄铜包角，深苔绿内衬" draggable="false">
 <svg id="well" class="well" viewBox="0 0 597 273" aria-hidden="true" hidden>
 <defs>
 <linearGradient id="lining" x2="0" y2="1"><stop stop-color="#141e0e" stop-opacity=".1"/><stop offset=".26" stop-color="#122017" stop-opacity=".78"/><stop offset=".78" stop-color="#17251a"/><stop offset="1" stop-color="#2e351c" stop-opacity=".55"/></linearGradient>
 <radialGradient id="deep"><stop stop-color="#172f33"/><stop offset=".42" stop-color="#071516"/><stop offset=".83" stop-color="#111f19"/><stop offset="1" stop-color="#303721"/></radialGradient>
 <linearGradient id="rail"><stop stop-color="#715635"/><stop offset=".24" stop-color="#e2b66d"/><stop offset=".64" stop-color="#837a51"/><stop offset="1" stop-color="#528c8b"/></linearGradient>
 <linearGradient id="tread" x2="0" y2="1"><stop stop-color="#25322a"/><stop offset=".88" stop-color="#585337"/><stop offset="1" stop-color="#a8814d"/></linearGradient>
 <radialGradient id="honey"><stop stop-color="#fff6b2"/><stop offset=".09" stop-color="#fec260" stop-opacity=".92"/><stop offset=".36" stop-color="#e19637" stop-opacity=".35"/><stop offset="1" stop-color="#d97520" stop-opacity="0"/></radialGradient>
 <radialGradient id="ice"><stop stop-color="#c4fff9"/><stop offset=".15" stop-color="#74c7dd" stop-opacity=".67"/><stop offset="1" stop-color="#3287ac" stop-opacity="0"/></radialGradient>
 </defs>
 <path fill="url(#lining)" d="M65 15H520L572 154H20Z"/>
 <path fill="url(#deep)" stroke="#596040" d="M88 34L493 34 539 146 48 146Z"/>
 <g id="depth"></g><g id="stairs"></g>
 <path d="M135 151Q223 101 297 80M367 151Q339 99 314 80" stroke="url(#rail)" stroke-width="1.7" fill="none"/>
 <g id="dust"></g><ellipse cx="386" cy="71" rx="69" ry="34" fill="url(#ice)" opacity=".42"/><ellipse cx="284" cy="79" rx="41" ry="20" fill="url(#honey)" opacity=".46"/>
 <path d="M42 149H552" stroke="#141a10" stroke-width="3" opacity=".55"/></svg>
 <div class="face" id="face"><img id="lidOut" width="479" height="339" alt="" draggable="false"><img id="lidIn" width="479" height="339" alt="" hidden draggable="false"></div>
 <div class="lock" id="leftArt"><img id="latchLeft" width="113" height="92" alt="" draggable="false"></div><div class="lock" id="rightArt"><img id="latchRight" width="113" height="106" alt="" draggable="false"></div>
 <button class="hit bolt" id="left" style="left:61px"></button><button class="hit bolt" id="right" style="left:454px"></button><button class="hit lid" id="lid"></button>
 </div></div><div class="wait" role="status" id="wait">正在取出行李…</div></div>
 <div class="panel"><p class="hint" id="hint" role="status"></p><div class="row">
 <button class="cmd catch" id="leftCmd"><span id="leftText"></span></button>
 <button class="cmd main" id="action"></button><button class="cmd catch" id="rightCmd"><span id="rightText"></span></button>
 </div></div>
 <section class="contents" id="contents" hidden aria-labelledby="name"><div id="contentText" class="contenttext" dir="auto"></div><p class="extra" id="extra" dir="auto"></p><div class="row"><button class="cmd" id="copy" type="button"></button></div></section></div>
 <section class="plain" id="text" hidden><p id="plainIntro"></p><p class="line" id="plainBody"></p><p class="sign" id="plainSign"></p><div class="row"><button class="cmd" id="copyAll"></button></div></section>
 <span id="feedback" class="feedback" role="status"></span></article>`;
 const lockIcon='<svg width="17" height="20" viewBox="0 0 20 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path class="bow" d="M5 10V7a5 5 0 0110 0v3"/><rect x="2.5" y="10" width="15" height="10" rx="2"/><path d="M10 14v2.3"/></svg>';
 for(const side of ['left','right'])$(side+'Cmd').insertAdjacentHTML('afterbegin',lockIcon);
 function svg(parent,tag,attrs){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)el.setAttribute(k,attrs[k]);$(parent).append(el);return el}
 for(let i=0;i<8;i++){
  const r=i%2?29:i%4?55:61,t='rotate('+i*45+')';
  svg('rays','path',{transform:t,d:'M0 0L-6 -6 0 -'+r+' 6 -6Z',fill:'var(--paper)'});svg('rays','path',{transform:t,d:'M0 0V-'+r+'L6 -6Z',fill:'currentColor'});
 }
 // All depth cues are inside the lip, in the same 597 x 273 plane as the original body.
 const van=[306,78],toward=([x,y],s)=>[306+(x-306)*s,78+(y-78)*s],corners=[[88,34],[493,34],[539,146],[48,146]];
 for(const p of [...corners,[165,34],[248,34],[349,34],[441,34],[513,84],[493,146],[423,146],[71,82],[102,146]])svg('depth','line',{x1:p[0],y1:p[1],x2:van[0],y2:van[1],stroke:'#81947a','stroke-opacity':.31,'stroke-width':.8});
 for(let i=0;i<10;i++){
  let s=Math.pow(.79,i),ps=corners.map(p=>toward(p,s)),pts=ps.join(' ');
  svg('depth','polygon',{points:pts,fill:'none',stroke:'#030d0c','stroke-width':6*s,opacity:.8});svg('depth','polygon',{points:pts,fill:'none',stroke:'url(#rail)','stroke-width':1.6*s,opacity:.75-i*.047});
  if(i%2===0)for(const n of [0,1]){const [cx,cy]=ps[n];svg('dust','circle',{cx,cy:cy+3,r:26*s,fill:n?'url(#ice)':'url(#honey)'});svg('dust','circle',{cx,cy:cy+3,r:1.9*s,fill:n?'#c6ffff':'#ffe4a1'})}
 }
 for(let i=15;i>=0;i--){
  const a=.83**i,b=.83**(i+1),p=(k,s)=>[306+(k-306)*s,78+74*s],v=[p(145,a),p(358,a),p(358,b),p(145,b)];
  svg('stairs','polygon',{points:v.join(' '),fill:'url(#tread)',stroke:'#0b1914','stroke-width':.9*a,opacity:Math.min(1,a*4)});
  svg('stairs','polyline',{points:v.slice(0,2).join(' '),stroke:'#d2a361','stroke-width':.9*a,opacity:.8});
  if(i%3===1)for(const k of [143,361]){let [x,y]=p(k,a);svg('stairs','path',{d:'M'+x+' '+y+'v-'+12*a,stroke:'#b79c65','stroke-width':2*a});svg('dust','circle',{cx:x,cy:y-12*a,r:20*a,fill:'url(#honey)'})}
 }
 for(let i=0;i<42;i++)svg('dust','circle',{cx:82+i*137%432,cy:33+i*53%98,r:i%5===0?1.4:.72,fill:i%3?'#ffe6a0':'#a9edf4',opacity:.3+(i%6)/11});
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let props={},f=[],st,dead=false,off=false,paused=false,plain=false,ready=false,seen={},sources={},frame=0,drag=null,blockClick=false,scale=1,copySeq=0;
 const art={left:0,right:0,lid:0},motions=new Map(),sides=['left','right'];
 const fieldsOf=s=>{s=s||{};const open=!!s.open,read=!!(s.read||s.expanded||open);return {left:open||!!(s.left??s.latchLeft??s.leftUnlocked),right:open||!!(s.right??s.latchRight??s.rightUnlocked),open,explored:!!s.explored||open||read,read}};
 const same=(a,b)=>a&&Object.keys(b).every(k=>a[k]===b[k]);
 const label=(key,def)=>String(props.skin?.labels?.[key]??def);
 const set=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val};
 const reduced=()=>plain||off||paused||document.hidden||media.matches||!!props.reducedMotion;
 const busy=()=>!!drag?.moved||motions.has('lid');
 const canLift=()=>ready&&!plain&&st.left&&st.right;
 const contentVisible=()=>ready&&st.open&&art.lid===1&&!drag?.moved;
 function scaleRig(){const w=parseFloat(getComputedStyle($('box')).width);if(w>0&&Number.isFinite(w)){scale=w/597;$('rig').style.transform='scale('+scale+')'}}
 // Perspective about the rear edge. Homogeneous weight w(t)=1+(d-1)t.
 // At zero degrees d=474/579, so (57,6),(531,6) -> (9,153),(588,153).
 const d0=474/579,cy=147*d0,cz=Math.sqrt((339*474/479)**2-cy**2),focus=cz/(1-d0),cx=294-4.5/(1/d0-1);
 function paint(){
  const a=art.lid*108*Math.PI/180,c=Math.cos(a),s=Math.sin(a),v=cy*c-cz*s,d=1-(cz*c+cy*s)/focus,g=(d-1)/339;
  const y=6+v/d, x0=cx+(57-cx)/d,x1=cx+(531-cx)/d;
  $('face').style.transform='matrix3d('+[474/479,0,0,0,cx*g,v/339+6*g,0,g,0,0,1,0,57,6,0,1].join(',')+')';
  $('face').hidden=Math.abs(y-6)<.8;$('lidOut').hidden=v<0;$('lidIn').hidden=v>=0;
  $('well').toggleAttribute('hidden',art.lid===0);$('story').classList.toggle('away',art.lid>0);
  const end=Math.abs(y-6)<18?6+(v>=0?18:-18):y;
  $('lid').style.clipPath='polygon(57px 356px,531px 356px,'+x1+'px '+(350+end)+'px,'+x0+'px '+(350+end)+'px)';
  for(const k of sides){
   const left=k==='left',sign=left?-1:1,u=art[k],q=limit((y-6)/147),sz=(left?.57:.51)*d0/d;
   const x=cx+((left?108:501)-cx)*d0/d+sign*14*u;
   const node=$(k+'Art');node.hidden=q<.012;
   node.style.transform='translate('+(x-56.5)+'px,'+(y-14-(11+17*u)*q)+'px) scale('+sz+','+sz*q+') rotate('+(-sign*32*u)+'deg)';
  }
 }
 function ui(){
  if(dead)return;
  const open=st.open,moving=busy(),up=contentVisible(),free=canLift(),arm=ready&&!open&&!moving&&!plain;
  $('case').classList.toggle('loading',!ready&&!plain);
  for(const k of sides){
   const released=st[k],noun=label(k,k==='left'?'左扣':'右扣'),tip=(released?'扣回':'拨开')+noun;
   for(const id of [k,k+'Cmd']){const el=$(id);el.disabled=!arm;el.setAttribute('aria-pressed',String(released));el.setAttribute('aria-label',tip);el.title=tip}
   $(k+'Cmd').hidden=open||moving;set(k+'Text',noun+(released?' · 开':''));
  }
  let hint=!ready?'':moving?'轻点箱盖可反向':open?'箱盖已开启。':free?'轻点或拖动箱盖 · 触屏可左右滑动':st.left||st.right?'再拨开'+(st.left?'右':'左')+'边的锁扣':'分别拨开两枚黄铜锁扣';
  set('hint',hint);
  const lift=label('open','掀开箱盖'),shut=label('close','合上箱盖');
  $('lid').setAttribute('aria-label',open?shut:lift);$('lid').setAttribute('aria-expanded',String(open));$('lid').disabled=!free;
  $('action').disabled=!free;set('action',open?shut:lift);$('action').setAttribute('aria-expanded',String(open));$('action').setAttribute('aria-controls','contents');$('contents').hidden=!(up&&(f[2]||f[3]));
  if(!ready&&Object.values(seen).includes(-1))set('wait','未能读入原图。请在下方选取五张 WebP，或切换纯文本。');
 }
 function release(){const p=drag;drag=null;if(p&&$('lid').hasPointerCapture?.(p.id))$('lid').releasePointerCapture(p.id)}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;motions.clear();release()}
 function snap(){stop();art.lid=+st.open;art.left=+st.left;art.right=+st.right;paint();ui()}
 function tick(now){
  frame=0;if(dead)return;if(reduced()){snap();return}
  let done=false;
  for(const [k,m] of motions){const t=limit((now-m.at)/m.ms),e=t*t*(3-2*t);art[k]=m.from+(m.to-m.from)*e;if(t>=1){art[k]=m.to;motions.delete(k);done=true}}
  paint();if(done)ui();if(motions.size)frame=requestAnimationFrame(tick);
 }
 function animate(k,to){
  motions.delete(k);const dist=Math.abs(to-art[k]);
  if(dist<.0001||reduced()){art[k]=to;paint();return}
  motions.set(k,{from:art[k],to,at:performance.now(),ms:(k==='lid'?710:235)*Math.sqrt(dist)});
  if(!frame)frame=requestAnimationFrame(tick);
 }
 function publish(next,run){const old=st;st=fieldsOf(next);set('feedback','');run();ui();if(!same(old,st)&&typeof props.onStateChange==='function')props.onStateChange({...st})}
 function toggle(k){if(!ready||plain||st.open||busy())return;publish({...st,[k]:!st[k]},()=>animate(k,+st[k]))}
 function aim(open){if(!canLift())return;release();publish({...st,open,explored:st.explored||open,read:st.read||open},()=>animate('lid',+open))}
 function reset(){if(dead||plain)return;blockClick=false;publish({},snap)}
 for(const k of sides)for(const id of [k,k+'Cmd'])on($(id),'click',()=>toggle(k));
 on($('action'),'click',()=>aim(!st.open));
 on($('lid'),'focus',()=>$('rig').classList.add('focused'));on($('lid'),'blur',()=>$('rig').classList.remove('focused'));
 on($('lid'),'click',e=>{if(e.detail&&blockClick){blockClick=false;return}blockClick=false;aim(!st.open)});
 on($('lid'),'pointerdown',e=>{
  if(!canLift()||drag||e.button!==0||!e.isPrimary)return;
  blockClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',moved:false};$('lid').setPointerCapture(e.pointerId);
 });
 on($('lid'),'pointermove',e=>{
  let p=drag;if(!p||e.pointerId!==p.id)return;let x=e.clientX-p.x,y=p.y-e.clientY;
  if(!p.moved){
   if((p.touch?Math.abs(x):Math.hypot(x,y))<7||p.touch&&Math.abs(y)>Math.abs(x))return;
   p.moved=true;p.horiz=p.touch||Math.abs(x)>Math.abs(y);p.start=art.lid;motions.delete('lid');blockClick=true;ui();
  }
  const dist=p.horiz?x:y;p.delta=dist;const value=limit(p.start+dist/Math.max(115,(p.horiz?310:440)*scale));p.value=value;
  if(!reduced()){art.lid=value;paint()}
 });
 function endPointer(e,cancel){const p=drag;if(!p||p.id!==e.pointerId)return;release();if(!p.moved)return;const target=cancel?st.open:Math.abs(p.delta)>Math.max(22,56*scale)?p.delta>0:p.value>=.5;aim(target)}
 on($('lid'),'pointerup',e=>endPointer(e,false));on($('lid'),'pointercancel',e=>endPointer(e,true));on($('lid'),'lostpointercapture',e=>endPointer(e,true));
 on(host,'keydown',e=>{if(e.key==='Escape'&&!plain&&!e.isComposing){e.preventDefault();reset();$('leftCmd').focus({preventScroll:true})}});
 async function copy(all){
  const t=f.filter(Boolean).join('\n\n'),seq=++copySeq;
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){
   if(dead||seq!==copySeq)return;const a=document.createElement('textarea'),prev=dom.activeElement;a.value=t;a.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';dom.append(a);a.focus({preventScroll:true});a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove();prev?.focus({preventScroll:true});
  }
  if(!dead&&seq===copySeq)set('feedback',ok?'已复制':'请选中文字，使用系统复制。');
 }
 on($('copy'),'click',()=>copy(false));on($('copyAll'),'click',()=>copy(true));
 function load(){
  for(const k of keys){
   const input=props.textures?.[k],src=(typeof input==='string'&&input||input?.currentSrc||input?.src||PARTS[k]);if(sources[k]===src)continue;
   sources[k]=src;seen[k]=0;const img=$(k);let retry=false;
   function finish(ok){if(dead||sources[k]!==src)return;seen[k]=ok?1:-1;ready=keys.every(j=>seen[j]===1);ui();if(!ok)host.dispatchEvent(new CustomEvent('suitcase-missing',{bubbles:true,detail:k}))}
   img.onload=()=>finish(img.naturalWidth>0);
   img.onerror=()=>{if(dead||sources[k]!==src)return;const alt=!retry&&src!==PARTS[k]&&PARTS[k];if(alt){retry=true;img.src=alt}else finish(false)};
   img.src=src;
  }
  ready=keys.every(j=>seen[j]===1);
 }
 function update(next={}){
  if(dead)return;
  const wasPlain=plain,old=st;props={...props,...next};plain=!!(props.plain||props.readOnly||['plain','readonly','readOnly','text'].includes(props.mode));
  if(!st||Object.prototype.hasOwnProperty.call(next,'state'))st=fieldsOf(next.state);
  f=parseSuitcaseFields(props.fields);const [title,intro,content,signature]=f;
  $('case').classList.toggle('dark',!!props.dark||props.mode==='quiet');$('case').dataset.mode=['stream','quiet'].includes(props.mode)?props.mode:'book';
  set('name',title||label('title','魔法手提箱'));set('emblem',props.skin?.emblem??label('emblem','✦　魔法手提箱　✦'));
  set('narration',intro);set('plainIntro',intro);set('plainBody',content);set('plainSign',signature);
  set('contentText',content);$('contentText').hidden=!content;set('extra',signature);$('extra').hidden=!signature;set('copy',label('copy','复制全文'));set('copyAll',label('copyAll','复制全文'));
  $('text').hidden=!plain;$('visual').hidden=plain;
  if('fields' in next){copySeq++;set('feedback','')}
  if(!plain){load();scaleRig()}
  if(!same(old,st)||wasPlain!==plain||reduced()||'textures' in next)snap();else ui();

 }
 const resize='ResizeObserver' in window?new ResizeObserver(()=>{if(!dead&&!plain)scaleRig()}):null;
 const io='IntersectionObserver' in window?new IntersectionObserver(entries=>{if(dead)return;off=!entries[entries.length-1].isIntersecting;if(off)snap()}):null;
 const settle=()=>{if(!dead&&reduced())snap()};
 on(document,'visibilitychange',settle);on(window,'pagehide',()=>{paused=true;settle()});on(window,'pageshow',()=>{paused=false});
 if(media.addEventListener)on(media,'change',settle);else media.addListener(settle);
 update(initial);if(resize){resize.observe($('box'))}else on(window,'resize',scaleRig);io?.observe($('stage'));
 return {update,reset,get state(){return {...st}},dispose(){if(dead)return;dead=true;stop();copySeq++;abort.abort();resize?.disconnect();io?.disconnect();if(!media.addEventListener)media.removeListener(settle);for(const k of keys){const im=$(k);im.onerror=im.onload=null;im.removeAttribute('src')}host.remove();dom.replaceChildren();props={};sources={};seen={};f=[]}};
}
paperModule.mountComponent=mountComponent;
return paperModule.mountComponent
})
