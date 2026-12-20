import type { WebsiteDesign } from "./types";

const stays = [
  ["Bend, Oregon", "Juniper A-frame", "Cabins", 4, 186, "4.99", "fir", "#89bac8", "#ffdb96", "#486b62", "#142e2d"],
  ["Milos, Greece", "Salt House", "Coast", 2, 224, "4.96", "arch", "#579dd1", "#ffeccb", "#248fac", "#165675"],
  ["Taos, New Mexico", "Sage Courtyard", "Desert", 6, 158, "4.93", "pueblo", "#e59b77", "#ffe2a8", "#c26a47", "#642f27"],
  ["Kyoto, Japan", "Maple Tea House", "Gardens", 2, 136, "4.98", "garden", "#ffd8b4", "#fff5d8", "#c94524", "#342831"],
  ["Sintra, Portugal", "Casa Verde", "Gardens", 4, 148, "4.94", "arch", "#a0c8b9", "#ffe2bb", "#5c8947", "#204133"],
  ["Arosa, Switzerland", "Alpine Hideaway", "Cabins", 6, 247, "4.97", "garden", "#8ba9ca", "#f9d4ad", "#667c9b", "#1e3450"],
  ["Essaouira, Morocco", "Indigo Riad", "Coast", 4, 178, "4.91", "pueblo", "#7492b9", "#ffcdab", "#415782", "#182645"],
  ["Joshua Tree, California", "High Sun Cabin", "Desert", 2, 167, "4.95", "fir", "#e68679", "#ffdead", "#b2534b", "#3c2543"],
] as const;

const icons = {
  "All stays": "M3 10 12 3l9 7v10H3z M9 20v-7h6v7",
  Cabins: "M2 20 12 3l10 17z M9 20v-6h6v6 M16 10V5h2v8",
  Coast: "M2 17q2 2 5 0t5 0t5 0t5 0 M4 11a8 8 0 0 1 16-3z M11 10l1 6",
  Desert: "M9 21V5a2 2 0 0 1 4 0v16 M9 13H6q-2 0-2-3V8 M13 16h3q3 0 3-3V8 M5 21h13",
  Gardens: "M12 21V9m0 7Q4 16 3 10q8-1 9 6Zm0-4Q12 4 21 3q0 9-9 9Z",
};
const icon = (path: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
const heart = icon("M12 21 3 12C-3 3 8 0 12 7c4-7 15-4 9 5z");

// Reuse the same architectural drawings at card and detail sizes.
const drawings = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
  <path id="pine" d="M0 0 -2 -15H-16L-8 -34H-13L-5 -53H-9L0 -86 10 -52H5L14 -34H8L18 -15H2Z"/>
  <g id="fir"><use href="#pine" transform="translate(24 156) scale(1.65)"/><use href="#pine" x="51" y="133"/><use href="#pine" x="192" y="135"/>
    <path fill="#ab623b" d="M52 153 96 51 139 153Z"/><path d="M96 51H146L196 153H139Z"/>
    <path d="M50 153 96 49 141 153M58 157H199" fill="none" stroke="#301f1c" stroke-width="6"/>
    <path d="M68 146 96 79 124 146Z" fill="#ffc363" stroke="#4b271d" stroke-width="4"/>
    <path d="M96 83v65m-19-33h38m-50 32h63m-43-31v31m22-31v31M116 77l32 67m-21-67 32 67m-21-67 32 67" fill="none" stroke="#432e26" stroke-width="3"/>
    <use href="#pine" transform="translate(224 171) scale(2.1)"/></g>
  <g id="arch"><path d="M0 95H240V200H0Z" fill="var(--hill)"/><path d="M0 109h40m12 9h63m52-14h69M10 124h23" stroke="#fff" opacity=".55"/>
    <path fill="#fff5df" d="M50 155V95H91V59H160V92H188V155Z"/><path fill="#cfc6b5" d="M160 59 204 72V115L226 117V160H188V92H160Z"/>
    <path d="M102 95V82a11 11 0 0 1 22 0v13M132 95V82a9 9 0 0 1 18 0v13M65 155V126a15 15 0 0 1 30 0v29M106 155V126a15 15 0 0 1 30 0v29M147 155V126a15 15 0 0 1 30 0v29"/>
    <path d="M0 160H220V170H0M0 180H240V190H0" fill="#fcebd0"/>
    <ellipse cx="43" cy="103" rx="7" ry="43"/><ellipse cx="28" cy="112" rx="6" ry="28"/><ellipse cx="205" cy="124" rx="8" ry="36"/></g>
  <g id="pueblo"><path d="M22 162V94H76V66H172V100H202V162Z" fill="#e49d74"/>
    <path d="M172 66 210 79V162H172Z" fill="#a45b43"/><path d="M107 162V118a17 17 0 0 1 34 0v44M46 111h18v24H46zM87 79h12V92H87zM107 79h12V92H107zM127 79h12V92H127z"/>
    <path d="M29 155V81m0 37q-16 0-16-17V95m16 34q15 0 15-15M193 166V122m0 27q-13 0-13-16" stroke="var(--near)" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M142 68q31-55 65-32m-65 32q65-16 80 25" fill="none" stroke="#ffdbad" stroke-width="2"/></g>
  <g id="garden"><circle cx="38" cy="97" r="48" fill="var(--hill)"/><circle cx="217" cy="75" r="50" fill="var(--hill)"/>
    <path d="M38 164V105H199V164Z" fill="#673631"/><path d="M16 110 84 62H154L225 110Z"/>
    <path d="M50 116H188V151H50Z" fill="#ffd893"/><path d="M50 133H188M68 116V151M85 116V151M105 116V151M125 116V151M144 116V151M166 116V151" stroke="#6b402e" stroke-width="3"/>
    <path d="M20 160H218M11 171H226" stroke="var(--near)" stroke-width="7"/>
    <path d="M190 178q22-68 23-150l6 1q-4 80-1 149M25 153 14 44 38 150"/><circle cx="18" cy="135" r="26"/><circle cx="230" cy="140" r="24"/></g>
</defs></svg>`;

function listing([city, name, kind, capacity, price, rating, shape, sky, sun, hill, near]: typeof stays[number]) {
  return `<article data-kind="${kind}" data-guests="${capacity}" data-price="${price}">
    <button class="place">
      <svg class="art" viewBox="0 0 240 202" aria-hidden="true" style="background:linear-gradient(${sky},${sun} 75%);fill:${near};--near:${near};--hill:${hill}">
        <circle cx="${shape === "arch" || shape === "garden" ? 62 : 164}" cy="55" r="26" fill="#fff4c9"/>
        <path d="M0 95 46 52 89 89 139 62 172 79 240 40V202H0" fill="${hill}" opacity=".45"/>
        <path d="M0 74Q80 123 240 84V202H0" fill="${hill}"/><path d="M0 137Q190 105 240 155V202H0" opacity=".46"/>
        <use href="#${shape}"/><path d="M0 132Q35 155 145 176Q206 144 240 154V202H0Z"/>
        <path d="M0 168Q144 204 240 165V202H0Z" fill="#101218" opacity=".35"/>
        <path d="M65 33l5 3 5-5m5-7 4 3 5-4" fill="none" stroke="${near}" stroke-width="1.6"/>
        <rect width="240" height="202" filter="url(#grain)" opacity=".28" style="mix-blend-mode:soft-light"/>
      </svg>
      <span class="line"><strong>${city}</strong><span aria-label="Rated ${rating}">★ ${rating}</span></span>
      <small>${name} · ${capacity} guests</small><span class="cost"><b>$${price}</b> night</span>
    </button>
    <button class="save" aria-label="Save ${name}" aria-pressed="false">${heart}</button>
  </article>`;
}

const sans = '"Helvetica Neue", Arial, sans-serif';

export const airbnb: WebsiteDesign = {
  slug: "airbnb", brand: "Airbnb", category: "Travel", example: "Roamlet",
  summary: "An illustrated travel marketplace with saved stays, nightly rates and a weekend guide to Bend.",
  light: ["#ffffff", "#f6f6f6", "#222222", "#636363", "#dddddd", "#db1248", "#ffffff"],
  dark: ["#171719", "#27272a", "#fafafa", "#bcbcc2", "#454548", "#ff7997", "#32121d"],
  font: sans, display: sans, weight: 650, radius: 17,
  rules: [
    "Balance a small coral wordmark and wishlist around a centered, pill-shaped search field. Use a slight shadow only for search.",
    "Match a simple line icon with a short caption. Underline the active stay type so color is never the only cue.",
    "Use a four-column grid with 20px gutters and a 1240px content limit. Switch to three columns below 960px, two below 720px and one below 460px.",
    "Keep landscape art at 240 by 202 with 17px corners. Place the heart over the image as a separate button with a white outline.",
    "Set location and rating on the first baseline at 15px and 13px. Mute the property description and bold the nightly amount.",
    "Follow the search results with a full-width illustrated travel guide. Pair each day’s itinerary with the featured home, using the same nightly rate and stay dialog.",
    "Keep the selected filters when viewing saved homes. Show the calculation for a longer stay in the detail dialog.",
  ],
  body: `${drawings}
    <header id="top"><div class="wrap">
      <b>${icon("M12 2 2 17q0 9 10 0t0-7q-6 0 0 7t10 0Z")}roamlet</b>
      <label>${icon("M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0")}<input aria-label="Search destinations" type="search" placeholder="Where are you going?"/></label>
      <button id="wishlist" aria-pressed="false">${heart} Wishlist <span>0</span></button>
    </div></header>
    <main class="wrap"><nav aria-label="Stay type">${Object.entries(icons).map(([name, path], i) => `<button aria-pressed="${!i}">${icon(path)}${name}</button>`).join("")}
      <select aria-label="Minimum number of guests"><option value="1">Any guests</option><option value="2">2 guests</option><option value="4">4 guests</option><option value="6">6 guests</option></select>
    </nav>
    <h1 aria-live="polite">Weekend getaways</h1>
    <section>${stays.map(listing).join("")}</section>
    <p id="empty" hidden>No homes match these filters. <button>Show all stays</button></p>
    <div class="guide" aria-labelledby="destination">
      <svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The Deschutes River winding through the pines at dusk">
        <defs>
          <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#91babb"/><stop offset=".42" stop-color="#ffe3a3"/><stop offset=".7" stop-color="#e98359"/></linearGradient>
          <linearGradient id="water" x2="0" y2="1"><stop stop-color="#ffe1a8"/><stop offset="1" stop-color="#5f9e9f"/></linearGradient>
        </defs>
        <rect width="600" height="440" fill="url(#dawn)"/>
        <circle cx="380" cy="133" r="63" fill="#fff8d2"/>
        <path fill="#fff7dc" d="M0 106l185-7 59 7zm374-54 165-6 61 6z"/>
        <path fill="#b5745c" d="M0 203 136 130 167 145 260 64 333 139 353 132 429 185 517 113 600 159V260H0Z"/>
        <path fill="#fff0ce" d="M203 114 260 64 319 125 269 100 263 114 248 89Z M472 150 517 113 560 137 519 127 517 136 501 133Z"/>
        <path fill="#647e74" d="M0 139 80 166 157 162 301 219 431 190 535 197 600 171V440H0Z"/>
        <path fill="#375e55" d="M0 202Q207 189 261 243L356 219 464 228 600 180V440H0Z"/>
        <path fill="url(#water)" d="M275 244C50 272 490 269 306 293S39 342 242 360Q450 376 162 440H540Q569 358 316 344C137 333 312 314 365 301S394 278 293 266Q206 256 275 244"/>
        <path fill="none" stroke="#ffedbf" stroke-width="3" d="M241 320h47m58 60h89m-96 20h32m-51 9h83m-142-48h41m-13-70h29"/>
        <g fill="#23473e">${Array.from({length:36},(_,i)=>`<use href="#pine" transform="translate(${i%2?600-i*5:i*6} ${303-i%5*7}) scale(${1.5-i/37})"/>`).join("")}</g>
        <g fill="#123330"><use href="#pine" transform="translate(49 346) scale(3.7)"/><use href="#pine" transform="translate(118 332) scale(2)"/><use href="#pine" transform="translate(558 392) scale(3.6)"/>
          <path d="M0 270 182 386 311 401 106 440H0ZM600 296 452 416 512 440H600Z"/></g>
        <rect width="600" height="440" filter="url(#grain)" opacity=".4" style="mix-blend-mode:soft-light"/>
      </svg>
      <div class="plan">
        <small>Oregon · Weekend guide</small>
        <h2 id="destination">Two days in Bend</h2>
        <div class="days" role="group" aria-label="Itinerary">
          <button aria-pressed="true">Saturday</button><button aria-pressed="false">Sunday</button>
        </div>
        <div aria-live="polite">
          <dl><dt>9 am</dt><dd>Pick up pastries on Galveston Avenue.</dd><dt>11 am</dt><dd>Walk the river trail at Farewell Bend.</dd><dt>5 pm</dt><dd>Watch the sunset from Pilot Butte.</dd></dl>
          <dl hidden><dt>8 am</dt><dd>Have breakfast on the cabin deck.</dd><dt>10 am</dt><dd>Visit the High Desert Museum.</dd><dt>2 pm</dt><dd>Stop for lunch in the Old Mill District.</dd></dl>
        </div>
        <button id="cabin">View ${stays[0][1]} · $${stays[0][4]} a night</button>
      </div>
    </div>
    <footer><b>roamlet</b><a href="#top">Back to stays ↑</a></footer>
    </main>
    <dialog aria-labelledby="title"><button id="close">Close ×</button><h2 id="title"></h2><p></p>
    <label>Length of stay <select id="duration"><option value="2">2 nights</option><option value="3">3 nights</option><option value="7">7 nights</option></select></label>
    <output></output></dialog>`,
  css: `.wrap{width:min(92%,1240px);margin:auto}button,input,select{color:inherit;border:0;background:none;padding:0;font:inherit}
  button:hover{color:var(--accent)}button svg,label svg{width:22px;display:block}
  header{border-bottom:1px solid var(--line)}header .wrap,header b,label,#wishlist,nav,.line{display:flex;align-items:center}
  header .wrap,.line,dialog label{justify-content:space-between}header .wrap{min-height:86px;gap:16px}
  header b{color:var(--accent);font-size:25px;letter-spacing:-1.2px;gap:6px}header b svg{width:36px}
  header label{gap:10px;border:1px solid var(--line);box-shadow:0 2px 6px #0002;border-radius:40px;padding:7px 15px 7px 8px;width:min(42%,390px)}
  label svg{color:var(--on-accent);background:var(--accent);border-radius:50%;width:34px;padding:8px;flex:none}
  input{font-weight:500;font-size:15px;width:100%;min-width:0}input::placeholder{color:var(--muted)}
  #wishlist{font-size:14px;font-weight:600;gap:8px;border-radius:24px;padding:10px}#wishlist[aria-pressed=true]{background:var(--surface);color:var(--accent)}
  nav{gap:clamp(22px,4vw,54px);margin:16px 0 26px}
  nav button{padding:8px 0;color:var(--muted);font-size:13px;font-weight:500;border-bottom:2px solid transparent}
  nav svg{margin:0 auto 6px;width:26px}nav button[aria-pressed=true]{border-color:currentColor;color:var(--ink)}
  select{margin-left:auto;background:var(--bg);border:1px solid var(--line);padding:10px;border-radius:12px;font-size:14px;cursor:pointer}
  h1,h2{font-size:23px;letter-spacing:-.7px;margin-bottom:17px}section{display:grid;grid-template-columns:repeat(4,1fr);gap:30px 20px;padding-bottom:32px}
  article{position:relative;min-width:0}.place,.art{display:block;width:100%;border-radius:var(--radius);text-align:left}.art{margin-bottom:12px;transition:filter .2s}.place:hover .art{filter:brightness(1.08)}
  .save{position:absolute;top:5px;right:5px;padding:10px;color:white;filter:drop-shadow(0 1px 4px #0005)}.save svg{fill:#13131a70;width:24px}.save[aria-pressed=true] svg{fill:#ed174b}.save:hover{color:white;transform:scale(1.12)}
  .line{font-size:13px;gap:6px;align-items:baseline}.line span{white-space:nowrap}.line strong,.cost{font-size:15px}.cost{display:block}
  small,dialog p,#empty{display:block;font-size:14px;color:var(--muted);margin:4px 0 9px}#empty[hidden]{display:none}#empty button,#close{text-decoration:underline}
  dialog{color:inherit;background:var(--bg);border:none;border-radius:20px;width:min(92%,410px);padding:24px}dialog::backdrop{background:#0008}
  #close{float:right;font-size:14px}dialog .art{margin:15px 0}dialog output{display:block;font-weight:bold;border-top:1px solid var(--line);margin-top:16px;padding-top:16px}
  .guide{display:grid;grid-template-columns:1.1fr 1fr;background:var(--surface);border-radius:var(--radius);overflow:hidden;margin:30px 0 55px}
  .guide svg{width:100%;height:100%;min-height:0;object-fit:cover}
  .plan{align-self:center;padding:clamp(22px,4vw,60px)}.plan small{font-weight:600}.plan h2{font-size:clamp(28px,3.4vw,50px);letter-spacing:-.045em}
  .days{display:flex;gap:21px;border-bottom:1px solid var(--line)}
  .days button{padding:10px 0 12px;font-size:14px;font-weight:600;color:var(--muted)}
  .days button[aria-pressed=true]{box-shadow:0 2px var(--ink);color:var(--ink)}
  dl:not([hidden]){display:grid;grid-template-columns:auto 1fr;gap:14px 20px;line-height:1.45;margin:24px 0;font-size:15px}
  dt{color:var(--muted)}dd{margin:0}
  #cabin{background:var(--accent);color:var(--on-accent);font-size:14px;font-weight:bold;padding:14px 19px;border-radius:10px}
  #cabin:hover{filter:brightness(1.09)}#cabin:focus-visible{outline-color:var(--ink)}
  footer{display:flex;justify-content:space-between;border-top:1px solid var(--line);padding:23px 0;font-size:14px}footer a:hover{text-decoration:underline}
  @media(max-width:840px){.guide{grid-template-columns:1fr}.guide svg{height:clamp(190px,52vw,340px)}}
  @media(max-width:959px){section{grid-template-columns:repeat(3,1fr)}}
  @media(max-width:719px){section{grid-template-columns:repeat(2,1fr)}header .wrap,nav{flex-wrap:wrap;gap:12px}header .wrap{padding:12px 0}header label{order:3;width:100%}nav{justify-content:space-between;margin-bottom:14px}nav button{font-size:12px}nav select{margin-left:0}}
  @media(max-width:459px){section{grid-template-columns:1fr}nav select{width:100%}header b{font-size:21px}.art{margin-bottom:10px}}`,
  js: `const $=s=>document.querySelector(s);
  const homes=[...document.querySelectorAll('article')], types=document.querySelectorAll('nav button');
  const wish=$('#wishlist'), search=$('input'), guests=$('nav select'), modal=$('dialog');
  const pressed=button=>button.getAttribute('aria-pressed')==='true';
  const toggle=button=>button.setAttribute('aria-pressed',!pressed(button));
  function filter(){
    const kind=$('nav [aria-pressed=true]').textContent;
    const saved=homes.filter(el=>pressed(el.querySelector('.save')));
    wish.querySelector('span').textContent=saved.length;
    homes.forEach(el=>el.hidden=(kind!=='All stays' && kind!==el.dataset.kind) || Number(el.dataset.guests)<Number(guests.value)
      || (pressed(wish)&&!saved.includes(el)) || !el.textContent.toLowerCase().includes(search.value.toLowerCase().trim()));
    const count=homes.filter(el=>!el.hidden).length;
    $('h1').textContent=pressed(wish)?'Your wishlist ('+count+')':count===homes.length?'Weekend getaways':count+(count===1?' stay':' stays');
    $('#empty').hidden=count!==0;
  }
  types.forEach(btn=>btn.onclick=()=>{types.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));filter()});
  wish.onclick=()=>{toggle(wish);filter()};guests.onchange=search.oninput=filter;
  $('#empty button').onclick=()=>{guests.value='1';search.value='';wish.setAttribute('aria-pressed','false');types[0].click();search.focus()};
  homes.forEach(el=>{
    const save=el.querySelector('.save');
    save.onclick=()=>{toggle(save);filter()};
    el.querySelector('.place').onclick=()=>{
      $('#title').textContent=el.querySelector('strong').textContent;
      $('dialog p').textContent=el.querySelector('small').textContent;
      modal.querySelector('.art')?.remove();
      $('dialog p').after(el.querySelector('.art').cloneNode(true));
      const duration=$('#duration'), rate=Number(el.dataset.price);
      duration.onchange=()=>$('output').textContent='$'+rate+' × '+duration.value+' nights = $'+rate*Number(duration.value);
      duration.onchange();modal.showModal();
    };
  });
  $('#cabin').onclick=()=>homes[0].querySelector('.place').click();
  const days=document.querySelectorAll('.days button');
  days.forEach((btn,index)=>btn.onclick=()=>{
    days.forEach(day=>day.setAttribute('aria-pressed',String(day===btn)));
    document.querySelectorAll('.plan dl').forEach((plan,i)=>plan.hidden=i!==index);
  });
  $('#close').onclick=()=>modal.close();`,
};
