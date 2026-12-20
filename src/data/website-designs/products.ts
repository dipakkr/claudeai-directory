import type { WebsiteDesign } from './types'

const sans = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif'
const condensed = 'Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif'

const headphones = `<svg class="headset" viewBox="0 0 640 475" role="img" aria-label="Studio headphones with a woven headband, sculpted metal ear cups and soft cushions">
<defs>
  <linearGradient id="steel"><stop stop-color="#77797e"/><stop offset=".13" stop-color="#fafafa"/><stop offset=".3" stop-color="#b6bac0"/><stop offset=".53" stop-color="#fff"/><stop offset=".84" stop-color="#44464b"/><stop offset="1" stop-color="#cfd0d3"/></linearGradient>
  <linearGradient id="satin" x1="0" x2=".12" y2="1"><stop stop-color="#fff"/><stop offset=".2" stop-color="#c8cbce"/><stop offset=".32" stop-color="#8b8e92"/><stop offset=".53" stop-color="#edeef0"/><stop offset=".85" stop-color="#999ca0"/><stop offset="1" stop-color="#44464a"/></linearGradient>
  <radialGradient id="shell" cx="24%" cy="28%" r="83%"><stop stop-color="#fff"/><stop offset=".22" stop-color="#ecedef"/><stop offset=".68" stop-color="#b7b9bd"/><stop offset=".9" stop-color="#909298"/><stop offset="1" stop-color="#d5d6d8"/></radialGradient>
  <radialGradient id="foam" cx=".35" cy=".4" r=".64"><stop stop-color="#15171a"/><stop offset=".48" stop-color="#27282c"/><stop offset=".76" stop-color="#666870"/><stop offset=".92" stop-color="#414348"/><stop offset="1" stop-color="#191b1e"/></radialGradient>
  <pattern id="knit" width="3" height="4" patternUnits="userSpaceOnUse"><path d="M0 0l1.5 2L3 0M0 2l1.5 2L3 2" fill="none" stroke="#080a0d" opacity=".55" stroke-width=".85"/></pattern>
  <path id="arch" d="M105 245C94 -25 546 -25 535 245" fill="none"/>
  <g id="cup">
    <rect x="96" y="178" width="19" height="104" rx="9" fill="url(#steel)"/>
    <g transform="rotate(-20 163 338)">
      <rect x="126" y="228" width="113" height="229" rx="56" fill="url(#foam)"/>
      <rect x="126" y="228" width="113" height="229" rx="56" fill="url(#knit)"/>
      <ellipse cx="212" cy="345" rx="22" ry="78" fill="#07080c" opacity=".8"/>
      <rect x="79" y="220" width="88" height="242" rx="44" fill="url(#steel)"/>
      <rect x="60" y="220" width="103" height="242" rx="50" fill="url(#satin)"/>
      <rect x="60" y="223" width="94" height="236" rx="47" fill="url(#shell)" stroke="#fff" stroke-opacity=".4"/>
      <rect x="66" y="253" width="79" height="172" rx="39" fill="none" stroke="#fff" opacity=".3"/>
      <path d="M109 324v29m-7-21v13m14-18v22m7-16v11" stroke="#64666a" opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <rect x="104" y="214" width="31" height="9" rx="4" fill="url(#steel)"/>
      <rect x="108" y="440" width="21" height="4" rx="2" fill="#25262a"/>
      <circle cx="97" cy="440" r="2" fill="#edfcff"/>
    </g>
  </g>
</defs>
<use href="#arch" stroke="#343539" stroke-width="39"/>
<use href="#arch" stroke="url(#knit)" stroke-width="39"/>
<use href="#arch" transform="translate(0 -14)" stroke="url(#satin)" stroke-width="26"/>
<use href="#arch" transform="translate(0 -20)" stroke="#fff" opacity=".65" stroke-width="2"/>
<use href="#cup"/><use href="#cup" transform="translate(640 0) scale(-1 1)"/>
</svg>`

const driver = `<svg viewBox="0 0 540 520" aria-hidden="true">
<defs>
  <radialGradient id="cone" cx=".4" cy=".46" r=".6"><stop stop-color="#151619"/><stop offset=".36" stop-color="#34373c"/><stop offset=".74" stop-color="#08090b"/><stop offset="1" stop-color="#53565c"/></radialGradient>
  <radialGradient id="dome" cx=".28" cy=".22" r=".8"><stop stop-color="#fff"/><stop offset=".34" stop-color="#8e97a0"/><stop offset=".76" stop-color="#343943"/><stop offset="1" stop-color="#121316"/></radialGradient>
  <pattern id="perforations" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.5" fill="#000"/></pattern>
</defs>
<g transform="translate(270 260) rotate(-42)">
  <circle r="250" fill="#19191c" stroke="url(#steel)" stroke-width="3"/>
  <circle r="239" fill="#42454a" stroke="#000" stroke-width="8"/>
  <circle r="239" fill="url(#perforations)"/>
  <circle r="205" fill="url(#cone)" stroke="url(#satin)" stroke-width="3"/>
  ${Array.from({length: 72}, (_, i) => `<path transform="rotate(${i * 5})" d="M0 -195Q24 -125 9 -83L16 -82Q35 -122 0 -195" fill="#adbcd3" opacity=".17"/>`).join('')}
  <circle r="99" fill="#141519" stroke="#414349" stroke-width="4"/>
  <circle r="83" fill="url(#dome)" stroke="url(#steel)" stroke-width="2"/>
  <g class="rings" fill="none" stroke="#bddfff" opacity=".45"><circle r="113"/><circle r="133"/><circle r="160"/></g>
</g></svg>`

export const products: WebsiteDesign[] = [{
  slug: 'apple', brand: 'Apple', category: 'Consumer tech', example: 'Forma Audio',
  summary: 'Oversized typography, quiet surfaces and sculptural product photography.',
  light: ['#f5f5f7','#ffffff','#171719','#626268','#dedee2','#0066cc','#ffffff'],
  dark: ['#141416','#080809','#f5f5f7','#acacb2','#303034','#0971d6','#ffffff'],
  font: sans, display: sans, weight: 600, radius: 40,
  rules: [
    'Use a compact white product bar with one blue pill action.',
    'Center a tightly tracked product name above a single oversized product view.',
    'Position the headband just below the headline with a slim gap between the two.',
    'Use graphite captions and a single thin divider instead of panels.',
    'Keep finish controls beside the hero on desktop and move them below it on mobile.',
    "Use a 56px navigation bar within a 1000px maximum width. Give the headline a fluid 54–136px size, 1.08 line height and −0.055em tracking.",
    "Cap the product image at 552px. At 800px and below, center the finish buttons under the image and show the active finish by name and outline.",
    'Follow the three specifications with a full-width near-black sound stage. Pair a 40 mm driver close-up with a three-way listening mode selector and a short description.',
    'Finish with an oversized diagonal study of the ear cup. Carry the selected metal finish into the detail illustration and the return link.',
  ],
  body: `<header id="overview"><div><a href="#overview" class="logo">Forma Audio</a><nav><a href="#sound">Sound</a><a href="#specs">Tech specs</a><a class="pill" href="#finish">Choose finish</a></nav></div></header>
  <main><p class="kicker">Wireless headphones</p><h1>Forma One</h1>
  ${headphones}
  <div id="finish"><p aria-live="polite">Silver</p><div class="swatches">
  <button aria-label="Silver" aria-pressed="true"></button><button aria-label="Midnight" aria-pressed="false"></button><button aria-label="Champagne" aria-pressed="false"></button>
  </div></div></main>
  <section id="specs"><h2>Closer to the music.</h2><div><p>40 mm<span>Dynamic drivers</span></p><p>38 hrs<span>Battery life</span></p><p>268 g<span>Lightweight build</span></p></div></section>
  <section id="sound"><div class="pair">
    <div><p class="eyebrow">Listening modes</p><h2>Set the room<br>to your liking.</h2>
      <div class="modes" role="group" aria-label="Listening mode"><button aria-pressed="true">Quiet</button><button aria-pressed="false">Aware</button><button aria-pressed="false">Studio</button></div>
      <p class="explain" aria-live="polite">A pair of microphones on each cup filters out the low hum of a train or a plane.</p></div>
    ${driver}
  </div></section>
  <section id="comfort"><div class="pair">
    <svg class="detail" viewBox="0 0 380 375" aria-hidden="true"><use href="#cup" transform="translate(334 -264) rotate(41) scale(1.65)"/></svg>
    <div><p class="eyebrow">Materials</p><h2>Soft where<br>it counts.</h2>
    <p class="explain">A fine knit wraps the memory foam cushions. Each one pivots independently on a polished steel arm to follow the shape of your head.</p>
    <a href="#finish" class="change">Change finish · Silver ›</a></div>
  </div></section>
  <footer>Forma Audio <a href="#overview">Back to overview ↑</a></footer>`,
  css: `
  header,section{background:var(--surface)}
  header{border-bottom:1px solid var(--line)}
  header>div,nav,.swatches,#specs>div,footer{display:flex;align-items:center;justify-content:space-between}
  header>div{width:min(90%,1000px);height:56px;margin:auto}
  .logo{font-size:21px;font-weight:600;letter-spacing:-.045em}
  nav{gap:26px;font-size:13px}
  .pill{color:var(--on-accent);background:var(--accent);border-radius:var(--radius);padding:8px 16px}
  main{text-align:center;position:relative;overflow:hidden;padding:36px 0 15px}
  .kicker{font-weight:500;letter-spacing:-.025em;font-size:clamp(16px,2vw,21px)}
  h1{font-size:clamp(54px,12.2vw,136px);line-height:1.08;letter-spacing:-.055em;margin-left:-.035em}
  .headset{position:relative;display:block;width:min(96%,552px);margin:max(-2.6vw,-28px) auto 0;transition:filter .4s}
  main:before{content:'';position:absolute;width:min(73%,480px);height:22px;bottom:21px;left:50%;transform:translateX(-50%);background:radial-gradient(ellipse,#15151c40,transparent 70%);filter:blur(5px)}
  #finish{position:absolute;bottom:52px;right:8%;font-size:14px;font-weight:500;scroll-margin-top:min(74vh,570px)}
  .swatches{gap:14px;margin-top:15px}
  .swatches button{border:0;border-radius:50%;width:26px;height:26px;background:#d9d9dd;box-shadow:inset 0 2px 4px #0003}
  .swatches button:nth-child(2){background:#313945}.swatches button:last-child{background:#dbc9b3}
  .swatches button[aria-pressed=true],.swatches button:hover{outline:2px solid var(--accent);outline-offset:3px}
  .swatches button:focus-visible{box-shadow:0 0 0 2px var(--ink)}
  #specs{text-align:center;padding:52px 5% 72px}
  h2{font-size:clamp(32px,5vw,54px);letter-spacing:-.05em}
  #specs>div{max-width:600px;margin:36px auto 0;font-size:clamp(20px,3vw,30px);font-weight:600;letter-spacing:-.04em}
  section span{display:block;font-size:14px;font-weight:400;letter-spacing:0;color:var(--muted);margin-top:6px}
  #sound{background:radial-gradient(circle at 72% 54%,#24272e 0,#09090b 49%);color:#fafafa}
  .pair{display:grid;grid-template-columns:1fr 1.1fr;gap:6%;align-items:center;width:min(90%,1000px);margin:auto;padding:clamp(50px,7vw,96px) 0}
  .pair h2{font-size:clamp(42px,5.8vw,76px);line-height:1.02;letter-spacing:-.057em}
  .pair svg{display:block;width:100%}
  .eyebrow,.explain,.change{font-size:clamp(16px,1.65vw,20px);letter-spacing:-.02em}
  .eyebrow{font-weight:600;margin-bottom:16px;opacity:.75}
  .explain{margin:26px 0 0;line-height:1.45;max-width:370px;color:var(--muted)}
  #sound .explain{color:#bdbdc3;min-height:4.5em}
  .modes{display:flex;gap:3px;margin-top:32px;background:#27272a;padding:4px;width:fit-content;border-radius:28px}
  .modes button{background:none;color:white;font-size:14px;border:none;border-radius:22px;padding:10px 17px}
  .modes button[aria-pressed=true]{background:#fafafa;color:#151515}
  .modes button:focus-visible{outline-color:#79bbff}
  .rings{transform:scale(var(--spread,1));transition:transform .55s}
  #comfort{overflow:hidden;background:var(--bg)}#comfort .pair{padding-bottom:0;gap:10%}
  .detail{transition:filter .4s;align-self:end}#comfort .pair>div{padding-bottom:56px}
  .change{display:inline-block;color:var(--accent);margin-top:24px}
  [data-theme=dark] .change{color:#70baff}
  footer{margin:auto;width:min(90%,1000px);padding:28px 0;font-weight:600;font-size:16px}
  footer a{font-size:13px;font-weight:400;color:var(--muted)}a:not(.pill):hover{text-decoration:underline}
  @media(max-width:740px){.pair{grid-template-columns:1fr;gap:32px;width:86%}.pair svg{width:min(95%,390px);margin:auto}.detail{order:2}#comfort .pair>div{padding-bottom:0}#sound{background:#09090b}}
  @media(max-width:800px){#finish{position:static;width:max-content;margin:18px auto 26px}main:before{bottom:123px}}
  @media(max-width:330px){nav a:nth-child(2){display:none}}
  @media(max-width:590px){nav{gap:14px;font-size:12px}nav a:first-child{display:none}.logo{font-size:17px}.pill{padding:8px 12px}h1{font-size:16vw}.headset{margin-top:0}section span{font-size:11px}}
  `,
  js: `const finishes = document.querySelectorAll('.swatches button');
  finishes.forEach((button, index) => button.addEventListener('click', () => {
    finishes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#finish p').textContent = button.getAttribute('aria-label');
    document.querySelector('.change').textContent = 'Change finish · ' + button.getAttribute('aria-label') + ' ›';
    document.querySelectorAll('.headset,.detail').forEach(image => image.style.filter = ['none','brightness(.45) sepia(.24) hue-rotate(172deg) saturate(1.8)','sepia(.37) saturate(1.2)'][index]);
  }));
  const modes = document.querySelectorAll('.modes button');
  modes.forEach((button,index) => button.addEventListener('click', () => {
    modes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('.rings').style.setProperty('--spread', [1,1.49,.66][index]);
    document.querySelector('#sound .explain').textContent = [
      'A pair of microphones on each cup filters out the low hum of a train or a plane.',
      'Outside voices come through the ear cups, so you can hear your stop without pausing the track.',
      'Switch off noise processing and listen directly to the 40 mm drivers. A clean reference for your mix.'
    ][index];
  }));`
}, {
  slug: 'dji', brand: 'DJI', category: 'Consumer tech', example: 'Altura',
  summary: 'Panoramic landscapes with technical precision and spare, centered type.',
  light: ['#fafbfc','#ffffff','#10171e','#526372','#d7dce0','#0d75ca','#ffffff'],
  dark: ['#101419','#1b2229','#f9fafb','#a5b4c0','#37444d','#0b71c4','#ffffff'],
  font: sans, display: sans, weight: 600, radius: 4,
  rules: [
    'Contrast a narrow navigation bar with a full-width photographic stage.',
    'Frame a centered flying product against atmospheric layers of terrain.',
    'Place a short benefit line below the model name and keep navigation quiet.',
    'Pair scene controls with a crop-free mobile view of the entire aircraft.',
    "Set the navigation to 60px high with 6% side gutters. Scale the product title between 46px and 82px with −0.06em tracking.",
    "Keep all three scene controls available below 640px. Update the view in place without moving the product title.",
    'Use a narrow specifications strip to separate the mountain scene from a warm desert viewfinder. Frame the landscape with camera metadata and a variable focal length.',
    'End on a graphite terrain map with a highlighted flight path and a selector that changes both route geometry and shot description. Stack the controls above the map on phones.',
  ],
  body: `<header><strong>ALTURA</strong><nav><a href="#camera">Camera</a><a href="#spec">Specifications</a></nav><a href="#routes">Flight modes ↓</a></header>
  <main id="air"><svg class="sky" viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#3880b0"/><stop offset=".57" stop-color="#d5e7e9"/><stop offset=".73" stop-color="#f6d1b5"/><stop offset="1" stop-color="#91aabb"/></linearGradient>
  <linearGradient id="peak" x2=".1" y2="1"><stop stop-color="#527591"/><stop offset="1" stop-color="#101f32"/></linearGradient>
  <filter id="texture"><feTurbulence baseFrequency=".018 .13" numOctaves="4" stitchTiles="stitch"/></filter></defs>
  <path fill="url(#dawn)" d="M0 0H1200V660H0Z"/>
  <path fill="#8ca0b8" opacity=".6" d="M0 315L110 247 220 350 304 327 413 392 492 360 601 420 774 317 861 353 1060 232 1200 339V660H0Z"/>
  <path fill="#f6f5ee" opacity=".8" d="M0 315L110 247 220 350 102 275 115 309 84 280ZM933 309L1060 232 1200 339 1060 250 1083 293 1022 264 1011 289Z"/>
  <path fill="#65849d" d="M0 280L110 379 202 341 393 454 540 472 670 431 774 449 922 355 1000 367 1200 253V660H0Z"/>
  <path fill="#acc6ce" d="M0 470H1200V660H0Z"/>
  <path fill="url(#peak)" d="M0 344L135 434 192 424 367 491 471 515 308 531 594 593 0 660ZM1200 330L1060 424 989 404 750 490 996 520 742 581 1200 632Z"/>
  <path fill="#132636" d="M0 469L461 592 710 628 929 576 1200 495V660H0Z"/>
  <rect width="1200" height="660" opacity=".19" filter="url(#texture)" style="mix-blend-mode:multiply"/></svg>
  <h1>Altura Air 4</h1><p>See beyond the ridge.</p>
  <svg class="drone" viewBox="0 0 800 250" role="img" aria-label="A pearl gray quadcopter with an optical camera">
  <defs><linearGradient id="metal" x2=".1" y2="1"><stop stop-color="#fff"/><stop offset=".28" stop-color="#d1d7da"/><stop offset=".55" stop-color="#77909d"/><stop offset=".89" stop-color="#334352"/><stop offset="1" stop-color="#8997a2"/></linearGradient>
  <radialGradient id="glass"><stop stop-color="#146aa4"/><stop offset=".33" stop-color="#070c1d"/><stop offset=".65" stop-color="#3f5064"/><stop offset=".76" stop-color="#071323"/><stop offset="1" stop-color="#030309"/></radialGradient>
  <g id="rotor"><ellipse cx="154" cy="45" rx="151" ry="6" fill="#202632" opacity=".76"/><rect x="126" y="37" width="56" height="34" rx="12" fill="url(#metal)"/><path fill="url(#metal)" d="M117 64Q122 52 177 61L362 120 341 154 154 101 138 161 124 161Z"/><path stroke="#fff" stroke-width="3" d="M175 65L330 115"/><rect x="125" y="145" width="16" height="6" rx="2" fill="#ff512b"/></g>
  </defs><use href="#rotor" transform="translate(125 84) scale(.6)"/><use href="#rotor" transform="translate(675 84) scale(-.6 .6)"/><use href="#rotor"/><use href="#rotor" transform="translate(800 0) scale(-1 1)"/>
  <path d="M289 100Q297 56 400 58T511 100L480 172Q400 202 320 172Z" fill="url(#metal)"/>
  <rect x="306" y="99" width="188" height="42" rx="21" fill="#19232c"/><circle cx="329" cy="120" r="17" fill="url(#glass)"/><circle cx="471" cy="120" r="17" fill="url(#glass)"/>
  <rect x="341" y="124" width="118" height="94" rx="24" fill="#152331" stroke="url(#metal)" stroke-width="7"/>
  <circle cx="400" cy="172" r="39" fill="url(#glass)" stroke="#72899a" stroke-width="2"/><ellipse cx="390" cy="155" rx="10" ry="5" fill="#d0eeee" opacity=".5"/></svg>
  <div id="scenes"><button aria-pressed="true">Alpine dawn</button><button aria-pressed="false">Golden hour</button><button aria-pressed="false">Blue hour</button></div></main>
  <section id="spec" aria-label="Flight specifications">
    <p>44 min<span>Flight time</span></p><p>4K / 120<span>Slow motion</span></p><p>3-axis<span>Stabilization</span></p>
  </section>
  <section id="camera"><h2>One flight. Two perspectives.</h2>
    <p>Move from a sweeping panorama to the detail on a distant ridge.</p>
    <div class="frame">
      <svg viewBox="0 0 1100 460" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An adobe watchtower standing between sunlit dunes">
        <defs>
          <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#7998b1"/><stop offset=".44" stop-color="#ffddaa"/><stop offset="1" stop-color="#dd7a48"/></linearGradient>
          <linearGradient id="sand" x2=".25" y2="1"><stop stop-color="#ffc280"/><stop offset=".6" stop-color="#cd5e29"/><stop offset="1" stop-color="#832d1a"/></linearGradient>
          <linearGradient id="shade" x2=".85" y2=".35"><stop stop-color="#aa4d24"/><stop offset="1" stop-color="#341c28"/></linearGradient>
        </defs>
        <path fill="url(#haze)" d="M0 0H1100V460H0Z"/><circle fill="#fffbdc" cx="768" cy="104" r="61"/>
        <path fill="#c89373" d="M0 205L133 130 231 183 292 163 459 211 606 172 798 204 955 154 1100 171V460H0Z"/>
        <path fill="#95573f" d="M0 143L155 198 288 208 496 192 616 226 857 197 921 167 1100 217V460H0Z"/>
        <path fill="url(#sand)" d="M0 166Q148 213 410 218T1100 145V460H0Z"/>
        <g transform="translate(550 235)" fill="#5b2b1f">
          <path d="M-22 10L-19 -54H-15V-50H-10V-54H-6V-50H-1V-54H3L5 9Z"/>
          <path fill="#ffd499" d="M3 -54L18 -50 20 10H3Z"/><path d="M9 -27h4v9H9ZM-40 -16h41v21h-41Z"/>
          <path fill="#ffd499" d="M-40 -16l11 -4h9v4ZM-46 -5h6v7h-6Z"/><path fill="#190e15" d="M-14 -34h4v10h-4Z"/>
        </g>
        <path fill="url(#shade)" d="M0 206Q159 275 470 236T830 243L1100 210V460H0Z"/>
        <path fill="url(#sand)" d="M0 297Q321 287 569 229Q726 206 811 243Q983 226 1100 192V460H0Z"/>
        <path fill="url(#shade)" d="M0 298Q348 283 569 229Q386 290 319 336L0 377ZM1100 192Q984 246 811 243Q964 294 1100 273Z"/>
        <path fill="url(#sand)" d="M0 337Q329 381 650 285T1100 347V460H0Z"/>
        <path fill="url(#shade)" d="M0 337Q308 389 650 285Q503 337 422 393L22 460H0ZM1100 296Q943 376 718 356Q891 410 1100 412Z"/>
        <path fill="url(#sand)" d="M0 416Q195 362 479 394T1100 350V460H0Z"/>
        <rect width="1100" height="460" filter="url(#texture)" opacity=".14" style="mix-blend-mode:multiply"/>
      </svg>
      <span>4K &nbsp; 60p</span><span>ISO 100 &nbsp; F2.8</span><i aria-hidden="true"></i>
    </div>
    <label>Wide <input type="range" min="24" max="70" value="24" aria-label="Focal length in millimeters"> Tele <output>24 mm</output></label>
  </section>
  <section id="routes"><div><div><small>FLIGHT MODES</small><h2>Plan the shot.</h2>
    <div class="paths" role="group" aria-label="Flight path"><button aria-pressed="true">Orbit</button><button aria-pressed="false">Reveal</button><button aria-pressed="false">Pass</button></div>
    <p aria-live="polite">Circle the tower at a constant distance. Keep it centered as the dunes move behind it.</p></div>
    <svg viewBox="0 0 510 340" aria-hidden="true"><defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M14 11v6m-3 -3h6" stroke="#c6e6ff" opacity=".35"/></pattern></defs>
      <rect width="510" height="340" fill="url(#grid)"/>
      <g fill="none" stroke="#648091" opacity=".52">
      ${Array.from({length: 17}, (_,i) => `<path transform="translate(255 170) scale(${.3+i*.13})" d="M-146 -24Q-74 -144 41 -102T204 -15Q270 71 66 116C-66 147 -62 46 -160 88S-238 -3 -146 -24Z"/>`).join('')}
      </g><circle r="14" cx="255" cy="170" fill="#fff3" stroke="#fff"/><circle r="4" cx="255" cy="170" fill="#fff"/>
      <path id="flight" fill="none" stroke="#66cfff" stroke-width="3" d="M111 170a144 102 0 1 1 288 0a144 102 0 1 1 -288 0"/>
      <path fill="#66cfff" d="M111 157l10 24 -10 -5 -10 5Z"/></svg>
  </div></section>
  <footer><strong>ALTURA</strong><a href="#air">Air 4 overview ↑</a></footer>`,
  css: `header,nav,#scenes{display:flex;align-items:center;gap:32px}
  header{height:60px;background:var(--surface);padding:0 6%;font-size:14px}header>a{margin-left:auto}
  strong{font-size:24px;font-style:italic;letter-spacing:-1.6px;font-weight:900}a:hover{color:var(--accent)}
  main{text-align:center;position:relative;isolation:isolate;color:white;height:clamp(530px,56vw,780px);overflow:hidden;padding-top:56px}
  .sky{position:absolute;inset:0;width:100%;height:100%;z-index:-1;transition:filter .5s}
  h1{font-size:clamp(46px,6vw,82px);letter-spacing:-.06em}main p{font-size:22px;letter-spacing:-.03em}
  .drone{width:min(98%,740px);position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);filter:drop-shadow(0 18px 20px #091b2f42)}
  #scenes{position:absolute;bottom:0;padding:58px 0 35px;justify-content:center;width:100%;background:linear-gradient(transparent,#071425dc)}
  button{color:white;background:none;padding:10px 0;border:0;border-bottom:2px solid #ffffff55;font-size:14px}
  button[aria-pressed=true]{border-color:white}
  #spec,#camera label,footer{display:flex;justify-content:center;align-items:center}
  #spec{text-align:center;padding:45px 0;background:var(--surface)}
  #spec p{flex:0 1 290px;font-size:clamp(21px,3.4vw,42px);font-weight:600;letter-spacing:-.05em}
  #spec p+p{border-left:1px solid var(--line)}#spec span{display:block;font-size:clamp(11px,1.4vw,15px);color:var(--muted);margin-top:6px;font-weight:400;letter-spacing:0}
  #camera{width:min(90%,1100px);margin:clamp(48px,6vw,90px) auto;text-align:center}
  h2{font-size:clamp(36px,4.3vw,58px);letter-spacing:-.052em;line-height:1.05}
  #camera p,#routes p{font-size:16px;line-height:1.5;margin:16px auto 32px;color:var(--muted)}
  .frame{position:relative;overflow:hidden;aspect-ratio:2.4;background:#44251a}
  .frame svg{width:100%;height:100%}
  .frame span{position:absolute;top:5%;color:white;font:13px ui-monospace,monospace;text-shadow:0 1px 5px black}
  .frame span:first-of-type{left:4%}.frame span:last-of-type{right:4%}
  .frame i{position:absolute;inset:4%;background:repeating-linear-gradient(90deg,transparent 0 calc(33.33% - 1px),#fff5 33.33%),repeating-linear-gradient(transparent 0 calc(33.33% - 1px),#fff5 33.33%)}
  .frame i:after{content:'';position:absolute;inset:40% 46%;border:1px solid #fffa}
  #camera label{gap:15px;font-size:13px;margin:26px auto 0}
  input{accent-color:var(--accent);width:min(41vw,300px);cursor:pointer}
  output{font:14px ui-monospace,monospace}
  #routes{background:#101923;color:#fff;padding:clamp(46px,6vw,90px) 0}
  #routes>div{display:grid;grid-template-columns:4fr 6fr;align-items:center;gap:6%;width:min(90%,1100px);margin:auto}
  #routes small{color:#75cdff;font-weight:600;letter-spacing:.12em}
  #routes h2{margin:12px 0 25px}#routes p{min-height:4.5em;color:#c3d0d9;margin:19px 0 0;max-width:345px}
  #routes svg{width:100%;background:#172633}
  .paths{display:flex;gap:28px}.paths button[aria-pressed=true]{border-color:#66cfff;color:#66cfff}
  footer{padding:26px 6%;justify-content:space-between;font-size:14px;background:var(--surface)}
  @media(max-width:740px){#routes>div{grid-template-columns:1fr;gap:24px}.frame{aspect-ratio:1.2}.frame span{font-size:11px}.frame i:after{inset:40% 42%}#camera label{gap:9px}}
  @media(max-width:640px){nav{display:none}#scenes{gap:18px}button{font-size:13px}.drone{top:55%}}`,
  js: `const scenes = document.querySelectorAll('#scenes button');
  scenes.forEach((button,i) => button.onclick = () => {
    scenes.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    document.querySelector('.sky').style.filter = ['none','sepia(.68) hue-rotate(329deg) saturate(2.1) brightness(.8)','hue-rotate(38deg) brightness(.65) saturate(1.4)'][i];
  });
  const zoom = document.querySelector('#camera input');
  zoom.oninput = () => {
    document.querySelector('.frame svg').style.transform = 'scale(' + zoom.value / 24 + ')';
    document.querySelector('output').value = zoom.value + ' mm';
  };
  const paths = document.querySelectorAll('.paths button');
  const orbit = document.querySelector('#flight').getAttribute('d');
  paths.forEach((button,i) => button.onclick = () => {
    paths.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    document.querySelector('#flight').setAttribute('d', [orbit,'M111 170Q111 20 315 60T454 240','M111 170C111 25 259 91 319 164S432 302 500 269'][i]);
    document.querySelector('#routes p').textContent = [
      'Circle the tower at a constant distance. Keep it centered as the dunes move behind it.',
      'Start close to the sand and rise in a wide arc to reveal the whole valley.',
      'Sweep past the tower and follow the curve of the ridge into the distance.'
    ][i];
  });`
}, {
  slug: 'nike', brand: 'Nike', category: 'E-commerce', example: 'Strida',
  summary: 'Campaign-scale type, electric color and an expressive running silhouette.',
  light: ['#d7f950','#ffffff','#151612','#53574a','#b8c95f','#121310','#ffffff'],
  dark: ['#191b17','#0d0e0b','#e0ff61','#b3b7a5','#484c40','#ddfc62','#161811'],
  font: sans, display: condensed, weight: 950, radius: 40,
  rules: [
    'Fill the entire campaign area with one saturated background.',
    'Overlap a fast diagonal product image with short, uppercase display type.',
    'Reserve black and white for commerce controls and product information.',
    'Keep size selection tactile and confirm changes in place.',
    "Frame the campaign with 5% side gutters under a 64px header. Set the two-line italic headline to 14.5vw with 0.94 line height.",
    "At 660px and below, clear the navigation, enlarge the title to 21.6vw and reserve a separate zone for the shoe before the size selector.",
    'Follow the campaign with an ink-black cutaway stage. Set fluorescent index numbers beside full-width disclosure rows that highlight the selected part of the shoe.',
    'Use a white or charcoal fit guide with a measured footprint drawing, an outlined size selector and an explicit US size and centimeter readout. Finish with an oversized race stripe wordmark.',
  ],
  body: `<header><a class="mark" href="#top">STRIDA</a><nav><a href="#top">New drops</a><a href="#build">Construction</a></nav><a href="#size">Find your size ↘</a></header>
  <main id="top"><p>Road running / SS 26</p><h1>PACE<br>SHIFT.</h1>
  <svg viewBox="0 0 700 430" role="img" aria-label="A vermilion racing shoe with a sculpted ivory foam sole">
  <defs><linearGradient id="upper" x2=".32" y2="1"><stop stop-color="#fa7241"/><stop offset=".5" stop-color="#ff4722"/><stop offset=".83" stop-color="#ee2b0f"/><stop offset="1" stop-color="#ab150d"/></linearGradient>
  <linearGradient id="sole" x2="0" y2="1"><stop stop-color="#fffdf1"/><stop offset=".57" stop-color="#faf5dd"/><stop offset="1" stop-color="#b8b7a6"/></linearGradient>
  <pattern id="mesh" width="6" height="5" patternUnits="userSpaceOnUse"><ellipse cx="2" cy="2" rx="1.35" ry=".95" fill="#711009" opacity=".62"/><path d="M0 4H4" stroke="#ffb178" opacity=".55"/></pattern>
  <path id="form" d="M48 288Q54 260 140 246L248 204 374 108Q391 80 425 117L446 148Q491 179 547 130Q592 86 612 118L643 282 55 339Z"/>
  </defs>
  <g id="fabric"><path d="M424 167Q431 185 585 116L559 189 441 204Z" fill="#571907"/>
  <path d="M561 147L606 61 624 72 599 171" fill="#ff5728"/>
  <use href="#form" fill="url(#upper)"/><use href="#form" fill="url(#mesh)"/>
  <path d="M255 227L383 127Q394 121 403 135L428 168 305 245Z" fill="#db250c"/>
  <path d="M218 217L262 224M246 200L292 210M269 184L316 194M293 167L340 177M315 151L363 161M337 133L386 144" stroke="#ff7b44" stroke-width="10" stroke-linecap="round"/>
  <path d="M604 127Q556 187 493 192L461 243 630 214Z" fill="#fe6027"/>
  <path d="M324 267L513 172 427 234 502 212 350 278 393 236Z" fill="#fffce3"/></g>
  <g id="cushion">
  <path d="M34 286Q131 312 223 295L583 245 646 226Q663 230 660 261L629 326Q531 368 373 358L165 374Q46 365 34 286" fill="url(#sole)"/>
  <path d="M41 314Q100 369 255 342T584 301L639 293 622 333Q533 359 424 349L212 375Q70 376 41 314" fill="#eee9d4"/>
  <path id="grip" d="M26 279Q81 366 242 354L285 366Q134 406 50 340ZM435 351L633 317 611 342 456 366Z" fill="#171b16"/>
  <path d="M387 307Q504 280 636 259" stroke="#d3cdb7" stroke-width="7" fill="none"/>
  <path d="M84 314L101 347M108 323L126 356M135 330L154 362M163 334L182 365" stroke="#fffdf2" stroke-width="5"/></g>
  </svg>
  <div><h2>Velocity 03</h2><p>Race-day speed. Everyday comfort.</p><a href="#size">Select size · $148 ↗</a></div></main>
  <section id="build">
    <div><small>VELOCITY 03 / INSIDE THE SHOE</small><h2>FROM THE<br>GROUND UP.</h2>
      ${[
        ['Air mesh','A single layer of open knit lets heat out over the toes. A tighter weave holds the heel steady.'],
        ['Spring foam','A curved foam wedge cushions the landing and rolls your weight forward as the heel lifts.'],
        ['Road grip','Rubber pads under the heel and ball of the foot put tread where you make contact.'],
      ].map(([name,text],i)=>`<button class="part" aria-pressed="${!i}"><span>0${i+1}</span>${name}</button><p${i?' hidden':''}>${text}</p>`).join('')}
    </div>
    <svg class="layers" data-part="0" viewBox="0 0 700 574" aria-label="Separated view of the mesh upper, foam wedge and rubber pads" role="img">
      <path fill="none" stroke="#fff6" stroke-dasharray="3 7" d="M82 242V486M621 193V447"/>
      <use href="#fabric" y="-26"/><use href="#cushion" y="63"/><use href="#grip" y="160" stroke="#d7f950" stroke-width="3"/>
    </svg>
  </section>
  <section id="size">
    <svg viewBox="0 0 480 300" aria-hidden="true">
      <defs><pattern id="tread" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path fill="none" stroke="#191a15" stroke-width="6" d="M-2 24L10 6H19L30 24"/></pattern></defs>
      <path id="print" d="M39 113Q55 78 121 70Q179 57 242 88Q296 115 366 102Q444 95 441 164T345 214Q302 194 237 225T83 205Q8 169 39 113Z" fill="#d7f950"/>
      <use href="#print" fill="none" stroke="#171814" stroke-width="6"/><path d="M51 117Q86 39 228 92L214 222Q120 254 65 178Z M351 115Q435 106 429 164T348 199Z" fill="url(#tread)"/>
      <path d="M28 85V30M444 85V30M28 45H444M44 36L28 45 44 54M427 36L444 45 427 54" stroke="currentColor" stroke-width="2" fill="none"/>
      <text x="236" y="23" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">Heel to toe</text>
    </svg>
    <div><small>FIT GUIDE / US MEN’S</small><h2>FIND YOUR FIT.</h2>
      <p>Stand with your heel against a wall and measure to the tip of your longest toe. Try the next size up if you fall between sizes.</p>
      <div class="sizes" role="group" aria-label="US sizes">${[6,7,8,9,10,11].map(size=>`<button aria-pressed="false">${size}</button>`).join('')}</div>
      <p aria-live="polite">Choose a size to see foot length.</p>
    </div>
  </section>
  <footer><a href="#top">STRIDA ↗</a></footer>`,
  css: `header,nav,.sizes{display:flex;align-items:center;gap:30px}
  header,section{background:var(--surface);padding:0 5%}
  header{height:64px;font-size:14px;font-weight:600}
  .mark{font:italic 950 29px var(--display);letter-spacing:-.015em;margin-right:auto}header>a:last-child{margin-left:auto}
  main{position:relative;isolation:isolate;overflow:hidden;padding:5vw 5% 4vw}
  main>p{font-size:14px;letter-spacing:.08em;text-transform:uppercase;font-weight:700}
  h1{font-size:14.5vw;letter-spacing:-.018em;line-height:.94;font-style:italic;margin:2vw 0 3vw -1vw;transform:scaleX(.92);transform-origin:left}
  main svg{position:absolute;top:10%;right:-1%;width:66%;transform:rotate(-22deg);filter:drop-shadow(0 32px 14px #37210038);pointer-events:none}
  h2{font:700 26px var(--font);letter-spacing:-.045em}
  main div p,section p{font-size:15px;margin:6px 0 18px}
  main div a,.sizes button[aria-pressed=true]{display:inline-block;background:var(--accent);color:var(--on-accent);padding:14px 24px;border:0;border-radius:var(--radius);font-weight:600;font-size:15px}
  section{display:grid;grid-template-columns:44fr 56fr;gap:6%;align-items:center;padding-block:clamp(54px,7.5vw,132px)}
  section svg{width:100%}small{font-weight:700;font-size:12px;letter-spacing:.1em}
  section h2{font:italic 950 clamp(48px,6.5vw,112px)/.98 var(--display);margin:20px 0 32px;letter-spacing:-.025em}
  section p{max-width:395px;line-height:1.55;color:var(--muted);margin-top:12px}
  #build{background:#11120f;color:#fff}#build h2,.part span{color:#d7f950}#build p{color:#d1d4cc}
  .part{display:flex;gap:20px;align-items:center;color:white;background:none;padding:16px 0;width:100%;text-align:left;border:0;border-top:1px solid #44453e;font-size:22px;font-weight:700;letter-spacing:-.03em}
  .part span{font:14px ui-monospace,monospace}.part:after{content:'↗';margin-left:auto}.part[aria-pressed=true]:after{color:#d7f950;content:'↘'}
  .part[aria-pressed=true]{color:#d7f950}.layers{transform:rotate(-11deg) scale(.96)}
  .layers use{opacity:.3;transition:opacity .3s}.layers[data-part="0"] use:first-of-type,.layers[data-part="1"] use:nth-of-type(2),.layers[data-part="2"] use:last-of-type{opacity:1}
  #size{grid-template-columns:1fr 1fr}#size h2{font-size:clamp(44px,5.6vw,95px)}
  .sizes{gap:8px;margin:26px 0 16px;flex-wrap:wrap}
  .sizes button,.sizes button[aria-pressed=true]{width:clamp(37px,4vw,60px);padding:13px 0;border-radius:5px;font-size:15px}
  .sizes button{border:1px solid var(--muted);background:transparent;color:var(--ink)}
  .sizes button:hover{outline:2px solid var(--ink);outline-offset:2px}
  #size p:last-child{color:var(--ink);font-weight:600}
  footer{padding:3.4vw 5%;background:repeating-linear-gradient(-60deg,transparent 0 6%,var(--ink) 6% 12%) right/40% 100% no-repeat}
  footer a{font:italic 950 9.5vw/1 var(--display);letter-spacing:-.03em}
  @media(max-width:840px){section,#size{grid-template-columns:1fr;gap:32px}section svg{max-width:500px;justify-self:center}#size svg{order:2}section h2,#size h2{font-size:11.5vw}}
  @media(max-width:660px){nav{display:none}.mark{font-size:24px}header{font-size:13px}main{padding-block:32px}h1{font-size:21.6vw;margin-top:20px;margin-bottom:56vw}main svg{width:99%;right:0;top:calc(37vw + 52px)}.sizes{gap:6px}}`,
  js: `const parts = document.querySelectorAll('.part');
  parts.forEach((part,i) => part.onclick = () => {
    parts.forEach(b => {
      b.setAttribute('aria-pressed',String(b === part));
      b.nextElementSibling.hidden = b !== part;
    });
    document.querySelector('.layers').dataset.part = i;
  });
  const sizes = document.querySelectorAll('.sizes button');
  sizes.forEach(button => button.onclick = () => {
    sizes.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const length = (21 + Number(button.textContent) * .85).toFixed(1) + ' cm';
    document.querySelector('#size text').textContent = length;
    document.querySelector('#size p:last-child').textContent = 'US ' + button.textContent + ' · Fits a ' + length + ' foot.';
  });`
}, {
  slug: 'bmw', brand: 'BMW', category: 'Automotive', example: 'Valen Motors',
  summary: 'A cinematic landscape, lean typography and a precise model configurator.',
  light: ['#ffffff','#f1f3f5','#11161d','#58616d','#ced2d7','#0558b9','#ffffff'],
  dark: ['#111319','#1c2129','#f3f5f7','#b1bac6','#3d4248','#166ece','#ffffff'],
  font: sans, display: sans, weight: 300, radius: 2,
  rules: [
    'Overlay a restrained wordmark and thin navigation rule on a wide cinematic stage.',
    'Keep the model name large, light and aligned with the left edge of the navigation.',
    'Reserve a saturated blue rectangle for the primary configuration action.',
    'Display a complete side profile before performance details and finish options.',
    "Use an 88% page width for the 70px navigation bar. Scale the title between 48px and 96px with −0.045em tracking.",
    "Below 700px, make the car span the available width, set finish buttons to 30px and let specifications wrap.",
    'Set the acceleration, range and power in three precise columns. Follow them with an edge-to-edge night cockpit seen through the steering wheel. Changing drive modes shifts the cabin lighting and instrument display.',
    'End with a quiet two-column range calculator. Pair a large distance readout with a battery-level slider and a measured graduated scale. Keep a link back to the configured paint finish.',
  ],
  body: `<main id="model"><header><a href="#model" class="logo">VALEN</a><a href="#specs">Performance</a><a href="#cabin">Interior</a><a href="#paint">Finishes</a></header>
  <div class="copy"><p>Electric grand tourer</p><h1>The S2 Coupé</h1><a class="action" href="#paint">Configure yours</a></div>
  <svg class="hills" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
  <path fill="#997e74" d="M0 160L170 168 480 122 660 148 930 74 1200 45V300H0Z"/>
  <path fill="#655e61" d="M0 150L250 168 600 207 880 140 1200 57V300H0Z"/>
  <path fill="#3b3b42" d="M0 231L223 180 634 239 870 184 1031 118 1200 106V300H0Z"/>
  <path fill="#222933" d="M0 213L780 270 1200 156V300H0Z"/></svg>
  <svg class="car" viewBox="0 0 920 315" role="img" aria-label="Valen S2 electric sports coupé in side profile">
  <defs>
    <linearGradient id="paintwork" x2="0" y2="1"><stop stop-color="#ffe7ce"/><stop offset=".1" stop-color="#778998"/><stop offset=".34" stop-color="#273542"/><stop offset=".45" stop-color="#b4bfcd"/><stop offset=".5" stop-color="#f8d3b5"/><stop offset=".53" stop-color="#535e6b"/><stop offset=".72" stop-color="#273444"/><stop offset=".91" stop-color="#8e98a1"/><stop offset="1" stop-color="#202937"/></linearGradient>
    <linearGradient id="window" x2=".6" y2="1"><stop stop-color="#c1b5aa"/><stop offset=".36" stop-color="#223241"/><stop offset=".93" stop-color="#080f19"/></linearGradient>
    <linearGradient id="alloy" x2="1" y2="1"><stop stop-color="#10171f"/><stop offset=".3" stop-color="#e2ded7"/><stop offset=".62" stop-color="#54565b"/><stop offset=".94" stop-color="#9b9995"/></linearGradient>
    <radialGradient id="rubber"><stop offset=".7" stop-color="#000"/><stop offset=".85" stop-color="#2c3035"/><stop offset="1" stop-color="#060709"/></radialGradient>
    <g id="wheel"><circle r="78" fill="url(#rubber)"/><circle r="60" fill="#121317" stroke="url(#alloy)" stroke-width="5"/>
    <circle r="43" fill="#393d42" stroke="#232629" stroke-width="4"/><rect x="-46" y="-19" width="15" height="38" rx="4" fill="#c1391d"/>
    ${Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36})" d="M-6 3L-12 -57H-6L0 -18 9 -57H14L5 3Z" fill="url(#alloy)"/>`).join('')}
    <circle r="14" fill="#14181e" stroke="#817f7a" stroke-width="2"/></g>
  </defs>
  <ellipse cx="478" cy="293" rx="435" ry="15" fill="#070807" opacity=".9" style="filter:blur(6px)"/>
  <g class="bodywork"><path fill="url(#paintwork)" stroke="#c8b4a3" stroke-width="1.5" d="M29 226L37 187Q34 157 112 144L268 119Q394 34 504 35Q602 26 753 103L863 102 854 115 878 152 872 201 887 223 831 246 801 247C829 85 615 98 643 252L283 253C307 91 85 94 114 246L41 240Z"/>
  <path fill="#132131" opacity=".67" d="M277 180L650 151 603 173 409 201 329 230 606 211 625 236 300 237Z"/>
  <path fill="none" stroke="#0007" d="M312 119Q300 187 332 230L564 221Q596 196 591 124M115 151L257 144"/>
  <path fill="#fff" opacity=".3" d="M239 141L599 125 730 118 597 132Z"/>
  <path fill="#14181e" d="M280 246L639 237 637 256 277 258Z"/></g>
  <path d="M290 117Q421 28 541 44Q625 52 705 105L619 112Z" fill="url(#window)" stroke="#121920" stroke-width="5"/>
  <path fill="#101820" d="M563 46L584 46 609 113H577Z"/><path stroke="#151c22" stroke-width="6" stroke-linecap="round" d="M546 143h28"/>
  <path fill="#212d38" d="M343 134L329 108Q333 93 372 106L363 122H349L355 134Z"/>
  <path fill="#101823" d="M42 175L126 161 95 185 41 193ZM32 207L100 198 81 235 36 231Z"/>
  <path stroke="#eeffff" stroke-width="6" d="M46 176L110 167" style="filter:drop-shadow(0 0 6px #fff)"/>
  <path stroke="#ff4332" stroke-width="8" d="M793 131L865 126"/>
  <use href="#wheel" x="198" y="216"/><use href="#wheel" x="722" y="216"/>
  </svg></main>
  <section id="paint"><div><p>Exterior finish</p><h2 aria-live="polite">Titanium silver</h2></div><div class="options"><button aria-label="Titanium silver" aria-pressed="true"></button><button aria-label="Alpine blue" aria-pressed="false"></button><button aria-label="Copper" aria-pressed="false"></button></div></section>
  <section id="specs" aria-label="Performance figures"><div><p>0–100 km/h</p><h2>3.8 s</h2></div><div><p>Electric range</p><h2>510 km</h2></div><div><p>Peak power</p><h2>350 kW</h2></div></section>
  <section id="cabin">
    <div class="intro"><div><p>S2 interior</p><h2>Take the wheel.</h2></div>
    <div class="modes" role="group" aria-label="Drive mode"><button aria-pressed="true">Tour</button><button aria-pressed="false">Sport</button><button aria-pressed="false">Eco</button></div></div>
    <svg viewBox="0 0 1200 480" role="img" aria-label="At the wheel of the Valen S2, facing a mountain pass at sunset">
      <defs>
        <linearGradient id="horizon" x2="0" y2="1"><stop stop-color="#22416a"/><stop offset=".47" stop-color="#ae8d95"/><stop offset=".65" stop-color="#ffc690"/><stop offset="1" stop-color="#7290a7"/></linearGradient>
        <linearGradient id="dash" x2="0" y2="1"><stop stop-color="#626674"/><stop offset=".04" stop-color="#343745"/><stop offset=".46" stop-color="#0e111a"/><stop offset="1" stop-color="#1b1c25"/></linearGradient>
        <linearGradient id="leather" x2=".2" y2="1"><stop stop-color="#747179"/><stop offset=".07" stop-color="#33313c"/><stop offset=".6" stop-color="#080a11"/><stop offset="1" stop-color="#25242c"/></linearGradient>
        <radialGradient id="dial"><stop stop-color="#020712"/><stop offset=".8" stop-color="#0c1420"/><stop offset="1" stop-color="var(--glow)" stop-opacity=".34"/></radialGradient>
      </defs>
      <rect width="1200" height="216" fill="url(#horizon)"/>
      <path fill="#605367" d="M0 63L258 100 342 135 600 79 683 100 751 77 927 120 1200 50V205H0Z"/>
      <path fill="#34374a" d="M0 38L151 44 424 146 576 129 636 149 1020 69 1200 60V219H0Z"/>
      <path fill="#171f2b" d="M0 98L409 153 555 146 714 151 1200 98V220H0Z"/>
      <path fill="#777077" d="M274 203L535 148H548L808 203Z"/><path fill="#f7d9b2" d="M532 199L541 149 549 199ZM362 205L535 149 384 205ZM720 205L548 149 737 205Z"/>
      <path fill="#090b10" d="M0 0H108L237 199H0ZM1200 0H1092L963 199H1200Z"/>
      <path fill="url(#dash)" d="M0 177Q405 144 1200 181V480H0Z"/>
      <g stroke="var(--glow)" fill="none"><path d="M0 271Q681 338 1200 264" stroke-width="25" opacity=".2" style="filter:blur(8px)"/><path d="M0 271Q681 338 1200 264" stroke-width="2"/></g>
      <path fill="#06070a" d="M0 380Q498 307 1200 330V480H0Z"/>
      <rect x="273" y="200" width="655" height="149" rx="14" fill="#070910" stroke="url(#alloy)" stroke-width="3"/>
      <circle cx="526" cy="275" r="66" fill="url(#dial)" stroke="var(--glow)"/>
      <circle cx="526" cy="275" r="60" fill="none" stroke="#d5dfef" stroke-width="4" stroke-dasharray="1 6"/>
      <g fill="#fff" text-anchor="middle"><text x="526" y="283" font-size="46" font-weight="300">0</text><text x="526" y="301" font-size="12">km/h</text>
      <text id="mode-name" x="404" y="270" font-size="14" letter-spacing="3">TOUR</text><text x="404" y="294" font-size="12" fill="var(--glow)">S2   /   AWD</text>
      <text id="charge" x="648" y="270" font-size="18">80%</text><text x="648" y="295" font-size="12" fill="var(--glow)">BATTERY</text></g>
      <path fill="#111922" d="M764 212H915V338H764Z"/>
      <g fill="none"><path stroke="#424957" stroke-width="4" d="M779 212L814 323 849 268 913 252M789 335L814 323 915 324M765 243L842 243 866 212M866 338L867 298 916 254"/><path stroke="var(--glow)" stroke-width="4" d="M850 310L828 253 855 238 870 212"/><circle cx="850" cy="310" r="7" fill="#fff" stroke="var(--glow)" stroke-width="3"/></g>
      <ellipse cx="526" cy="386" rx="229" ry="216" fill="none" stroke="#03050a" stroke-width="49"/>
      <ellipse cx="526" cy="386" rx="228" ry="215" fill="none" stroke="url(#leather)" stroke-width="40"/>
      <path fill="url(#leather)" stroke="url(#alloy)" stroke-width="4" d="M301 343L454 369Q526 336 597 369L751 343V401L627 453 585 516H465L424 453 301 401Z"/>
      <rect x="441" y="353" width="170" height="174" rx="52" fill="#0d0e14" stroke="#383b43" stroke-width="2"/>
      <text fill="#eee" x="526" y="424" text-anchor="middle" font-size="18" letter-spacing="4">VALEN</text>
      <path d="M375 368h24m-25 9h27m250 -9h24m-26 9h26" stroke="#b8bfd1" stroke-width="2"/>
    </svg>
    <div class="caption" aria-live="polite">Tour pairs a softer ride with a cool blue instrument panel for long stretches of open road.</div>
  </section>
  <section id="range"><div><p>Range estimator</p><h2>How far on a charge?</h2>
    <div class="fine">Adjust the battery level to see the estimated distance at a constant consumption rate. Weather, terrain and driving style affect actual range.</div></div>
    <div><output for="level">408 km</output><label for="level">Battery level <span>80%</span></label>
    <input id="level" type="range" value="80" min="0" max="100" step="5"></div>
  </section>
  <footer><a class="logo" href="#model">VALEN</a><a href="#paint">S2 Coupé · Titanium silver ↑</a></footer>`,
  css: `main{height:clamp(550px,56vw,850px);position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(170deg,#162939 2%,#6e8796 35%,#f2ba91 65%);color:white}
  main:after{position:absolute;inset:79% 0 0;content:'';background:linear-gradient(#7d7876,#252931 66%,#111823);z-index:-1}
  header,section,.options{display:flex;align-items:center;gap:32px}
  header{width:88%;margin:auto;border-bottom:1px solid #ffffff80;height:70px;font-weight:500;font-size:14px}
  .logo{font-weight:800;letter-spacing:.2em;margin-right:auto;font-size:24px}
  .copy{margin:4vw 6%;position:relative;z-index:1;width:max-content}
  .copy p,section p{font-size:12px;text-transform:uppercase;font-weight:600;letter-spacing:.15em}
  h1{font-size:clamp(48px,6vw,96px);letter-spacing:-.045em;margin:8px 0 20px}
  .action{background:var(--accent);color:var(--on-accent);border-radius:var(--radius);padding:15px 32px;display:inline-block;font-weight:600;font-size:15px}
  .hills{position:absolute;width:100%;height:48%;bottom:20%;z-index:-2}
  .car{position:absolute;bottom:6%;right:4%;width:min(76%,1100px)}.bodywork{transition:filter .4s}
  section{padding:42px 6%;justify-content:space-between}section p{color:var(--muted);margin-bottom:8px}
  #paint{scroll-margin-top:min(64vh,510px)}
  .options{gap:18px}.options button{width:40px;height:40px;border-radius:50%;border:0;background:linear-gradient(145deg,#c8d1dc,#323f4d)}
  .options button:nth-child(2){background:linear-gradient(145deg,#5995e7,#123376)}.options button:last-child{background:linear-gradient(145deg,#ed965a,#783b19)}
  .options button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:4px}.options button:focus-visible{box-shadow:0 0 0 3px var(--accent)}
  #specs{background:var(--surface);gap:0;text-align:center;padding-block:56px}
  #specs div{flex:1}#specs div+div{border-left:1px solid var(--line)}
  #specs h2,#cabin h2,#range h2{font-size:clamp(34px,4.5vw,72px);letter-spacing:-.042em;line-height:1.08}
  #cabin{--glow:#63caff;background:#07080c;color:white;display:block;padding:0}
  .intro,footer,.modes,#range label{display:flex;align-items:center;justify-content:space-between}
  .intro{background:linear-gradient(#0a0c13,#22416a);align-items:end;padding:72px 6% 40px}
  .intro p{color:#bbd6fc}.modes{gap:24px}.modes button{background:none;border:0;border-bottom:2px solid transparent;color:#d9e1eb;padding:12px 4px}
  .modes button[aria-pressed=true]{border-color:var(--glow);color:#fff}
  #cabin svg{display:block;width:100%}.caption{padding:26px 6%;line-height:1.55;color:#d9e1eb}
  #range{padding-block:clamp(60px,9vw,142px);gap:9%}#range>div{flex:1}
  .fine{margin-top:20px;max-width:460px;font-size:15px;line-height:1.65;color:var(--muted)}
  output{font-size:clamp(54px,6vw,96px);font-weight:300;letter-spacing:-.05em}
  #range label{font-size:14px;margin:27px 0 10px}#range input{display:block;margin:0;width:100%;accent-color:var(--accent);cursor:pointer}
  #range>div:last-child:after{content:'';display:block;height:7px;margin:4px 8px 0;background:repeating-linear-gradient(90deg,var(--muted) 0 1px,transparent 1px 5%)}
  footer{background:var(--surface);padding:32px 6%;font-size:14px}
  @media(max-width:700px){header{gap:14px;font-size:12px}header a:nth-child(3){display:none}.logo{font-size:17px}.copy{margin-top:45px}.car{width:100%;right:0;bottom:11%}section{gap:12px}h2{font-size:19px}.options{gap:14px}.options button{width:30px;height:30px}
  #specs{padding:36px 2%}#specs p{font-size:9px;letter-spacing:.03em}#specs h2{font-size:6.3vw}
  .intro,#range{display:grid;grid-template-columns:1fr;gap:26px}.intro{padding-block:46px 14px}.modes{justify-content:start}
  #cabin{overflow:hidden}#cabin svg{width:174%;margin-left:-28%}.caption{font-size:14px;min-height:9em}footer{font-size:12px}}
  @media(max-width:370px){#paint{align-items:start;flex-direction:column;gap:22px}}`,
  js: `const paints = document.querySelectorAll('.options button');
  paints.forEach((button,i) => button.onclick = () => {
    paints.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    document.querySelector('.bodywork').style.filter = ['none','sepia(.9) hue-rotate(168deg) saturate(3.5)','sepia(.9) hue-rotate(327deg) saturate(2.1)'][i];
    document.querySelector('#paint h2').textContent = button.getAttribute('aria-label');
    document.querySelector('footer a:last-child').textContent = 'S2 Coupé · ' + button.getAttribute('aria-label') + ' ↑';
  });
  const modes = document.querySelectorAll('.modes button');
  modes.forEach((button,i) => button.onclick = () => {
    modes.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    document.querySelector('#cabin').style.setProperty('--glow', ['#63caff','#ff7350','#78efb2'][i]);
    document.querySelector('#mode-name').textContent = button.textContent.toUpperCase();
    document.querySelector('.caption').textContent = [
      'Tour pairs a softer ride with a cool blue instrument panel for long stretches of open road.',
      'Sport sharpens the throttle and firms up the suspension. Amber light traces the dashboard.',
      'Eco smooths acceleration to conserve energy. The cabin switches to a gentle green glow.'
    ][i];
  });
  const level = document.querySelector('#level');
  level.oninput = () => {
    document.querySelector('output').value = Math.round(510 * level.value / 100) + ' km';
    document.querySelector('#range span').textContent = document.querySelector('#charge').textContent = level.value + '%';
  };`
}]
