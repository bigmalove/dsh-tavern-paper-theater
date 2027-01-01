import { defineMagic } from './mount.js'

export default defineMagic({
css: "\n/* 组件只依赖挂载栏的宽度。狭屏先保留整枚画片。 */\n.w6{--ink:#302238;--muted:#694d33;--rule:#ab8653;--red:#772d32;--paper:#fff5df;--font:Georgia,'Songti SC',STSong,'Noto Serif CJK SC',SimSun,serif;display:block;isolation:isolate;color-scheme:light;color:var(--ink);font:16px/1.65 var(--font);min-width:0;width:100%;overflow-wrap:anywhere;text-align:left;letter-spacing:normal}\n.w6[data-dark]{--ink:#fff0d3;--muted:#e8cba5;--rule:#ad895c;--red:#ffd395;--paper:#28212a;color-scheme:dark}\n.w6 *{box-sizing:border-box}.w6 [hidden]{display:none!important}.w6 :where(h2,h3,p,figure){margin:0}.w6 button{cursor:pointer;touch-action:manipulation;color:inherit;font:inherit;line-height:1.35;letter-spacing:.04em;background:none;border:0;padding:0;min-height:44px;border-radius:0}.w6 :focus-visible{outline:3px solid var(--red);outline-offset:3px}.w6 button:disabled{cursor:default;opacity:.53}.w6 button:not(:disabled):not(.w6-hit):hover{text-decoration:underline;text-underline-offset:.3em}\n.w6 .w6-book{width:100%;max-width:460px;margin-inline:auto;container-type:inline-size}.w6 .w6-line{display:flex;gap:11px;align-items:center;justify-content:space-between;font-size:14px;letter-spacing:.11em;color:var(--muted);margin:0 2px 5px}.w6 .w6-line:after{content:'';height:1px;background:var(--rule);flex:1;order:2}.w6 .w6-line h2{order:1;font-size:inherit;font-weight:600;line-height:1.5}.w6 .w6-line bdi{order:3;max-width:43%;font:bold 15px/1.45 Georgia,serif;letter-spacing:.09em;font-variant-numeric:lining-nums tabular-nums;color:var(--red);user-select:text}\n.w6 .w6-object{width:100%;max-width:460px;max-width:clamp(238px,calc(91.74svh - 227px),460px);margin:auto;position:relative;aspect-ratio:700/763;container-type:inline-size;isolation:isolate}.w6 .w6-object:after{content:'';position:absolute;inset:96% 8% -4%;background:radial-gradient(ellipse closest-side,#4524105c,transparent);z-index:-1;pointer-events:none}.w6[data-dark] .w6-object:after{background:radial-gradient(ellipse closest-side,#03020bc9,transparent)}\n.w6 .w6-face,.w6 .w6-frame,.w6 .w6-window,.w6 .w6-print,.w6 .w6-hit,.w6 .w6-back{display:block;position:absolute;inset:0;width:100%;height:100%}.w6 .w6-frame,.w6 .w6-actor img{pointer-events:none;user-select:none;-webkit-user-drag:none;max-width:none;max-height:none;margin:0;padding:0;border:0}.w6 .w6-frame{object-fit:fill}\n/* 金蛙、庭院和铭牌都在底图里。仅对人物的父层做拱窗裁剪。 */\n.w6 .w6-window{overflow:hidden;pointer-events:none}.w6 .w6-actor{position:absolute;left:0;width:100%;transform-origin:50% 96.47%;pointer-events:none}.w6 .w6-actor img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}.w6 .w6-actor:before{content:'';position:absolute;left:38%;right:38%;bottom:var(--ground);height:5.8%;background:radial-gradient(ellipse closest-side,#2f161cbb,#38162769 47%,transparent);transform:rotate(-3deg)}\n.w6 .w6-hit{clip-path:polygon(50.7% 0,100% 40.7%,79.6% 100%,20.1% 100%,0 40.9%);min-height:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.w6 .w6-hit:focus-visible{outline:0}.w6 .w6-hit:focus-visible:after{content:'';position:absolute;inset:32.6% 29% 19.6%;border:3px solid #fff3ba;box-shadow:0 0 0 2px #2d1827,inset 0 0 0 2px #2d1827;border-radius:52% 52% 6% 6% / 42% 42% 5% 5%}\n.w6 .w6-print{pointer-events:none;overflow:visible}.w6 .w6-print text{font-family:var(--font);font-weight:700;fill:#3a1b13;stroke:#ffe3a7;stroke-width:.85;paint-order:stroke fill;letter-spacing:.035em}\n/* 延续原作的同一张压印纸背。正文始终为可选取文本。 */\n.w6 .w6-back{--cut:polygon(50.7% 0,100% 40.7%,79.6% 100%,20.1% 100%,0 40.9%);color:#371e21;clip-path:var(--cut);background:linear-gradient(117deg,#533019 5%,#fad985 22%,#774520 41%,#e8b461 58%,#fff1b9 72%,#87481a 88%);isolation:isolate;line-height:1.35;text-align:center}\n.w6 .w6-back:before,.w6 .w6-back:after,.w6 .w6-stock{content:'';position:absolute;clip-path:var(--cut);pointer-events:none;z-index:-1}.w6 .w6-back:before{inset:1.5% 1.2% 1.1%;background:repeating-linear-gradient(42deg,#f8ce8021 0 1px,transparent 1px 4px),repeating-linear-gradient(-42deg,#c093471f 0 1px,transparent 1px 5px),linear-gradient(122deg,#33263b,#191d36 38%,#312a46 78%,#1a162e)}.w6 .w6-back:after{inset:5.1% 4.1% 3.6%;background:linear-gradient(118deg,#b68544,#ffe3a1 26%,#835021 62%,#f7d082)}.w6 .w6-stock{inset:6% 4.9% 4.35%;z-index:0;background:repeating-linear-gradient(78deg,#6e30100b 0 1px,transparent 1px 4px),repeating-linear-gradient(9deg,#703e1b0b 0 1px,transparent 1px 5px),radial-gradient(ellipse closest-side at 48% 53%,#fff4d6,#f0d8a8 76%,#ddb276 102%,#af7341 138%)}\n.w6 .w6-back>*:not(.w6-stock){position:absolute;left:50%;translate:-50% -50%;user-select:text}.w6 .w6-mark{top:19%;width:25%;font:bold 3.1cqi/1.15 Georgia,serif;color:#673727;letter-spacing:.14em}.w6 .w6-mark:after{display:block;content:'';width:13%;aspect-ratio:1;margin:9% auto 0;rotate:45deg;border:3px double currentColor}.w6 .w6-num{top:29.8%;max-width:40%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:bold 4.2cqi/1.4 Georgia,serif;letter-spacing:.09em;color:#753628}.w6 .w6-name,.w6 .w6-role{width:63%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w6 .w6-name{top:38%;font-weight:700;letter-spacing:.045em;font-size:6.45cqi}.w6 .w6-role{top:46%;font-size:4.5cqi;width:69%;color:#4b2a21}.w6 .w6-hr{top:52.6%;height:5px;width:48%;border-block:1px solid #9f713c}.w6 .w6-hr:after{content:'';width:9px;height:9px;display:block;position:absolute;top:50%;left:50%;translate:-50% -50%;rotate:45deg;background:#6d3821;outline:3px solid #f6deb2}\n.w6 .w6-excerpt{top:66.5%;width:54%;font-size:clamp(13px,4.16cqi,19px);line-height:1.51;max-height:6.04em;text-align:justify;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;white-space:pre-line}.w6 .w6-read{top:84%;width:48%;font-size:clamp(13px,4.25cqi,19px);font-weight:bold;color:#652426;text-decoration:underline;text-underline-offset:.32em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w6 .w6-read:focus-visible{outline-color:#642227}.w6 .w6-edition{top:91%;font-size:3.1cqi;letter-spacing:.2em;color:#674327;width:47%}\n.w6 .w6-leaf{background:var(--paper);padding:17px clamp(14px,5%,24px) 8px;margin:16px 1px 4px;border-block:3px double var(--rule);box-shadow:0 4px 8px #36230e0c;user-select:text}.w6 .w6-leaf h3{font-size:1.23em;line-height:1.5}.w6 .w6-by{font-size:.94em;color:var(--muted);line-height:1.65;border-bottom:1px solid var(--rule);margin:.28em 0 .75em;padding-bottom:.7em}.w6 .w6-story{font-size:1.02em;line-height:1.95;white-space:pre-wrap;tab-size:2}.w6 .w6-fold{display:block;margin:5px auto;color:var(--red);text-decoration:underline;text-underline-offset:.3em;font-size:15px}\n.w6 .w6-credit{text-align:center;margin:12px 0 0;font-size:15px;font-weight:bold;letter-spacing:.035em;user-select:text}.w6 .w6-hint,.w6 .w6-note{font-size:14px;line-height:1.55;text-align:center;color:var(--muted);margin:3px auto 8px}.w6 .w6-note{color:var(--red);font-weight:600}.w6 .w6-nav{display:flex;align-items:stretch;justify-content:space-evenly;padding:1px 0;border-top:1px solid var(--rule);border-bottom:3px double var(--rule)}.w6 .w6-nav button{font-size:15px;font-weight:600;flex:1;position:relative;min-width:0;padding:2px 4px}.w6 .w6-nav button:first-child{color:var(--red)}.w6 .w6-nav button+button:before{content:'';position:absolute;left:0;top:33%;bottom:33%;border-left:1px solid var(--rule)}.w6 .w6-open{width:100%;border-block:3px double var(--rule);min-height:54px;font-weight:bold}.w6 .w6-alert{font-size:15px;text-align:center;color:var(--ink);padding:14px 10px;border-block:1px solid var(--rule);margin:10px 0;white-space:pre-line}.w6[data-plain] .w6-leaf{margin:9px 0 0;padding:12px 0;box-shadow:none;background:none}\n@container(max-width:340px){.w6 .w6-line{font-size:13px;letter-spacing:.05em;gap:7px}.w6 .w6-hint,.w6 .w6-note{font-size:13px}.w6 .w6-nav button,.w6 .w6-credit{font-size:14px}}\n@container(max-width:278px){.w6 .w6-excerpt{-webkit-line-clamp:3;max-height:4.53em}.w6 .w6-nav{flex-wrap:wrap}.w6 .w6-nav button{flex-basis:50%}.w6 .w6-edition{display:none}}\n",
art: {"wizard-records": "\n[\n{\"portraitKey\":\"botanist\",\"number\":\"037\",\"name\":\"艾薇拉·苔钟\",\"identity\":\"第七温室的植物学家\",\"tab\":\"植物学\",\"ink\":\"#71304b\",\"bio\":\"她把雷雨一滴滴移栽进玻璃花盆。开花时，整座温室都听得见海声。\\n\\n艾薇拉的银发并非天生。二十七岁那年，她替一株怕黑的夜蕨守了整个冬天，鬓边就此结了一层不化的月光。她的圆眼镜里，一片看得见根，另一片看得见植物昨夜做过的梦。\\n\\n若画中只剩一间空温室，请不要敲玻璃。她多半正沿着边框外那条小径，去给一朵走失的云授粉。\"},\n{\"portraitKey\":\"astronomer\",\"number\":\"038\",\"name\":\"奥伦·星汐\",\"identity\":\"潮汐台的巡夜天文学家\",\"tab\":\"天文学\",\"ink\":\"#244779\",\"bio\":\"奥伦发现了一颗每逢星期三便迟到的星星。他为它校了十七年钟，才发现慢的是海。\\n\\n在潮汐台，星图全画在浅浅的铜盘底。奥伦每晚舀一勺海水进去，把黄铜望远镜倒过来，沿着水面的倒影寻找岸上尚未升起的星座。\\n\\n他留给学徒的最后一道题是：从一片没有月亮的海上，把渔船领回家。答案藏在蓝袍下摆最靠近靴子的七针金线里。\"},\n{\"portraitKey\":\"potioneer\",\"number\":\"039\",\"name\":\"沈檀青\",\"identity\":\"南桥药局的魔药师\",\"tab\":\"魔药学\",\"ink\":\"#345037\",\"bio\":\"南桥药局只在雾天开门。柜上最小的一瓶，装着一个人开口道歉前需要的那口气。\\n\\n沈檀青年轻时做过调香师。她凭鼻子分得清刚熄灭的烛火、夏天第一封家书和迟了三年的告别。她用这门本事调出了一味归途剂，让迷路的人闻见自家厨房。\\n\\n瓶签上只有一条禁忌：不要在面包铺里拔开塞子。那次试药后，半座镇子的人在同一扇门口排到了天亮。\"},\n{\"portraitKey\":\"historian\",\"number\":\"040\",\"name\":\"塞文·墨堤\",\"identity\":\"旧城档案馆的历史学家\",\"tab\":\"历史学\",\"ink\":\"#824829\",\"bio\":\"有一年，旧城从所有地图上消失了。塞文凭一叠洗衣账单，找回了它的十二条街。\\n\\n他先按墨水褪色的深浅排出雨季，再请纸上的水印说出河流的走向。最后一条死巷藏在一枚歪斜的指印里，连那户人家门前的猫都还在。\\n\\n他臂弯里那卷羊皮纸，记的是从未登上纪念碑的名字。每添一个，纸卷就短一寸。等它完全消失，旧城便会回来。\"},\n{\"portraitKey\":\"creature-scholar\",\"number\":\"041\",\"name\":\"阿玛拉·赤羽\",\"identity\":\"远谷神奇动物学者\",\"tab\":\"神奇动物\",\"ink\":\"#922e24\",\"bio\":\"阿玛拉第一次见到隐身狮，是因为草地上有一块阳光正在打呼噜。\\n\\n她在那块阳光旁边坐了四十三天，每天只往手套里塞一片新鲜薄荷。第四十四天，狮子把一只幼崽放到她膝上，自己去河里洗了个澡。\\n\\n从此她的野外手册里多了一栏，专门记下动物希望人类离它多远。隐身狮那页写着：两步半。若带着薄荷，可以少半步。\"},\n{\"portraitKey\":\"artisan\",\"number\":\"042\",\"name\":\"路德·锡衡\",\"identity\":\"银巷的魔法工匠\",\"tab\":\"魔法工艺\",\"ink\":\"#59636b\",\"bio\":\"路德专修没有钥匙孔的锁。他用一枚单片眼镜，检查金属里究竟藏着哪一句承诺。\\n\\n温室的铜门曾经坏过一回，谁来都只肯开一条缝。路德拆下合页，发现有个孩子说过明天再来，门一直在等。他便在门边装了一只会把昨天拨回来的小轮。\\n\\n那只轮子一年只转一次。转动时，门外总有一个满头白发的孩子，捧着一盆刚刚发芽的夜蕨。\"}\n]\n"},
images: [(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-4.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-5.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-6.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-7.webp')]
}, function mountChocolateFrog({paperModule,resource,paperScope,listen,images,isBundledImage}) {
/* 编译入口：七处各替换一次，值为含前缀的完整 WebP data URI。 */
const DEFAULT_FRAME=(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-1.webp');
const WIZARD_PLATES=Object.freeze({botanist:(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-2.webp'),astronomer:(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-3.webp'),potioneer:(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-4.webp'),historian:(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-5.webp'),'creature-scholar':(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-6.webp'),artisan:(__DSH_ART_PREFIX__ + 'harry-potter/chocolate-frog-7.webp')});


/* 宿主接口：paperModule.mountComponent(root, {fields,skin:{preset,emblem,labels},textures:{frame,portrait},state,mode,dark,reducedMotion,plain,onStateChange})。
   返回 update(局部补丁)、dispose()。仅使用一套原作，skin 只覆盖 labels。
   字段可为对象、四至五项数组或带竖线的指令。宿主传入的 blob 地址由宿主管理。
   state={side:'front'|'back',away,expanded,collapsed}；回填状态不回声。 */
(()=>{
const records=JSON.parse(resource('wizard-records').textContent);
const catalog=new Map(records.map(r=>[r.portraitKey,r]));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const words={title:'巧克力蛙 · 巫师画片',number:'收藏编号',front:'正面',back:'背面',flip:'翻面',away:'离框',recall:'召回',reset:'复位',collapse:'收起',open:'重新打开',read:'展开传记',fold:'收起传记',in:'画中',out:'已离框',hint:'轻点画片或悬停 1.5 秒离框，再点召回',empty:'画中只余温室。轻点画片召回',reverse:'画片背面 · 展开传记可选取全文',full:'画片背面 · 传记已展开',none:'尚未录入人物简介。',frame:'金蛙画框与空温室',loading:'正在装入图版…',missing:'原图尚未装入。请在「原图与离线装订」选择 WebP，或切换纯文本。',edition:'巫师收藏画片',fallback:'未匹配馆藏，暂用植物学家肖像。请指定肖像键或替换图片。',custom:'正在使用自选肖像。'};
const initial=()=>({side:'front',away:false,expanded:false,collapsed:false});
const same=(a,b)=>a.side===b.side&&a.away===b.away&&a.expanded===b.expanded&&a.collapsed===b.collapsed;
function normalized(s,p){if(p==null)return initial();const n={...s};if(own(p,'side'))n.side=p.side==='back'?'back':'front';else if(own(p,'flipped'))n.side=p.flipped?'back':'front';for(const k of ['away','expanded','collapsed'])if(own(p,k))n[k]=!!p[k];return n}
function parse(v){
 if(typeof v==='string')v=v.trim().replace(/^【|】$/g,'').split(/[|｜]/).map(t=>t.trim());
 if(Array.isArray(v)){const a=v.slice();if(a[0]==='巫师画片')a.shift();v={name:a[0],identity:a[1],number:a[2],bio:a[3],portraitKey:a[4]??''}}
 const out={};for(const [k,names] of Object.entries({name:['name','姓名'],identity:['identity','role','title','身份'],number:['number','no','serial','id','编号'],bio:['bio','biography','intro','description','简介','人物简介','传记'],portraitKey:['portraitKey','肖像','肖像键']})){
  const alias=names.find(n=>v&&own(v,n)&&v[n]!==undefined);if(alias)out[k]=String(v[alias]??'');
 }
 if(own(out,'portraitKey'))out.portraitKey=out.portraitKey.trim().replace(/^(?:肖像|portraitKey)\s*[=＝:：]\s*/i,'').trim().toLowerCase();return out;
}
function pick(f){
 const key=f.portraitKey?.trim();if(key)return catalog.get(key)||null;
 const n=f.name?.trim();if(n)return records.find(r=>r.name===n)||null;
 const num=String(f.number??'').trim().replace(/^(?:Nº|No\.?|#)\s*/i,'');return records.find(r=>r.number===num.padStart(3,'0'))||null;
}
/* 切人时丢弃上一人的隐含键和正文；仅修订传记、身份时保留原来的配图。 */
function merge(old,value){
 if(value==null)return {...records[0]};const f=parse(value),has=k=>own(f,k);
 if(!has('name')&&!has('number')&&!has('portraitKey'))return {...old,...f};
 const hit=pick(f);const different=(has('name')&&f.name!==old.name)||(has('number')&&f.number!==old.number)||(has('portraitKey')&&f.portraitKey!==old.portraitKey);
 if(!different&&!has('portraitKey'))return {...old,...f};
 const partial=!has('name')&&!has('number')&&has('portraitKey')&&!f.portraitKey;
 const base=partial?old:hit||{name:'',number:'',identity:'',bio:'',portraitKey:''};
 const next={...base,...f};if(!has('portraitKey'))next.portraitKey=hit?.portraitKey||'';
 return next;
}
/* 空标记只在直接打开本地文件时尝试同目录原图，绝不回退到远程 URL。 */
function source(v,key){const src=v||(key==='frame'?DEFAULT_FRAME:WIZARD_PLATES[key]);if(isBundledImage(src)||typeof src==='string'&&/^(?:data:image\/(?:webp|png|jpeg|avif);base64,|blob:)/i.test(src))return src;if(!v&&location.protocol==='file:'&&document.baseURI.startsWith('file:'))return './wizard-'+key+'.webp';return ''}
/* 700 × 763 原稿双拱内沿，含右侧卷草和底部铭牌上沿。 */
const aperture=[[354,251],[359,242],[363,232],[370,221],[378,213],[388,206],[398,201],[409,198],[420,197],[430,199],[440,204],[449,212],[455,221],[459,232],[460,242],[457,250],[465,253],[467,246],[474,240],[482,237],[490,236],[499,238],[507,242],[514,249],[519,257],[522,268],[523,279],[521,290],[518,302],[512,306],[511,315],[522,311],[527,307],[535,306],[544,307],[553,312],[562,321],[569,333],[573,347],[575,363],[577,379],[576,405],[574,447],[571,487],[567,531],[563,572],[559,605],[547,608],[538,613],[530,622],[520,619],[507,616],[491,616],[479,618],[468,623],[462,630],[434,624],[402,620],[372,618],[350,617],[322,618],[291,620],[263,624],[240,630],[233,623],[223,618],[211,616],[197,616],[185,618],[174,622],[165,614],[154,609],[145,607],[142,565],[138,520],[135,474],[132,429],[128,388],[127,365],[129,347],[133,333],[139,322],[146,314],[155,309],[165,306],[175,307],[185,311],[196,316],[195,305],[189,299],[187,290],[186,280],[187,268],[191,256],[197,248],[205,241],[215,237],[225,236],[235,239],[243,245],[247,254],[255,251],[252,243],[254,230],[259,220],[265,212],[274,205],[285,200],[296,198],[307,199],[318,202],[330,209],[339,217],[346,227],[351,240]];
const clip='polygon('+aperture.map(([x,y])=>(100*x/700).toFixed(3)+'% '+(100*y/763).toFixed(3)+'%').join(',')+')';
const registry=new WeakMap();let serial=0;
function mountComponent(root,options={}){
 if(!root||typeof root.replaceChildren!=='function')throw new TypeError('需要有效的挂载节点');registry.get(root)?.dispose();
 const id='dsw6-'+(++serial),base=document.createElement('section');base.className='w6';base.lang='zh-CN';
 base.innerHTML=`<div class="w6-book"><header class="w6-line"><h2></h2><bdi></bdi></header><button class="w6-open" data-do="open" type="button" aria-expanded="false" aria-controls="${id}-content" hidden></button><div id="${id}-content"><p class="w6-alert" role="status" hidden></p><figure class="w6-object" hidden><div class="w6-face"><div class="w6-window"><div class="w6-actor" hidden></div></div><button type="button" class="w6-hit" data-do="walk" aria-describedby="${id}-hint"></button><svg class="w6-print" viewBox="0 0 700 763" preserveAspectRatio="none" aria-hidden="true"><defs><path id="${id}-arc" fill="none"/></defs><text text-anchor="middle"><textPath href="#${id}-arc" startOffset="50%"></textPath></text></svg></div><section class="w6-back" hidden><div class="w6-stock" aria-hidden="true"></div><span class="w6-mark" aria-hidden="true">DSH<br>TAVERN</span><bdi class="w6-num"></bdi><h3 class="w6-name"></h3><p class="w6-role"></p><span class="w6-hr" aria-hidden="true"></span><p class="w6-excerpt"></p><button type="button" class="w6-read" data-do="read" aria-controls="${id}-leaf"></button><small class="w6-edition"></small></section></figure><p class="w6-credit" aria-live="polite" aria-atomic="true"></p><article class="w6-leaf" id="${id}-leaf" aria-labelledby="${id}-name" tabindex="-1" hidden><h3 id="${id}-name"></h3><p class="w6-by"></p><p class="w6-story"></p><button type="button" data-do="fold" class="w6-fold" aria-controls="${id}-leaf"></button></article><p class="w6-note" role="status" hidden></p><p class="w6-hint" role="status" aria-live="polite" aria-atomic="true" id="${id}-hint"></p><nav class="w6-nav"><button type="button" data-do="walk"></button><button type="button" data-do="flip"></button><button type="button" data-do="reset"></button><button type="button" data-do="collapse" aria-expanded="true" aria-controls="${id}-content"></button></nav></div></div>`;
 root.replaceChildren(base);
 const q=t=>base.querySelector(t),line=q('h2'),num=q('.w6-line bdi'),open=q('.w6-open'),content=q('#'+id+'-content'),alert=q('.w6-alert'),stage=q('figure'),face=q('.w6-face'),actor=q('.w6-actor'),hit=q('.w6-hit'),back=q('.w6-back'),read=q('.w6-read'),leaf=q('article'),fold=q('.w6-fold'),note=q('.w6-note'),credit=q('.w6-credit'),hint=q('.w6-hint'),nav=q('nav');
 const [walk,flip,reset,collapse]=nav.children;q('.w6-window').style.clipPath=clip;
 const mq=window.matchMedia?.('(prefers-reduced-motion: reduce)'),off=[];
 const listen=(el,k,fn,opt)=>{el.addEventListener(k,fn,opt);off.push(()=>el.removeEventListener(k,fn,opt))};
 let s=initial(),data={...records[0]},labels={...words},tex={frame:null,portrait:null},prefs={plain:false,mode:'interactive',dark:false,reducedMotion:false},notify=null;
 let dead=false,plain=false,visible=true,observer=null,wait=0,moving=null,started=false,printed=null,matched=records[0],key='botanist',lastError='';
 const images={frame:null,portrait:null};
 const txt=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 const ready=()=>images.frame?.ok===true&&images.portrait?.ok===true;
 const front=()=>!dead&&!plain&&!s.collapsed&&s.side==='front'&&!stage.hidden&&ready();
 function cancelWait(){clearTimeout(wait);wait=0}
 function stop(){cancelWait();if(moving){moving.onfinish=null;moving.oncancel=null;moving.cancel();moving=null}actor.hidden=s.away||!ready()}
 /* 每个槽只有一个有效的图像节点。切换即断开旧回调和源，画框不参与换人。 */
 function release(slot){const x=images[slot];if(!x)return;images[slot]=null;if(x.img){x.img.onload=x.img.onerror=null;x.img.removeAttribute('src');x.img.remove()}}
 function requireImage(slot,url){
  if(images[slot]?.url===url)return;
  release(slot);const item={url,ok:url?null:false,img:null};images[slot]=item;if(!url)return;
  const img=document.createElement('img');item.img=img;img.decoding='async';img.draggable=false;img.hidden=true;
  if(slot==='frame'){img.className='w6-frame';face.prepend(img)}else actor.append(img);
  const settle=ok=>{if(dead||images[slot]!==item)return;img.onload=img.onerror=null;item.ok=ok;img.hidden=!ok;draw()};
  img.onload=()=>settle(img.naturalWidth>0&&img.naturalHeight>0);img.onerror=()=>settle(false);img.src=url;
 }
 function align(){
  /* 实图鞋底约在 656/680。两位头顶从 112 行开始，其余约 38 行。
     可见身高统一约 344 单位，落脚 y=602，发顶 y=258，给金尖留白。 */
  const custom=!!tex.portrait&&!catalog.has(tex.plateKey);
  const first=key==='potioneer'||key==='creature-scholar'?112:38;
  const h=custom?344:344*680/(656-first),sole=custom?1:656/680;
  actor.style.height=(100*h/763)+'%';actor.style.top=(100*(602-h*sole)/763)+'%';actor.style.setProperty('--ground',(100*(1-sole)-2.6)+'%');actor.style.transformOrigin='50% '+(100*sole)+'%';
 }
 function syncArt(){
  if(plain){release('portrait');release('frame');return}
  if(s.collapsed)return;
  align();requireImage('frame',source(tex.frame,'frame'));requireImage('portrait',source(tex.portrait,key));
 }
 /* 只有短时离框动作。中途反向直接倒放当前步态；结束即撤掉合成动画。 */
 function stride(){
  cancelWait();if(!front()||!visible||document.hidden||!base.isConnected||mq?.matches||prefs.reducedMotion||!actor.animate){stop();return}
  if(moving){moving.reverse();return}
  const frames=[{offset:0,transform:'translate(0%,0%) rotate(0deg)'}],land=[0,5.5,13.6,21.8,30.1,39,49];
  for(let i=0;i<6;i++){
   const a=land[i],b=land[i+1],sign=i%2?-1:1;
   frames.push({offset:(i+.43)/6,transform:`translate(${a+(b-a)*.45}%,${-1.21-i%2*.24}%) rotate(${sign*.98+.43}deg)`},{offset:(i+1)/6,transform:`translate(${b}%,${i===5?0:.12}%) rotate(${i===5?0:-sign*.38}deg)`});
  }
  actor.hidden=false;const motion=actor.animate(frames,{duration:1460,easing:'linear',fill:'both',direction:s.away?'normal':'reverse'});moving=motion;
  motion.onfinish=()=>{if(dead||moving!==motion)return;actor.hidden=s.away;moving=null;motion.onfinish=null;motion.cancel()};
 }
 /* 姓名沿原卷轴中轴弯排。完整姓名另印在图录、背页及纯文本中。 */
 function typeset(){if(printed===data.name)return;printed=data.name;
  const list=[];for(const c of data.name.replace(/\s+/g,' ').trim()){list.push(c);if(list.length>38)break}
  const weight=t=>Array.from(t).reduce((x,c)=>x+(/[\u0000-\u00ff]/.test(c)?(/[MW@]/.test(c)?1:.69):1.06),0);
  const budget=248;let value=list.join(''),size=Math.min(33,budget/Math.max(1,weight(value)));
  if(size<25){while(list.length&&weight(list.join('')+'…')*25>budget)list.pop();value=list.join('')+'…';size=25}
  const y=650+size*.34,text=q('.w6-print text');q('.w6-print path').setAttribute('d',`M 216 ${y+24} Q 350 ${y-24} 484 ${y+24}`);
  text.setAttribute('font-size',size.toFixed(2));text.querySelector('textPath').textContent=value;text.removeAttribute('textLength');text.removeAttribute('lengthAdjust');
  if(value&&text.getComputedTextLength?.()>budget){text.setAttribute('textLength',budget);text.setAttribute('lengthAdjust','spacingAndGlyphs')}
 }
 function printBack(){const name=q('.w6-name'),role=q('.w6-role');txt(q('.w6-num'),'Nº '+data.number);txt(name,data.name);txt(role,data.identity);name.title=data.name;role.title=data.identity;
  name.style.fontSize=Math.max(4.25,Math.min(6.45,58/Math.max(1,data.name.length)))+'cqi';role.style.fontSize=Math.max(3.85,Math.min(4.5,65/Math.max(1,data.identity.length)))+'cqi';
  txt(q('.w6-excerpt'),data.bio.trim().slice(0,280).split(/\n\s*\n/)[0]||labels.none);txt(q('.w6-edition'),labels.edition);txt(read,s.expanded?labels.fold:labels.read);read.setAttribute('aria-expanded',String(s.expanded));
 }
 function draw(){
  const reverse=s.side==='back',full=reverse&&s.expanded;
  base.toggleAttribute('data-dark',!!prefs.dark);base.toggleAttribute('data-plain',plain);base.setAttribute('aria-label',labels.title+' · '+data.name);base.dataset.portraitKey=key;
  txt(line,labels.title);txt(num,'Nº '+data.number);num.setAttribute('aria-label',labels.number+' '+data.number);
  open.hidden=!s.collapsed;content.hidden=s.collapsed;txt(open,labels.open+' · '+data.name);
  if(s.collapsed)return;
  const missing=!plain&&(images.frame?.ok===false||images.portrait?.ok===false),waiting=!plain&&!reverse&&!ready();
  alert.hidden=!waiting;stage.hidden=plain||(!reverse&&images.frame?.ok!==true);face.hidden=reverse;back.hidden=!reverse;
  if(waiting)txt(alert,missing?labels.missing:labels.loading);
  if(images.frame?.img)images.frame.img.alt=labels.frame;if(images.portrait?.img)images.portrait.img.alt=data.name+' · '+data.identity;
  if(!moving)actor.hidden=s.away||!ready();hit.disabled=!ready();hit.setAttribute('aria-label',(s.away?labels.recall:labels.away)+' · '+data.name);
  if(!stage.hidden){if(reverse)printBack();else typeset()}
  credit.hidden=plain||full;txt(credit,[data.name,data.identity].filter(Boolean).join('　/　'));
  leaf.hidden=!plain&&!full;
  if(!leaf.hidden){txt(q('.w6-leaf h3'),data.name);txt(q('.w6-by'),[data.identity,labels.number+' '+data.number].filter(Boolean).join('　·　'));txt(q('.w6-story'),data.bio||labels.none);fold.hidden=plain;txt(fold,labels.fold)}
  const custom=tex.portrait&&!catalog.has(tex.plateKey);const warning=custom?labels.custom:!matched?labels.fallback:'';note.hidden=!warning;txt(note,warning);
  const status=plain?(reverse?labels.back:labels.front)+' · '+(s.away?labels.out:labels.in):reverse?(full?labels.full:labels.reverse):waiting?'':s.away?labels.empty:labels.hint;
  hint.hidden=!status;txt(hint,status);txt(walk,s.away?labels.recall:labels.away);txt(flip,reverse?labels.front:labels.flip);txt(reset,labels.reset);txt(collapse,labels.collapse);
  walk.disabled=!plain&&!ready();walk.setAttribute('aria-pressed',String(s.away));flip.setAttribute('aria-pressed',String(reverse));nav.setAttribute('aria-label',labels.title);
  const err=missing&&waiting?key+':'+images.frame?.ok+':'+images.portrait?.ok:'';
  if(err!==lastError){lastError=err;if(err)base.dispatchEvent(new CustomEvent('wizard-art-needed',{bubbles:true,detail:{portraitKey:key}}))}
 }
 function report(){if(typeof notify==='function')notify({...s})}
 function change(patch,why){if(dead)return;cancelWait();const next=normalized(s,patch);if(same(s,next)){if(why==='reset')stop();return}
  const animate=why==='walk'&&front(),opened=s.collapsed&&!next.collapsed,focused=base.contains(paperScope.activeElement);if(!animate)stop();s=next;if(opened)syncArt();draw();if(animate)stride();
  if(why==='collapse')open.focus({preventScroll:true});else if(why==='open')collapse.focus({preventScroll:true});else if(why==='read'&&s.expanded)leaf.focus();else if(why==='fold'&&!s.expanded&&!plain)read.focus();else if(focused&&paperScope.activeElement?.closest('[hidden]'))flip.focus({preventScroll:true});
  report();
 }
 function pressed(e){const b=e.target.closest('button[data-do]');if(!b||b.disabled||!base.contains(b))return;cancelWait();switch(b.dataset.do){
   case 'walk':change({side:'front',away:!s.away},'walk');break;
   case 'flip':change({side:s.side==='front'?'back':'front'},'flip');break;
   case 'read':case 'fold':change({expanded:!s.expanded},b.dataset.do);break;
   case 'reset':change(initial(),'reset');break;
   case 'collapse':change({collapsed:true},'collapse');break;
   case 'open':change({collapsed:false},'open');break;
  }}
 function keys(e){if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;cancelWait();
  if(e.key==='Escape'){e.preventDefault();change(initial(),'reset');if(!base.contains(paperScope.activeElement))reset.focus({preventScroll:true});return}
  if(!s.collapsed&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   if((e.key==='ArrowUp'||e.key==='ArrowDown')&&leaf.contains(e.target))return;
   e.preventDefault();if(e.repeat)return;const leaving=stage.contains(e.target)||leaf.contains(e.target);change({side:s.side==='front'?'back':'front'},'flip');if(leaving)flip.focus({preventScroll:true});
  }
 }
 /* Enter 和空格使用原生按钮语义。鼠标定时器只在正面、人物可见时存在。 */
 listen(base,'click',pressed);listen(base,'keydown',keys);listen(hit,'pointerenter',e=>{
  if(!front()||e.pointerType!=='mouse'||e.buttons||s.away||moving||wait||!visible||document.hidden)return;
  wait=setTimeout(()=>{wait=0;if(front()&&!s.away&&visible&&!document.hidden&&hit.matches(':hover'))change({away:true},'walk')},1500);
 });
 for(const event of ['pointerleave','pointercancel','pointerdown'])listen(hit,event,cancelWait);
 listen(window,'blur',stop);listen(window,'pagehide',stop);listen(document,'visibilitychange',stop);
 if(mq?.addEventListener)listen(mq,'change',stop);else if(mq?.addListener){mq.addListener(stop);off.push(()=>mq.removeListener(stop))}
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(dead||!entries.length)return;visible=entries[entries.length-1].isIntersecting;if(!visible)stop()});observer.observe(stage)}
 function update(p={}){if(dead||!p)return;
  let dirty=!started;const set=(obj,k,v)=>{if(obj[k]===v)return false;obj[k]=v;dirty=true;return true};
  const oldKey=key,oldSource=tex.portrait,prev=s,oldName=data.name,oldNumber=data.number;
  if(own(p,'fields')){const d=merge(data,p.fields);for(const k of ['name','identity','number','bio','portraitKey'])set(data,k,d[k]??'');matched=pick(data);key=matched?.portraitKey||'botanist'}
  if(p.skin?.labels)for(const k of Object.keys(words))if(own(p.skin.labels,k))set(labels,k,String(p.skin.labels[k]??words[k]));
  for(const k of Object.keys(prefs))if(own(p,k))set(prefs,k,p[k]);
  if(own(p,'textures')){for(const k of ['frame','portrait','plateKey'])if(p.textures==null||own(p.textures,k))set(tex,k,p.textures?.[k]||null);if(p.textures&&own(p.textures,'portrait')&&!own(p.textures,'plateKey'))set(tex,'plateKey',null)}
  if(own(p,'onStateChange'))notify=p.onStateChange;
  const switched=started&&(key!==oldKey||data.name!==oldName||data.number!==oldNumber||oldSource!==tex.portrait);
  const next=switched?initial():own(p,'state')?normalized(s,p.state):s;
  if(!dirty&&same(s,next))return;started=true;stop();s=next;plain=!!prefs.plain||['plain','text','plain-text'].includes(prefs.mode);
  if(switched)release('portrait');if(plain||s.collapsed){if(plain||images.frame?.url!==source(tex.frame,'frame'))release('frame');if(plain||images.portrait?.url!==source(tex.portrait,key))release('portrait')}
  syncArt();draw();if(switched&&!same(prev,s))report();
 }
 function dispose(){if(dead)return;dead=true;stop();observer?.disconnect();for(const remove of off.splice(0))remove();release('portrait');release('frame');notify=null;tex={};base.remove();registry.delete(root)}
 const api={update,dispose};registry.set(root,api);try{update(options)}catch(err){dispose();throw err}return api;
}
/* 预览台也走同一解析器，不另写一套猜测规则。 */
mountComponent.parseFields=parse;mountComponent.resolvePortraitKey=v=>pick(parse(v))?.portraitKey||null;
paperModule.mountComponent=mountComponent;
})();
return paperModule.mountComponent
})
