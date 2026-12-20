import type { WebsiteDesign } from "./types";

const films = [
  ["Afterglow", "Sci-Fi", "1h 54m", "A cartographer follows a signal across the salt flats of a dying planet. Someone has been drawing the same map.", "Lena Rios", "2026"],
  ["Night Train", "Thriller", "1h 42m", "Two passengers wake up on a train that left the station twelve years ago. Only one remembers the trip.", "Jae Park", "2024"],
  ["The Dive", "Documentary", "52m", "A freediver returns to the reefs where she learned to hold her breath, this time with a microphone.", "Asha Ellis", "2025"],
  ["Wild North", "Adventure", "2h 08m", "An unopened letter sends two estranged sisters deep into the mountains their father once called home.", "Joan Wei", "2026"],
  ["Sunbird", "Drama", "1h 33m", "On the last evening of summer, a trumpet player sets out across the city to play one final rooftop show.", "Elio Costa", "2025"],
  ["Beacon", "Mystery", "18m", "Once a year, the light on an abandoned headland turns back on. Tonight a radio host decides to answer.", "Sol Kim", "2026"],
  ["High Wire", "Documentary", "22m", "The last cable car operator in a valley of skiers takes us on the longest ride of her winter.", "Rin Trevi", "2025"],
  ["Phases", "Animation", "12m", "A pianist on the night shift plays a drifting satellite back into orbit, one note at a time.", "Miles Oh", "2026"],
];

const programs = [
  ["Night crossings", "Two signals cut through the night. Board a train that slipped out of time, then follow the light on a deserted coast.", 1, 5],
  ["Thin air", "Spend an evening above the tree line, from a family expedition to the last winter crossing of a cable car.", 3, 6],
  ["After the last note", "A rooftop show and an orbiting piano take the same question in two directions. Where does sound go when the music stops?", 4, 7],
] as const;

const scenes = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3"/></filter>
  <radialGradient id="sky" cx=".68" cy=".53" r=".7"><stop stop-color="#ffffcc"/><stop offset=".15" stop-color="#ffd05a"/><stop offset=".35" stop-color="#f75214"/><stop offset=".62" stop-color="#8a1d0c"/><stop offset="1" stop-color="#110708"/></radialGradient>
  <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fffbe4"/><stop offset=".8" stop-color="#ffde8a"/></linearGradient>
  <g id="scene0">
    <path fill="url(#sky)" d="M0 0H800V450H0z"/>
    <circle cx="542" cy="217" r="139" fill="url(#sun)"/>
    <path d="M291 165l318-14 4 2-275 12M490 203l310-22v11M706 100l-121 11 150-5" fill="#fa6936" opacity=".32"/>
    <path fill="#ee671a" d="M0 300 215 170 361 243 440 224 503 266 583 241 628 253 719 170 800 203V351H0Z"/>
    <path fill="#af3013" d="M0 305 310 217 373 250 408 235 448 261 491 268 530 292 617 278 657 243 680 233 721 198 800 133V361H0Z"/>
    <path fill="#571816" d="M0 260 213 168 342 268 368 268 445 294 503 301 545 320 636 285 689 278 745 220 800 199V400H0Z"/>
    <path fill="#250f12" d="M0 212 254 240 414 303 492 334 563 316 618 311 694 286 712 271 765 259 800 249V450H0Z"/>
    <path fill="#0f0b0d" d="M0 212 382 345 469 332 503 309 536 303 558 305 633 328 657 322 779 301 800 271V450H0Z"/>
    <path fill="#150f13" d="M535 268q-3-2-2-8t9-4l1 8-2 3 8 5 4 18-3 1-5-13 1 10 6 22-5 1-9-21-5 17-5 1 3-24-1-8-6 15-3-2 6-18Z"/>
    <path d="M533 271q-19 8-41-6 18 21 41 10Z" fill="#b51611"/>
    <path d="M510 81l93-26-24 5Z" fill="#fff"/>
  </g>
  <pattern id="windows" width="20" height="24" patternUnits="userSpaceOnUse"><path fill="#15152b" d="M0 0h20v24H0Z"/><path fill="#9470dd" d="M2 4h11v3H2Z"/><path fill="#ec9277" d="M3 13h5v3H3Z"/></pattern>
  <g id="scene1"><path fill="#45309b" d="M0 0H800V450H0z"/><circle fill="#e77ed5" cx="504" cy="185" r="153"/>
    <path fill="url(#windows)" d="M0 0H130V146H240V60H364V256H477V141H545V233H627V85H695V32H734V155H800V450H0Z"/>
    <path fill="#131025" d="M0 223 800 301V450H0Z"/><path d="M0 224 800 302M0 242 800 310M0 304 800 331" stroke="#e996fb" stroke-width="6"/>
    <path fill="#ff506f" d="M320 189H632Q715 206 770 270H320Z"/><path fill="#171936" d="M320 202H653L723 241H320Z"/>
    <path d="M355 202v39m54-39v39m54-39v39m54-39v39m54-39v39m54-39v39" stroke="#ffb28d" stroke-width="13"/></g>
  <linearGradient id="sea" x2=".3" y2="1"><stop stop-color="#81f5ef"/><stop offset=".45" stop-color="#0071a0"/><stop offset="1" stop-color="#04102c"/></linearGradient>
  <g id="scene2"><path fill="url(#sea)" d="M0 0H800V450H0z"/><path d="M340 0 27 400 491 0M528 0 378 354 599 0M620 0 515 450 682 0" fill="white" opacity=".16"/>
    <path d="M0 90Q200 133 286 320T800 284V450H0" fill="#060f28" opacity=".62"/>
    <g transform="translate(510 211) rotate(22)" fill="#000f21"><circle r="9"/><path d="M4-6 49-8 95-41 124-44 105-31 56-4 97-14 125-6 102-4 45 8 10 7-33 23-48 24 3 1Z"/></g>
    <g fill="none" stroke="#adffee"><circle cx="506" cy="190" r="5"/><circle cx="521" cy="168" r="9"/><circle cx="517" cy="145" r="4"/></g></g>
  <g id="scene3"><path fill="#95b6ac" d="M0 0H800V450H0z"/><path fill="#f6eee2" d="M0 249 324 134 379 165 551 24 607 90 621 89 800 232V450H0Z"/>
    <path fill="#436060" d="M551 24 492 161 558 124 536 159 703 240 800 191V450H0L324 133 379 165Z"/>
    <path fill="#22383d" d="M0 145 320 209 539 336 800 139V450H0Z"/><path fill="#0d1b22" d="M0 214 300 259 464 380 800 185V450H0Z"/>
    <path fill="#fcb440" d="M505 303 607 264 681 327H581Z"/><path fill="#e05928" d="M681 327H749L607 264Z"/></g>
  <g id="scene4"><path fill="#fd926c" d="M0 0H800V450H0z"/><circle cx="528" cy="192" r="168" fill="#fde84a"/>
    <path fill="#ea4b63" d="M0 187H307V211H374V124H451V243H588V102H704V174H800V450H0Z"/>
    <path fill="#4f174e" d="M0 132H227V256H313V178H388V311H481V253H674V139H751V116H800V450H0Z"/>
    <path fill="#2d1037" d="M432 450q7-151 41-232l7 1q-12 85 4 231M480 218q-82 2-150 86 0-62 100-97-120-2-117 39 11-102 146-59-21-62-84-74 86-4 110 69 55-93 131-73-74 36-104 86 67-36 144 40-90-33-151-14 80 35 71 105-37-90-96-108"/></g>
  <g id="scene5">
    <rect width="800" height="450" fill="#24696f"/><circle cx="506" cy="182" r="127" fill="#9bdec8"/>
    <path fill="#fffdcb" d="M528 125 788 30 800 143Z"/><path fill="#0d3443" d="M0 289 343 237 495 277 800 239V450H0Z"/>
    <path fill="#579e99" d="M0 294H800V450H0Z"/><path fill="#a9dfc3" d="M275 306h354l-47 5zm165 30h95l55 5zm-43 36h117l-52 7zm51 24h200l-120 7z"/>
    <path fill="#fdf1ca" d="M500 300 520 136H542L562 300Z"/><path fill="#f64f29" d="M510 212h41l4 31h-48zm14-103h14l16 13h-45zm-11 25h36v9h-36Z"/>
    <path fill="#081d2b" d="M0 450V320L166 348 295 287 511 272 615 236 724 271 800 267V450Z"/>
    <path fill="#fff8ab" d="M521 122h20v12h-20z"/>
  </g>
  <g id="scene6">
    <rect width="800" height="450" fill="#acd8eb"/>
    <path fill="#f7f2e8" d="M0 230 80 154 201 213 239 145 378 240 524 134 615 251 688 151 800 202V450H0Z"/>
    <path fill="#81a0bf" d="M800 450H0V314L140 214 265 351 360 251 431 288 528 187 648 355 800 148Z"/>
    <path fill="#263956" d="M0 450V341L323 250 450 351 578 403 800 258V450Z"/>
    <path d="M0 205 800 17M0 224 800 36M522 84V160" stroke="#15213a" stroke-width="5"/>
    <rect x="459" y="151" width="126" height="107" rx="19" fill="#e83d25"/><rect x="466" y="164" width="111" height="53" rx="12" fill="#151931"/>
    <path d="M501 164v54m41-54v54M461 232h123" stroke="#fff3cd" stroke-width="4"/>
  </g>
  <g id="scene7">
    <rect width="800" height="450" fill="#1f123c"/>
    <circle cx="510" cy="225" r="202" fill="#5b36af"/><circle cx="510" cy="225" r="174" fill="#291554"/>
    <g fill="none" stroke="#9464ea" stroke-width="2">
      <ellipse cx="510" cy="225" rx="232" ry="71" transform="rotate(30 510 225)"/>
      <ellipse cx="510" cy="225" rx="232" ry="71" transform="rotate(-30 510 225)"/>
    </g>
    <circle cx="510" cy="225" r="92" fill="#ffd2a4"/><circle cx="474" cy="188" r="86" fill="#1f123c"/>
    <path fill="#f590ff" d="M365 54l8 32 25 6-25 7-8 31-7-31-30-7 30-6Zm283 169 6 23 20 5-20 5-6 24-5-24-23-5 23-5Z"/>
    <circle cx="690" cy="108" r="14" fill="#ff744d"/><circle cx="341" cy="347" r="9" fill="#ffbb66"/>
  </g>
</defs></svg>`;
const scene = (i: number) => `<svg aria-hidden="true" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><use href="#scene${i}"/><rect width="800" height="450" filter="url(#grain)" opacity=".22" style="mix-blend-mode:overlay"/></svg>`;

export const netflix: WebsiteDesign = {
  slug: "netflix", brand: "Netflix", category: "Media", example: "Framecut",
  summary: "A cinematic billboard, illustrated film shelves and a festival of shorts filtered by running time.",
  light: ["#f6f5f3", "#ffffff", "#151519", "#58585f", "#dadad9", "#bb0d1d", "#ffffff"],
  dark: ["#101013", "#202024", "#fafafa", "#c5c4cb", "#414148", "#ff3545", "#190307"],
  font: "Arial, sans-serif", display: '"Helvetica Neue", Arial, sans-serif', weight: 800, radius: 6,
  rules: [
    "Keep navigation on a transparent bar with a short red wordmark. Group the catalog and list controls beside it.",
    "Give the film art the full width. Keep its focal point near the right third so an opaque left gradient can protect the text.",
    "Scale the uppercase film title from 39px to 86px. Set the synopsis in 16px type with a line height of 1.5 and a 390px measure.",
    "Keep a white primary button and a translucent list button over the dark artwork in both themes. Use text and a checkmark to confirm saves.",
    "Fade the lower edge into the page background. Use five 16:9 posters in one row with a visible selection ring.",
    "Pair a feature and a short in a split-screen double bill. Keep both titles selectable and carry the selected film into the large billboard.",
    "Use wider, numbered artwork for the short film collection. Keep a shared watchlist across both shelves and filter shorts by running time.",
    "At 720px, move the text below the illustration and wrap the collection into two columns. Keep the selected title in view.",
  ],
  body: `${scenes}
    <header><b>FRAMECUT</b><nav><button aria-pressed="true">Browse</button><button aria-pressed="false">My List</button></nav><span>JD</span></header>
    <main><div class="billboard"><div id="art">${scene(0)}</div>
      <div class="feature" aria-live="polite">
        <strong><i>F</i> ORIGINAL FILM</strong><h1></h1>
        <p id="stats"></p><p id="story"></p>
        <div class="actions"><button id="info"><span>ⓘ</span> More info</button><button id="save"></button></div>
      </div>
    </div>
    <section><h2>Tonight’s picks</h2><div class="shelf">
      ${films.map(([title],i)=>`<button aria-pressed="${!i}"${i>=5?" hidden":""}>${scene(i)}<b>${title}</b></button>`).join("")}
    </div><p id="empty" hidden>Use + My List to save a film here.</p></section>
    <section id="shorts">
      <div class="lineup"><h2>Short film festival</h2>
        <div role="group" aria-label="Running time"><button aria-pressed="true" data-max="30">All shorts</button>
          <button aria-pressed="false" data-max="20">Under 20 min</button><button aria-pressed="false" data-max="15">Under 15 min</button>
        </div>
      </div>
      <div id="festival">${films.slice(5).map(([title,genre,time,,director],i)=>`
        <button data-runtime="${parseInt(time)}" aria-pressed="false">
          <span class="poster">${scene(5+i)}<b>0${i+1}</b><em>${time}</em></span>
          <strong>${title}</strong><span>${genre} · ${director}</span>
        </button>`).join("")}
      </div>
    </section>
    <section id="pairs">
      <div class="lineup"><h2>Double features</h2>
        <div role="group" aria-label="Double feature selection">
          <button id="prev" aria-label="Previous pairing">←</button>
          <span id="pair-count"></span>
          <button id="next" aria-label="Next pairing">→</button>
        </div>
      </div>
      <div id="pair" aria-live="polite">
        <div><h3></h3><p></p></div>
        ${[1,5].map(i=>`<button>${scene(i)}<b></b><span></span></button>`).join("")}
      </div>
    </section>
    </main>
    <dialog aria-labelledby="film"><button id="close">Close ×</button><h2 id="film"></h2><p></p><strong></strong></dialog>`,
  css: `header,.feature,section{width:min(91%,1440px);margin:auto}header{display:flex;align-items:center;gap:40px;position:absolute;inset:0 0 auto;z-index:1;height:72px;color:#fff}
  header b,strong i{color:#ff273a;letter-spacing:-.045em;font:900 26px/1 Arial,sans-serif;transform:scaleX(.81);transform-origin:left;margin-right:-22px}
  header span{margin-left:auto;background:#285f86;display:grid;place-items:center;border-radius:4px;width:32px;height:32px;font-size:13px}
  nav{display:flex;gap:23px}button{border:none;padding:0;background:transparent;color:inherit}
  nav button{font-size:14px;color:#ddd}nav button[aria-pressed=true]{font-weight:bold;color:white}nav button:hover{text-decoration:underline}
  .billboard{position:relative;isolation:isolate;padding:clamp(109px,11.2vw,190px) 0 85px;color:#fff;background:#090910}
  #art,#art::after{position:absolute;inset:0;z-index:-1}#art svg{position:absolute;width:min(100%,1520px);height:100%;right:0}
  #art::after{content:"";background:linear-gradient(0deg,var(--bg),transparent 84px),linear-gradient(90deg,#090910 1%,#090910d9 26%,transparent 61%),linear-gradient(#0008,transparent 19%);z-index:0}
  .feature strong{display:flex;align-items:center;font-size:11px;letter-spacing:.3em;gap:8px}.feature i{margin:0;font-size:23px}
  h1{font-size:clamp(39px,6.55vw,86px);letter-spacing:-.06em;text-transform:uppercase;margin:8px 0 14px;line-height:1}
  #stats{font-size:14px;font-weight:bold}#story,dialog p{width:min(39%,390px);line-height:1.5;margin:14px 0 21px;text-wrap:pretty}
  .actions{display:flex;gap:10px}.actions button{background:#494951ce;font-weight:600;border-radius:var(--radius);height:43px;padding:0 21px;display:flex;align-items:center;gap:8px}
  #info{background:white;color:#101014}#info:focus-visible{outline-color:white}#info span{font-size:22px}.actions button:hover{opacity:.85}
  section{position:relative;margin-top:-17px;padding-bottom:36px}h2{font-size:22px;letter-spacing:-.025em;margin-bottom:15px}
  .shelf{display:grid;grid-template-columns:repeat(5,1fr);gap:13px}
  .shelf button{position:relative;aspect-ratio:16/9;border-radius:var(--radius);transition:transform .18s;color:white}
  .shelf button:hover{transform:translateY(-4px)}.shelf button[aria-pressed=true]{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ink)}
  .shelf button:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
  .shelf svg,.shelf b{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit}
  .shelf b{display:grid;place-items:end center;background:linear-gradient(transparent 35%,#000a);padding-bottom:7%;font-size:clamp(14px,1.8vw,27px);text-transform:uppercase;letter-spacing:-.04em}
  .shelf button:nth-child(2) b{font-style:italic;color:#ffd0eb}.shelf button:nth-child(3) b{letter-spacing:.22em}.shelf button:nth-child(4) b{font-family:Georgia,serif}.shelf button:nth-child(5) b{color:#ffdf5d;font-style:italic;letter-spacing:.1em}
  #shorts{margin:6px auto 40px;padding-top:28px;border-top:1px solid var(--line)}
  .lineup,.lineup div{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.lineup{justify-content:space-between;margin-bottom:22px}
  .lineup h2{margin:0}.lineup button{color:var(--muted);font-size:14px;padding:8px 0;border-bottom:2px solid transparent}
  .lineup button[aria-pressed=true]{border-color:var(--accent);color:var(--ink)}
  #festival{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
  #festival button{text-align:left;min-width:0}
  .poster{position:relative;display:block;overflow:hidden;border-radius:var(--radius);aspect-ratio:1.58;background:#0c091e;color:white}
  .poster svg{position:absolute;inset:0;width:100%;height:100%;transition:transform .3s}
  .poster b{position:absolute;inset:0;display:flex;align-items:flex-end;font:900 clamp(54px,8vw,145px)/.86 Arial;letter-spacing:-.085em;color:#141219a6;-webkit-text-stroke:2px #fff;background:linear-gradient(40deg,#0008,transparent 60%)}
  .poster em{position:absolute;bottom:10px;right:10px;background:#000a;padding:4px 7px;border-radius:4px;font:600 13px Arial}
  #festival button:hover svg{transform:scale(1.05)}#festival button[aria-pressed=true] .poster{outline:2px solid var(--ink);outline-offset:3px}
  #festival strong{display:block;font-size:20px;margin:15px 0 5px}#festival span:last-child{font-size:14px;color:var(--muted)}
  @media(max-width:720px){#festival{grid-template-columns:1fr}.poster b{font-size:25vw}.lineup button{font-size:13px}}
  #pair-count{font:14px monospace;color:var(--muted)}
  #pairs .lineup button{font-size:22px;padding:6px 10px;border:1px solid var(--line);border-radius:var(--radius);color:var(--ink)}
  #pairs .lineup button:hover{background:var(--surface)}
  #pair{display:grid;grid-template-columns:1.2fr 1fr 1fr;border-radius:var(--radius);overflow:hidden;background:var(--surface)}
  #pair>div{padding:clamp(22px,4.2vw,70px);align-self:center}
  #pair h3{font-size:clamp(28px,3.7vw,66px);letter-spacing:-.045em;line-height:1}
  #pair p{font-size:16px;line-height:1.5;color:var(--muted);margin-top:16px}
  #pair button{display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:6px;position:relative;min-height:340px;isolation:isolate;overflow:hidden;padding:28px 20px;color:white;text-align:left}
  #pair button:focus-visible{outline-offset:-4px}
  #pair button::after,#pair svg{position:absolute;inset:0;height:100%;width:100%;z-index:-1}
  #pair svg{width:150%;left:-40%;transition:transform .3s}#pair button:hover svg{transform:scale(1.06)}
  #pair button::after{content:"";background:linear-gradient(transparent 47%,#080711f2)}
  #pair b{font-size:clamp(20px,2.1vw,36px);letter-spacing:-.04em}#pair button span{font-size:14px}
  @media(max-width:720px){#pair{grid-template-columns:repeat(2,1fr)}#pair>div{grid-column:1/-1}#pair button{min-height:240px;padding:20px 12px}#pair button span{font-size:12px}}
  dialog{color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;width:min(90%,450px);padding:24px}
  dialog::backdrop{background:#000a}dialog button{float:right}dialog p{width:100%;color:var(--muted)}
  @media(max-width:720px){header{height:54px;gap:21px}header b{font-size:20px}nav{gap:13px}nav button{font-size:13px}
    .billboard{padding:47vw 0 92px}#art svg{height:63vw}#art::after{background:linear-gradient(0deg,var(--bg),transparent 84px),linear-gradient(#0009,transparent 18vw,transparent 31vw,#090910 61vw)}
    h1{font-size:10vw}#story{width:min(100%,400px);font-size:15px}.actions button{padding:0 14px;font-size:14px}.shelf{grid-template-columns:repeat(2,1fr)}.shelf b{font-size:4vw}}`,
  js: `const films=${JSON.stringify(films)}, saved=new Set();
  const $=s=>document.querySelector(s), cards=document.querySelectorAll('.shelf button'), tabs=document.querySelectorAll('nav button');
  let active=0, listOnly=false;
  function refresh(){
    const added=saved.has(active);
    $('#save').textContent=added?'✓ In My List':'+ My List';
    $('#save').setAttribute('aria-pressed',String(added));
    $('section h2').textContent=listOnly?'My List':'Tonight’s picks';
    $('#empty').hidden=!listOnly||saved.size>0;
    $('#pairs').hidden=$('#shorts').hidden=listOnly;
    shorts.forEach((card,i)=>card.setAttribute('aria-pressed',String(i+5===active)));
    cards.forEach((card,i)=>{card.hidden=listOnly?!saved.has(i):i>=5;card.setAttribute('aria-pressed',String(active===i))});
  }
  function select(i){
    active=i;
    const [title,genre,time,description,director,year]=films[i];
    $('#art use').setAttribute('href','#scene'+i);
    $('h1').textContent=$('#film').textContent=title;
    $('#stats').textContent=[year,genre,time].join('   ·   ');
    $('#story').textContent=$('dialog p').textContent=description;
    $('dialog strong').textContent='Directed by '+director;
    refresh();
  }
  const shorts=document.querySelectorAll('#festival button'), limits=document.querySelectorAll('[data-max]');
  shorts.forEach((button,i)=>button.onclick=()=>cards[i+5].click());
  limits.forEach(filter=>filter.onclick=()=>{
    limits.forEach(button=>button.setAttribute('aria-pressed',String(filter===button)));
    shorts.forEach(card=>card.hidden=Number(card.dataset.runtime)>=Number(filter.dataset.max));
  });
  cards.forEach((card,i)=>card.onclick=()=>{
    select(i);
    window.scrollTo(0,0);
    $('#info').focus({preventScroll:true});
  });
  tabs.forEach((tab,i)=>tab.onclick=()=>{
    listOnly=i===1;
    tabs.forEach(btn=>btn.setAttribute('aria-pressed',String(tab===btn)));
    if(listOnly&&saved.size)select([...saved][0]);else refresh();
  });
  const programs=${JSON.stringify(programs)};
  let program=0;
  function showPair(n){
    program=(n+programs.length)%programs.length;
    const [name,description,...ids]=programs[program];
    $('#pair-count').textContent=(program+1)+' / '+programs.length;
    $('#pair h3').textContent=name;
    $('#pair p').textContent=description;
    document.querySelectorAll('#pair button').forEach((button,i)=>{
      const film=ids[i];
      button.querySelector('use').setAttribute('href','#scene'+film);
      button.querySelector('b').textContent=films[film][0]+' ↗';
      button.querySelector('span').textContent=films[film][1]+' · '+films[film][2];
      button.onclick=()=>cards[film].click();
    });
  }
  $('#next').onclick=()=>showPair(program+1);
  $('#prev').onclick=()=>showPair(program-1);
  showPair(0);
  $('#info').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close();
  $('#save').onclick=()=>{if(saved.has(active))saved.delete(active);else saved.add(active);refresh()};
  select(0);`,
};
