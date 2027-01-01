import { defineMagic } from './mount.js'

export default defineMagic({
css: "\n* {box-sizing:border-box}\nbody {margin:0}\narticle {\n  --ink:#28190e; --accent:#772617;\n  margin:0 auto; width:min(100%,610px); max-height:1760px; overflow:auto;\n  padding: min(8vw,49px) min(7vw,43px) min(9vw,55px);\n  background:#ecd09b url(\"" + (__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-1.webp') + "\") center/100% 100%;\n  color:var(--ink); font:clamp(14px,3.5vw,19px)/1.62 Georgia,\"Songti SC\",\"Noto Serif CJK SC\",SimSun,serif;\n  overflow-wrap:anywhere; text-align:center;\n}\narticle[data-skin=\"silver\"] {filter:grayscale(1) contrast(1.08)}\narticle[data-skin=\"evening\"] {--accent:#234840; background-color:#dfdcc3; background-blend-mode:luminosity}\nheader {display:flex;align-items:center;justify-content:space-between;margin:1% 0 2%}\nheader img {width:17%;mix-blend-mode:multiply}\nheader svg {width:33%;fill:currentColor;font:bold 56px Georgia,serif;letter-spacing:-3px}\nheader svg:last-child {width:47%}\naside,footer {display:flex;align-items:center;justify-content:space-between;gap:1ch;border-block:1px solid;padding:.28em 0;font-size:.8em;letter-spacing:.05em}\naside {border-top:4px double}\naside b {color:var(--accent);flex-shrink:0;letter-spacing:.18em}\nh1 {font-size:clamp(21px,6.4vw,39px);line-height:1.22;margin:.34em 0;text-wrap:balance;letter-spacing:.025em}\nbutton {display:block;width:100%;position:relative;overflow:hidden;border:1px solid;padding:3px;background:transparent;color:inherit;cursor:pointer;font:inherit}\nbutton:focus-visible {outline:3px solid var(--accent);outline-offset:2px}\n.plate {display:grid;grid-template-columns:minmax(0,1fr);position:relative;overflow:hidden;background:#21180f;isolation:isolate}\n.plate img {grid-area:1/1;align-self:center;width:100%;display:block;aspect-ratio:3/2}\n.owl {position:absolute;inset:0;transform-origin:54% 24%;animation:glide 6s ease-in-out infinite alternate}\n@keyframes glide {from{transform:translate(-4%,2%) rotate(-7deg) scale(.9)}to{transform:translate(6%,-4%) rotate(5deg) scale(1.22)}}\n.hint {position:absolute;bottom:0;left:0;right:0;padding:2em 0 .55em;background:linear-gradient(transparent,#140c06ed);color:#fff1cb;letter-spacing:.12em;font-size:.87em}\n.secret {position:relative;grid-area:1/1;display:grid;align-content:center;padding:2em 6% 3em;color:#ffebbc;background:#1c1009cf;white-space:pre-wrap;opacity:0;transition:opacity .6s}\n[aria-expanded=true] .secret {opacity:1}\n[aria-expanded=true] .owl {animation:depart .75s ease-in both}\n@keyframes depart {to{transform:translate(42%,-45%) scale(4) rotate(-22deg)}}\n[aria-expanded=true] .hint {background:none}\n#message:not(:empty) {margin-top:.5em;padding:.55em;border-block:1px dashed;white-space:pre-wrap;font-weight:bold}\n.report {text-align:justify;white-space:pre-wrap;margin:.7em 0;column-rule:1px solid #49311e70;column-gap:1.5em}\n.report::first-letter {float:left;font-weight:bold;font-size:2.1em;line-height:1;margin:.06em .1em 0 0;color:var(--accent)}\n@media(min-width:420px){.report{columns:2}}\nfooter {font-size:clamp(9px,2.5vw,15px);border-bottom:4px double}\nfooter strong {color:var(--accent)}\narticle.paused .owl {animation-play-state:paused}\n.still .owl {animation:none}\n.still .secret {transition:none}\n@media(prefers-reduced-motion:reduce){.plate .owl{animation:none}.plate .secret{transition:none}}\n",
images: [(__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-1.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-2.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-3.webp'), (__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-4.webp')]
}, function mountDailyProphet({paperModule,resource,paperScope,listen,images}) {
paperModule.mountComponent = function(root, props) {
  root.innerHTML = `<article>
    <header><svg viewBox="0 0 140 52"><text y="45" textLength="138" lengthAdjust="spacingAndGlyphs">DAILY</text></svg><img src="${(__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-2.webp')}" alt=""><svg viewBox="0 0 200 52"><text y="45" textLength="198" lengthAdjust="spacingAndGlyphs">PROPHET</text></svg></header>
    <aside><span class="date"></span><b></b><span class="price"></span></aside>
    <h1></h1>
    <button type="button" aria-controls="message">
      <span class="plate"><img src="${(__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-3.webp')}" alt="雾中的魔法街巷"><img class="owl" src="${(__DSH_ART_PREFIX__ + 'harry-potter/daily-prophet-4.webp')}" alt="">
        <span class="secret"><strong></strong><span id="message" aria-live="polite"></span></span>
        <span class="hint"></span>
      </span>
    </button>

    <div class="report"></div>
    <footer><strong></strong><span>✦</span><span class="edition"></span></footer>
  </article>`
  const $ = selector => root.querySelector(selector)
  const paper = $('article'), photo = $('button'), message = $('#message')
  let open = false
  function reveal(value) {
    open = value
    photo.setAttribute('aria-expanded', String(open))
    $('.hint').textContent = open ? '✦  还原照片  ✦' : '✦  轻触照片显影  ✦'
    const clue = props.fields?.[3] || ''
    $('.secret strong').textContent = open ? '✦  ' + (props.skin?.labels?.seal || '密讯') + '  ✦' : ''
    message.textContent = open ? clue : ''
  }
  function update(next) {
    props = next
    const [date, title, report] = props.fields || []
    const labels = props.skin?.labels || {}
    paper.dataset.skin = props.skin?.preset || 'sepia'
    paper.classList.toggle('still', !!props.reducedMotion)
    $('.date').textContent = date
    $('aside b').textContent = labels.header || '预言家日报'
    $('.price').textContent = labels.stamp || '五纳特'
    $('h1').textContent = title
    $('.report').textContent = report
    $('footer strong').textContent = labels.subtitle || '伦敦 · 对角巷'
    $('.edition').textContent = 'THE DAILY PROPHET'
    reveal(props.state?.open === true)
  }
  photo.onclick = () => {
    reveal(!open)
    props.onStateChange?.({ open })
  }
  const visible = show => paper.classList.toggle('paused', !show)
  visible(props.frames?.visible !== false)
  const unsubscribe = props.frames?.onVisibility(visible)
  update(props)
  return {update, dispose() { unsubscribe?.(); root.replaceChildren() }}
}
return paperModule.mountComponent
})
