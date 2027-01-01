import { defineMagic } from './mount.js'

export default defineMagic({
templates: {"tavern-template": "\n<style>\n:host{display:block;width:100%;max-width:680px;min-width:0;margin:auto;container-type:inline-size}*,*::after,*::before{box-sizing:border-box} [hidden]{display:none!important}\n.book{--paper:#f5ecd6;--ink:#352116;--soft:#715639;--rule:#baa079;--wax:#872f22;--wash:#9b62120c;--stamp:#fff2d6;--solid:#782c20;--faint:#ab885e45;color-scheme:light;color:var(--ink);background-color:var(--paper);background-image:radial-gradient(ellipse at 50% 25%,#fff9e766,transparent 70%),repeating-linear-gradient(12deg,transparent 0 4px,#916b3a04 4px 5px);font:15px/1.55 Georgia,'Songti SC','STSong','SimSun',serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;padding:0 0 15px;isolation:isolate;min-width:0}\n.book.stream{background:transparent}.book.night{--paper:#271f19;--ink:#f6e5c6;--soft:#d8bd94;--rule:#8e714f;--wax:#ffb29b;--wash:#ffe3a00c;--faint:#d1a0663b;--solid:#843528;color-scheme:dark;background-image:radial-gradient(ellipse at 50% 25%,#63463244,transparent 70%)}\nbutton,input,textarea{font:inherit;color:inherit;max-width:100%;min-width:0;line-height:1.35}button,summary,label.load{cursor:pointer;-webkit-tap-highlight-color:transparent}button{border:1px solid var(--rule);border-radius:3px;background:var(--wash);padding:7px 10px;min-height:40px;touch-action:manipulation}button:disabled{opacity:.46;cursor:default}button:not(:disabled):hover{border-color:var(--wax);color:var(--wax)}button:not(:disabled):active{box-shadow:inset 0 1px 4px #44200040}button:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid var(--wax);outline-offset:2px;z-index:2}input,textarea{background:transparent;border:1px solid var(--rule);border-radius:2px;padding:6px}input[type=checkbox]{width:17px;height:17px;accent-color:var(--wax);margin:0}input[type=number]{appearance:textfield;-moz-appearance:textfield}input::-webkit-inner-spin-button,input::-webkit-outer-spin-button{-webkit-appearance:none}textarea{display:block;width:100%;resize:vertical;min-height:88px;margin:.4em 0 .6em;font:14px/1.6 ui-monospace,monospace}\n.pad{margin-inline:4.2%}.mast{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;border-bottom:3px double var(--rule);padding:12px 0 6px;font-size:12px;letter-spacing:.12em;color:var(--soft)}.mast b{letter-spacing:.16em}.mast small{font-size:11px;letter-spacing:.06em}.heading{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px 0 2px}.heading:before,.heading:after{content:'';height:1px;flex:1;background:linear-gradient(90deg,transparent,var(--rule))}.heading:after{transform:rotate(180deg)}h1{margin:0;max-width:85%;font-size:clamp(20px,4.6cqw,30px);line-height:1.3;letter-spacing:.09em;text-align:center;font-weight:600}.legend{color:var(--soft);text-align:center;font-size:13px;letter-spacing:.08em;margin:3px 0 8px}.legend span{white-space:nowrap}\n.stage{position:relative;aspect-ratio:3/2;width:100%;padding:0;isolation:isolate;user-select:none;-webkit-user-select:none}.stage img,.stage canvas,.stage svg{display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.stage img{object-fit:contain}.stage svg{overflow:visible}.stage button.tube{position:absolute;top:22.4%;height:54%;width:14.6%;border:0;border-radius:6%;padding:0;min-height:0;background:transparent;touch-action:pan-x pinch-zoom;cursor:pointer;box-shadow:none}.stage .tube:focus-visible{outline:2px dashed #cb893a;outline-offset:0}.stage .tube.drag{cursor:ns-resize}.plate{fill:#ffdf95;stroke:#351408;stroke-width:4px;paint-order:stroke;font:600 65px Georgia,'Times New Roman',serif;letter-spacing:2px;text-anchor:middle}.tick{fill:#fee098;stroke:#53260d;stroke-width:2}\n.empty{margin-block:18px;padding:18px 8px;text-align:center;border-block:1px solid var(--rule);background:var(--wash)}.empty strong{font-size:17px}.empty p{font-size:13px;line-height:1.65;color:var(--soft);margin:6px auto 12px;max-width:32em}.empty code{font-family:monospace;font-size:12px}.help{font-size:12px;line-height:1.5;color:var(--soft);text-align:center;margin:6px auto;min-height:1.5em}\n.ledger{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-block:1px solid var(--rule);margin-top:9px}.ledger button{display:flex;flex-direction:column;gap:2px;justify-content:flex-start;align-items:center;position:relative;border:0;border-radius:0;padding:10px 2px 8px;min-width:0;background:none;line-height:1.4}.ledger button+button{border-left:1px solid var(--faint)}.ledger button[aria-pressed=true]{background:var(--wash);box-shadow:inset 0 -3px var(--wax);color:var(--wax)}.ledger .label{font-size:clamp(13px,3.1cqw,16px);font-weight:600;max-width:100%}.ledger .val{font:600 clamp(19px,4.4cqw,25px)/1.15 Georgia,serif;max-width:100%}.ledger .reserve{font-size:12px;color:var(--soft);max-width:100%}.gem{display:block;width:12px;height:12px;clip-path:polygon(28% 0,72% 0,100% 28%,100% 72%,72% 100%,28% 100%,0 72%,0 28%);background:radial-gradient(circle at 25% 24%,white 0 5%,transparent 15%),conic-gradient(from 25deg,#0004,#fff7 18%,#0005 19%,transparent 44%,#fff8 45%,#0007 70%,#fff6 71%,transparent),var(--gem);margin:0 0 3px}.current{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}.line{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin:12px 0 7px}.line strong{font-size:16px;min-width:0}.line span{color:var(--soft);font-size:13px;flex-shrink:0}.transaction{display:grid;grid-template-columns:minmax(0,1fr) minmax(76px,1.16fr) minmax(0,1fr);gap:8px;align-items:stretch}.transaction button{padding:7px 2px;font-weight:bold;font-size:16px;border:1px solid var(--wax);min-height:47px}.minus{color:var(--wax)}.plus,.book .primary,.book .primary:not(:disabled):hover,.book .plus:not(:disabled):hover{background:var(--solid);color:var(--stamp);border:1px solid #652518;box-shadow:inset 0 0 0 3px var(--solid),inset 0 0 0 4px #e8be7877}.quantity{display:flex;align-items:center;justify-content:center;border-bottom:1px solid var(--rule);gap:2px}.quantity input{width:72%;height:100%;font:bold 22px Georgia,serif;text-align:center;border:0;padding:2px;min-width:0}.quantity span{color:var(--soft);font-size:13px}.receipt{margin:12px 0 6px;padding:9px 2px;border-top:1px dashed var(--rule);border-bottom:3px double var(--rule);display:flex;align-items:center;gap:10px;font-size:14px;background:repeating-linear-gradient(transparent 0 26px,var(--wash) 26px 27px)}.receipt b{font-size:12px;line-height:1.25;letter-spacing:.08em;color:var(--wax);border:1px solid currentColor;padding:5px 6px;white-space:nowrap;transform:rotate(-3deg);font-weight:normal}.receipt output{min-width:0}.settings{font-size:13px;color:var(--soft);padding-top:3px}.settings summary{padding:8px 0;letter-spacing:.05em}.settings p{line-height:1.6;margin:6px 0}.row{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;margin:6px 0}.row label{display:inline-flex;gap:6px;align-items:center;min-height:36px}.settings button{font-size:13px;min-height:37px}.settings textarea{color:var(--ink)}.row .push{margin-left:auto}.sub{display:block;margin:12px 0 5px;color:var(--ink);font-weight:bold}.note{font-size:12px}.alert{color:var(--wax);margin-top:4px}.fileinfo{font-size:12px;color:var(--soft)}.options{padding-block:5px;border-bottom:1px solid var(--faint)}.book.text{background-image:none;font-family:system-ui,sans-serif}.text .gem,.text .heading:before,.text .heading:after{display:none}.text .ledger{display:block}.text .ledger button{display:grid;width:100%;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr);align-items:center;border:0;border-bottom:1px solid var(--faint);text-align:left;gap:5px;padding:10px 4px}.text .ledger button[aria-pressed=true]{box-shadow:none;font-weight:bold;text-decoration:underline}.text .ledger .val{font:inherit;font-size:14px}.text .ledger .val:before{content:'积分 '}.text .ledger .reserve{font-size:14px}.text .current{position:static;width:auto;height:auto;clip-path:none;grid-column:1/-1;font-size:12px}.text .receipt b{transform:none}.text .receipt{background:none}.text .transaction button,.text button.primary{box-shadow:none}.text .primary{color:var(--stamp)}\n@container (max-width:400px){.pad{margin-inline:3.6%}.mast{font-size:11px;letter-spacing:.05em}.mast b{letter-spacing:.09em}.legend{font-size:12px}.transaction{gap:5px}.transaction button{font-size:15px}.receipt{font-size:13px;gap:7px}.ledger .reserve{font-size:11px}.ledger .label{font-size:13px}.line strong{font-size:15px}.heading{padding-top:10px}.quantity input{font-size:19px}}@container (max-width:290px){.ledger{grid-template-columns:repeat(2,minmax(0,1fr))}.transaction{grid-template-columns:1fr 1fr}.quantity{grid-row:1;grid-column:1/-1}.line{flex-wrap:wrap}.receipt{flex-wrap:wrap}}\n</style>\n<section class=\"book\" aria-label=\"四院宝石沙漏\" lang=\"zh-CN\">\n <header class=\"pad\"><div class=\"mast\"><b>DSH TAVERN　纸上剧场</b><small id=\"badge\">四院宝石沙漏</small></div><div class=\"heading\"><h1 id=\"title\"></h1></div><p class=\"legend\"><span>上仓储备　下仓积分</span>　<span id=\"cap\"></span></p></header>\n <div id=\"stage\" class=\"stage\" role=\"group\" aria-label=\"四管实物柜，点选或上下拖动\" hidden></div>\n <div class=\"pad\">\n  <div class=\"empty\" id=\"empty\" hidden><strong>装入四院沙漏原图</strong><p id=\"why\"></p><button type=\"button\" class=\"primary\" id=\"open\">选择原图 PNG</button><p>也可把 <code>house-hourglasses-cabinet.png</code> 与本页放在同一文件夹，离线重新打开。</p></div>\n  <input id=\"file\" type=\"file\" accept=\"image/png,.png\" hidden>\n  <div id=\"mediaError\" class=\"alert\" role=\"alert\"></div>\n  <div class=\"ledger\" id=\"ledger\" role=\"group\" aria-label=\"选择阵营，查看积分与储备\"></div>\n  <p class=\"help\" id=\"hint\"></p>\n  <div id=\"controls\"><div class=\"line\"><strong id=\"chosen\"></strong><span>每次入账分值</span></div>\n   <div class=\"transaction\"><button type=\"button\" id=\"minus\" class=\"minus\">− 扣分</button><label class=\"quantity\"><input id=\"step\" type=\"number\" min=\"1\" step=\"1\" inputmode=\"numeric\" aria-label=\"每次增减的分值\"><span>分</span></label><button type=\"button\" id=\"plus\" class=\"plus\">＋ 加分</button></div></div>\n  <div class=\"receipt\"><b id=\"seal\">账簿</b><output id=\"receipt\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"></output></div>\n  <section class=\"settings\" id=\"settings\" hidden>\n   <div class=\"row options\"><label><input id=\"night\" type=\"checkbox\">深色纸页</label><label><input id=\"reduce\" type=\"checkbox\">减少动效</label><label><input id=\"plain\" type=\"checkbox\">纯文本</label><button type=\"button\" class=\"push\" id=\"reset\">重置</button></div>\n   <details id=\"bind\"><summary>原图装配与离线保存</summary><p id=\"sourceState\" class=\"fileinfo\"></p><div class=\"row\"><button type=\"button\" id=\"choose\">装入原图</button><button type=\"button\" id=\"clear\">恢复原画</button><button type=\"button\" class=\"primary\" id=\"save\">导出内嵌版 HTML</button></div><p class=\"note\">本页已自带原图。也可重新装入同尺寸原作 PNG，导出时保留材质、剧情与当前积分。若从同目录显示，请再选择一次原图以授权读取字节。</p></details>\n   <details><summary>剧情标记与记分规则</summary><label for=\"marker\" class=\"sub\">四个阵营按红、黄、蓝、绿依次排列</label><textarea id=\"marker\" spellcheck=\"false\" rows=\"4\"></textarea><div class=\"row\"><button type=\"button\" id=\"apply\" class=\"primary\">应用剧情</button><button type=\"button\" id=\"sync\">填入当前账目</button></div><div id=\"error\" class=\"alert\" role=\"alert\"></div><p>积分和上限为整数，上限为 1 至 999999。超出范围只记至边界。风格字段仅为宿主兼容保留，不切换器物。重置恢复本文件打开时的账目。</p><p>选中管子或阵营后，← → 切换，＋ / − 记分。向下拖动加分，向上拖动扣分。纯文本与减动效模式直接结算。</p></details>\n  </section>\n </div>\n</section>\n"},
images: [(__DSH_ART_PREFIX__ + 'harry-potter/house-gem-hourglasses-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/house-gem-hourglasses-2.webp')]
}, function mountHouseGemHourglasses({paperModule,resource,paperScope,listen,images,isBundledImage}) {
/* 离线成品：同一张 1536×1024 原图制成透明 WebP，独立切面粒子图集离线预烘焙。 */
const CABINET_SRC = (__DSH_ART_PREFIX__ + 'harry-potter/house-gem-hourglasses-1.webp');
(function(){
const FILE='house-hourglasses-cabinet.png', OUT='universal-house-gem-hourglasses.html';
const EXAMPLE='【宝石沙漏｜霍格沃茨学院杯｜格兰芬多:365;赫奇帕奇:248;拉文克劳:312;斯莱特林:193｜500｜风格=原作】';
const TEMPLATE=resource('tavern-template'), DEMO=resource('tavern');
const X=[386,645,898,1157], TOP=294, THROAT=490, BASE=710, HALF=77.5;
const GEMS=['红宝石','黄玉','蓝宝石','祖母绿'], INKS=['#ae092c','#e89509','#174db8','#008461'];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const int=(n,d=0)=>Number.isFinite(Number(n))?Math.trunc(Number(n)):d;
const own=(v,k)=>v!=null&&Object.prototype.hasOwnProperty.call(v,k);
const indices=[0,1,2,3];
const embedded=s=>typeof s==='string'&&(/^data:image\/png;base64,iVBORw0KGgo/i.test(s)||/^data:image\/webp;base64,UklGR/i.test(s));
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
/* 1. 剧情与账簿。fields 可以为标记，或 {title,limit,factions:[{name,score},...]}。
   mountComponent(root,{fields,skin:{labels},textures:{cabinet:pngDataURL},state:{scores,selected,step},mode:'interactive'|'readonly'|'sandbox'|'plain',dark,reducedMotion,plain,onStateChange(state,entry)})
   update(patch) 为局部、静默更新；dispose() 可重复调用。selected 从 0 开始。
   原作固定。skin.preset、skin.emblem 与标记风格不改变道具。labels 可为四个名称或 {names:[...]}。 */
function clean(s,title=false){
 const v=String(s??'').trim();if(!v||/[【】｜|\r\n]/.test(v)||(!title&&/[;；:：]/.test(v)))throw Error(title?'请填写有效标题。':'请填写不含分隔符的阵营名称。');return v;
}
function whole(s){if(!/^[+-]?\d+$/.test(String(s).trim())||!Number.isSafeInteger(Number(s)))throw Error('请使用整数积分与上限。');return Number(s)}
function four(a){if(!Array.isArray(a)||a.length!==4)throw Error('请按红、黄、蓝、绿的顺序填写四个阵营。');return a}
function parse(fields,base){
 let f=Array.isArray(fields)?'【宝石沙漏｜'+fields.join('｜')+'】':fields;
 if(typeof f==='string'){
  const s=f.trim();if(!s.startsWith('【')||!s.endsWith('】'))throw Error('请保留标记最外层的【】。');
  const a=s.slice(1,-1).split(/[｜|]/).map(v=>v.trim());
  if(a[0]!=='宝石沙漏'||a.length<4||a.length>5||(a.length===5&&!/^风格\s*[=＝]/.test(a[4])))throw Error('格式：宝石沙漏｜标题｜四组阵营:积分｜上限｜风格=原作');
  f={title:a[1],limit:a[3],factions:four(a[2].split(/[;；]/)).map(pair=>{const p=pair.split(/[:：]/);if(p.length!==2)throw Error('每项应为「阵营:积分」。');return {name:p[0],score:p[1]}})};
 }
 if(!f||typeof f!=='object')throw Error('剧情字段无效。');
 const title=clean(f.title??base?.title,true),limit=whole(f.limit??f.max??base?.limit);
 if(limit<1||limit>999999)throw Error('上限应在 1 至 999999 之间。');
 const groups=f.factions??f.houses??f.teams;
 const names=four(groups?four(groups).map(g=>typeof g==='string'?g:g.name??g.label):f.names??f.labels??base?.names).map(n=>clean(n));
 const values=f.scores??(groups?groups.map((g,i)=>g.score??g.points??base?.scores[i]??0):base?.scores);
 const scores=four(values).map(n=>clamp(whole(n),0,limit));return {title,limit,names,scores};
}
function mark(m){return '【宝石沙漏｜'+m.title+'｜'+m.names.map((v,i)=>v+':'+m.scores[i]).join(';')+'｜'+m.limit+'｜风格=原作】'}
function stateOf(m,o){const v=o||{};return {...m,scores:v.scores?four(v.scores).map(n=>clamp(whole(n),0,m.limit)):m.scores.slice(),selected:clamp(int(v.selected??m.selected),0,3),step:clamp(int(v.step??m.step,10),1,m.limit)}}
function snapshot(m){return {scores:m.scores.slice(),selected:m.selected,step:m.step,limit:m.limit,title:m.title,names:m.names.slice(),marker:mark(m)}}
/* 2. 仅绘制宝石。所有距离为 1536 × 1024 原图像素；柜体从不进入画布。 */
const upper=[[TOP,62],[307,69],[325,75],[342,HALF],[355,76],[370,72],[386,65],[402,55],[421,41],[440,25],[458,12],[474,5],[THROAT,3.4]];
const lower=[[THROAT,3.4],[502,5],[516,13],[536,29],[558,47],[577,61],[596,70],[615,75],[638,HALF],[656,HALF],[674,75],[691,70],[BASE,62]];
function widthAt(y){const b=y<=THROAT?upper:lower;for(let i=1;i<b.length;i++){const a=b[i-1],d=b[i];if(y<=d[0])return a[1]+(d[1]-a[1])*clamp((y-a[0])/(d[0]-a[0]),0,1)}return b[b.length-1][1]}
function outline(ctx){const q=upper.concat(lower.slice(1));ctx.beginPath();q.forEach(([y,w],i)=>i?ctx.lineTo(w,y):ctx.moveTo(w,y));for(let i=q.length-1;i>=0;i--)ctx.lineTo(-q[i][1],q[i][0]);ctx.closePath();ctx.clip()}
function random(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const palette=[
 ['#330515','#67041c','#a8092b','#db0b37','#ff4357','#ff9683','#ffe0ca'],
 ['#542006','#873405','#c76400','#f39b00','#ffca32','#ffec85','#fff9d2'],
 ['#070e37','#0c2061','#0938a0','#1555dc','#378aff','#7ebaff','#d8f3ff'],
 ['#032b26','#044839','#00634b','#00885e','#15bf82','#75e8b0','#e0ffe7']
];
/* 制造期图集：按原设计一次性烘焙，所有实例共用解码对象。 */
const FACETS=(__DSH_ART_PREFIX__ + 'harry-potter/house-gem-hourglasses-2.webp');
let cachedFacetImage=null, facetsReady=null;
function loadFacets(){ if(!facetsReady)facetsReady=new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{cachedFacetImage=i;resolve()};i.onerror=()=>{facetsReady=null;reject(Error('宝石图集解码失败'))};i.src=FACETS});return facetsReady; }
let sharedPositions;
/* 按重力顺序装填，不用矩形遮罩模拟进度。种子稳定，未受影响的石子保持原位。 */
function pack(i,up){
 const rng=random(20011+i*337+(up?781:0)),out=[];
 for(let row=0,y=up?480:BASE-4;y>=(up?TOP+5:526);y-=8.05,row++){
  const half=widthAt(y),count=Math.max(1,Math.round((half*2-2)/11.25)),gap=(half*2-1)/count;
  for(let k=0;k<count;k++){
   const x=(k-(count-1)/2)*gap+(rng()-.5)*Math.min(3.5,half*.24),cy=y+(rng()-.5)*2.7;
   const size=Math.min(half*1.32,9.25+rng()*2.65),type=Math.floor(rng()*8)+(Math.abs(x)>.76*half||rng()<.11?4:0);
   out.push({x,y:cy,r:size,t:type,rank:cy-Math.abs(x)*(up?.19:.32)+rng()*3});
  }
 }
 return out.sort((a,b)=>b.rank-a.rank);
}
function buildLayer(stage,img,handlers){
 const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const atlas=cachedFacetImage,piles=sharedPositions||(sharedPositions=indices.map(i=>[pack(i,true),pack(i,false)])),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 1536 1024');svg.setAttribute('aria-hidden','true');
 const tags=[],ticks=[],buttons=[];
 stage.replaceChildren(img,canvas,svg);
 for(let i=0;i<4;i++){
  const text=document.createElementNS(svg.namespaceURI,'text');text.setAttribute('x',X[i]);text.setAttribute('y','899');text.setAttribute('class','plate');svg.append(text);tags.push(text);
  const dot=document.createElementNS(svg.namespaceURI,'path');dot.setAttribute('class','tick');dot.setAttribute('d',`M${X[i]} 904 l9 7 -9 7 -9 -7 Z`);svg.append(dot);ticks.push(dot);
  const b=document.createElement('button');b.type='button';b.className='tube';b.style.left=(X[i]/1536*100-7.3)+'%';b.dataset.i=i;b.setAttribute('aria-describedby','hint');stage.append(b);buttons.push(b);
 }
 const stamped=new Map();let ro;
 function fit(){const w=Math.max(240,Math.min(1104,Math.round((stage.clientWidth||stage.parentElement?.clientWidth||390)*Math.min(1.75,window.devicePixelRatio||1)))),h=Math.round(w*2/3);if(canvas.width===w&&canvas.height===h)return;canvas.width=w;canvas.height=h;ctx.setTransform(w/1536,0,0,h/1024,0,0);for(const [i,v] of stamped)draw(i,...v)}
 fit();if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(fit);ro.observe(stage)}
 function stone(i,x,y,r,t){ctx.drawImage(atlas,t*64,i*64,64,64,x-r,y-r,2*r,2*r)}
 function pile(i,up,ratio){
  const a=piles[i][up?0:1],k=ratio<=0?0:Math.max(1,Math.round(clamp(ratio,0,1)*a.length));let surface=up?480:BASE-4;
  for(let j=k-1;j>=0;j--){const s=a[j];stone(i,s.x,s.y,s.r,s.t);if(Math.abs(s.x)<13)surface=Math.min(surface,s.y-5)}
  return surface;
 }
 function draw(i,m,flight,time){
  stamped.set(i,[m,flight,time]);const cx=X[i],v=m.scores[i],max=m.limit;ctx.clearRect(cx-91,TOP-2,182,BASE-TOP+5);ctx.save();ctx.translate(cx,0);outline(ctx);
  let used=v,earned=v,visible=v;const moving=[];
  if(flight){
   const {from,to,duration,n}=flight,sgn=Math.sign(to-from),span=duration-720;let release=0,land=0;
   for(let j=0;j<n;j++){
    const f=(time-(n===1?0:j*span/(n-1)))/720;
    if(f>=0)release++;if(f>=1)land++;else if(f>=0)moving.push([j,f]);
   }
   const amount=Math.abs(to-from);const dispatched=from+sgn*Math.round(amount*release/n),settled=from+sgn*Math.round(amount*land/n);
   used=sgn>0?dispatched:settled;earned=sgn>0?settled:dispatched;visible=earned;
  }
  const high=pile(i,true,1-used/max),low=pile(i,false,earned/max);
  if(flight){
   const down=flight.to>flight.from;
   for(const [j,f] of moving){
    const t=down?f:1-f,phase=j*2.41+i*.63;
    const lowY=clamp(low+3,523,BASE-5),highY=clamp(high+4,TOP+4,477);
    const a=t<.46?t/.46:(t-.46)/.54;
    const y=t<.46?highY+(THROAT-highY)*Math.pow(a,1.35):THROAT+(lowY-THROAT)*(.55*a+.45*a*a);
    const w=widthAt(y),dist=Math.abs(y-THROAT),r=Math.min(11.8,4.5+dist*.23),x=Math.sin(phase+t*3)*Math.min(12,Math.max(0,w-r*.8),dist*.15);
    ctx.save();ctx.translate(x,y);ctx.rotate((down?1:-1)*f*3.5+phase);
    stone(i,0,0,r,(j*3+Math.floor(f*4))%8);ctx.restore();
    const flick=.5+.5*Math.sin(f*14+phase);
    if(flick>.45){ctx.save();ctx.translate(x-r*.22,y-r*.26);ctx.fillStyle='rgba(255,251,218,.94)';const z=r*.66*flick;ctx.beginPath();ctx.moveTo(0,-z);ctx.lineTo(1,0);ctx.lineTo(z,.3);ctx.lineTo(1,.8);ctx.lineTo(0,z);ctx.lineTo(-.7,.8);ctx.lineTo(-z,.2);ctx.lineTo(-.8,-.5);ctx.closePath();ctx.fill();ctx.restore()}
   }
  }
  ctx.restore();const str=String(visible);if(tags[i].textContent!==str){tags[i].textContent=str;tags[i].style.fontSize=Math.min(65,332/str.length)+'px'}
 }
 function describe(m,readonly){for(let i=0;i<4;i++){const b=buttons[i];b.setAttribute('aria-pressed',String(m.selected===i));b.setAttribute('aria-label',handlers.name(i));b.style.touchAction=readonly?'auto':'pan-x pinch-zoom';ticks[i].style.display=m.selected===i?'':'none'}}
 function dispose(){ro?.disconnect();stamped.clear();canvas.width=canvas.height=0;stage.replaceChildren()}
 return {draw,describe,dispose};
}
/* 3. 宿主、装配、可访问控件和短时调度。 */
const mounted=new WeakMap();
function mountComponent(root,props={}){
 if(!root||root.nodeType!==1)throw TypeError('请提供宿主元素。');
 mounted.get(root)?.dispose();
 const host=document.createElement('div');host.style.minWidth='0';const dom=host.attachShadow({mode:'open'});dom.append(TEMPLATE.content.cloneNode(true));root.append(host);
 const $=id=>dom.getElementById(id),book=dom.querySelector('.book'),stage=$('stage'),ledger=$('ledger');
 const ab=new AbortController(),listen=(el,type,fn,options={})=>el.addEventListener(type,fn,{...options,signal:ab.signal});
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let settings={mode:'interactive',dark:false,reducedMotion:false,plain:false,skin:{},textures:{}},m=stateOf(parse(EXAMPLE),{}),initial=null;
 let dead=false,layer=null,image=null,activeSrc='',loading=false,pending=null,reader=null,seq=0,waitingSave=false,skipped=false;
 let raf=0,last=null,visible=typeof IntersectionObserver==='undefined',observer=null,drag=null,dirty=false;
 const flights=new Map(),urls=new Set();
 const plain=()=>settings.plain||settings.mode==='plain'||settings.mode==='text';
 const readonly=()=>settings.mode==='readonly'||settings.mode==='read';
 const reduced=()=>plain()||settings.reducedMotion||!!media?.matches;
 const sandbox=()=>settings.mode==='sandbox';
 const standalone=()=>root===DEMO&&sandbox();
 const name=i=>`${m.names[i]}，${GEMS[i]}，积分 ${m.scores[i]}，储备 ${m.limit-m.scores[i]}，上限 ${m.limit}`;
 const buttons=indices.map(i=>{
  const b=document.createElement('button');b.type='button';b.dataset.i=i;b.innerHTML='<span class="gem" aria-hidden="true"></span><span class="label"></span><span class="val"></span><span class="reserve"></span><span class="current">当前选中</span>';b.style.setProperty('--gem',INKS[i]);ledger.append(b);return b;
 });
 function receipt(text,seal='账簿'){$('seal').textContent=seal;$('receipt').textContent=text}
 function notify(entry){if(typeof settings.onStateChange==='function')settings.onStateChange(snapshot(m),{...entry})}
 function syncMarker(){dirty=false;$('marker').value=mark(m);$('error').textContent=''}
 function hint(){ $('hint').textContent=readonly()?'点选查看各院储备与积分':layer&&!plain()?'点选一管 · 下拖加分，上拖扣分 · 键盘 ＋ / −':'选择阵营 · 用下方按钮或键盘 ＋ / − 记分'}
 function refresh(){
  const i=m.selected,v=m.scores[i];$('title').textContent=m.title;$('cap').textContent='上限 '+m.limit+' 分';
  $('chosen').textContent=m.names[i]+' · '+v+' 分';$('controls').hidden=readonly();$('step').max=m.limit;
  if(dom.activeElement!==$('step'))$('step').value=m.step;
  $('minus').disabled=readonly()||v===0;$('plus').disabled=readonly()||v===m.limit;
  $('minus').setAttribute('aria-label',m.names[i]+' 扣除 '+Math.min(m.step,v)+' 分');$('plus').setAttribute('aria-label',m.names[i]+' 增加 '+Math.min(m.step,m.limit-v)+' 分');
  buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(i===k));b.setAttribute('aria-label',name(k));b.children[1].textContent=m.names[k];b.children[2].textContent=m.scores[k];b.children[3].textContent='储备 '+(m.limit-m.scores[k]);b.children[4].hidden=k!==i});
  if(layer)layer.describe(m,readonly());if(!dirty)$('marker').value=mark(m);hint();
 }
 function decorate(){
  book.classList.toggle('night',!!settings.dark||settings.mode==='quiet');book.classList.toggle('stream',settings.mode==='stream');book.classList.toggle('text',!!plain());$('settings').hidden=!sandbox();$('badge').textContent=sandbox()?'独立沙盒 · 四院宝石沙漏':'四院宝石沙漏';
  $('plain').checked=!!plain();$('night').checked=!!settings.dark;$('reduce').checked=!!settings.reducedMotion;
  if(root===DEMO)document.documentElement.classList.toggle('night',!!settings.dark);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null}
 function settle(){stop();flights.clear();if(layer)for(const i of indices)layer.draw(i,m,null,0)}
 function wake(){
  if(dead||!layer||!flights.size||!visible||document.hidden||!host.isConnected){stop();return}
  if(reduced()){settle();return}if(!raf)raf=requestAnimationFrame(frame);
 }
 function frame(t){
  raf=0;if(!layer||dead||document.hidden||!visible||!host.isConnected){last=null;return}
  if(reduced()){settle();return}
  const dt=last===null?0:Math.max(0,t-last);last=t;
  for(const [i,f] of flights){f.age+=dt;if(f.age>=f.duration){flights.delete(i);layer.draw(i,m,null,0)}else layer.draw(i,m,f,f.age)}
  if(flights.size)wake();else last=null;
 }
 function animate(i,from,to){
  if(!layer||from===to)return;
  if(reduced()){flights.delete(i);layer.draw(i,m,null,0);return}
  const n=Math.min(16,Math.abs(to-from)),duration=720+(n-1)*44;
  flights.set(i,{from,to,n,duration,age:0});wake();
 }
 if(typeof IntersectionObserver!=='undefined'){observer=new IntersectionObserver(entries=>{if(dead)return;visible=!!entries[entries.length-1]?.isIntersecting;if(visible&&!plain()&&!image&&!loading&&!skipped)initPicture();wake()},{threshold:0});observer.observe(host)}
 listen(document,'visibilitychange',wake);listen(window,'pagehide',stop);listen(window,'pageshow',wake);
 const motionChange=()=>{if(reduced())settle();else wake()};if(media?.addEventListener)listen(media,'change',motionChange);else media?.addListener?.(motionChange);
 function dropLayer(){stop();flights.clear();drag=null;if(layer)layer.dispose();layer=null;stage.hidden=true;stage.replaceChildren()}
 function pictureStatus(){
  $('empty').hidden=!!layer||!!plain()||loading||!!CABINET_SRC;stage.hidden=!layer||!!plain();$('open').hidden=readonly()||loading;
  $('why').textContent=loading?'正在核对原图尺寸…':readonly()?'未装入原图。以下为实时积分。':'仅使用 1536 × 1024 的原作。选择后即可操作四管，积分不会重置。';
  $('sourceState').textContent=loading?'正在读取原图…':activeSrc?(embedded(activeSrc)?'已装入原作图，可离线导出。':'正在使用同目录原图。'):'尚未装入原图。';
  $('clear').disabled=!activeSrc&&!loading;$('save').disabled=loading||!standalone();$('choose').disabled=loading;$('bind').hidden=!standalone()||!!plain();hint();
 }
 function showPicture(){
  if(plain()||!image){dropLayer();pictureStatus();return}
  if(!layer){layer=buildLayer(stage,image,{name});if(!layer){$('mediaError').textContent='浏览器无法绘制宝石，请使用纯文本模式。'}else{layer.describe(m,readonly());settle()}}
  pictureStatus();
 }
 function cancelInput(){seq++;if(pending){pending.onload=null;pending.onerror=null;pending=null}if(reader){reader.onload=reader.onerror=reader.onabort=null;if(reader.readyState===1)reader.abort();reader=null}loading=false}
 function failure(msg){pending=null;loading=false;waitingSave=false;$('mediaError').textContent=msg;pictureStatus()}
 function loadPicture(src,isLocal=false){
  cancelInput();const id=seq;$('mediaError').textContent='';
  if(!src){dropLayer();image=null;activeSrc='';pictureStatus();return}
  if(!isLocal&&!isBundledImage(src)&&!embedded(src)){failure('只接受原图 PNG 的离线数据，不读取网络地址。');return}
  loading=true;pictureStatus();const img=new Image();pending=img;img.draggable=false;img.alt='古铜与胡桃木四管沙漏原柜';img.width=1536;img.height=1024;
  img.onload=async()=>{try{await loadFacets()}catch(e){if(!dead&&id===seq)failure(e.message);return}
   if(dead||id!==seq)return;img.onload=img.onerror=null;pending=null;
   if(img.naturalWidth!==1536||img.naturalHeight!==1024){failure('尺寸不符。请选用 1536 × 1024 原始 PNG，不要缩放或裁切。');return}
   loading=false;dropLayer();image=img;activeSrc=src;showPicture();
   if(waitingSave){waitingSave=false;download()}
  };
  img.onerror=()=>{if(dead||id!==seq)return;img.onload=img.onerror=null;failure(isLocal?'':'无法解码这张 PNG，请重新选择原图。')};img.src=src;
 }
 function initPicture(){
  const tx=settings.textures||{};
  if(own(tx,'cabinet')&&tx.cabinet){loadPicture(tx.cabinet);return}
  if(CABINET_SRC){loadPicture(CABINET_SRC);return}
  if(location.protocol==='file:'&&standalone()&&!skipped){const url=new URL(FILE,location.href);if(url.protocol==='file:'&&!url.hostname){loadPicture(url.href,true);return}}
  pictureStatus();
 }
 function pick(save=false){waitingSave=save;$('file').value='';$('file').click()}
 listen($('open'),'click',()=>pick());listen($('choose'),'click',()=>pick());listen($('file'),'cancel',()=>{waitingSave=false});
 listen($('clear'),'click',()=>{waitingSave=false;skipped=true;settings.textures={};loadPicture(CABINET_SRC)});
 listen($('file'),'change',()=>{
  const f=$('file').files?.[0];if(!f){waitingSave=false;return}
  if(!/\.png$/i.test(f.name)||f.size>32*1024*1024){failure('请选用未裁切的原作 PNG 文件。');return}
  cancelInput();const id=seq;loading=true;pictureStatus();const r=new FileReader();reader=r;
  r.onerror=()=>{if(id===seq&&!dead){reader=null;failure('未能读取原图，请重试。')}};
  r.onload=()=>{if(id!==seq||dead)return;reader=null;const src='data:image/png;base64,'+String(r.result).split(',')[1];loadPicture(src)};
  r.readAsDataURL(f);
 });
 /* 从原文件字节直接生成 data URI，不经 canvas；只打包本页静态模板与安全转义的剧情数据。 */
 function download(){
  if(!standalone())return;if(!embedded(activeSrc)){pick(true);return}
  const doc=document.documentElement.cloneNode(true);doc.querySelector('#tavern').replaceChildren();doc.removeAttribute('class');
  const script=doc.querySelector('#tavern-runtime'),src=script.textContent;
  const re=/^const\s+CABINET_SRC\s*=\s*'[^']*';/m;
  if(!re.test(src)){failure('未找到原图插口。');return}
  script.textContent=src.replace(re,()=>"const "+"CABINET_SRC = '"+activeSrc+"';");
  const boot={fields:mark(m),state:{selected:m.selected,step:m.step},dark:!!settings.dark,reducedMotion:!!settings.reducedMotion,plain:!!settings.plain};
  doc.querySelector('#tavern-boot').textContent=JSON.stringify(boot).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
  const blob=new Blob(['<!doctype html>\n',doc.outerHTML],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob);urls.add(url);
  const a=document.createElement('a');a.href=url;a.download=OUT;document.body.append(a);a.click();a.remove();
  setTimeout(()=>{if(urls.delete(url))URL.revokeObjectURL(url)},30000);receipt('已生成含原图和当前积分的离线文件。','装订');
 }
 listen($('save'),'click',download);
 function select(i){if(dead||i===m.selected)return;m.selected=i;refresh();receipt(name(i),'选中');notify({type:'select',index:i})}
 function commitStep(){const old=m.step;m.step=clamp(int($('step').value||old,old),1,m.limit);$('step').value=m.step;if(old!==m.step){refresh();notify({type:'step',step:m.step})}}
 function change(i,sign){
  if(dead||readonly())return;
  const before=m.scores[i],after=clamp(before+sign*m.step,0,m.limit),delta=after-before;
  m.selected=i;m.scores[i]=after;refresh();
  if(!delta){receipt(m.names[i]+(sign>0?' 已达上限':' 已为零分')+'，本次变动 0 分。','止账');return}
  const edge=after===0?' · 已归零':after===m.limit?' · 已达上限':'';
  receipt(`${m.names[i]}　${delta>0?'＋':'−'}${Math.abs(delta)} 分　${before} → ${after}${edge}`,delta>0?'入账':'扣回');
  animate(i,before,after);notify({type:'score',index:i,from:before,to:after,delta,requested:sign*m.step});
 }
 listen($('step'),'change',commitStep);listen($('step'),'keydown',e=>{if(e.key==='Enter'){$('step').blur();commitStep()}});
 listen($('minus'),'click',()=>change(m.selected,-1));listen($('plus'),'click',()=>change(m.selected,1));
 function target(e){return e.target.closest?.('button[data-i]')}
 for(const el of [stage,ledger]){
  listen(el,'click',e=>{const b=target(e);if(b)select(+b.dataset.i)});
  listen(el,'keydown',e=>{
   const b=target(e);if(!b||e.ctrlKey||e.metaKey||e.altKey)return;
   const k=e.key,i=+b.dataset.i;
   if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();const j=(i+(k==='ArrowLeft'?3:1))%4;select(j);el.querySelector('button[data-i="'+j+'"]').focus();return}
   if(readonly())return;
   const sign=['+','=','Add','ArrowDown'].includes(k)?1:['-','Subtract','ArrowUp'].includes(k)?-1:0;
   if(sign){e.preventDefault();if(!e.repeat)change(i,sign)}
  });
 }
 listen(stage,'pointerdown',e=>{
  const b=target(e);if(!b||!e.isPrimary||e.button!==0||readonly()||drag)return;
  const i=+b.dataset.i;drag={b,i,id:e.pointerId,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);b.classList.add('drag');select(i);
 });
 function direction(e){if(!drag)return 0;const y=e.clientY-drag.y;return Math.abs(y)>=16&&Math.abs(y)>Math.abs(e.clientX-drag.x)?Math.sign(y):0}
 listen(stage,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const s=direction(e);if(!s){hint();return}const v=m.scores[drag.i],amount=Math.abs(clamp(v+s*m.step,0,m.limit)-v);$('hint').textContent='松开'+(s>0?'加':'扣')+' '+amount+' 分 · 移回原位取消'});
 function endDrag(e,apply){if(!drag||e.pointerId!==drag.id)return;const {i,b}=drag,s=direction(e);drag=null;b.classList.remove('drag');hint();if(apply&&s)change(i,s)}
 listen(stage,'pointerup',e=>endDrag(e,true));listen(stage,'pointercancel',e=>endDrag(e,false));listen(stage,'lostpointercapture',e=>endDrag(e,false));
 function update(patch={}){
  if(dead)return;
  const prev=m,oldPlain=plain(),first=initial===null;
  const opts={...settings,...patch};let f=own(patch,'fields')?parse(patch.fields,m):m;
  if(own(patch,'skin')||own(patch,'fields')){const labels=opts.skin?.labels,list=Array.isArray(labels)?labels:labels?.names;if(list)f={...f,names:four(list).map(n=>clean(n))}}
  const next=stateOf({...f,selected:m.selected,step:m.step},patch.state);
  settings=opts;m=next;decorate();
  const different=prev.limit!==m.limit||!eq(prev.names,m.names)||prev.title!==m.title;
  if(first||own(patch,'textures')){waitingSave=false;if(!first){cancelInput();dropLayer();image=null;activeSrc=''}if(!plain()&&visible)initPicture()}
  if(plain()){if(layer)dropLayer();pictureStatus()}
  else if(oldPlain&&!first&&!own(patch,'textures')){if(!image&&!loading&&visible)initPicture();else showPicture()}
  if(layer){
   if(different||reduced()||first)settle();else for(const i of indices)if(prev.scores[i]!==m.scores[i])animate(i,prev.scores[i],m.scores[i]);
  }
  if(first||different){syncMarker();receipt('已登记四个阵营 · '+m.names[m.selected]+' '+m.scores[m.selected]+' 分。')}
  else if(!eq(prev.scores,m.scores)){
   const diff=indices.filter(i=>prev.scores[i]!==m.scores[i]).map(i=>{const d=m.scores[i]-prev.scores[i];return m.names[i]+' '+(d>0?'＋':'−')+Math.abs(d)+' 分（'+prev.scores[i]+' → '+m.scores[i]+'）'});receipt(diff.join('；'),'调账');
  }
  refresh();pictureStatus();return snapshot(m);
 }
 for(const [id,key] of [['night','dark'],['reduce','reducedMotion'],['plain','plain']])listen($(id),'change',()=>{update({[key]:$(id).checked});notify({type:'preference',key,value:$(id).checked})});
 listen($('marker'),'input',()=>{dirty=true});listen($('sync'),'click',syncMarker);
 listen($('apply'),'click',()=>{try{const next=parse($('marker').value,m);update({fields:next,state:{selected:0}});syncMarker();notify({type:'fields',marker:mark(m)})}catch(e){$('error').textContent=e.message}});
 listen($('reset'),'click',()=>{update({fields:initial.marker,state:initial});settle();syncMarker();receipt('已恢复打开文件时的四院积分。','重置');notify({type:'reset'})});
 function dispose(){if(dead)return;dead=true;ab.abort();observer?.disconnect();media?.removeListener?.(motionChange);cancelInput();dropLayer();image=null;activeSrc='';urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();host.remove();mounted.delete(root);if(root===DEMO)document.documentElement.classList.remove('night')}
 try{update(props);initial=snapshot(m)}catch(e){dispose();throw e}
 const api={update,dispose,getState:()=>snapshot(m)};mounted.set(root,api);return api;
}
paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
