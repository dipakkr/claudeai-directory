import type { WebsiteDesign } from "./types";

const sans = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const grotesk = '"Helvetica Neue", Helvetica, Arial, sans-serif';

// Inline only the symbols each standalone example needs.
function icon(path: string, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

const up = icon("M12 20V4m-7 7 7-7 7 7", 20);
const plus = icon("M5 12h14M12 5v14");
const search = icon("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6");
const panel = icon("M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM9 3v18");
const edit = icon("M14 4H6q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-8M18 2l4 4-9 9-5 1 1-5Z");
const stack = icon("M12 2 1 7l11 5 11-5ZM2 12l10 5 10-5M2 17l10 5 10-5");
const send = icon("m3 3 19 9-19 9 3-9Zm3 9h16");
const reset = `button,input,select {color:inherit;font:inherit;background:transparent;border:0;padding:0}
  button {display:inline-flex;align-items:center;justify-content:center;gap:8px}
  svg {flex-shrink:0;display:block}
  input::placeholder {color:var(--muted);opacity:1}
  [hidden] {display:none!important}`;

const whirl = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${Array.from({length: 9}, (_, i) =>
  `<ellipse transform="rotate(${i * 40} 24 24)" cx="24" cy="15" rx="7" ry="12"/>`).join("")}</svg>`;

const assistant: WebsiteDesign = {
  slug: "openai", brand: "OpenAI", category: "AI", example: "Daydraft",
  summary: "A minimalist event planner with generative line art and a working chat for invitations, schedules and checklists.",
  light: ["#ffffff", "#f7f7f7", "#171717", "#626262", "#dfdfdf", "#131313", "#ffffff"],
  dark: ["#222222", "#191919", "#f4f4f4", "#bcbcbc", "#454545", "#fafafa", "#161616"],
  font: sans, display: sans, weight: 540, radius: 26,
  rules: [
    "Use one restrained wordmark above an oversized two-line promise. Pair an ink-on-paper action with fine-line artwork and leave space between the paths and the heading.",
    "Offer three starting formats that open the same working composer with a matching prompt. Keep the example editable before sending.",
    "Give conversation history a subtly tinted 232px rail. Use a stronger neutral fill for the selected conversation.",
    "Center the empty state around one question set at 26–32px. Keep the product mark smaller than two lines of type.",
    "Constrain prompts and replies to the same 650px column. Use a fine border, 26px radius and diffuse shadow for the composer.",
    "Reserve solid ink for the circular send action. Use small colored line icons to distinguish suggested tasks.",
    "After the first message, move the composer to the bottom. Align tinted user bubbles to the right and unboxed replies to the left.",
    "At 740px and below, tuck history behind a labeled toggle and let starter controls wrap independently.",
  ],
  body: `<div class="mast" id="intro"><b>${whirl} Daydraft</b><a href="#formats">Examples</a><a href="#planner">Open planner ↗</a></div>
  <div class="cover">
    <h1>Make a plan.<br>Bring people together.</h1>
    <div>From a book club picnic to a studio opening, turn an idea into an invitation, a schedule and a checklist.</div>
    <a href="#planner">Start planning <span>→</span></a>
    <svg viewBox="0 0 1200 410" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id="dye" x2="1" y2="0">
          <stop stop-color="#2d75e0"/><stop offset=".35" stop-color="#728ce3"/><stop offset=".65" stop-color="#cf89a8"/><stop offset="1" stop-color="#fd8b31"/>
        </linearGradient>
        <path id="thread" d="M-180 283C80 310 99 -61 319 113S547 357 703 170 937 70 1027 170 1212 301 1380 25"/>
      </defs>
      <g fill="none" stroke="url(#dye)" stroke-width="1.4">
        ${Array.from({length:62},(_,i)=>`<use href="#thread" transform="translate(${i*2-90} ${i}) rotate(${(i-30)*.26} 600 165)"/>`).join("")}
      </g>
    </svg>
  </div>
  <div id="formats">
    <h2>What’s on your calendar?</h2>
    <div>${[
      ["Quick plan","Plan a reading picnic","Book club picnic"],
      ["Invitation","Invite the neighborhood","Neighborhood supper"],
      ["Checklist","Get the studio ready","Printmaking workshop"],
    ].map(([mode,copy,event])=>`<button data-event="${event}"><span>${mode} ↗</span>${copy}</button>`).join("")}</div>
  </div>
  <div id="planner" role="region" aria-label="Interactive planner">
  <header><button id="history" aria-label="Toggle history" aria-controls="rail" aria-expanded="true">${panel}</button>
    <b>Daydraft</b><button id="fresh" aria-label="Start a new chat">${edit}</button></header>
  <aside id="rail">
    <div>${whirl}<strong>Personal</strong></div>
    <button id="new">${edit} New chat</button>
    <h2>Recent chats</h2><nav aria-label="Recent chats"></nav>
    <footer><b>JP</b> Jules Park</footer>
  </aside>
  <main>
    <div class="thread">
      <div id="welcome">${whirl}<h2>What shall we plan today?</h2></div>
      <section role="log" aria-label="Conversation"></section>
      <div class="composer">
        <input id="prompt" aria-label="Message Daydraft" placeholder="Describe your next event" maxlength="200">
        <div class="actions">
          <label>${stack}<select aria-label="Response format"><option>Quick plan</option><option>Invitation</option><option>Checklist</option></select></label>
          <button id="send" aria-label="Send message">${up}</button>
        </div>
      </div>
      <div id="starters">
        <button>${icon("M8 3v4m8-4v4M3 10h18M4 5h16v16H4Z")}Plan a meetup</button>
        <button>${icon("M3 5h18v14H3Zm0 1 9 7 9-7")}Write an invite</button>
        <button>${icon("M3 6l2 2 4-5M3 16l2 2 4-5M13 6h8m-8 10h8")}Make a list</button>
      </div>
    </div>
    <small>Offline demo · Sample replies · <a href="#intro">Back to top ↑</a></small>
  </main></div>`,
  css: `${reset}
  .mast,.mast b,#formats>div {display:flex;align-items:center}
  .mast,#formats {width:min(91%,1220px);margin:auto}
  .mast {height:76px;gap:26px;font-size:14px;font-weight:500}
  .mast b {margin-right:auto;gap:7px;font-size:22px;letter-spacing:-.055em}
  .mast svg {width:29px}
  .mast a:hover,small a:hover {text-decoration:underline}
  .cover {text-align:center;padding-top:clamp(50px,6vw,120px);overflow:hidden}
  .cover h1 {font-size:clamp(30px,6.7vw,105px);line-height:1.01;letter-spacing:-.055em;font-weight:520}
  .cover div {font-size:clamp(16px,1.75vw,22px);line-height:1.5;letter-spacing:-.02em;max-width:min(45ch,90%);margin:25px auto;text-wrap:balance}
  .cover a {position:relative;display:inline-flex;align-items:center;gap:16px;z-index:1;font-weight:520;font-size:15px;background:var(--ink);color:var(--bg);border-radius:40px;padding:13px 22px}
  .cover a:hover {opacity:.82}.cover a:focus-visible {outline-color:var(--ink)}
  .cover svg {width:100%;height:clamp(160px,26vw,440px);margin-top:-1.6vw}
  #formats {padding:clamp(40px,6vw,100px) 0}
  #formats h2 {margin:0 0 30px;font-size:clamp(28px,3.3vw,54px);letter-spacing:-.05em}
  #formats>div {gap:18px;align-items:stretch}
  #formats button {background:var(--surface);flex:1;text-align:left;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:50px;padding:clamp(18px,2.5vw,36px);font-size:clamp(22px,2.6vw,40px);letter-spacing:-.045em;line-height:1.15;border-radius:18px}
  #formats span {font-size:14px;letter-spacing:0;color:var(--muted)}
  #formats button:hover {background:var(--line)}
  @media(max-width:640px){.mast a:first-of-type{display:none}#formats>div {flex-direction:column}#formats button{gap:17px}.cover h1{font-size:8.5vw}.mast {gap:8px}}
  #planner{border-top:1px solid var(--line);font-size:14px;display:grid;height:100dvh;grid-template-columns:auto minmax(0,1fr);grid-template-rows:56px minmax(0,1fr)}
  header,aside div,footer,label,.actions,#starters {display:flex;align-items:center;gap:10px}
  header {grid-column:2;padding:0 16px;font-size:17px;letter-spacing:-.04em}
  header b {font-weight:600}
  header button {width:36px;height:36px}
  #fresh {margin-left:auto}
  aside {grid-row:1/3;width:232px;padding:0 12px;display:flex;flex-direction:column;background:var(--surface)}
  aside div {height:56px;padding-left:10px;font-size:16px;letter-spacing:-.04em}
  aside svg {width:23px}
  aside button,header button {border-radius:9px}
  aside button {width:100%;text-align:left;padding:10px;justify-content:flex-start;font-size:14px;overflow-wrap:anywhere}
  #new {font-weight:550;margin-top:5px}
  #new svg {width:18px}
  aside button:hover,aside button[aria-current=true],header button:hover,#starters button:hover {background:var(--line)}
  aside h2 {color:var(--muted);font-size:12px;margin:29px 10px 7px}
  nav {overflow:auto;flex:1;padding:5px}
  nav button {padding-left:6px}
  footer {padding:14px 8px;border-top:1px solid var(--line)}
  footer b {font-size:12px;display:grid;place-items:center;width:32px;height:32px;background:#a0e6cb;color:#084532;border-radius:50%}
  main {grid-column:2;display:flex;flex-direction:column;padding:0 5%;overflow:auto}
  .thread {width:min(100%,650px);margin:auto;display:flex;flex-direction:column;min-height:0}
  #welcome {text-align:center;margin-bottom:27px}
  #welcome svg {margin:0 auto 17px;width:44px}
  #welcome h2 {font-size:clamp(26px,3vw,32px);letter-spacing:-.04em;line-height:1.15}
  section {overflow:auto;overflow-wrap:anywhere;line-height:1.65;font-size:16px;padding-right:5px}
  section:not(:empty) {margin:10px 0 18px}
  p {max-width:82%;padding:10px 17px;margin-left:auto;border-radius:22px;background:var(--surface);width:fit-content}
  article {padding:20px 0;white-space:pre-line}
  .composer {background:var(--bg);border:1px solid var(--line);box-shadow:0 4px 23px #0000000d,0 1px 4px #0001;border-radius:var(--radius);padding:19px 12px 11px 20px}
  .composer:focus-within {border-color:var(--muted)}
  input {font-size:16px;width:100%;outline-offset:1px}
  .actions {margin-top:23px;justify-content:space-between}
  label {gap:6px;color:var(--muted);font-size:13px}
  select {cursor:pointer}
  #send {border-radius:50%;width:36px;height:36px;background:var(--accent);color:var(--on-accent)}
  #send:hover {opacity:.8}
  #send:focus-visible {outline-color:var(--ink)}
  #starters {justify-content:center;flex-wrap:wrap;margin:23px 0 40px}
  #starters button {font-size:13px;border:1px solid var(--line);padding:10px 14px;border-radius:var(--radius)}
  #starters svg {width:16px;color:#319670}
  #starters button:nth-child(2) svg {color:#9d71ef}
  #starters button:last-child svg {color:#cf8621}
  small {color:var(--muted);font-size:12px;text-align:center;padding:16px 0}
  main.active .thread {flex:1}
  main.active section {flex:1}
  @media(max-width:740px) {
    aside {grid-column:2;grid-row:2;width:100%;z-index:1}
    aside div {display:none}
    main {grid-row:2}
    #starters {gap:7px;margin:18px auto}
    #starters button {padding:9px 11px}
  }
  @media(max-height:550px) {.thread {min-height:fit-content}main.active .thread {min-height:220px}#welcome svg {display:none}}`,
  js: `const el=s=>document.querySelector(s);
  const chats=['Book club picnic','Printmaking workshop','Neighborhood supper','Album listening party'].map(title=>({title,turns:[[title,0]]}));
  let current;
  const field=el('#prompt');
  const format=el('select');
  const log=el('section');
  const narrow=matchMedia('(max-width:740px)');
  function rail(open) {
    el('aside').hidden=!open;
    el('#history').setAttribute('aria-expanded',open);
    el('main').inert=open && narrow.matches;
  }
  rail(!narrow.matches);
  narrow.onchange=()=>rail(!narrow.matches);
  el('#history').onclick=()=>rail(el('aside').hidden);
  function show(chat) {
    current=chat;
    el('main').classList.toggle('active',!!chat);
    el('#starters').hidden=el('#welcome').hidden=!!chat;
    el('nav').replaceChildren(...chats.map(item=>{
      const link=document.createElement('button');
      link.textContent=item.title;
      link.setAttribute('aria-current',item===chat);
      link.onclick=()=>show(item);
      return link;
    }));
    log.replaceChildren();
    for (const [event,mode] of chat?.turns || []) {
      const request=document.createElement('p');
      request.textContent=event;
      const answer=document.createElement('article');
      answer.textContent=[
        event+' · One-hour plan\\n\\n1. Welcome guests and introduce the theme. (10 min)\\n2. Pair up for the main activity. Switch partners halfway through. (40 min)\\n3. Share a favorite moment and choose the next date. (10 min)',
        'You’re invited! Join us for “'+event+'” this Saturday at the garden studio. Doors open at 3 pm. Bring a friend and let me know by Thursday if you can make it.',
        'Checklist for “'+event+'”\\n\\n□ Reserve the space and confirm access.\\n□ Send invitations and collect replies.\\n□ Prepare materials for each guest.\\n□ Set up a welcome table.'
      ][mode];
      log.append(request,answer);
    }
    if(narrow.matches)rail(false);
    log.scrollTop=log.scrollHeight;
    field.value='';
    if(chat)field.focus();
  }
  show();
  el('#fresh').onclick=el('#new').onclick=()=>{show();format.selectedIndex=0;field.focus()};
  el('#starters').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
    format.selectedIndex=i;
    field.value=['Creative meetup','Open studio evening','Community potluck'][i];
    field.focus();
  });
  document.querySelectorAll('#formats button').forEach((button,i)=>button.onclick=()=>{
    show();
    format.selectedIndex=i;
    field.value=button.dataset.event;
    el('#planner').scrollIntoView();
    field.focus({preventScroll:true});
  });
  el('#send').onclick=()=>{
    const event=field.value.trim();
    if(!event){field.focus();return}
    if(!current){
      current={title:event,turns:[]};
      chats.unshift(current);
    }
    current.turns.push([event,format.selectedIndex]);
    show(current);
  };
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)el('#send').click()};`,
};

const ridge = `<svg viewBox="0 0 360 214" role="img" aria-label="Sun rising over the jade peaks and island pines of Stillwater Lake">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#f9a06b"/><stop offset=".6" stop-color="#ffeaba"/></linearGradient>
    <linearGradient id="lake" x2="0" y2="1"><stop stop-color="#9fdac6"/><stop offset="1" stop-color="#238984"/></linearGradient>
    <path id="pine" d="M0 0v-5h-8l5-10h-3l5-11h-3l5-15 5 15H3l5 11H5l5 10H2v5Z"/>
  </defs>
  <path fill="url(#sky)" d="M0 0H360V214H0Z"/>
  <circle cx="213" cy="75" r="38" fill="#fffadc"/>
  <path fill="#ffdfa8" d="M44 54h89q-13-4-33-4t-24-6q-13-2-32 10M277 37h59q-8-6-14-4-17-10-45 4"/>
  <path fill="#dd845b" d="M0 108 50 73 82 90 133 61 154 79 172 77 214 103 264 75 320 51 360 79V189H0"/>
  <path fill="#b45446" d="M0 93 30 86 52 68 90 36 139 83 149 78 196 115 261 88 312 68 360 65V158H0"/>
  <path fill="#ffe7be" d="m60 61 30-25 49 47-39-26 6 16-17-24-5 10-6-5Z"/>
  <path fill="#407a72" d="M0 85 54 97 97 89 162 110 228 121 267 109 316 78 360 44V169H0"/>
  <path fill="#16484a" d="M0 67 69 101 114 106 173 127 256 129 303 110 328 90 360 87V173H0"/>
  <path fill="url(#lake)" d="M0 128H360V214H0Z"/>
  <path fill="#fff1c1" d="M208 128h12l9 4h-33l24 4h-29l33 4h-39l46 5h-43l37 5h-44l64 6h-65l52 8h-41l34 10h-14Z"/>
  <path stroke="#b2e3cd" d="M35 141h97m-85-6h46m-11 16h75m-35 6h12m-15 17h64m32 9h42m-59 8h23m40-55h40m-69 6h48m-16 7h25"/>
  <g fill="#0b3a3c">
    <path d="M0 118q37 20 61 27l113 49 48 20H0ZM360 109l-27 18-46 30-49 27 61-6 61 5Z"/>
    <use href="#pine" transform="translate(16 139) scale(2.6)"/><use href="#pine" transform="translate(45 156) scale(1.9)"/>
    <use href="#pine" transform="translate(68 166) scale(1.4)"/><use href="#pine" x="89" y="169"/>
    <use href="#pine" transform="translate(346 142) scale(2.2)"/><use href="#pine" x="316" y="150"/><use href="#pine" x="293" y="163"/>
  </g>
  <path stroke="#4c3a31" fill="none" stroke-width="2" d="M148 28q8 1 9 6 3-5 9-6m-34-8q4 1 6 4 1-3 6-4"/>
</svg>`;

const research: WebsiteDesign = {
  slug: "perplexity", brand: "Perplexity", category: "AI", example: "Fieldindex",
  summary: "An illustrated field guide with serif headings, numbered sources and an interactive map of a day at the lake.",
  light: ["#fafaf7", "#ffffff", "#182827", "#526364", "#d9dfdd", "#006e72", "#ffffff"],
  dark: ["#151c1d", "#202b2d", "#f0f4ef", "#b6c8ca", "#39484b", "#78dfdc", "#0f2425"],
  font: grotesk, display: 'Georgia, "Times New Roman", serif', weight: 400, radius: 15,
  rules: [
    "Anchor the header with a geometric outline symbol. Keep the search field in reach above the results.",
    "Pair a 31–43px serif question with a 17px sans-serif answer at 1.65 line height.",
    "Give the reading column twice the width of the source rail. Align the illustration with the question.",
    "Keep color concentrated in the primary action, active underline and numbered citations. Use a low-opacity tint behind each reference.",
    "Use the same place names throughout the map, question list and citation rail. Match the selected waypoint to the active question using a solid teal marker.",
    "Open a cited passage next to the answer and preserve its number in the source list.",
    "At 810px and below, move the reference rail under the answer. Bring the selected source into view when activated.",
  ],
  body: `<header>
    <strong id="top">${icon("M12 2v20M3 7l9-5v6l9-1-9 9-9-9Zm0 0v14l9-5 9 5V7",30)}fieldindex</strong>
    <div class="search">${search}<input type="search" placeholder="Search the park guide" aria-label="Search the park guide"><button id="go" aria-label="Search">${up}</button></div>
    <small>Offline field guide</small>
  </header>
  <main>
    <section>
      <h1 aria-live="polite"></h1>
      <nav aria-label="Result view"><button aria-pressed="true">${icon("M3 7h18M3 12h18M3 17h11")}Answer</button><button aria-pressed="false">${stack}Sources</button></nav>
      <div id="result"></div>
      <a href="#route" class="map-link">${icon("M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16")} Explore the route ↓</a>
      <h2>Related questions</h2><div id="related"></div>
    </section>
    <aside aria-label="Selected field note">
      ${ridge}
      <div><small></small><h3></h3><p></p></div>
    </aside>
  </main>
  <div id="route">
    <h2>A day at Stillwater Lake</h2>
    <div class="atlas">
      <svg viewBox="0 0 600 370" role="img" aria-label="Trail from East Bluff to the boathouse and across the lake to Pine Island">
        <rect width="600" height="370" fill="#edeedf"/>
        <g fill="none" stroke="#c5d3b8" stroke-width="2">
          ${Array.from({length:9},(_,i)=>`<path transform="translate(${-i*13} ${-i*11})" d="M-20 338Q72 317 61 220T156 107Q258 71 291 118T422 16L450-10"/>
          <path transform="translate(${i*11} ${i*9})" d="M50 387Q108 325 221 304T450 253T580 70L617 21"/>`).join("")}
        </g>
        <path fill="#a6d9d7" stroke="#88bfb8" stroke-width="2" d="M30 261Q54 220 93 217T154 153Q217 73 308 134T473 83Q563 31 562 98T518 177Q467 186 435 239T270 284Q203 282 130 313T30 261Z"/>
        <path fill="#9dbd93" stroke="#76a282" stroke-width="2" d="M334 197Q361 153 412 166T419 202Q411 230 367 226T334 197Z"/>
        <g stroke="#155f62" fill="none" stroke-width="3"><path d="M96 97Q136 80 161 118T246 101L276 129"/><path stroke-dasharray="6 6" d="M276 129 354 191"/><ellipse cx="383" cy="195" rx="30" ry="20"/></g>
        <g fill="#214c40" font-family="Georgia,serif" font-size="21"><text x="44" y="66">East Bluff</text><text x="216" y="87">Boathouse</text><text x="337" y="267">Pine Island</text></g>
        ${[[96,97],[276,129],[354,191]].map(([x,y],i)=>`<g class="marker" transform="translate(${x} ${y})"><circle r="16" stroke="#155f62" stroke-width="2"/><text y="6" text-anchor="middle" font-size="17">${i+1}</text></g>`).join("")}
      </svg>
      <div>${[["Dawn","East Bluff"],["Morning","The ferry dock"],["Afternoon","Pine Island loop"]].map(([time,name])=>`<button><span>${time}</span>${name} ↗</button>`).join("")}</div>
    </div>
    <footer>Stillwater Lake · Illustrated field guide <a href="#top">Back to search ↑</a></footer>
  </div>`,
  css: `${reset}
  header,strong,.search,nav {display:flex;align-items:center}
  header {border-bottom:1px solid var(--line);padding:17px max(4%,(100vw - 1120px)/2);gap:5%}
  strong {letter-spacing:-.055em;font-size:26px;font-weight:500;gap:6px}
  strong svg,button:hover,button[aria-pressed=true],aside small {color:var(--accent)}
  .search {flex:1;gap:10px;padding:8px 9px 8px 17px;border-radius:var(--radius);background:var(--surface);border:1px solid var(--line);box-shadow:0 2px 5px #00000008}
  .search:focus-within {border-color:var(--accent)}
  .search>svg,small,nav,aside p {color:var(--muted)}
  input {flex:1;min-width:0}
  #go {border-radius:50%;background:var(--accent);color:var(--on-accent);width:32px;height:32px}
  #go:hover {opacity:.85}
  #go:focus-visible {outline-color:var(--ink)}
  main {width:min(90%,1020px);margin:55px auto;display:grid;grid-template-columns:2fr 1fr;align-items:start;gap:6%}
  h1 {font-size:clamp(31px,4vw,43px);letter-spacing:-.04em;line-height:1.1;text-wrap:balance}
  nav {gap:24px;margin:22px 0;border-bottom:1px solid var(--line);font-size:15px}
  nav button {padding:10px 1px;border-bottom:2px solid transparent}
  nav button[aria-pressed=true] {border-color:var(--accent)}
  p {font-size:17px;line-height:1.65;margin-top:14px}
  p button {background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);width:22px;height:22px;border-radius:50%;margin-left:6px;font-size:13px;font-weight:bold;vertical-align:middle}
  p button:hover,p button[aria-pressed=true] {color:var(--on-accent);background:var(--accent)}
  p button:focus-visible {outline-color:var(--accent)}
  h2 {font:600 17px var(--font);margin:34px 0 10px}
  #related button,#result>button {display:flex;width:100%;border-bottom:1px solid var(--line);justify-content:space-between;text-align:left;padding:15px 0;gap:15px}
  aside {border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;background:var(--surface)}
  aside svg {width:100%}
  aside div {padding:22px}
  aside small {font-weight:600;letter-spacing:.02em}
  h3 {font-size:26px;letter-spacing:-.03em;margin-top:10px}
  aside p {font-size:15px;line-height:1.55;margin-top:9px}
  .map-link{display:inline-flex;gap:8px;font-size:15px;color:var(--accent);margin-top:18px}
  #route{width:min(90%,1020px);margin:75px auto 0;border-top:1px solid var(--line)}
  #route h2{font:400 clamp(28px,4vw,43px) var(--display);letter-spacing:-.04em;margin:30px 0}
  .atlas{display:grid;grid-template-columns:2fr 1fr;gap:6%;align-items:center}
  .atlas svg{width:100%;border-radius:var(--radius)}.marker circle{fill:#fff}.marker text{fill:#155f62}
  .marker.current circle{fill:#155f62}.marker.current text{fill:#fff}
  .atlas button{display:block;width:100%;border-bottom:1px solid var(--line);padding:21px 0;text-align:left;font-size:19px}
  .atlas button span{display:block;font-size:14px;margin-bottom:7px;color:var(--muted)}
  footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:18px;border-top:1px solid var(--line);margin-top:50px;padding:28px 0;color:var(--muted);font-size:14px}
  a:hover{text-decoration:underline}
  @media(max-width:810px){
    .atlas{grid-template-columns:1fr;gap:14px}
    header {flex-wrap:wrap;justify-content:space-between;row-gap:16px}
    strong {font-size:22px}
    .search {flex-basis:100%;order:3}
    main {grid-template-columns:1fr;margin:32px auto;gap:32px}
    aside {max-width:390px}
  }`,
  js: `const el=s=>document.querySelector(s);
  const notes=[
    ['East Bluff','The first light reaches the stone seats above Stillwater Lake. The east-facing ledge overlooks a pair of pine islands.'],
    ['The ferry dock','Morning ferries leave from the old boathouse. The last boat returns to this dock just before sunset.'],
    ['Pine Island loop','The 2 km circuit starts at the island pier, skirts three small coves and passes a painted wooden hide.']
  ];
  const topics=[
    ['Where can I see the sunrise?','Head to East Bluff. The stone seats face the rising sun, with an open view across Stillwater Lake to the pine islands.',0,'For a closer look at the islands, catch a morning boat from the old boathouse after sunrise.',1,'morning dawn lake seats view bluff'],
    ['How do I get to Pine Island?','Board the morning ferry at the old boathouse. The last return boat arrives back on shore before sunset.',1,'From the island pier, follow the path along the coves for a short walk.',2,'ferry dock boat sunset pier'],
    ['Which walk passes the coves?','Take the Pine Island loop. It circles three quiet coves and passes a wooden hide along the way.',2,'The trail starts on the island. A ferry leaves from the boathouse in the morning.',1,'hike hiking trail path hide loop circuit']
  ];
  const [answer,sources]=document.querySelectorAll('nav button');
  const result=el('#result');
  const field=el('input');
  const aside=el('aside');
  let topic;
  function note(i,focus) {
    aside.hidden=false;
    el('aside small').textContent='Field note 0'+(i+1);
    el('h3').textContent=notes[i][0];
    el('aside p').textContent=notes[i][1];
    result.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.note==i));
    if(focus)aside.scrollIntoView({block:'nearest'});
  }
  function view(list) {
    answer.setAttribute('aria-pressed',!list);
    sources.setAttribute('aria-pressed',list);
    result.replaceChildren();
    for(const pos of [2,4]){
      const i=topic[pos];
      const b=document.createElement('button');
      b.dataset.note=i;
      b.textContent=list?(i+1)+'. '+notes[i][0]:i+1;
      b.setAttribute('aria-label','Read field note '+(i+1)+' on '+notes[i][0]);
      b.onclick=()=>note(i,true);
      if(list)result.append(b);
      else {
        const p=document.createElement('p');
        p.append(topic[pos-1],b);
        result.append(p);
      }
    }
    note(topic[2],false);
  }
  function show(next) {
    topic=next;
    el('.map-link').hidden=!topic;
    document.querySelectorAll('.marker').forEach((pin,i)=>pin.classList.toggle('current',topics[i]===topic));
    document.querySelectorAll('.atlas button').forEach((button,i)=>button.setAttribute('aria-pressed',topics[i]===topic));
    el('h1').textContent=topic?topic[0]:'No matching field notes';
    el('nav').hidden=aside.hidden=!topic;
    if(topic)view(false);
    else result.textContent='Try sunrise, ferry or hiking in this sample guide.';
    el('#related').replaceChildren(...topics.filter(t=>t!==topic).map(t=>{
      const b=document.createElement('button');
      b.innerHTML='${plus}';
      b.prepend(t[0]);
      b.onclick=()=>{field.value='';show(t);el('header').scrollIntoView()};
      return b;
    }));
  }
  answer.onclick=()=>view(false);
  sources.onclick=()=>view(true);
  el('#go').onclick=()=>{
    const words=field.value.toLowerCase().match(/[a-z]{3,}/g)||[];
    const scores=topics.map(t=>{
      const keywords=(t[0]+' '+t[5]).toLowerCase().match(/[a-z]+/g);
      return words.filter(word=>keywords.includes(word)&&!['the','can','how','where','which','see','get'].includes(word)).length;
    });
    const best=Math.max(...scores);
    show(best?topics[scores.indexOf(best)]:field.value.trim()?null:topics[0]);
  };
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)el('#go').click()};
  document.querySelectorAll('.atlas button').forEach((button,i)=>button.onclick=()=>{
    field.value='';
    show(topics[i]);
    el('header').scrollIntoView();
    field.focus({preventScroll:true});
  });
  show(topics[0]);`,
};

// Preserve each room's DOM, including vote and reaction state, across switches.
const conversation = `const el=s=>document.querySelector(s);
  const rooms=Array.from(document.querySelectorAll('article'));
  const choices=Array.from(document.querySelectorAll('nav button'));
  const drafts=rooms.map(()=>'');
  const draft=el('#draft');
  const list=el('#messages');
  const menu=el('#rooms');
  let active=0;
  function choose(index) {
    drafts[active]=draft.value;
    active=index;
    choices.forEach((b,i)=>b.setAttribute('aria-current',i===index));
    rooms.forEach((room,i)=>room.hidden=i!==index);
    el('h1').textContent=menu.options[index].text;
    menu.selectedIndex=index;
    draft.placeholder='Message '+el('h1').textContent;
    draft.value=drafts[active];
    el('#post').disabled=!draft.value.trim();
    list.scrollTop=0;
  }
  choices.forEach((b,i)=>b.onclick=()=>choose(i));
  menu.onchange=()=>choose(menu.selectedIndex);
  draft.oninput=()=>el('#post').disabled=!draft.value.trim();
  el('#post').onclick=()=>{
    const text=draft.value.trim();
    if(!text)return;
    const row=document.createElement('div');
    row.className='post';
    row.innerHTML='<b class="avatar self">JP</b><div><strong>Jules Park</strong><time>Just now</time><p></p></div>';
    row.querySelector('p').textContent=text;
    rooms[active].append(row);
    draft.value='';
    el('#post').disabled=true;
    list.scrollTop=list.scrollHeight;
    draft.focus();
  };
  draft.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)el('#post').click()};
  choose(0);`;

function mobileRooms(rooms: string[]) {
  return `<select id="rooms" aria-label="Switch conversation">${rooms.map(room=>`<option>${room}</option>`).join("")}</select>`;
}

const composer = `<div class="composer">
  <input id="draft" aria-label="Local demo message" maxlength="500" autocomplete="off">
  <button id="post" aria-label="Post to demo" disabled>${send}</button>
</div>`;

const chatStyles = `${reset}
  #studio {display:grid;height:100dvh;min-height:410px;font-size:15px}
  .brandbar {display:flex;align-items:center;justify-content:space-between;gap:12px;width:min(90%,1230px);margin:auto;min-height:78px}
  .brandbar b {display:flex;align-items:center;gap:8px;letter-spacing:-.055em;font-size:24px}
  .brandbar a {font-size:14px;font-weight:650;padding:11px 16px}
  .brandbar a:hover {text-decoration:underline}
  @media(max-width:480px){.brandbar b {font-size:18px}.brandbar a {font-size:12px;padding:10px}}
  main {min-width:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
  #messages {overflow:auto;overflow-wrap:anywhere;scrollbar-width:thin}
  nav button {width:100%;padding:9px 12px;justify-content:flex-start;font-weight:500;font-size:14px}
  #rooms {display:none}
  .post {display:flex;gap:12px;line-height:1.5;margin-bottom:21px}
  .post>div {min-width:0}
  .avatar {display:grid;place-items:center;width:38px;height:38px;flex-shrink:0;font-size:13px;color:#241433}
  .self {background:#9be5cc}
  time {margin-left:9px;font-size:12px;color:var(--muted)}
  .composer {display:flex;align-items:center;gap:8px;padding:10px 12px 10px 16px;border:1px solid var(--line);border-radius:var(--radius)}
  .composer:focus-within {border-color:var(--muted)}
  #draft {min-width:0;flex:1;font-size:16px}
  #post {color:var(--on-accent);background:var(--accent);width:36px;height:34px;border-radius:7px}
  #post:disabled {cursor:default;background:transparent;color:var(--muted)}
  #post:focus-visible {outline-color:var(--ink)}
  @media(max-width:690px) {
    nav,h1 {display:none}
    #rooms {display:block;cursor:pointer;max-width:100%;font-weight:bold;font-size:16px}
    .post {gap:9px;font-size:14px}
    .avatar {width:32px;height:32px;font-size:12px}
  }`;

const posters = `<svg viewBox="0 0 366 160" role="img" aria-label="Two print proofs, coral with a folded flower and lime with a blue spiral">
  <rect width="179" height="160" fill="#ff714f" rx="6"/>
  <rect x="187" width="179" height="160" fill="#d4f981" rx="6"/>
  <g font-family="Helvetica,Arial,sans-serif" font-size="24" letter-spacing="-1.7" font-weight="bold" fill="#411134">
    <text x="10" y="30">Forma 26</text><text x="197" y="30" fill="#1f2098">Forma 26</text>
  </g>
  <g font-family="monospace" font-size="10" fill="#411134"><text x="145" y="27">/ A</text><text x="332" y="27">/ B</text></g>
  ${Array.from({length:12},(_,i)=>`<path transform="translate(89 97) rotate(${i*30})" fill="#521044" d="M0-54Q27-33 10-20L0-6Z"/>
    <ellipse transform="translate(276 97) rotate(${i*15})" fill="none" stroke="#1c28af" stroke-width="4" cx="0" cy="0" rx="25" ry="54"/>`).join("")}
</svg>`;

const channels = ["# brand-studio", "# announcements", "# print-shop", "# social", "Lena Park", "Ivo Chen"];

const team: WebsiteDesign = {
  slug: "slack", brand: "Slack", category: "Communication", example: "Swatchroom",
  summary: "A print studio landing page that opens into a plum workspace with team channels and live cover voting.",
  light: ["#ffffff", "#f7f4f8", "#201e23", "#65616a", "#d8d5d9", "#00734f", "#ffffff"],
  dark: ["#201d26", "#2a2730", "#f8f5f9", "#c3bdca", "#4a4553", "#86e3b8", "#0c3024"],
  font: grotesk, display: grotesk, weight: 700, radius: 11,
  rules: [
    "Set a compact promise on a cream or dark backdrop. Pair it with an oversized proof and a teammate’s note, then bring that exact proof into the working channel.",
    "Wrap the message surface in deep plum. Connect the top strip and channel list with one uninterrupted color.",
    "Reserve 225px for channel names and direct messages. Mark the current destination with a white strip and dark type.",
    "Line up 38px square avatars with the author. Use bold names, muted 12px times and compact 15px message text.",
    "Keep proofs and poll buttons inside their parent message, aligned with its text. Reinforce selection with a checkmark and a vote count.",
    "Pin the composer to the bottom of the message pane. Use green for the send action when a draft has content.",
    "At 690px and below, replace the channel list with a native conversation picker above the transcript.",
  ],
  body: `<div class="brandbar"><b><i></i>Swatchroom</b><a href="#studio">Open studio ↗</a></div>
    <div class="campaign">
      <div>
        <div class="slogan" role="heading" aria-level="1">Design is a<br><em>team sport.</em></div>
        <div class="pitch">Share a proof, compare directions and pick a winner with everyone in the same room.</div>
        <a href="#studio">Vote on the cover ↓</a>
      </div>
      <div class="board">
        <div class="proofs"><b>Forma 26 <span>Print proofs</span></b>${posters}</div>
        <div class="reply"><b class="avatar yellow">MN</b><div><b>Mae</b> <time>9:24 AM</time><br>Can we use the flower on the tickets?</div></div>
        <div class="tick" aria-hidden="true">✓</div>
      </div>
    </div>
    <div class="links"><div>Inside Folio Studio</div>
      ${["Compare the covers","Catch up on studio news","Check the print schedule"].map((label,i)=>`<button data-channel="${i}"><span>${channels[i]}</span>${label} ↗</button>`).join("")}
    </div>
    <div id="studio" role="region" aria-label="Folio Studio">
    <header><b>${icon("M5 3h5v7H3V5q0-2 2-2Zm9 0h5q2 0 2 2v5h-7ZM3 14h7v7H5q-2 0-2-2Zm11 0h7v5q0 2-2 2h-5Z",21)}Swatchroom</b><span>Studio workspace</span><small>Local demo</small></header>
    <nav aria-label="Studio conversations">
      <h2>Folio Studio</h2>
      <h3>Channels</h3>
      ${channels.slice(0,4).map(name=>`<button><span>#</span>${name.slice(2)}</button>`).join("")}
      <h3>Direct messages</h3>
      <button><b class="avatar coral">LP</b>Lena Park</button>
      <button><b class="avatar blue">IC</b>Ivo Chen</button>
    </nav>
    <main>
      <div class="heading"><h1># brand-studio</h1>${mobileRooms(channels)}<b class="avatar self">JP</b></div>
      <div id="messages" role="log" aria-label="Messages">
        <div class="day">Today</div>
        <article>
          <div class="post"><b class="avatar coral">LP</b><div><strong>Lena Park</strong><time>9:12 AM</time><p>Two cover proofs for the print fair. Which one gets your vote?</p>
          ${posters}
          <div class="vote" role="group" aria-label="Vote for a cover"><button aria-pressed="false">A · 4</button><button aria-pressed="false">B · 6</button></div></div></div>
          <div class="post"><b class="avatar blue">IC</b><div><strong>Ivo Chen</strong><time>9:18 AM</time><p>I like B. The blue really holds up from across the room.</p></div></div>
          <div class="post"><b class="avatar yellow">MN</b><div><strong>Mae Ng</strong><time>9:24 AM</time><p>Can we use the flower on the back of the tickets?</p></div></div>
        </article>
        ${[
          ["Lena Park","Our booth is booked for the spring print fair. See you in the main hall on Friday!"],
          ["Ivo Chen","The risograph is free this afternoon. Bring your files by two."],
          ["Lena Park","The square crop is ready for the print fair announcement."],
          ["Lena Park","Could you help me choose the cover stock? I have a sample book on my desk."],
          ["Ivo Chen","I left the new proofs in the flat file next to the press."],
        ].map(([author,note])=>`<article hidden><div class="post"><b class="avatar ${author==="Lena Park"?"coral":"blue"}">${author==="Lena Park"?"LP":"IC"}</b><div><strong>${author}</strong><time>9:35 AM</time><p>${note}</p></div></div></article>`).join("")}
      </div>
      ${composer}
    </main></div>`,
  css: `${chatStyles}
    :root[data-theme=light] body {background:#faf7f1;color:#351237}
    .brandbar i{display:block;background:#37bd96;border-radius:2px 8px;width:11px;height:11px;box-shadow:13px 0 #f36d64,0 13px #fbc546,13px 13px #7743bd;margin:-13px 16px 0 0}
    .brandbar a {border:1px solid currentColor;border-radius:6px}
    .campaign,.links {width:min(90%,1230px);margin:auto;display:grid;align-items:center}
    .campaign {grid-template-columns:1fr 1fr;gap:5%;padding:clamp(44px,6vw,105px) 0}
    .slogan {font-size:clamp(42px,7.25vw,105px);font-weight:750;letter-spacing:-.065em;line-height:.98}
    .slogan em {color:#9c3791;font-style:normal}
    :root[data-theme=dark] .slogan em {color:#efa4f2}
    .pitch {font-size:clamp(17px,1.9vw,25px);letter-spacing:-.02em;line-height:1.45;margin:24px 0;max-width:35ch;text-wrap:pretty}
    .campaign a {display:inline-block;font-size:16px;font-weight:700;background:#521652;color:white;padding:17px 24px;border-radius:6px}
    :root[data-theme=dark] .campaign a {background:#f3c0ff;color:#351237}
    .campaign a:hover {text-decoration:underline}
    .board {position:relative;display:grid;place-items:center;aspect-ratio:1.08;border-radius:48% 46% 44% 47% / 50% 49% 41% 46%;background:#efb9e6;color:#28142a}
    .proofs,.reply {background:white;box-shadow:0 10px 28px #4e154027;border-radius:12px}
    .proofs {width:90%;transform:rotate(-6deg) translateY(-10%);padding:4%}
    .proofs b {display:flex;align-items:center;justify-content:space-between;font-size:clamp(14px,1.7vw,23px);margin-bottom:4%}
    .proofs span {font-size:12px;font-weight:500}
    .proofs svg {width:100%}
    .reply {position:absolute;right:1%;bottom:10%;display:flex;align-items:center;gap:10px;padding:13px;line-height:1.42;font-size:clamp(11px,1.25vw,16px);transform:rotate(4deg);max-width:98%}
    .reply time {color:#675c68}
    .tick {position:absolute;right:1%;top:2%;background:#137c58;color:#fff;border-radius:50%;font-size:clamp(28px,4vw,65px);width:1.65em;line-height:1.65;text-align:center;transform:rotate(12deg)}
    .links {grid-template-columns:repeat(3,1fr);gap:22px;border-top:1px solid var(--line);padding:35px 0 68px}
    .links>div {grid-column:1/-1;font-size:clamp(26px,3vw,42px);font-weight:bold;letter-spacing:-.05em}
    .links button {align-items:start;flex-direction:column;gap:13px;text-align:left;font-size:clamp(16px,1.8vw,22px);font-weight:bold}
    .links button:hover {text-decoration:underline}
    .links span {font-size:15px;color:var(--accent)}
    @media(max-width:760px){.campaign,.links{grid-template-columns:1fr;gap:30px}.board{max-width:480px;width:100%;margin:auto}.slogan{font-size:13vw}.links{padding-bottom:40px}}
    #studio {color:var(--ink);grid-template-columns:225px minmax(0,1fr);grid-template-rows:48px minmax(0,1fr);background:#3f1041;padding:0 7px 7px}
    header,header b,.heading,.day,.vote {display:flex;align-items:center}
    header {grid-column:1/-1;color:white;gap:30px;padding:0 14px}
    header b {gap:9px;font-size:18px;letter-spacing:-.04em}
    header span {font-size:13px;color:#e5cce9}
    header small {margin-left:auto;color:#f1ddf5}
    nav {background:#552557;border-radius:var(--radius) 0 0 var(--radius);padding:0 11px;color:#eddcef;overflow:auto}
    h2 {color:white;letter-spacing:-.03em;font-size:18px;padding:18px 10px;border-bottom:1px solid #ffffff29}
    h3 {font-weight:500;font-size:14px;margin:23px 10px 8px;color:#e0c2e2}
    nav button {gap:12px;border-radius:6px}
    nav button:hover {background:#ffffff17}
    nav button[aria-current=true] {background:#fff;color:#441b48}
    nav button:focus-visible {outline-color:white}
    nav span {font-size:18px;width:20px}
    main {background:var(--bg);border-radius:0 var(--radius) var(--radius) 0}
    .heading {padding:0 23px;height:58px;justify-content:space-between;border-bottom:1px solid var(--line)}
    h1 {font-size:19px;letter-spacing:-.025em}
    .avatar {border-radius:9px}
    .coral {background:#ffada6}.blue {background:#9bcaff}.yellow {background:#f5d273}
    nav .avatar {width:20px;height:20px;font-size:9px;border-radius:5px}
    .heading b {width:29px;height:29px;font-size:12px}
    .day {font-weight:600;font-size:12px;gap:18px;margin:16px 0 19px}
    .day:before,.day:after {content:"";height:1px;background:var(--line);flex:1}
    article {padding:0 24px}
    article svg {width:min(100%,366px);margin:12px 0 10px}
    .vote {gap:7px}
    .vote button {background:var(--surface);border:1px solid var(--line);border-radius:20px;font-size:13px;padding:6px 13px;font-weight:600}
    .vote button:hover,.vote button[aria-pressed=true] {color:var(--accent);border-color:var(--accent)}
    .composer {margin:8px 20px 18px;border-color:var(--muted)}
    @media(max-width:690px) {
      #studio {grid-template-columns:minmax(0,1fr)}
      header span {display:none}
      main {border-radius:var(--radius)}
      article,.heading {padding:0 13px}
      .composer {margin:6px 10px 10px}
    }`,
  js: `${conversation}
    document.querySelectorAll('[data-channel]').forEach(button=>button.onclick=()=>{
      choose(Number(button.dataset.channel));
      el('#studio').scrollIntoView();
    });
    const votes=document.querySelectorAll('.vote button');
    votes.forEach((vote,index)=>vote.onclick=()=>{
      const selected=vote.getAttribute('aria-pressed')==='true'?-1:index;
      votes.forEach((button,i)=>{
        const picked=selected===i;
        button.setAttribute('aria-pressed',picked);
        button.textContent=(picked?'✓ ':'')+['A','B'][i]+' · '+([4,6][i]+Number(picked));
      });
    });`,
};

const dusk = `<svg viewBox="0 0 320 100" role="img" aria-label="A pixel sunset behind violet mountains">
  <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#5044cd"/><stop offset=".46" stop-color="#eb78bb"/><stop offset="1" stop-color="#ffb36f"/></linearGradient>
    <path id="fir" d="M0 0v-9h-10v-4h4v-6h-2v-4h4v-7h-2v-3h4v-8h5v8h4v3H5v7h4v4H7v6h4v4H2v9Z"/>
  </defs>
  <g id="landscape"><path fill="url(#dusk)" d="M0 0h320v100H0Z"/>
  <g fill="#ffec9a">
    <circle cx="175" cy="58" r="36"/>
    <path d="M56 14h2v6h-2zm-2 2h6v2h-6zm217 7h2v6h-2zm-2 2h6v2h-6zM130 8h2v2h-2zm-32 21h2v2h-2zm104-16h2v2h-2zm29 23h2v2h-2z"/>
  </g>
  <path stroke="#ff9e94" stroke-width="3" d="M112 52h102m-85 7h84m-84 7h88"/>
  <path fill="#ffe3d0" opacity=".65" d="M33 42h19v-5h17v3h9v2h33v3H33Zm193-22h7v-3h10v3h14v2h-31Z"/>
  <path fill="#9355af" d="M0 32h34v9h14v7h12v9h27v-6h16v-7h10v7h10v8h12v6h13v7h46v-8h10v-5h17v-9h18v-8h13v9h25V21h43v79H0Z"/>
  <path fill="#4d3298" d="M0 36h24v7h15v11h31v9h49v8h15v7h89v-8h10v-6h21v-6h18v-8h34v-9h14v59H0Z"/>
  <g fill="#17144c">
    <path d="M0 60h48v6h12v8h22v6h16v8h42v5h63v-4h23v-6h19v-8h23v-9h23v-6h29v40H0Z"/>
    <use href="#fir" transform="translate(13 66) scale(1.6)"/><use href="#fir" x="42" y="71"/><use href="#fir" x="61" y="86"/>
    <use href="#fir" transform="translate(95 95) scale(.65)"/><use href="#fir" transform="translate(235 92) scale(.6)"/>
    <use href="#fir" x="265" y="82"/><use href="#fir" x="281" y="72"/><use href="#fir" transform="translate(305 68) scale(1.5)"/>
  </g></g>
</svg>`;

const rooms = ["# events", "# welcome", "# introductions", "# general", "# pixel-art", "# sound-design"];
const members = ["Miso", "Nova", "Kite", "Cirrus", "Orbit", "Pico"];
function pixelAvatar(index: number) {
  const colors = ["#fcb29c", "#94e9cf", "#b8aaff", "#ffda78", "#8abcff", "#fcacde"];
  return `<span class="avatar" style="background:${colors[index]}">${icon(index%2
    ? "M3 8h4V4h3v4h4V4h3v4h4v11h-5v-2H8v2H3ZM9 12v1m6-1v1"
    : "M4 20V9h3V6h3V4h4v2h3v3h3v11l-4-3-4 3-4-3ZM9 11v2m6-2v2",22)}</span>`;
}

const community: WebsiteDesign = {
  slug: "discord", brand: "Discord", category: "Communication", example: "Pixelgrove",
  summary: "A pixel art community with a panoramic sunset, a playable color palette and a chat room for the next art jam.",
  light: ["#ffffff", "#f2f3f6", "#23252d", "#54596a", "#dfe1e7", "#4c50cc", "#ffffff"],
  dark: ["#25262e", "#1d1e25", "#f2f2f6", "#b1b4c4", "#393a45", "#6873ff", "#101020"],
  font: sans, display: sans, weight: 700, radius: 12,
  rules: [
    "Give the landing page a panoramic pixel landscape and a bold two-line heading. Use the same landscape and selected palette in the chat invitation.",
    "Frame the chat with a 214px channel list and a 178px member list. Use subtle differences in surface tone to separate all three panes.",
    "Group channels under small uppercase labels. Highlight the active room with a rounded neutral fill and a stronger name.",
    "Keep 38px circular pixel avatars in a separate gutter. Pair a bold display name with a muted 12px timestamp.",
    "Wrap an event in one bordered panel with a wide 3.2 to 1 banner. Repeat the violet accent in the attendance control.",
    "Give the transcript its own scroll area so the room name and composer stay in place.",
    "Hide member presence below 901px. At 690px and below, replace the room list with a picker and keep event actions full width.",
  ],
  body: `<div class="world">
      <div class="brandbar"><b>${pixelAvatar(0)}Pixelgrove</b><a href="#studio">Open chat ↗</a></div>
      <div class="welcome">
        <div role="heading" aria-level="1">Find your<br>pixel people.</div>
        <div>Draw tiny worlds with friends. Swap palettes, get feedback and join the Friday pixel jam.</div>
        <a href="#studio">See the next event ↓</a>
      </div>
      ${dusk}
    </div>
    <div class="palette">
      <div><b>Pick a sky for the jam</b><span>Try a palette on the landscape and event poster.</span></div>
      <div class="choices" role="group" aria-label="Event palette">
        ${[["Sunset",0,"#ffac82"],["Lagoon",220,"#95ecd6"],["Orchid",310,"#bd92fd"]].map(([label,hue,color])=>
          `<button aria-pressed="${!hue}" data-hue="${hue}"><i style="background:${color}"></i>${label}</button>`).join("")}
      </div>
    </div>
    <div id="studio" role="region" aria-label="Pixelgrove chat">
    <nav aria-label="Community channels">
      <h2>${icon("M5 20V9H2V6h6V3h8v3h6v3h-3v11h-5v-5h-4v5ZM9 9v1m6-1v1",26)}Pixelgrove</h2>
      ${rooms.map((name,i)=>`${i===0?"<h3>Community</h3>":i===3?"<h3>Studio</h3>":""}<button><span>#</span>${name.slice(2)}</button>`).join("")}
      <footer><b class="avatar self">JP</b><div>Jules Park<small>Local demo</small></div></footer>
    </nav>
    <main>
      <div class="bar"><h1># events</h1>${mobileRooms(rooms)}<small>Pixelgrove · Demo</small></div>
      <div id="messages" role="log" aria-label="Messages">
        <article>
          <div class="post">${pixelAvatar(0)}<div><strong>Miso</strong><time>10:15 AM</time><p>The theme for our next jam is golden hour. Who’s in?</p>
            <section>
              <svg viewBox="0 0 320 100" role="img" aria-label="The jam landscape"><use href="#landscape"/></svg>
              <div><small>Friday · 6 PM UTC</small><h2>Sunset pixel jam</h2>
                <p>One hour, eight colors, one tiny landscape.</p>
                <button id="rsvp" aria-pressed="false">Join event</button><span id="count" aria-live="polite">18 going</span>
              </div>
            </section>
          </div></div>
          <div class="post">${pixelAvatar(1)}<div><strong>Nova</strong><time>10:18 AM</time><p>Count me in! I’m trying a city skyline this time.</p></div></div>
          <div class="post">${pixelAvatar(2)}<div><strong>Kite</strong><time>10:22 AM</time><p>I’ll bring a few palettes to share.</p></div></div>
        </article>
        ${["Welcome to the grove! Share your work and credit your collaborators.","I make tiny forest scenes and ambient loops. What do you make?","Anyone up for a drawing session before the jam?","Try a four-color palette for a quick warm-up.","I recorded ten minutes of rain for the new forest scene."].map((message,i)=>
          `<article hidden><div class="post">${pixelAvatar(i)}<div><strong>${members[i]}</strong><time>11:00 AM</time><p>${message}</p></div></div></article>`).join("")}
      </div>
      ${composer}
    </main>
    <aside><h3>Online · ${members.length}</h3>${members.map((name,i)=>`<div>${pixelAvatar(i)}${name}</div>`).join("")}</aside></div>`,
  css: `${chatStyles}
    .world {overflow:hidden;text-align:center;color:white;background:linear-gradient(#25185b,#5044cd 65%)}
    .brandbar a,.welcome a {background:white;color:#211853;border-radius:30px}
    .brandbar a:hover,.welcome a:hover {background:#e5e2ff;text-decoration:none}
    .brandbar a:focus-visible,.welcome a:focus-visible {outline-color:white}
    .welcome {position:relative;z-index:1;margin:clamp(34px,4vw,78px) auto 0}
    .welcome div:first-child {font:1000 clamp(40px,7.7vw,132px)/.88 var(--font);letter-spacing:-.065em;text-transform:uppercase}
    .welcome div:nth-child(2) {text-shadow:0 1px 5px #321144;font-size:clamp(16px,1.7vw,22px);line-height:1.45;width:min(90%,46ch);margin:24px auto;text-wrap:balance}
    .welcome a {display:inline-block;box-shadow:0 8px 0 #2916606b;padding:14px 23px;font-weight:650}
    .world>svg {mask-image:linear-gradient(transparent,#000 26%);width:100%;margin:-9vw 0 0;min-width:670px;position:relative;left:50%;transform:translateX(-50%)}
    .world>svg,section svg {filter:hue-rotate(var(--hue,0deg))}
    .palette {background:var(--surface);display:flex;align-items:center;justify-content:space-between;gap:25px;flex-wrap:wrap;padding:clamp(34px,5vw,80px) max(5%,(100% - 1170px)/2);border-bottom:1px solid var(--line)}
    .palette b {display:block;font-size:clamp(24px,3vw,42px);line-height:1.2;letter-spacing:-.05em}
    .palette span {display:block;margin-top:8px;color:var(--muted);font-size:16px}
    .choices {display:flex;flex-wrap:wrap;gap:8px}
    .choices button {padding:12px 15px;font-size:14px;border-radius:24px;border:1px solid var(--line)}
    .choices button[aria-pressed=true],.choices button:hover {border-color:var(--accent);background:var(--bg)}
    .choices i {width:15px;height:15px;border-radius:50%}
    @media(max-width:720px){.welcome div:first-child {font-size:11.3vw}.world>svg {margin-top:-35px}.choices button{padding:10px;font-size:12px;gap:5px}.choices{gap:5px}.choices i{width:11px;height:11px}}
    #studio {grid-template-columns:214px minmax(0,1fr) 178px}
    nav,aside {overflow:auto;background:var(--surface);padding:0 10px}
    nav {display:flex;flex-direction:column;border-right:1px solid var(--line)}
    aside {border-left:1px solid var(--line);padding:0 16px}
    nav h2,.bar,aside div,footer {display:flex;align-items:center;gap:10px}
    nav h2,.bar {min-height:58px;border-bottom:1px solid var(--line);font-size:17px;letter-spacing:-.025em}
    nav h2 {padding:0 10px}
    nav svg,strong {color:var(--accent)}
    .bar {justify-content:space-between;padding:0 22px}
    h1 {font-size:16px}
    small {font-size:12px;font-weight:500;letter-spacing:0;color:var(--muted)}
    h3 {text-transform:uppercase;letter-spacing:.065em;font-size:11px;margin:27px 7px 9px;color:var(--muted)}
    nav button {color:var(--muted);border-radius:8px;gap:12px}
    nav button span {font-size:19px}
    nav button:hover,nav button[aria-current=true] {background:var(--line);color:var(--ink)}
    footer {margin-top:auto;border-top:1px solid var(--line);padding:15px 6px;font-weight:600;font-size:14px}
    footer small {display:block;margin-top:3px}
    aside div {margin:16px 3px;font-size:14px;font-weight:550}
    .avatar {border-radius:50%;position:relative}
    .avatar svg {color:#211c3b}
    aside .avatar {width:32px;height:32px}
    aside .avatar:after {content:"";position:absolute;right:-2px;bottom:-2px;width:9px;height:9px;border-radius:50%;background:#36ae74;border:3px solid var(--surface)}
    #messages {padding:24px 22px 0}
    strong {color:color-mix(in srgb,var(--accent) 60%,var(--ink))}
    section {margin-top:11px;max-width:390px;background:var(--surface);border:1px solid var(--line);overflow:hidden;border-radius:var(--radius)}
    section svg {width:100%}
    section div {padding:11px 16px 15px}
    section h2 {letter-spacing:-.02em;font-size:19px}
    section p {font-size:14px;color:var(--muted)}
    #rsvp {font-size:13px;font-weight:650;padding:8px 16px;border-radius:7px;background:var(--accent);color:var(--on-accent);margin:12px 12px 0 0}
    #rsvp:focus-visible {outline-color:var(--ink)}
    #rsvp:hover {filter:brightness(1.08)}
    #rsvp[aria-pressed=true] {background:var(--line);color:var(--ink)}
    #count {font-size:13px;color:var(--muted)}
    .composer {background:var(--surface);margin:10px 20px 18px}
    @media(max-width:900px) {#studio {grid-template-columns:190px minmax(0,1fr)}aside {display:none}}
    @media(max-width:690px) {
      #studio {grid-template-columns:minmax(0,1fr)}
      nav {display:none}
      .bar {padding:0 14px}
      .bar small {font-size:11px}
      #messages {padding:18px 12px 0}
      .composer {margin:8px 10px 12px}
      #rsvp {width:100%;margin:10px 0 5px}
    }`,
  js: `${conversation}
    const themes=document.querySelectorAll('[data-hue]');
    themes.forEach(theme=>theme.onclick=()=>{
      document.body.style.setProperty('--hue',theme.dataset.hue+'deg');
      themes.forEach(item=>item.setAttribute('aria-pressed',item===theme));
    });
    const rsvp=el('#rsvp');
    rsvp.onclick=()=>{
      const joined=rsvp.getAttribute('aria-pressed')!=='true';
      rsvp.setAttribute('aria-pressed',joined);
      rsvp.textContent=joined?'Leave event':'Join event';
      el('#count').textContent=joined?'19 going':'18 going';
    };`,
};

export const workspaces: WebsiteDesign[] = [assistant, research, team, community];
