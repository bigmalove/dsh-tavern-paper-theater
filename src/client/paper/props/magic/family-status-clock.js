import { defineMagic } from './mount.js'

export default defineMagic({
templates: {"instrument": "\n<style>\n:host{display:block;width:100%;min-width:0;container:folio / inline-size;font:15px/1.55 system-ui,'PingFang SC','Microsoft YaHei',sans-serif;text-align:left;letter-spacing:normal;color-scheme:light}*{box-sizing:border-box}*::selection{background:#b88b46;color:#fff}button,textarea{font:inherit;color:inherit}button{background:none;cursor:pointer;border:0;padding:0;touch-action:manipulation}button:disabled{cursor:default}button:focus-visible,textarea:focus-visible{outline:3px solid #d19037;outline-offset:2px}button,[role=group]{-webkit-tap-highlight-color:transparent}button:not(:disabled):active{filter:brightness(.89)}[hidden]{display:none!important}h1,h2,p,figure{margin:0}.folio{--ser:Georgia,'Times New Roman','Songti SC','STSong','Noto Serif CJK SC','SimSun',serif;--paper:#f8f1df;--shade:#e8dac1;--ink:#1c3933;--mid:#565d50;--accent:#865a24;--rule:#96733a5e;--metal:#e1c28a;--alert:#9d3225;--velvet:#102f2c;--light:#376057;position:relative;min-width:0;isolation:isolate;background:linear-gradient(104deg,#ffffff12,transparent 51%,#84612508),repeating-linear-gradient(0deg,transparent 0 3px,#957a4605 3px 4px),var(--paper);border:1px solid var(--rule);color:var(--ink);box-shadow:0 26px 54px -24px #24170566,0 3px 10px #24170512;overflow-wrap:anywhere}.folio.continuous{box-shadow:none}.folio.night{color-scheme:dark;--ink:#f6ebd7;--paper:#1c303d;--shade:#2d4552;--mid:#c1caca;--accent:#ecc488;--alert:#ffac96;--rule:#d8bd874a;--velvet:#0f202d;--light:#2e4b5a;--metal:#efce93}.mast,.foot{display:flex;align-items:center;gap:12px;padding:0 clamp(12px,3cqi,34px)}.mast{min-height:56px;border-bottom:1px solid var(--rule)}.brand{display:flex;align-items:center;gap:12px;min-width:0}.brand strong{font:small-caps bold 19px/1.2 var(--ser);letter-spacing:.065em}.brand span{font:600 13px/1.3 var(--ser);letter-spacing:.2em;border-left:1px solid var(--rule);padding-left:13px}.rule{height:1px;flex:1;background:linear-gradient(90deg,transparent,var(--rule),transparent);min-width:0}.theme{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:42px;font:600 13px var(--ser);letter-spacing:.08em}.theme i{font:20px Georgia,serif;color:var(--accent)}.theme:hover,.sub:not(:disabled):hover{color:var(--accent);text-decoration:underline;text-underline-offset:4px}.spread{display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:'heading' 'stage' 'play'}.spread>*{min-width:0}.heading{grid-area:heading;padding:21px clamp(14px,5cqi,32px) 18px;text-align:center}.kicker,.edition,.ordinal,.latin{font:600 11px/1.5 Georgia,'Times New Roman',serif;letter-spacing:.18em;text-transform:uppercase}.kicker{color:var(--accent);display:flex;gap:10px;align-items:center;justify-content:center}.crest{font:21px/1 var(--ser);text-transform:none}.heading h1{font:700 clamp(25px,7.2cqi,36px)/1.32 var(--ser);letter-spacing:.055em;margin:7px 0 9px;text-wrap:balance}.caption{font:15px/1.7 var(--ser);letter-spacing:.025em;color:var(--mid);text-wrap:pretty}.stage{grid-area:stage;position:relative;display:flex;justify-content:center;align-items:center;flex-direction:column;isolation:isolate;color:#fbefd1;padding:19px 10px 10px;background:radial-gradient(ellipse at 49% 39%,var(--light),transparent 64%),repeating-linear-gradient(113deg,#fff1cd03 0 1px,transparent 1px 4px),var(--velvet);box-shadow:inset 0 0 45px #020b0c61}.stage:before,.stage:after{position:absolute;content:'';inset:7px;border:1px solid #c4a16488;pointer-events:none;z-index:-1}.stage:after{inset:11px;border-color:#e8ce8d36}.corner{position:absolute;width:clamp(35px,7cqi,67px);height:auto;top:13px;left:13px;stroke:var(--metal);stroke-width:1;fill:none;opacity:.8;pointer-events:none;z-index:-1}.tr{left:auto;right:13px;transform:scaleX(-1)}.exhibit{display:flex;align-items:center;justify-content:center;flex:1;width:100%;min-height:0}.scale{width:min(100%,538px);container:casebox / inline-size;position:relative}.scale:before{content:'';position:absolute;left:3%;width:94%;height:9%;bottom:-2%;background:radial-gradient(ellipse,#040807b5,transparent 70%);filter:blur(3px)}.clock{width:100%;aspect-ratio:557/630;position:relative;isolation:isolate;--x:49.55116697%;--y:53.80952381%;user-select:none}.clock img{display:block;position:absolute;pointer-events:none;max-width:none;user-select:none;-webkit-user-drag:none}.disk,.cap{left:var(--x);top:var(--y);transform:translate(-50%,-50%)}.disk{z-index:1;width:53.50089767%;height:48.41269841%}.case{inset:0;z-index:2;width:100%;height:100%;filter:drop-shadow(0 8px 6px #0007)}.cap{width:6.5%;height:auto;z-index:60;filter:drop-shadow(0 1.5px 1px #301800bd)}.dial,.arbor{display:contents}.needle{position:absolute;inset:0;transform-origin:var(--x) var(--y);pointer-events:none}.blade{left:var(--x);top:var(--y);transform:translate(-50%,-91.7721518987%);filter:sepia(.96) saturate(var(--sat)) hue-rotate(var(--hue)) brightness(var(--lit)) drop-shadow(1px 1.5px 1px #301a0eb3)}.seal{display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--alloy);color:#fff4d6;border:1px solid #f2d28c;box-shadow:0 0 0 1px #4e351f,0 1px 3px #28130261;font:700 15px/1 Georgia,'Times New Roman',serif}.needle .seal{position:absolute;left:var(--x);transform:translate(-50%,-50%);width:3.32%;aspect-ratio:1;font-size:2.34cqi;border-width:.26cqi;box-shadow:0 0 0 .21cqi #56351d,0 .3cqi .5cqi #2813026b}.needle.chosen .seal{box-shadow:0 0 0 .28cqi #402b12,0 0 0 .54cqi #ffe49e,0 0 1.3cqi .5cqi #ffebae}.mark{position:absolute;z-index:53;transform:translate(-50%,-50%);width:9.6%;min-height:7%;display:flex;align-items:center;justify-content:center;line-height:1.03;text-align:center}.mark span{white-space:pre;display:block;font:700 3.48cqi/1.04 var(--ser);color:#422815;text-shadow:0 0 .4cqi #fff1c8,0 0 .8cqi #ffedca,0 0 1cqi #f5dfbb}.mark.dense span{font-size:3.12cqi}.mark.warn span{color:#8d271a}.mark[aria-pressed=true] span,.mark:not(:disabled):hover span{color:#06524b;text-decoration:underline;text-underline-offset:.13em;text-decoration-thickness:.085em}.mark.warn[aria-pressed=true] span{color:#982615}.mark:focus-visible{outline:2px solid #733811;outline-offset:0;border-radius:15%}.legend{margin:16px 7px 8px;width:calc(100% - 14px);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));position:relative;border-top:1px solid #c9a66573;padding-top:7px}.key{min-width:0;position:relative;display:flex;align-items:center;justify-content:flex-start;flex-direction:column;padding:5px 1px 7px;gap:3px;min-height:54px;font:600 clamp(13px,2.8cqi,16px)/1.32 var(--ser);color:#ffefcf;overflow-wrap:anywhere}.key+.key:before{position:absolute;content:'';width:1px;height:56%;top:22%;left:0;background:#d5b47947}.key .ordinal{font-size:11px;color:var(--metal);letter-spacing:.04em}.key.warn{color:#ffbba2}.key[aria-pressed=true],.key:not(:disabled):hover{background:linear-gradient(transparent,#f4ca721c);box-shadow:inset 0 -2px var(--metal)}.key[aria-pressed=true] .ordinal:before{content:'· '}.key[aria-pressed=true] .ordinal:after{content:' ·'}.key:focus-visible{outline-color:#ffdb87;outline-offset:0}.play{grid-area:play;padding:19px clamp(14px,5cqi,32px) 20px;display:flex;flex-direction:column;justify-content:flex-start}.intro{font-size:14px;line-height:1.65;color:var(--mid);margin-bottom:15px;text-wrap:pretty}.index{display:flex;align-items:center;gap:10px;border-bottom:3px double var(--rule);padding-bottom:8px}.index h2{font:700 19px/1.45 var(--ser);letter-spacing:.12em}.count{font:italic 16px/1 Georgia,serif;color:var(--accent)}.flag{margin-left:auto;color:var(--accent);font-size:12px;letter-spacing:.08em}.roster{padding:0;margin:0}.person{width:100%;min-height:50px;display:grid;grid-template-columns:26px minmax(0,auto) minmax(12px,1fr) minmax(0,auto) 12px;gap:10px;align-items:center;text-align:left;padding:6px 8px;border-bottom:1px solid var(--rule);position:relative}.person:not(:disabled):hover{background:#a8823910}.person[aria-pressed=true]{background:linear-gradient(90deg,var(--shade),transparent 113%);box-shadow:inset 3px 0 var(--accent)}.person .seal{width:23px;height:23px;font-size:14px}.who{font:700 18px/1.45 var(--ser);letter-spacing:.06em}.leader{height:1px;background:repeating-linear-gradient(90deg,var(--rule) 0 2px,transparent 2px 5px)}.status{font-size:15px;font-weight:600;line-height:1.45;text-align:right}.person.warn .status{color:var(--alert)}.pin{display:block;width:7px;height:7px;border:1px solid var(--accent);transform:rotate(45deg);justify-self:center}.person[aria-pressed=true] .pin{background:var(--accent);box-shadow:0 0 0 2px var(--paper),0 0 0 3px var(--accent)}.journal{font:15px/1.65 var(--ser);margin:14px 0;color:var(--mid);min-height:1.65em}.actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px 16px}.actions button,.inlineFile{font-size:14px;min-height:42px}.solid,.inlineFile{background:var(--ink);color:var(--paper);border:1px solid var(--ink);border-radius:2px;box-shadow:inset 0 0 0 3px var(--ink),inset 0 0 0 4px #b9975b8a;letter-spacing:.08em;font-weight:600;padding:9px 17px}.solid:not(:disabled):hover,.inlineFile:hover{filter:brightness(1.13)}.solid:disabled{opacity:.58}.sub{font-weight:600;padding:5px 1px}.reset{margin-left:auto;color:var(--mid)}.foot{border-top:1px solid var(--rule);min-height:45px;justify-content:space-between}.edition{color:var(--mid);font-size:10px;letter-spacing:.13em}.foot button{font-size:13px;min-height:42px}.foot .sig{font:18px var(--ser);color:var(--accent)}.transcript{grid-area:stage;padding:20px;align-self:stretch;border-block:1px solid var(--rule);background:#ae874711;min-width:0}.transcript textarea{display:block;resize:vertical;min-height:160px;width:100%;border:none;background:none;line-height:1.85;font-size:16px;padding:0;white-space:pre-wrap}.copy{font-size:14px;font-weight:600;color:var(--accent);min-height:44px}.missing{font-size:14px;color:var(--mid);border-bottom:1px solid var(--rule);padding:0 0 15px;margin-bottom:15px;overflow-wrap:anywhere}.inlineFile{display:inline-block;margin-top:10px;cursor:pointer}.simple .play{padding-top:15px}.simple .legend{color:var(--ink);background:var(--velvet);width:100%;margin:0 0 15px;padding:4px;border:0}.simple .key{font-size:14px}.folio :disabled{opacity:1}.actions button:disabled{opacity:.58}\n@container folio (min-width:750px){.spread{grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);grid-template-rows:auto 1fr;grid-template-areas:'stage heading' 'stage play'}.heading{text-align:left;padding:clamp(26px,3.5cqi,45px) clamp(24px,3.6cqi,46px) 0}.heading h1{font-size:clamp(28px,3.3cqi,39px);margin:10px 0 12px}.kicker{justify-content:flex-start}.caption{font-size:16px}.play,.simple .play{padding:15px clamp(24px,3.6cqi,46px) clamp(20px,3cqi,35px)}.intro{font-size:14px;margin-bottom:20px}.person{min-height:clamp(48px,5cqi,57px)}.stage{padding:32px 4.6% 18px}.legend{margin-top:22px}.transcript{border:none;border-right:1px solid var(--rule);padding:32px}.transcript textarea{min-height:280px}.foot{min-height:47px}.mast{min-height:65px}.brand strong{font-size:22px}.brand span{font-size:15px}.actions{gap:8px 20px}.journal{margin:18px 0}}\n@container folio (max-width:400px){.mast,.foot{gap:4px;padding-inline:12px}.mast{min-height:47px}.brand{gap:8px}.brand strong{font-size:16px}.brand span{font-size:12px;letter-spacing:.1em;padding-left:8px}.theme{gap:4px;font-size:12px}.heading{padding:13px 10px}.heading h1{margin:4px 0}.caption{font-size:14px}.kicker{font-size:10px}.crest{font-size:17px}.play{padding:14px 13px}.person{min-height:47px;gap:7px}.actions{gap:5px 12px}.solid{padding-inline:13px}.intro{margin-bottom:12px}.journal{margin:10px 0;font-size:14px}.stage{padding:14px 7px 9px}.stage:before{inset:4px}.stage:after{inset:7px}.legend{margin:10px 3px 4px;padding-top:3px;width:calc(100% - 6px)}.key{font-size:13px;padding-inline:0}.foot .sig{display:none}.edition{font-size:9px}.who{font-size:17px}.simple .key{font-size:12px}.transcript{padding:14px}.corner{top:9px;left:9px}.tr{left:auto;right:9px}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n</style>\n<article class=\"folio\">\n<header class=\"mast\"><div class=\"brand\"><strong class=\"publisher\"></strong><span class=\"series\"></span></div><div class=\"rule\"></div><button class=\"theme\" type=\"button\"><i aria-hidden=\"true\">◐</i><span></span></button></header>\n<div class=\"spread\">\n<section class=\"heading\"><div class=\"kicker\"><span class=\"crest\" aria-hidden=\"true\"></span><span class=\"latin\"></span></div><h1></h1><p class=\"caption\"></p></section>\n<figure class=\"stage\">\n<svg class=\"corner\" aria-hidden=\"true\" viewBox=\"0 0 76 76\"><path d=\"M3 72V3H72M7 44C7 13 13 7 44 7M10 59C22 41 4 31 25 25S41 10 30 13C22 16 32 22 34 17M59 10C41 22 31 4 25 25S10 41 13 30C16 22 22 32 17 34M9 9L30 30M6 52l4 7-4 7M52 6l7 4 7-4\"/><path fill=\"currentColor\" stroke=\"none\" d=\"M18 18q-7 0-7-7 7 0 7 7M27 27q9 0 11 11-11-2-11-11\"/></svg>\n<div class=\"exhibit\"><div class=\"scale\"><div class=\"clock\"><img class=\"disk\" alt=\"\" draggable=\"false\"><img class=\"case\" alt=\"\" draggable=\"false\"><div class=\"dial\" role=\"group\" aria-label=\"盘内状态刻度\"></div><div class=\"arbor\" aria-hidden=\"true\"></div><img class=\"cap\" alt=\"\" draggable=\"false\"></div></div></div>\n<div class=\"legend\" role=\"group\" aria-label=\"表外状态刻度\"></div>\n</figure>\n<section class=\"transcript\" hidden><div class=\"missing\" hidden><p></p><button class=\"inlineFile\" type=\"button\">选择四张原图</button></div><textarea readonly aria-label=\"可复制的当前状态\" spellcheck=\"false\"></textarea><button class=\"copy\" type=\"button\">复制全文</button><span class=\"copied\" role=\"status\"></span></section>\n<section class=\"play\"><p class=\"intro\"></p><div class=\"index\"><h2></h2><span class=\"count\"></span><span class=\"flag\"></span></div><div class=\"roster\" role=\"group\"></div><p class=\"journal\" aria-live=\"polite\" aria-atomic=\"true\"></p><div class=\"actions\"><button class=\"solid event\" type=\"button\"></button><button class=\"sub done\" type=\"button\"></button><button class=\"sub reset\" type=\"button\"></button></div></section>\n</div>\n<footer class=\"foot\"><span class=\"edition\"></span><span class=\"sig\" aria-hidden=\"true\">✦</span><button class=\"sub switch\" type=\"button\"></button></footer>\n</article>\n"},
images: [(__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-4.webp')]
}, function mountFamilyStatusClock({paperModule,resource,paperScope,listen,images,isBundledImage}) {
const PARTS = {"case":(__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-1.webp'),"face":(__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-2.webp'),"hand":(__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-3.webp'),"boss":(__DSH_ART_PREFIX__ + 'harry-potter/family-status-clock-4.webp')};


/* 演示数据。业务名称、角色与故事从这里或调用端传入。 */
const DEMO={
 tag:'【归处钟｜韦斯莱家的归处钟｜莫莉:在家；金妮:学校；亚瑟:路上；比尔:失踪；罗恩:生命危险｜在家、学校、路上、失踪、生命危险｜壁炉里还留着火。只要有人没回来，这盏灯就不熄。｜风格=黄铜胡桃木】',
 states:['在家','学校','路上','失踪','生命危险'],
 skin:{preset:'黄铜胡桃木',emblem:'✥',labels:{publisher:'DSH Tavern',series:'纸上剧场',eyebrow:'The Weasley Family Clock',roster:'家人名册',edition:'PL. 01  ·  DOMESTIC HOROLOGY',hint:'先选家人，再点盘面或下方刻度，改变这根指针的归处。',example:'✦　捎来一封信',used:'信已拆阅',finish:'合上名册',resume:'继续操作',reset:'重开',complete:'名册已合上。每个人最后的归处都记在这里。'}},
 event:{person:'罗恩',to:'路上',message:'猫头鹰捎来一行潦草的字：「妈妈，我正往回赶。」'},
 initial:'莫莉的针稳稳地指着「在家」。'
};
const UI={publisher:'DSH Tavern',series:'纸上剧场',eyebrow:'Family Status Clock',roster:'角色名册',edition:'PL. 01  ·  STATUS CLOCK',hint:'选中一名角色，再按盘面文字或表外刻度改变状态。',example:'示例事件',used:'示例已触发',finish:'完成',resume:'继续操作',reset:'重开',complete:'本轮已完成，当前状态已保留。',initial:'初始',active:'操作中',done:'已完成',read:'只读',plain:'纯文本',visual:'返回图版',cool:'暗环境',warm:'亮环境',copy:'复制全文',dangerIndex:4};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const listOf=v=>Array.isArray(v)?v.map(x=>String(x).trim()):String(v||'').split(/[、,，]/).map(x=>x.trim());
function parseClockTag(raw){
 let str=String(raw).trim().replace(/^[【\[]/,'').replace(/[】\]]$/,'');
 const p=str.split(/[|｜]/).map(x=>x.trim());
 if(p[0]==='归处钟')p.shift();
 if(p.length<3||p.length>5||!p[0])throw Error('请按“钟名｜角色:状态；角色:状态｜五个状态｜题注｜风格=…”填写。');
 return {title:p[0],members:p[1],statuses:listOf(p[2]),caption:p[3]||'',preset:(p[4]||'').replace(/^风格\s*[=＝]\s*/,'')};
}
function model(fields,skin){
 let f=fields;
 if(!f)f=DEMO.tag;
 if(Array.isArray(f))f=f.every(x=>typeof x==='string')?f.join('｜'):{members:f};
 if(typeof f==='string')f=parseClockTag(f);
 if(f.tag||f.marker)f={...parseClockTag(f.tag||f.marker),...f};
 const l=skin.labels||{},custom=Array.isArray(l)?l:l.statuses||l.states;
 const source=listOf(f.statuses||f.states||f.scales||f['状态']||DEMO.states);
 const labels=custom?listOf(custom):source.slice();
 if([source,labels].some(xs=>xs.length!==5||xs.some(x=>!x)||new Set(xs).size!==5))throw Error('需要五个不重名的状态，请用顿号分隔。');
 const index=v=>{if(typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<5)return v;const s=String(v).trim(),i=labels.indexOf(s);return i<0?source.indexOf(s):i};
 let rows=f.members||f.people||f.characters||f.roles||f['角色']||[];
 if(typeof rows==='string')rows=rows.split(/[;；\n]/).map(s=>s.trim()).filter(Boolean);
 if(!Array.isArray(rows))rows=Object.entries(rows);
 const members=rows.map((p,i)=>{
 if(typeof p==='string')p=p.split(/[:：]/);
 if(Array.isArray(p))p={name:p[0],status:p[1]};
 const name=String(p.name??p.label??'').trim(),id=String(p.id??name),at=index(p.status??p.state??p.at);
 if(!name||!id||at<0)throw Error('第 '+(i+1)+' 名角色缺少姓名，或状态不在五个刻度中。');
 return {name,id,at,mark:p.mark||p.symbol};});
 if(!members.length||new Set(members.map(p=>p.id)).size!==members.length)throw Error('请填写不重名的角色，至少一名。');
 const event=f.event||f.example||{};
 const locate=v=>typeof v==='number'&&members[v]?v:members.findIndex(p=>p.id===v||p.name===v);
 return {title:String(f.title||f.name||f['钟名']||'状态钟'),caption:String(f.caption||f.note||f['题注']||''),members,labels,index,locate,event,initial:f.initial||'',ui:{...UI,...(Array.isArray(l)?{}:l)}};
}
const METALS=[['#08605e','◆',133,4.9,1.05],['#91550d','✦',3,4.3,1.25],['#984328','●',-24,4.5,1.04],['#264d78','▲',176,4.7,1.03],['#83233b','✚',-57,5.2,1.02],['#5f467d','✷',223,3.6,1.1],['#425f21','■',55,3.7,1.12],['#4e3431','✧',-11,2.2,.93],['#3c6479','✤',158,3.3,1.22]];
const ROMAN=['I','II','III','IV','V'];
const validSrc=s=>typeof s==='string'&&(/^(?:data:image\/(?:webp|png|jpeg|avif);base64,[A-Za-z0-9+/=]+|blob:[^\s]+)$/i.test(s)||/^(?:\.\/)?[\w-]+\.(?:webp|png|jpe?g|avif)$/i.test(s));
/* mountComponent(root,{fields: 标记或 {title,members:[{id,name,status}],statuses,caption,event},
    skin:{preset,emblem,labels: 五个刻度或界面字典},textures:{case,face,hand,boss},state,
    mode:'initial'|'active'|'complete'|'reopen'|'readonly'|'fallback',dark,reducedMotion,plain,onStateChange})
   装帧固定。onStateChange(snapshot,{action,person}) 只报告用户操作；update 是静默补丁，dispose 可重复调用。 */
(function(){
const mounted=new WeakMap();
function mountComponent(root,options={}){
 if(!root||typeof root.replaceChildren!=='function')throw TypeError('需要挂载元素');
 let opt={...options,skin:{...(options.skin||{})},textures:{...(options.textures||{})}};
 let data=model(opt.fields,opt.skin);
 mounted.get(root)?.dispose();
 const host=document.createElement('div');host.style.minWidth='0';root.replaceChildren(host);
 const dom=host.attachShadow({mode:'open'});dom.append(resource('instrument').content.cloneNode(true));
 const $=s=>dom.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=text;return n};
 const folio=$('.folio'),stage=$('.stage'),legend=$('.legend'),journal=$('.journal'),txt=$('.transcript textarea');
 const corner=$('.corner').cloneNode(true);corner.classList.add('tr');stage.prepend(corner);
 const motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 const removals=[];function listen(node,type,fn){node.addEventListener(type,fn);removals.push(()=>node.removeEventListener(type,fn))}
 let dead=false,inView=true,observer,rows=[],hands=[],marks=[],keys=[],angles=[],animations=[],positions=[],selected=0,phase='initial',used=false,last='',failed=new Set(),imageKey=0,images=[],simple=false;
 function snapshot(){const members=data.members.map((p,i)=>({id:p.id,name:p.name,status:data.labels[positions[i]]}));return {phase,selected:members[selected].id,statuses:Object.fromEntries(members.map(p=>[p.id,p.status])),members,eventUsed:used}}
 function commit(action,person=selected){if(!dead&&typeof opt.onStateChange==='function')opt.onStateChange(snapshot(),{action,person:data.members[person].id})}
 function reset(){positions=data.members.map(m=>m.at);selected=0;phase='initial';used=false;last=data.initial}
 function readState(s){if(!s)return;
 const pairs=s.statuses||s.members||s.positions||s;
 for(let i=0;i<data.members.length;i++){
 const m=data.members[i];let v;
 if(Array.isArray(pairs)){v=pairs.find(a=>a&&typeof a==='object'&&(a.id===m.id||a.name===m.name))??pairs[i]}else if(own(pairs,m.id))v=pairs[m.id];else if(own(pairs,m.name))v=pairs[m.name];
 if(v&&typeof v==='object')v=v.status??v.state;
 const j=data.index(v);if(j>=0)positions[i]=j;
 }
 const ix=data.locate(s.selected??s.selectedId??s.selectedIndex);if(ix>=0)selected=ix;
 if(['initial','active','complete'].includes(s.phase))phase=s.phase;
 if(s.completed!=null)phase=s.completed?'complete':'active';if(s.eventUsed!=null)used=!!s.eventUsed;
 last='';}
 function applyMode(m){if(m==='complete'||m==='completed'||m==='done')phase='complete';if(m==='active'||m==='playing')phase='active';if(m==='initial'||m==='reopen'||m==='restart')reset()}
 function isRead(){return opt.mode==='readonly'||opt.mode==='view'}
 function isLocked(){return phase==='complete'||isRead()}
 function stop(){animations.forEach(a=>a?.cancel());animations=[]}
 function canMove(){return !dead&&!simple&&!opt.reducedMotion&&!motion?.matches&&inView&&!document.hidden}
 function visibility(){if(!canMove())stop()}
 listen(document,'visibilitychange',visibility);
 if(motion){if(motion.addEventListener)listen(motion,'change',visibility);else{motion.addListener(visibility);removals.push(()=>motion.removeListener(visibility))}}
 if('IntersectionObserver'in window){observer=new IntersectionObserver(es=>{if(dead)return;inView=es[es.length-1].isIntersecting;visibility()});observer.observe(host)}
 function short(d){return ((d%360)+540)%360-180}
 function point(i,target,animate){const n=hands[i],a=animations[i];if(angles[i]===target)return;
 let from=angles[i];if(a){const m=getComputedStyle(n).transform;if(m&&m!=='none'){const v=m.slice(m.indexOf('(')+1,-1).split(',').map(Number);if(Number.isFinite(v[1]))from=Math.atan2(v[1],v[0])*180/Math.PI}a.cancel();animations[i]=null}
 angles[i]=target;const rotate=d=>'rotate('+d+'deg)';n.style.transform=rotate(target);
 if(!animate||!canMove()||from==null||!n.animate)return;
 const delta=short(target-from);if(Math.abs(delta)<.12)return;
 const end=from+delta,over=Math.sign(delta)*Math.min(3.1,Math.abs(delta)*.12);
 const k=n.animate([{transform:rotate(from),offset:0,easing:'cubic-bezier(.27,.04,.22,1)'},{transform:rotate(end+over),offset:.73,easing:'ease-in-out'},{transform:rotate(end-over*.36),offset:.89,easing:'ease-out'},{transform:rotate(end),offset:1}],{duration:Math.round(390+Math.abs(delta)*2.3),iterations:1});
 animations[i]=k;k.onfinish=()=>{if(animations[i]===k)animations[i]=null};}
 function turn(animate){const stacks=data.labels.map(()=>[]);positions.forEach((v,i)=>stacks[v].push(i));
 stacks.forEach((group,j)=>group.forEach((i,r)=>{
 const c=group.length,offset=(r-(c-1)/2)*Math.min(11,36/Math.max(1,c-1));
 const scale=c>1 ? .218-(r%4)*.009 : .216-(i%3)*.006;
 const n=hands[i],blade=n.firstElementChild;
 blade.style.width=(92*scale/557*100)+'%';blade.style.height=(474*scale/630*100)+'%';
 n.lastElementChild.style.top=((339-(c>1?71-19*(r%2):63))/630*100)+'%';
 n.style.zIndex=i===selected?'49':String(4+Math.min(42,r));n.classList.toggle('chosen',i===selected);
 point(i,j*72+offset,animate);
 }))}
 function makeButton(cls,title){const b=el('button',cls);b.type='button';b.title=title;return b}
 function construct(){stop();angles=[];rows=[];hands=[];marks=[];keys=[];
 const {members,labels,ui}=data;
 $('.publisher').textContent=ui.publisher;$('.series').textContent=ui.series;$('.latin').textContent=ui.eyebrow;$('.edition').textContent=ui.edition;
 $('h1').textContent=data.title;$('.caption').textContent=data.caption;$('.caption').hidden=!data.caption;
 $('.index h2').textContent=ui.roster;$('.roster').setAttribute('aria-label',ui.roster);$('.count').textContent=String(members.length).padStart(2,'0');
 $('.roster').replaceChildren();$('.dial').replaceChildren();$('.arbor').replaceChildren();legend.replaceChildren();
 labels.forEach((label,i)=>{
 const angle=i*2*Math.PI/5,rad=[112,108,110,110,108][i];
 const b=makeButton('mark',label),chars=Array.from(label);
 const lines=chars.length<=2?label:chars.length<=4?chars.slice(0,2).join('')+'\n'+chars.slice(2).join(''):ROMAN[i];
 b.append(el('span','',lines));b.classList.toggle('dense',chars.length>2);b.style.left=(276+Math.sin(angle)*rad)/557*100+'%';b.style.top=(339-Math.cos(angle)*rad)/630*100+'%';
 const key=makeButton('key',label);key.append(el('span','ordinal',ROMAN[i]),el('span','',label));
 for(const btn of [b,key]){btn.dataset.status=i;btn.classList.toggle('warn',i===ui.dangerIndex)}
 marks.push(b);keys.push(key);$('.dial').append(b);legend.append(key);
 });
 members.forEach((p,i)=>{const [color,symbol,hue,sat,lit]=METALS[i%METALS.length],sign=Array.from(String(p.mark||(i<METALS.length?symbol:i+1))).slice(0,2).join('');
 const row=makeButton('person',p.name),needle=el('div','needle'),blade=el('img','blade');blade.alt='';blade.draggable=false;
 needle.style.setProperty('--hue',hue+'deg');needle.style.setProperty('--sat',sat);needle.style.setProperty('--lit',lit);
 const seal=el('span','seal',sign);seal.setAttribute('aria-hidden','true');needle.style.setProperty('--alloy',color);needle.append(blade,seal);
 row.style.setProperty('--alloy',color);row.dataset.member=i;row.append(seal.cloneNode(true),el('span','who',p.name),el('span','leader'),el('span','status'),el('span','pin'));
 rows.push(row);hands.push(needle);$('.roster').append(row);$('.arbor').append(needle);
 });setImages();}
 function releaseImages(){imageKey++;images.forEach(n=>{n.onload=n.onerror=null});images=[]}
 function setImages(){releaseImages();failed.clear();const key=imageKey;
 const load=(n,k)=>{const s=opt.textures[k]||PARTS[k];images.push(n);
 n.onerror=()=>{if(dead||key!==imageKey||failed.has(k))return;failed.add(k);display();stop()};
 n.onload=()=>{if(dead||key!==imageKey)return;if(failed.delete(k))display()};
 if(isBundledImage(s)||validSrc(s))n.src=s;else{n.removeAttribute('src');failed.add(k)}};
 load($('.disk'),'face');load($('.case'),'case');hands.forEach(n=>load(n.firstElementChild,'hand'));load($('.cap'),'boss');}
 function display(){const u=data.ui,bad=failed.size>0;
 simple=bad||!!opt.plain||opt.mode==='plain'||opt.mode==='fallback';
 folio.classList.toggle('simple',simple);stage.hidden=simple;$('.transcript').hidden=!simple;
 $('.missing').hidden=!bad||!!opt.plain;$('.missing p').textContent=bad?'尚未装入：'+Array.from(failed,k=>'clock-'+k+'.webp').join('、')+'。可把四张原图与 HTML 放在同一目录后重新打开，或选择本地原图。':'';
 $('.inlineFile').hidden=typeof opt.onPartsRequest!=='function';
 if(simple&&legend.parentNode===stage)$('.index').before(legend);else if(!simple&&legend.parentNode!==stage)stage.append(legend);
 $('.switch').hidden=bad||opt.mode==='fallback'||opt.mode==='plain';$('.switch').textContent=simple?u.visual:u.plain;
 $('.intro').textContent=isRead()?'':simple?'先选名册中的角色，再按状态刻度。':u.hint;$('.intro').hidden=isRead()||phase==='complete';
 if(simple)stop();}
 function skin(){const dark=!!opt.dark||opt.mode==='quiet';folio.classList.toggle('continuous',opt.mode==='stream');
 folio.classList.toggle('night',dark);
 $('.crest').textContent=opt.skin.emblem??'✥';$('.crest').hidden=!$('.crest').textContent;
 $('.theme span').textContent=dark?data.ui.warm:data.ui.cool;$('.theme').setAttribute('aria-label',dark?'切换到亮环境':'切换到暗环境');}
 function paint(animate=true){const {members,labels,ui}=data;const locked=isLocked(),finished=phase==='complete';skin();display();
 rows.forEach((r,i)=>{const s=labels[positions[i]];r.querySelector('.status').textContent=s;r.classList.toggle('warn',positions[i]===ui.dangerIndex);r.setAttribute('aria-pressed',String(i===selected));r.disabled=locked;r.setAttribute('aria-label',members[i].name+'，'+s)});
 const who=members[selected].name,here=labels[positions[selected]];
 [marks,keys].forEach(set=>set.forEach((b,j)=>{b.setAttribute('aria-pressed',String(positions[selected]===j));b.disabled=locked;b.setAttribute('aria-label',locked?labels[j]:'将'+who+'设为'+labels[j])}));
 $('.flag').textContent=isRead()?ui.read:finished?ui.done:phase==='active'?ui.active:ui.initial;
 $('.event').textContent=used?ui.used:ui.example;$('.event').disabled=used;$('.event').hidden=locked;$('.reset').textContent=ui.reset;$('.done').textContent=finished?ui.resume:ui.finish;$('.actions').hidden=isRead();
 journal.textContent=finished?ui.complete:last||who+' · '+here;
 const lines=[data.title,...members.map((m,i)=>m.name+'：'+labels[positions[i]]),data.caption].filter(Boolean).join('\n');
 if(txt.value!==lines){txt.value=lines;txt.rows=Math.max(6,members.length+4);$('.copied').textContent=''}$('.copy').textContent=ui.copy;
 turn(animate);}
 function choose(i){if(isLocked()||i===selected||!rows[i])return;selected=i;last='';phase='active';paint();commit('select')}
 function change(j,example=false,message=''){if(isLocked()||positions[selected]===j||!keys[j])return;const old=positions[selected];positions[selected]=j;phase='active';last=data.members[selected].name+'　'+data.labels[old]+' → '+data.labels[j];if(example){used=true;if(message)last=message+'　'+last}paint();commit(example?'event':'status')}
 function example(){if(isLocked()||used)return;const e=data.event;let i=data.locate(e.person??e.id),j=data.index(e.to??e.status),message=e.message;
 if(i<0||j<0||positions[i]===j){if(i<0)i=selected;j=(positions[i]+1)%5;message=''}
 selected=i;change(j,true,message)}
 async function copy(){const value=txt.value;txt.focus();txt.select();let ok=false;
 try{ok=document.execCommand('copy')}catch(e){}if(!ok&&navigator.clipboard){try{await navigator.clipboard.writeText(value);ok=true}catch(e){}}
 if(!dead&&txt.value===value)$('.copied').textContent=ok?'　已复制':'　已选中，可用系统复制'}
 function switchView(k){opt[k]=!opt[k];paint(false);if(typeof opt.onViewChange==='function')opt.onViewChange({dark:!!opt.dark,plain:!!opt.plain})}
 listen(dom,'click',e=>{const b=e.target.closest('button');if(!b||b.disabled||dead)return;
 if(b.hasAttribute('data-member'))choose(+b.dataset.member);
 else if(b.hasAttribute('data-status'))change(+b.dataset.status);
 else if(b.matches('.event'))example();
 else if(b.matches('.done')){phase=phase==='complete'?'active':'complete';last='';paint();commit(phase==='complete'?'complete':'resume')}
 else if(b.matches('.reset')){const prior=JSON.stringify(snapshot());reset();paint();if(prior!==JSON.stringify(snapshot()))commit('reopen')}
 else if(b.matches('.theme'))switchView('dark');else if(b.matches('.switch'))switchView('plain');else if(b.matches('.copy'))copy();else if(b.matches('.inlineFile'))opt.onPartsRequest?.();
 });
 listen(dom,'keydown',e=>{if(e.key==='Escape'&&!isRead()&&e.target.tagName!=='TEXTAREA'){e.preventDefault();const old=JSON.stringify(snapshot());reset();paint();if(old!==JSON.stringify(snapshot()))commit('reopen');return}if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||isLocked())return;const sets=[rows,keys,marks],group=sets.find(set=>set.includes(e.target));if(!group)return;
 const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Home:0,End:0};if(!own(d,e.key))return;e.preventDefault();const n=group.length,i=e.key==='Home'?0:e.key==='End'?n-1:(group.indexOf(e.target)+d[e.key]+n)%n;group[i].focus();if(group===rows)choose(i)});
 function update(patch={}){if(dead)return;
 const next={...opt,...patch,skin:patch.skin===null?{}:{...opt.skin,...patch.skin},textures:patch.textures===null?{}:{...opt.textures,...patch.textures}};
 const rebase=own(patch,'fields'),rebuild=rebase||!!patch.skin?.labels||patch.skin===null;
 const newData=rebase||own(patch,'skin')?model(next.fields,next.skin):data;opt=next;data=newData;
 if(rebase)reset();if(own(patch,'mode'))applyMode(patch.mode);if(own(patch,'state')){if(patch.state==null)reset();else readState(patch.state)}
 if(rebuild)construct();else if(own(patch,'textures'))setImages();visibility();paint(!rebuild)}
 function dispose(){if(dead)return;dead=true;observer?.disconnect();removals.splice(0).forEach(fn=>fn());stop();releaseImages();host.remove();mounted.delete(root)}
 const api={update,dispose};reset();applyMode(opt.mode);readState(opt.state);construct();paint(false);mounted.set(root,api);return api;
}
paperModule.mountComponent=mountComponent;paperModule.parseClockTag=parseClockTag;
})();
return paperModule.mountComponent
})
