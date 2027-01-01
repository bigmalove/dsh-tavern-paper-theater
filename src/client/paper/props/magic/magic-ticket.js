import { defineMagic } from './mount.js'

export default defineMagic({

}, function mountMagicTicket({paperModule,resource,paperScope,listen,images}) {
(() => {
/* 第一层：物理骨架。单位是印版坐标，不随视口重新排版。切口两侧共用同一条锯齿母线。 */
const W=1000,H=420,cut=754,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const fix=x=>+x.toFixed(2),uri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
function edge(right){
 const random=rnd(902),d=right?1:-1;let p=`M${cut+14*d} 0 Q${cut+14*d} 14 754 14`;
 let y=14;
 function torn(end){while(y<end-2){y+=1.3+random()*1.8;p+=`L${fix(cut+(random()-.5)*5.8)} ${fix(y)}`}p+=`L754 ${end}`;y=end}
 for(let i=0;i<16;i++){let c=30+i*24;torn(c-5.6);p+=`a5.6 5.6 0 0 ${right?1:0} 0 11.2`;y=c+5.6}
 torn(406);return p+`Q${cut+14*d} 406 ${cut+14*d} 420`;
}
const leftEdge=edge(false),rightEdge=edge(true);
const L=leftEdge+'H15Q15 405 0 405V231a21 21 0 0 0 0-42V15Q15 15 15 0Z',R=rightEdge+'H985Q985 405 1000 405V231a21 21 0 0 1 0-42V15Q985 15 985 0Z';
// 打孔从面纸和纸芯同时扣除，没有用桌面色假装孔洞。
function mask(x,w,path){return `url("${uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} 0 ${w} 420" preserveAspectRatio="none"><path fill-rule="evenodd" d="${path}"/></svg>`)}")`}
const dies=[mask(0,760,L),mask(748,37,R),mask(784,216,R),mask(0,760,L+' M653 350a21 21 0 1 1-42 0a21 21 0 1 1 42 0Z')];
const css=`:host{display:block;min-width:0;line-height:1.5;font-family:system-ui,sans-serif}*{box-sizing:border-box}button{font:inherit;cursor:pointer;color:inherit;touch-action:pan-y}button:focus-visible,section[tabindex]:focus-visible{outline:2px solid var(--ui);outline-offset:3px}button:disabled{cursor:default} [hidden]{display:none!important}.unit{--ui:#5b311e;--fill:#fff9e8;--rim:#b7965b;--dim:#655346;--focus:#ff922b;touch-action:pan-y;color:var(--ui);font-size:14px;overflow-wrap:anywhere}.night{--ui:#f7dfae;--rim:#b0945f;--fill:#142e30;--dim:#e1d6bf}.table{width:100%;position:relative;padding:4% 0 8%;overflow:hidden;isolation:isolate;user-select:none;-webkit-user-select:none}.sheet{position:relative;width:91%;aspect-ratio:1000/420;margin-left:3%;container-type:inline-size}.body,.stub,.piece,.plate,.coat,.hit,.press,.shade,.sill,.stamp,.curl,.fold{position:absolute;top:0;left:0;height:100%;pointer-events:none}.body{width:76%}.stub{left:74.8%;width:25.2%;transform-origin:2.38% 97%;transform-style:preserve-3d}.piece{width:100%}.fold{width:14.68254%;transform-origin:16.216% 50%}.curl{left:14.285714%;width:85.714286%;transform-origin:0 50%}.piece:before,.piece:after{content:'';position:absolute;inset:0;-webkit-mask:var(--die) center/100% 100% no-repeat;mask:var(--die) center/100% 100% no-repeat;background:var(--core);transform:translateY(.72cqw)}.piece:after{background:var(--lip);transform:translateY(.38cqw)}.coat{width:100%;overflow:hidden;z-index:1;-webkit-mask:var(--die) center/100% 100% no-repeat;mask:var(--die) center/100% 100% no-repeat}.plate{background-size:100% 100%;background-repeat:no-repeat}.plate>svg,.stamp svg,.press svg{display:block;width:100%;height:100%;position:absolute;inset:0}.foil{position:absolute;background:center/cover no-repeat}.paper{inset:0;opacity:.2}.panorama{left:3.7%;width:68%;top:50%;height:22%;opacity:.8}.counterfoil{left:78.4%;width:19%;top:7%;height:86%;opacity:.28}.shade{width:100%;background:linear-gradient(99deg,#1e0c00a1,transparent 16%,#ffedbd80 36%,#fff8e800 70%,#200e004f);opacity:0;z-index:2}.sill{width:99%;left:.5%;height:95%;top:6%;background:#0d0701aa;box-shadow:0 .7cqw 1.8cqw .2cqw #10080087;border-radius:5%;z-index:-1}.body>.sill{background:none;box-shadow:0 .8cqw 1.7cqw #100800a1;left:2.9%;width:94%}.hit{border:0;margin:0;background:transparent;padding:0;pointer-events:auto;z-index:5;-webkit-tap-highlight-color:transparent}.rip{width:25.2%;left:74.8%;cursor:grab;touch-action:none}.rip:active{cursor:grabbing}.drill{width:13%;height:28%;top:69.3%;left:56.7%;border-radius:50%}.hit:focus-visible{outline:2px dashed var(--focus);outline-offset:0}.press{width:12%;height:28.5714%;left:57.2%;top:69.04762%;z-index:7;transform-origin:center;opacity:0}.stamp{width:100%;z-index:3}.live .stub,.live .curl,.live .fold,.live .press,.live .shade{will-change:transform,opacity}.controls{display:flex;justify-content:center;gap:9px;flex-wrap:wrap;align-items:center;padding:4px 10px}.controls button{border:1px solid var(--rim);border-radius:100px;font-size:14px;font-weight:550;letter-spacing:.06em;background:var(--fill);color:var(--ui);padding:10px 19px;min-height:44px;display:inline-flex;align-items:center;gap:7px;justify-content:center;max-width:100%;box-shadow:0 2px 5px #13090016}.controls button:first-of-type{background:linear-gradient(120deg,#eed499,#f8e5b9 40%,#dfbd7a);color:#3c2a12;border-color:#ffda8b}.controls button:hover{border-color:currentColor}.controls svg{width:18px;height:18px;flex:none}.status{font-size:13px;min-height:22px;text-align:center;margin:0 6px 8px;color:var(--dim)}.status:empty{display:none}.details,.simple{max-height:265px;overflow:auto;overscroll-behavior:contain;text-align:left;background:var(--fill);color:var(--ui);border:1px solid var(--rim);padding:13px 16px;margin:14px 5% 4px;border-radius:9px;user-select:text}.simple{margin:10px 5%}.details h3,.simple h3{margin:0 0 10px;white-space:pre-wrap;font:600 17px Georgia,serif}.details dl,.simple dl{margin:0;display:grid;grid-template-columns:minmax(0,28%) minmax(0,1fr);gap:8px 12px}.details dt,.simple dt{color:var(--dim)}dd{margin:0;white-space:pre-wrap;word-break:normal}.quiet .controls button{box-shadow:none;min-height:40px;padding:7px 14px}.stream .table{padding:2% 0 7%}.stream .controls button{padding:7px 16px;min-height:40px}.sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}`;
function shell(s){
 function part(i,x,w,cls){return `<div class="piece ${cls}" style='--die:${dies[i]}'><div class="coat"><div class="plate" style="width:${100000/w}%;left:${-100*x/w}%"></div>${i?'<div class="shade"></div>':'<div class="stamp" hidden></div>'}</div></div>`}
 return `<div class="table"><div class="sheet"><div class="body"><div class="sill"></div>${part(0,0,760,'main')}</div><div class="stub"><div class="sill"></div>${part(1,748,37,'fold')}${part(2,784,216,'curl')}</div><button type="button" class="hit rip"></button><button type="button" class="hit drill"></button><div class="press" hidden>${pressArt}</div></div></div>`;
}
const pressArt=`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="brass" x2="1" y2=".35"><stop stop-color="#4b3423"/><stop offset=".24" stop-color="#f8dda0"/><stop offset=".42" stop-color="#906439"/><stop offset=".84" stop-color="#e6b362"/><stop offset="1" stop-color="#402510"/></linearGradient><radialGradient id="knob" cx=".3" cy=".24" r=".74"><stop stop-color="#c07849"/><stop offset=".2" stop-color="#723b24"/><stop offset=".72" stop-color="#381c15"/><stop offset="1" stop-color="#150d0b"/></radialGradient></defs><ellipse cx="63" cy="67" rx="50" ry="48" fill="#26130470"/><g stroke="#4f3219" fill="url(#brass)"><circle cx="60" cy="60" r="48"/><circle cx="60" cy="56" r="47"/><circle cx="60" cy="56" r="42" stroke-width="3"/><path d="M31 55Q42 40 31 28H89Q78 40 89 55Q60 78 31 55Z"/><circle cx="60" cy="36" r="34" fill="url(#knob)"/><circle cx="60" cy="34" r="13"/><path d="M60 23l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#663914"/></g></svg>`;
// 局部铰接：拉力先使纸脊卷曲，再让裂口由上而下张开。主体从不参与变换。
function pose(v,t,still){
 const k=Math.sin(Math.PI*t),bend=still?0:k,open=t*t;
 v.stub.style.transform=`translate3d(${11.5*open}%,${5*open-1.4*bend}%,0) rotate(${2.35*open+7*bend*t}deg) skewX(${-1.7*bend}deg) scaleX(${1+.018*bend})`;
 const a=32*bend*Math.PI/180,off=30*(Math.cos(a)-1)/216*100;
 v.fold.style.transform=`rotateY(${-32*bend}deg)`;
 v.curl.style.transform=`translate3d(${off}%,0,${3*Math.sin(a)}cqw) rotateY(${18*bend}deg)`;
 v.shades.forEach(x=>x.style.opacity=String(.75*bend));
}
/* 第二层：SurfaceSkin。一次合成一张静态雕版，各裁片在同一坐标下取样。无噪声滤镜或逐像素循环。 */
const SurfaceSkin={
 vellum:['酒红 · 棉浆羊皮纸','#f5e7bf','#d4ad70','#702528','#371b15','#8d562c','#ffea98','#ad7330','#ae3830','rail'],
 indigo:['靛蓝 · 银线布纹纸','#263858','#0b1529','#0d172e','#f3e6bf','#92b7bf','#fff3be','#a18355','#ffbe81','bus'],
 astral:['星云 · 冷箔珠光纸','#dae7ee','#88b7c7','#163447','#132e46','#38647d','#fffbdc','#a06e3d','#943b37','orbit'],
 jade:['翡翠 · 竹纤维水印纸','#e5e6ba','#a5b690','#184b40','#15362b','#53714d','#ffe7a1','#a87534','#9c4334','sea']
};
const emblems={compass:'罗盘',star:'星芒',anchor:'船锚',wing:'羽翼',crown:'王冠',seal:'印玺',gear:'齿轮',crest:'盾徽',none:'无'};
const cache=new Map(),textures=new Map();let active=0;
const path=(d,col,w=1,o=1)=>`<path fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}" d="${d}"/>`,solid=(d,col,o=1)=>`<path fill="${col}" opacity="${o}" d="${d}"/>`,circ=(x,y,r,c,w=1,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`,repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),group=(tr,s)=>`<g transform="${tr}">${s}</g>`;
function star(x,y,r,c){return solid(`M${x} ${y-r}l${r*.22} ${r*.78} ${r*.78} ${r*.22}-${r*.78} ${r*.22}-${r*.22} ${r*.78}-${r*.22}-${r*.78}-${r*.78}-${r*.22} ${r*.78}-${r*.22}Z`,c)}
const gold='url(#foil)',paper='url(#stock)';
function box(x,y,w,h,r,c,b=1,fill='none'){return `<path d="M${x+r} ${y}h${w-2*r}q0 ${r} ${r} ${r}v${h-2*r}q-${r} 0-${r} ${r}h-${w-2*r}q0-${r}-${r}-${r}v-${h-2*r}q${r} 0 ${r}-${r}Z" stroke="${c}" stroke-width="${b}" fill="${fill}"/>`}
function panorama(type,p,ink,line,band,hi,r){
 let s='',night=type==='bus',space=type==='orbit',sea=type==='sea',sun=space?495:sea?290:night?570:167;
 const sky=night?hi:line;
 s+=repeat(60,i=>path(`M36 ${210+i*1.58}H718`,sky,.54,.13+i*.004));
 s+=group(`translate(${sun} 251)`,repeat(65,i=>group(`rotate(${i*2.8-90})`,path(`M0-25V-${32+r()*64}`,sky,i%4?.65:1.3,.51)))+`<circle r="22" fill="${night?hi:p}" stroke="${sky}" stroke-width="1.4"/>`+circ(0,0,19,sky,.8));
 if(space)s+=group('translate(495 251) rotate(-19)',`<ellipse rx="65" ry="9" fill="none" stroke="${line}" stroke-width="3"/><ellipse rx="71" ry="12" fill="none" stroke="${line}"/>`+path('M-18 -10Q0-14 18-10M-21-4Q0-8 21-4M-19 10Q0 7 18 10',ink,1.4));
 s+=repeat(24,i=>star(fix(45+r()*663),fix(212+r()*40),1+r()*3,sky));
 for(let j=0;j<3;j++){
 let points=[],hatch='',y0=space?277:sea?264:245;
 for(let x=30;x<=740;x+=6){let y=fix(y0+j*14+9*Math.sin(x*.042+3*j)+5*Math.sin(x*.113+j)+r()*5);points.push(`${x} ${y}`);hatch+=`M${x} ${y}l-9 ${7+r()*15}m12-${6+r()*7}l-4 6`}
 let d='M'+points.join('L');s+=solid(d+'V305H30Z',line,.09+.09*j)+path(d,sky,1.15,.82)+path(hatch,sky,.85,.55)
 }
 if(sea){s+=solid('M30 276H722V307H30Z',p)+repeat(20,i=>path(`M36 ${276+i*1.6}q10 -3 20 0t20 0`+'t20 0'.repeat(34),line,.83));s+=solid('M310 271H436L418 283H330ZM369 215V265H327Q355 250 369 215M374 219L418 264H374Z',band)+path('M371 210V272M335 259L366 229M377 228L401 258M332 277H421',hi,2)}
 else if(space){s+=path('M34 301Q248 247 526 279T738 239M32 289Q248 235 526 267T738 227',line,1.25);s+=group('translate(314 248) rotate(-10)',solid('M-76 5L-5 -5L-35 -27L-5 -24L29 -10Q65 -8 78 2L28 10L-12 29L-36 28L-12 10Z',band)+path('M-77 5L60 2M35 -5L51 -2M-36 -2L-131 -2M-23 11L-164 11',hi,2))}
 else {
 const shadow=night?'#080d1e':ink;
 let bridge='M30 267H730V309H30Z';for(let i=0;i<14;i++){let x=35+i*51;bridge+=`M${x} 311v-17a20 20 0 0 1 40 0v17Z`}
 s+=`<path d="${bridge}" fill-rule="evenodd" fill="${shadow}"/>`+path('M30 270H730M30 265H730',night?line:p,1.2);
 s+=repeat(14,i=>group(`translate(${35+i*51} 294)`,path('M-3 13V0a23 23 0 0 1 46 0v13M44 0H47M44 4H47M44 8H47',p,1,.76)));
 if(night){s+=solid('M310 260V231Q311 223 321 223H414Q423 223 424 232L429 260Z',shadow)+repeat(2,j=>repeat(9,i=>solid(`M${316+i*12} ${228+15*j}h9v9h-9z`,hi,.5+r()*.5)))+path('M313 240H424M309 257H429',line,2)+solid('M427 254L520 238V265Z',hi,.24)+repeat(2,i=>`<circle cx="${331+i*77}" cy="261" r="6" fill="${shadow}" stroke="${line}"/>`)}
 else {s+=repeat(3,i=>group(`translate(${179+i*69} 245)`,solid('M0 0H65V17H0Z M-2-3H67V0H-2Z',shadow)+repeat(7,j=>solid(`M${4+j*8.5} 3h5.5v7h-5.5z`,p))+path('M0 14H65',p,.9)));
 s+=solid('M385 262V236H413V243H423V238H431V243H445V233L441 226H458L454 233V244Q466 247 463 257L474 264H391ZM380 233H416V236H380Z',shadow)+solid('M391 240h7v10h-7ZM401 240h7v10h-7Z',p)+path('M416 247H457M416 251H457M386 257H465',p,1)+repeat(4,i=>`<circle cx="${398+i*18}" cy="260" r="7" fill="${shadow}" stroke="${p}" stroke-width="1.3"/>`)+path('M398 260L453 261',p,1.4);
 s+=repeat(7,i=>path(`M450 ${225-i*.55}C435 ${216-i} 421 ${230-i*2} 406 ${222-i}S372 ${229-i*2} 357 ${222-i}S302 ${224-i} ${249-i*14} ${216+i}`,line,1,.66))}
 for(let j=0;j<2;j++)s+=repeat(25,i=>{let x=j?719-r()*135:35+r()*116,h=16+r()*64;return group(`translate(${x} 306) scale(${h/65})`,solid('M0-65L-7-44L-3-46L-12-29L-7-32L-17-9L-11-12L-21 0H21L11-12L17-9L7-32L12-29L3-46L7-44Z',shadow)+path('M0-53V0M0-33L-6-29M0-19L9-12',p,.95,.6))});
 }
 return `<g clip-path="url(#view)">${s}</g>`;
}
function engraving(key){
 if(cache.has(key))return cache.get(key);
 const [,p,b,band,ink,line,hi,lo,red,type]=SurfaceSkin[key],r=rnd(24378+key.charCodeAt(0)*971),dark=type==='bus';
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="672" viewBox="0 0 1000 420"><defs><linearGradient id="stock" x1="0" y1="0" x2=".82" y2="1"><stop stop-color="${b}"/><stop offset=".13" stop-color="${p}"/><stop offset=".53" stop-color="${p}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="foil" x2=".83" y2=".47">${[lo,hi,lo,hi,hi,lo,hi].map((c,i)=>`<stop offset="${i/6}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="crease"><stop stop-color="${ink}" stop-opacity="0"/><stop offset=".48" stop-color="#392514" stop-opacity=".1"/><stop offset=".51" stop-color="#fff9e1" stop-opacity=".34"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></linearGradient><clipPath id="view"><path d="M37 210H717V303H37Z"/></clipPath></defs><rect width="1000" height="420" fill="${paper}"/>`;
 // 四类纸基分别使用水波暗纹、交织布线、折光菱面、竹帘抄纸纹。
 if(type==='rail')s+=repeat(56,i=>path(`M15 ${i*8}q22 -8 44 0`+'t44 0'.repeat(22),line,.7,.11));
 if(dark)s+=repeat(142,i=>path(`M0 ${i*3}h1000M${i*7} 0v420`,line,.78,.13));
 if(type==='orbit')s+=repeat(25,i=>group(`translate(${i*48-72} 0)`,solid('M0 0L-135 420L47 0L-90 420Z',i%2?'#fdf5cf':'#8973db',.12)+path('M0 0L-135 420M0 420L149 0',line,.7,.2)));
 if(type==='sea')s+=repeat(232,i=>path(`M${i*4.4} 0l-2 420`,line,i%9?.8:2,.15))+repeat(9,i=>path(`M0 ${i*53}h1000`,line,1.5,.19));
 // 细密套色边框、珠边、双翼卷草和烫印头牌。
 s+=box(10,10,728,400,19,line,1.4)+box(14,14,720,392,17,ink,2.3)+box(20,20,708,380,14,gold,5)+box(26,26,696,368,14,ink,1.45);
 s+=repeat(86,i=>path(`M${36+8*i} 17l3 6M${36+8*i} 397l3 6`,ink,.9,.85));
 s+=box(35,34,684,70,14,ink,2,band)+box(40,39,674,60,11,gold,1.7);
 const scroll=path('M0 0Q12-32 42-13C56-3 28 8 28-8C28-16 42-13 38-7M0 0Q35 20 70-2T103-5M46-4Q53-21 82-16M46 4Q53 21 82 16',gold,1.9)+solid('M10-5Q12-23 34-18Q18-17 10-5M52-8Q70-26 93-16Q74-17 52-8M15 4Q31 20 53 9Q28 14 15 4',gold)+star(8,0,11,hi)+star(104,0,6,hi);
 s+=group('translate(54 69)',scroll)+group('translate(700 69) scale(-1 1)',scroll);
 s+=path('M51 129H123M250 129H320M433 129H505M632 129H703M36 205H718M36 308H718M357 318V382M544 318V382',line,1.4)+path('M38 208H716M38 305H716',ink,1.1);
 s+=repeat(2,j=>group(`translate(${j?569:186} 129)`,star(-64,0,4,red)+star(64,0,4,red)));
 s+=path('M332 172H421M336 167H397M336 177H397M406 162L422 172L406 182',red,2.3)+star(377,172,11,red);
 s+=panorama(type,p,ink,line,band,hi,r);
 s+=group('translate(632 350)',circ(0,0,32,red,1.6)+circ(0,0,28,line,1)+circ(0,0,23,red,1.8)+repeat(32,i=>group(`rotate(${i*11.25})`,path('M0 29v3',red,1.6)))+star(0,0,15,red)+star(-45,0,8,line)+star(45,0,8,line)+path('M-78 0H-55M55 0H78',line,1.3));
 s+=box(774,12,214,396,18,ink,2)+box(779,17,204,386,18,gold,4,band)+box(787,25,188,370,12,gold,1.3)+box(793,31,176,358,9,lo,1);
 s+=repeat(60,i=>path(`M782 ${32+i*6}h4M976 ${32+i*6}h4`,lo,.9));
 // 玑镂花盘：非位图缩放，徽章另在印字层套准。
 let coin=repeat(36,i=>group(`rotate(${i*10})`,path('M0-43Q-32-81 0-87Q32-81 0-43Z',gold,1.13,.9)))+circ(0,0,71,gold,2)+circ(0,0,66,hi,1)+circ(0,0,53,gold,2.4)+circ(0,0,49,hi,1)+repeat(48,i=>group(`rotate(${i*7.5})`,path(`M0-55v-${i%4?5:10}`,hi,i%4?1.1:2.8)));
 s+=group('translate(881 190)',coin)+path('M805 83H957M805 296H957M805 350H957',gold,2)+repeat(2,j=>group(`translate(881 ${j?296:83})`,star(0,0,10,hi)+star(-59,0,5,hi)+star(59,0,5,hi)));
 s+=repeat(44,i=>path(`M${808+i*3.35} 363v14`,gold,.5+r()*2.1));
 s+=path(leftEdge,line,2.1,.76)+path(rightEdge,line,2.1,.76)+path('M743 23V397M765 23V397',line,.9,.6);
 // 同一印版中铺设有方向差异的细纤维、毛点及折光，不在交互帧里生成。
 for(let k=0;k<5;k++){let d='';for(let i=0;i<740;i++){let x=fix(r()*1000),y=fix(r()*420),a=r()*6.28,l=k<2?.85+r():2+r()*7;d+=`M${x} ${y}q${fix(Math.cos(a)*l*.6)} ${fix(Math.sin(a)*l*.6+.8)} ${fix(Math.cos(a)*l)} ${fix(Math.sin(a)*l)}`}s+=path(d,k%2?'#fff9d5':'#301603',k<2?1.35:.64,k<2?.23:.16)}
 s+='<path fill="url(#crease)" d="M459 0h22l-7 420h-29Z"/><path fill="url(#crease)" opacity=".6" d="M706 0h12l6 420h-12Z"/></svg>';
 const url=uri(s);cache.set(key,url);return url;
}
// 可选纹理共用引用计数；任一时刻至多三个源占用解码槽。离开页面层时解除引用并清理 URL。
const supported=/^image\/(png|jpeg|webp)$/i;
function acquire(src,put,fail){
 if(!src)return ()=>{};
 const file=src instanceof Blob;
 if(!(file?supported.test(src.type)&&src.size<=8388608:typeof src==='string'&&src.length<11200000&&/^data:image\/(png|jpeg|webp);base64,[a-z\d+/=]+$/i.test(src))){fail('仅支持小于 8 MiB 的 PNG、JPEG 或 WebP');return ()=>{}}
 let rec=textures.get(src);
 if(!rec){
  if(textures.size>=3){fail('三个共享解码槽均已占用');return ()=>{}}
  rec={users:new Map(),url:null,img:new Image(),raw:file?URL.createObjectURL(src):src};textures.set(src,rec);
  const image=rec.img;
  function releaseRaw(){if(rec.raw&&file)URL.revokeObjectURL(rec.raw);rec.raw=null;image.onload=image.onerror=null;image.removeAttribute('src');rec.img=null}
  rec.stop=releaseRaw;
  const error=()=>{releaseRaw();rec.error=true;rec.users.forEach(f=>f('纹理解码失败或像素过大'))};
  image.onload=()=>{
   if(!rec.users.size)return;
   const w=image.naturalWidth,h=image.naturalHeight;if(!w||!h||w*h>24000000){error();return}
   const ratio=Math.min(1,680*Math.min(2,window.devicePixelRatio||1)/Math.max(w,h)),c=document.createElement('canvas');
   try{c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));c.getContext('2d').drawImage(image,0,0,c.width,c.height);rec.url=c.toDataURL('image/png');releaseRaw();rec.users.forEach((_,f)=>f(rec.url))}catch(e){error()}finally{c.width=c.height=0}
  };image.onerror=error;image.src=rec.raw;
 }
 rec.users.set(put,fail);if(rec.url)put(rec.url);else if(rec.error)fail('纹理不可用');
 return ()=>{rec.users.delete(put);if(!rec.users.size){rec.stop();rec.url=null;textures.delete(src)}};
}
/* 第三层：LLM 字段和印字。只把转义后的字符串写进文本节点，样式和徽章查白名单。 */
const labels={heading:'旅 程 通 行 券',from:'出发',to:'目的地',service:'班次 / 日期',number:'编号',stub:'乘 客 存 根',tear:'撕下票根',punch:'打孔验票',open:'查看旅程',close:'收起旅程',done:'旅程已解锁',read:'已读'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const clean=v=>String(v??'').trim(),keys=['from','to','service','number'],own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function parse(raw){
 const a=clean(raw).replace(/^[【\[［]/,'').replace(/[】\]］]$/,'').split(/[|｜]/).map(clean),trigger=a.shift(),opts={},arr=[];
 for(const item of a){let m=/^(风格|徽章|抬头|style|badge|heading)\s*[=＝]\s*(.*)$/is.exec(item);if(m)opts[({'风格':'style','徽章':'badge','抬头':'heading'})[m[1]]||m[1].toLowerCase()]=m[2].trim();else arr.push(item)}
 return {trigger,arr,opts};
}
function model(props){
 const f=props.fields??[],{arr,opts}=typeof f==='string'?parse(f):{arr:Array.isArray(f)?f:[f.from??f.departure,f.to??f.destination,f.service??f.date??f.trip,f.number??f.serial??f.id],opts:{}},skin=typeof props.skin==='string'?{style:props.skin}:props.skin||{};
 // 宿主规范字段优先；空值回退到旧别名和故事标记，共用原有中文名称匹配。
 const key=(clean(skin.preset)||clean(skin.style??skin.id??skin.name??opts.style)).toLowerCase(),symbol=(clean(skin.emblem)||clean(skin.badge??opts.badge)).toLowerCase(),style=own(SurfaceSkin,key)?key:Object.keys(SurfaceSkin).find(k=>key&&SurfaceSkin[k][0].includes(key))||'vellum';
 const badge=own(emblems,symbol)?symbol:Object.keys(emblems).find(k=>emblems[k]===symbol)||'compass',l={...labels};if(opts.heading)l.heading=opts.heading;for(const k of Object.keys(labels))if(skin.labels&&own(skin.labels,k))l[k]=clean(skin.labels[k]);
 return {fields:keys.map((k,i)=>clean(arr[i])||'—'),style,badge,l};
}
function symbol(b,c){
 const paint=d=>solid(d,c),stroke=d=>path(d,c,3);
 switch(b){
 case 'none':return '';
 case 'compass':return circ(0,0,28,c,1.6)+repeat(8,i=>group(`rotate(${i*45}) scale(${i%2?.65:1})`,paint('M0-45L0 0L-8-9Z')+path('M0-45L8-9L0 0Z',c,1.6)))+circ(0,0,6,c,3);
 case 'star':return repeat(5,i=>group(`rotate(${i*72})`,paint('M0-43L10-14L0 0L-10-14Z')+path('M0-39V-6', '#855729',1.5)));
 case 'anchor':return circ(0,-30,8,c,5)+path('M0-21V35M-21-15H21M-32 3Q-28 24 0 35Q28 24 32 3',c,6)+paint('M-34-6L-41 13L-21 9ZM34-6L41 13L21 9Z');
 case 'wing':return repeat(5,i=>group(`translate(${i*4} ${i*7}) scale(${1-i*.12})`,paint('M-34-3Q-38-18-23-19Q7-18 36-35Q29-18 1-14L-19-11Z')))+stroke('M-32 29Q-15 4 13-9');
 case 'crown':return paint('M-37-17L-18-3L0-30L18-3L37-17L27 16H-27Z')+stroke('M-26 23H26')+star(0,-35,6,c);
 case 'seal':return circ(0,0,32,c,4)+repeat(12,i=>group(`rotate(${i*30})`,star(0,-36,6,c)))+stroke('M-17 0L-5 13L19-14');
 case 'gear':return repeat(12,i=>group(`rotate(${i*30})`,paint('M-5-38H5L7-24H-7Z')))+circ(0,0,24,c,10)+circ(0,0,10,c,4);
 case 'crest':return stroke('M-30-24L0-34L30-24V-3Q29 19 0 37Q-29 19-30-3Z')+paint('M0-28L-24-19V-3H0V29Q22 11 24-3H0Z');
 }
}
const svg=s=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
const word=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'word'}):null,grapheme=word?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
function print(m){
 const [,p,b,band,ink,line,hi,lo,red]=SurfaceSkin[m.style],{fields:f,l}=m;
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),font='Georgia,"Songti SC","Noto Serif CJK SC",SimSun,serif';
 // 先以真实字体测宽，保持英文单词完整；超宽连续串按字素边界省略，原文保留在可滚动的旅程记录。
 function text(v,x,y,w,max,min,rows,col,weight=600,face=font){
  const raw=String(v).replace(/\s+/gu,' ').trim(),sample=raw.slice(0,240),tokens=word?Array.from(word.segment(sample),z=>z.segment):sample.match(/[\p{Script=Han}]|[a-zA-Z0-9]+|./gu)||[];
  const width=t=>ctx.measureText(t).width;let lines=[],n=max;
  for(;n>=min;n--){ctx.font=`${weight} ${n}px ${face}`;lines=[''];for(let token of tokens){let j=lines.length-1,t=lines[j]+token;if(width(t)<=w)lines[j]=t;else if(lines[j])lines.push(token.trimStart());else lines[j]=token;if(lines.length>rows)break}
   if(lines.length<=rows&&lines.every(t=>width(t)<=w)||n===min)break;
  }
  const more=lines.length>rows||raw.length>sample.length;lines=lines.slice(0,rows);
  return lines.map((t,i)=>{t=t.trim();if(width(t)>w||(more&&i===rows-1)){let a=grapheme?Array.from(grapheme.segment(t),z=>z.segment):Array.from(t);while(a.length&&width(a.join('')+'…')>w)a.pop();t=a.join('')+'…'}
   let yy=y+(i-(lines.length-1)/2)*n*1.07+n*.34;
   const node=(dy,color,opacity)=>`<text x="${x}" y="${yy+dy}" text-anchor="middle" style="font:${weight} ${n}px ${face}" fill="${color}" opacity="${opacity}">${esc(t)}</text>`;
   return node(1.35,col===hi?'#1c100c':'#fff4d3',.43)+node(0,col,1)
  }).join('')
 }
 // SVG 的 style 使用单引号包住含引号的字体名。
 let body=text(l.heading,377,68,414,36,19,1,hi)+text(l.from,186,128,106,19,12,1,ink)+text(l.to,569,128,106,19,12,1,ink);
 body+=text(f[0],186,171,273,43,21,1,ink)+text(f[1],569,171,273,43,21,1,ink);
 // 长地名允许两行，行高固定在站名区内。
 function place(v,x){const one=text(v,x,171,273,43,26,1,ink);return one.includes('…')?text(v,x,171,273,25,20,2,ink):one}
 body=text(l.heading,377,68,414,36,19,1,hi)+text(l.from,186,128,106,19,12,1,ink)+text(l.to,569,128,106,19,12,1,ink)+place(f[0],186)+place(f[1],569);
 body+=text(l.service,199,328,286,18,12,1,ink)+text(l.number,451,328,159,18,12,1,ink)+text(f[2],199,362,291,24,16,2,ink)+text(f[3],451,361,161,24,15,1,red,700,'monospace');
 const stub=text(l.stub,881,56,164,21,13,1,hi)+text(f[3],881,324,160,24,15,1,hi,700,'monospace')+group('translate(881 190)',symbol(m.badge,hi));
 c.width=c.height=0;
 const safe=s=>s.replaceAll('"Songti SC"',"'Songti SC'").replaceAll('"Noto Serif CJK SC"',"'Noto Serif CJK SC'");
 return [svg(safe(body)),svg(safe(stub))];
}
function applySkin(v,m,sources){
 const [,paperColor,b,band,ink,line,hi,lo,red]=SurfaceSkin[m.style];v.sheet.style.setProperty('--core',lo);v.sheet.style.setProperty('--lip',paperColor);
 const art=engraving(m.style),[body,stub]=print(m),layers={paper:[],panorama:[],stub:[]};
 v.plates.forEach((p,i)=>{p.style.backgroundImage=`url("${art}")`;const slot=(k,cls)=>{if(!sources[k])return;const a=document.createElement('div');a.className='foil '+cls;layers[k].push(a);p.append(a)};slot('paper','paper');if(!i)slot('panorama','panorama');if(i===2)slot('stub','counterfoil');if(i!==1)p.insertAdjacentHTML('beforeend',i?stub:body)});
 v.stamp.innerHTML=svg(circ(632,350,21.9,'#351703',1.6)+path('M612 353a20 20 0 0 0 40 0',hi,2.9)+circ(632,350,35,red,2.6,.74)+repeat(9,i=>group(`translate(632 350) rotate(${i*40+13})`,path('M0 22v3',hi,1.6))));
 return Object.keys(layers).map(k=>acquire(sources[k],u=>layers[k].forEach(a=>a.style.backgroundImage=`url("${u}")`),msg=>{v.error.textContent=msg}));
}
/* 组装与事件边界。静止时不排帧；更新、失焦、离屏、隐藏和销毁都能终止动作。 */
const icons=[`<path d="M3 5h8l-2 4 3 3-3 4 1 3H3ZM16 5h5v14h-7l-1-3 3-4-3-3z"/>`,`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>`];
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${icons[i]}</svg>`;
function notify(props,s){
 if(props._test)return;
 const b=paperModule.bridge,fn=props.onStateChange;
 try{if(typeof fn==='function')fn(s)}catch(e){console.error(e)}
 try{if(!b||b===fn)return;if(typeof b==='function')b(s);else if(typeof b.onStateChange==='function'){if(b.onStateChange!==fn)b.onStateChange(s)}else if(typeof b.emit==='function')b.emit('paper:state',s);else if(typeof b.postMessage==='function')b.postMessage({type:'paper:state',state:s})}catch(e){console.error(e)}
}
function mountComponent(root,initial={}){
 if(!root||root.nodeType!==1)throw TypeError('需要容器元素');
 let props={},m,v,done='',expanded=false,restored=false,dead=false,shown=true,raf=0,version=0,drag=null,step=0,busy=false,unload=[],events=null;
 const host=document.createElement('div'),shadow=host.attachShadow({mode:'open'}),q=s=>shadow.querySelector(s),all=s=>Array.from(shadow.querySelectorAll(s)),media=window.matchMedia('(prefers-reduced-motion: reduce)');root.append(host);active++;
 const still=()=>props.plain||props.reducedMotion||media.matches||props.mode==='quiet';
 function ungrab(){if(!drag)return;const id=drag.id;drag=null;if(v.rip&&v.rip.hasPointerCapture(id))v.rip.releasePointerCapture(id)}
 function stopFrame(){version++;if(raf)cancelAnimationFrame(raf);raf=0}
 function quiet(){stopFrame();ungrab();busy=false;step=0;if(!v)return;v.unit.classList.remove('live');if(v.press){v.press.hidden=true;v.press.style.opacity=0;pose(v,done==='tear'?1:0,true);hole(done==='punch')}v.status.textContent=done?(restored?m.l.read+' · ':'')+m.l.done:''}
 function hide(){if(document.hidden||!shown)quiet()}
 const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{if(dead)return;shown=entries[entries.length-1].isIntersecting;hide()}):null;
 if(io)io.observe(host);listen(document,'visibilitychange',hide);listen(window,'blur',quiet);media.addEventListener?.('change',quiet);
 function hole(on){if(!v.main)return;v.main.style.setProperty('--die',dies[on?3:0]);v.stamp.hidden=!on}
 function drawer(){v.record.hidden=!expanded;v.more.textContent=expanded?m.l.close:m.l.open;v.more.setAttribute('aria-expanded',String(expanded));if(props.plain)v.simple.hidden=!!done}
 function reflect(){
  if(v.rip){v.rip.hidden=v.drill.hidden=!!done;pose(v,done==='tear'?1:0,true);hole(done==='punch')}
  v.a.hidden=v.b.hidden=!!done;v.more.hidden=!done;v.status.textContent=done?(restored?m.l.read+' · ':'')+m.l.done:'';v.unit.dataset.state=done||'initial';drawer();
 }
 function commit(method){
  if(done||dead)return;
  const focused=shadow.activeElement;done=method;restored=false;expanded=true;quiet();reflect();
  if(focused)v.more.focus({preventScroll:true});
  const state={status:'complete',completed:true,method,read:true,unlocked:true,fields:Object.fromEntries(keys.map((k,i)=>[k,m.fields[i]]))};
  notify(props,state);
 }
 function tween(duration,draw,end){
  stopFrame();busy=true;v.unit.classList.add('live');const stamp=version;let start;
  function frame(now){raf=0;if(dead||version!==stamp)return;if(!shown||document.hidden){quiet();return}if(start===undefined)start=now;const t=clamp((now-start)/duration);draw(t);if(t<1)raf=requestAnimationFrame(frame);else{busy=false;v.unit.classList.remove('live');end()}}
  raf=requestAnimationFrame(frame);
 }
 function act(method,back=false){
  if(done||busy||dead||drag)return;
  const from=step;stopFrame();if(!back)v.status.textContent=method==='tear'?'正在撕开…':'正在打孔…';
  if(still()||!shown||document.hidden){back?quiet():commit(method);return}
  if(method==='tear'){
   const len=back?210:Math.max(180,520*(1-from));tween(len,t=>{const u=back?1-(1-t)**3:t*t*(3-2*t);step=from+((back?0:1)-from)*u;pose(v,step,false)},()=>back?quiet():commit(method));
  }else{
   step=0;pose(v,0,true);v.press.hidden=false;let pierced=false;
   tween(590,t=>{let a=t<.43?1-(t/.43)**3:t<.59?0:((t-.59)/.41)**1.6;
    v.press.style.transform=`translate(${a*16}%,${-a*60}%) scale(${1+a*.36}) rotate(${12*a}deg)`;v.press.style.opacity=clamp((1-a)*3);
    if(t>=.43&&!pierced){hole(true);pierced=true}
   },()=>commit('punch'))
  }
 }
 function bind(){
  const listen=(e,k,f)=>e.addEventListener(k,f,{signal:events.signal});
  listen(v.a,'click',()=>act('tear'));listen(v.b,'click',()=>act('punch'));
  listen(v.more,'click',()=>{expanded=!expanded;drawer()});
  listen(v.unit,'keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();if(done){expanded=false;drawer();v.more.focus({preventScroll:true})}else quiet();return}
   if(done||busy||drag||e.altKey||e.ctrlKey||e.metaKey)return;
   if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();if(props.plain||e.target===v.b||e.target===v.drill){(e.key==='ArrowLeft'||e.key==='ArrowUp'?v.a:v.b).focus({preventScroll:true});return}
    step=clamp(step+(['ArrowRight','ArrowDown'].includes(e.key)?.25:-.25));if(step>=1){step=.8;act('tear');return}
    pose(v,step,still());v.status.textContent=step?'撕开 '+Math.round(step*100)+'% · Enter 确认':'';
   }
  });
  if(!v.rip)return;
  listen(v.drill,'click',()=>act('punch'));
  listen(v.rip,'click',e=>{if(!e.detail)act('tear')});
  listen(v.rip,'pointerdown',e=>{
   if(e.button!==0||e.isPrimary===false||drag||done||busy)return;
   const width=v.sheet.getBoundingClientRect().width;if(width<=0)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:width,dist:0,base:step};try{v.rip.setPointerCapture(e.pointerId)}catch(_){}
   v.unit.classList.add('live');
  });
  function move(e){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dist=Math.max(drag.dist,Math.hypot(dx,dy));
   const pull=clamp((dx+.4*Math.max(0,dy))/(drag.w*.185));step=clamp(drag.base+.93*pull**.86-.033*Math.sin(pull*10*Math.PI)*(1-pull));
   if(!raf){const id=version;raf=requestAnimationFrame(()=>{raf=0;if(dead||!drag||id!==version)return;pose(v,step,still());v.status.textContent=step>=.57?'松开撕下':'向右拉开 · 松手回弹'})}
  }
  listen(v.rip,'pointermove',move);listen(v.rip,'pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;move(e);const tap=drag.dist<6;ungrab();act('tear',!tap&&step<.57)});
  for(const k of ['pointercancel','lostpointercapture'])listen(v.rip,k,e=>{if(drag&&drag.id===e.pointerId)quiet()});
 }
 function teardown(){stopFrame();ungrab();events?.abort();unload.forEach(f=>f());unload=[];step=0;busy=false}
 function update(patch={}){
  if(dead)return;teardown();props={...props,...patch};const next=model(props),changed=!m||next.fields.some((x,i)=>m.fields[i]!==x);m=next;
  if(own(patch,'state')||changed){const s=own(patch,'state')?patch.state:null;
   const ok=s===true||['complete','completed','read','tear','punch'].includes(s)||s?.completed||s?.read||s?.unlocked||s?.status==='complete';done=ok?(s==='punch'||s?.method==='punch'?'punch':'tear'):'';expanded=false;restored=!!done}
  const {l,fields}=m,record=`<h3>${esc(l.heading)}</h3><dl>${keys.map((k,i)=>`<dt>${esc(l[k])}</dt><dd dir="auto">${esc(fields[i])}</dd>`).join('')}</dl>`,mode=['book','quiet','stream'].includes(props.mode)?props.mode:'book';
  shadow.innerHTML=`<style>${css}</style><div class="unit ${mode} ${props.dark?'night':''}" role="group" aria-label="${esc(l.heading)}">${props.plain?`<section class="simple" tabindex="0">${record}</section>`:shell()}<div class="sr">${esc(fields.join(' · '))}</div><div class="status" role="status" aria-live="polite"></div><div class="controls"><button type="button" class="a">${props.plain?'':icon(0)}${esc(l.tear)}</button><button type="button" class="b">${props.plain?'':icon(1)}${esc(l.punch)}</button><button type="button" class="more" aria-controls="journey"></button></div><section class="details" id="journey" tabindex="0" aria-label="${esc(l.done)}" hidden>${record}</section><div class="error" role="status"></div></div>`;
  events=new AbortController();v=Object.fromEntries('unit sheet stub fold curl main rip drill press stamp status simple a b more error'.split(' ').map(k=>[k,q('.'+k)]));v.plates=all('.plate');v.shades=all('.shade');v.record=q('.details');
  if(!props.plain){v.rip.setAttribute('aria-label',l.tear+'，可向右拖动或按方向键');v.drill.setAttribute('aria-label',l.punch);unload=applySkin(v,m,props.textures||{})}
  reflect();bind();
 }
 function dispose(){if(dead)return;dead=true;teardown();io?.disconnect();document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',quiet);media.removeEventListener?.('change',quiet);shadow.replaceChildren();host.remove();v=m=props=null;events=null;active--}
 try{update(initial)}catch(e){dispose();throw e}
 return {update,dispose};
}
paperModule.mountComponent=mountComponent;
paperModule.PaperTicket={SurfaceSkin,emblems,parse,model,stats:()=>({instances:active,textureSources:textures.size,engravedPlates:cache.size})};
})();
return paperModule.mountComponent
})
