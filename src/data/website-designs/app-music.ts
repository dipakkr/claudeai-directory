import type { WebsiteDesign } from "./types";

const sans = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
const glyph = (path: string) => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const heart = glyph("M12 21 3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z");
const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

const records = [
  ["Afterglow", "Ines Vale", "linear-gradient(#492269,#e34647 58%,#ff9347)", "Halcyon|Embers|Blue Hour",
    `<circle cx="118" cy="97" r="64" fill="#ffdc88"/><path fill="#971c40" d="M0 130L62 86 139 135 200 95V200H0Z"/><path fill="#291535" d="M0 157L36 122 89 143 200 114V200H0Z"/><text x="12" y="180" fill="#ffd5ad" font-size="32" font-style="italic" font-family="Georgia">Afterglow</text>`],
  ["Soft Signals", "Dune Club", "#163de6", "Telegraph|White Lines|Floating",
    repeat(21, i => `<ellipse cx="100" cy="100" rx="${14+i*6}" ry="54" transform="rotate(${i*6} 100 100)" stroke="#d9ffb4" stroke-width="2" fill="none"/>`)],
  ["Orbit", "Miko Rei", "#ff532b", "Baseline|Islands|The Arrival",
    `<circle cx="125" cy="130" r="98" fill="#241618"/><circle cx="125" cy="130" r="36" fill="#ff562e"/><circle cx="125" cy="130" r="5" fill="#201319"/><text x="7" y="54" font-size="65" letter-spacing="-5" font-weight="900" fill="#fff5e8">ORBIT</text>`],
  ["First Snow", "Jun & Piper", "linear-gradient(160deg,#d6ebdf,#7cc2ca 62%,#ebf3e5)", "Still Lake|Drift|Cedar",
    `<path d="M0 157L88 43 200 190V200H0Z" fill="#effaf5"/><path d="M88 43L73 123 94 99 62 171 155 158 200 190Z" fill="#335e69"/><path d="M0 116L54 168 200 125V200H0Z" fill="#143f4a"/><text x="100" y="29" text-anchor="middle" letter-spacing="4" font-size="11">FIRST SNOW</text>`],
  ["Petal Talk", "Ruby Mora", "#ffb5cf", "Morning|Lily|Slow Bloom",
    repeat(12, i => `<ellipse cx="100" cy="44" rx="21" ry="51" fill="#df163f" transform="rotate(${i*30} 100 100)"/>`) + '<circle cx="100" cy="100" r="28" fill="#ffdc32"/>'],
  ["Wave Theory", "North Loop", "#14151c", "Echo Park|Cycles|Reflector",
    repeat(30, i => `<path d="M-5 ${52+i*4}Q55 ${-30+i*9} 100 ${100+i}T205 ${102+i*3}" stroke="#86e7df" fill="none"/>`)],
  ["Citrus", "Leon Vela", "#ffe832", "Rind|The Grove|Sweet Water",
    `<path fill="#126c41" d="M100 89Q42 76 24 18 102 8 100 89M100 89Q117 12 185 19 177 77 100 89"/><ellipse cx="102" cy="128" rx="72" ry="64" fill="#ff6720"/><text x="14" y="150" font-family="Georgia" font-style="italic" font-size="66" fill="#fff7c6">Citrus</text>`],
  ["Velvet Sky", "Sera K", "linear-gradient(140deg,#261958,#815de0 62%,#f89db2)", "Phase I|Silver|Dreamscape",
    repeat(7, i => `<path transform="translate(${(i*73+48)%190} ${(i*47+66)%190}) scale(${i===1?1.45:.2+i*.045})" fill="#fff1de" d="M0 -60Q4 -3 55 0Q4 3 0 60Q-4 3 -55 0Q-4 -3 0 -60"/>`)],
];

export const musicApp: WebsiteDesign = {
  slug: "apple-music", brand: "Apple Music", category: "Media", example: "Tonebay",
  summary: "Album artwork anchors a personal library with a quiet sidebar and precise controls.",
  light: ["#ffffff","#f5f5f7","#18181b","#63636b","#dedee4","#cd2147","#ffffff"],
  dark: ["#18181a","#222225","#fbfbfc","#aaaab2","#37373b","#ff5974","#240c13"],
  font: sans, display: sans, weight: 700, radius: 9,
  rules: [
    "Keep library navigation in a quiet left rail and switch to horizontal tabs on phones.",
    "Make square cover art the largest element and use a compact two-line caption below.",
    "Reserve raspberry for selected actions and saved albums.",
    "Show track lists and queue controls in a focused sheet without losing the library position.",
  ],
  body: `<aside><strong>${glyph("M3 10v4M7 6v12M12 2v20M17 6v12M21 9v6")}Tonebay</strong>
    <label>${glyph("M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0")}<input type="search" aria-label="Search albums and artists" placeholder="Search"></label>
    <nav aria-label="Library"><button aria-pressed="true">${glyph("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z")}Albums</button><button>${heart}Favorites</button><button>${glyph("M3 5h18M3 12h12M3 19h8M19 13v8M15 17h8")}Queue</button></nav></aside>
    <main><header><h1>Albums</h1><span role="status"></span></header><section>
    ${records.map(([title, artist, color, tracks], i) => `<article data-tracks="${tracks}">
      <button class="album" aria-label="View ${title} by ${artist}"><svg class="art" viewBox="0 0 200 200" aria-hidden="true" style="background:${color}">${records[i][4]}</svg>
      <b>${title}</b><small>${artist}</small></button>
      <button class="heart" aria-label="Favorite ${title}" aria-pressed="${i===1 || i===4}">${heart}</button></article>`).join("")}
    </section><p hidden></p></main>
    <dialog aria-labelledby="albumTitle"><button class="close" aria-label="Close">×</button><h2 id="albumTitle"></h2><small></small><ol></ol><button class="queue"></button></dialog>`,
  css: `body{display:grid;grid-template-columns:194px minmax(0,1fr);font-size:14px}
    button,input{color:inherit;background:none;border:0;padding:0;font:inherit}
    aside{padding:28px 15px;background:var(--surface);min-height:100vh;border-right:1px solid var(--line)}
    strong,label,nav button,header{display:flex;align-items:center;gap:10px}
    strong{font-size:22px;letter-spacing:-.06em;margin-left:7px}
    strong svg{background:var(--accent);color:var(--on-accent);width:29px;height:29px;border-radius:7px;padding:4px;stroke-width:2.5}
    label{margin:26px 0;padding:8px 10px;border:1px solid var(--line);border-radius:8px;color:var(--muted);gap:6px;background:var(--bg)}
    label:focus-within{outline:2px solid var(--accent)}input{width:0;flex:1;outline:none!important;color:var(--ink)}
    nav button{width:100%;padding:10px;border-radius:7px;margin-bottom:3px}
    nav svg,.heart[aria-pressed=true]{color:var(--accent)}
    nav button:hover,nav button[aria-pressed=true]{background:var(--line)}
    nav button[aria-pressed=true]{font-weight:600}
    main{padding:32px 4%}header{justify-content:space-between;margin-bottom:22px}
    h1{font-size:32px;letter-spacing:-.045em}span,small,p{font-size:13px;color:var(--muted)}
    section{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px 18px}
    article{position:relative}.album{display:block;width:100%;text-align:left}
    .art{display:block;width:100%;aspect-ratio:1;border-radius:var(--radius);box-shadow:0 2px 7px #0001}
    .album:hover .art{filter:brightness(.9)}
    b,small{display:block}b{font-weight:600;margin:10px 0 3px;letter-spacing:-.02em}
    article :is(b,small){padding-right:30px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .heart{position:absolute;bottom:0;right:-5px;width:32px;height:36px;display:grid;place-items:center;color:var(--muted)}
    .heart[aria-pressed=true] svg{fill:currentColor}
    dialog{width:min(340px,92vw);padding:24px;border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
    dialog::backdrop{background:#05050988;backdrop-filter:blur(5px)}
    .close{float:right;font-size:23px;width:30px}h2{margin-bottom:5px}
    ol{padding:0;list-style-position:inside}li{padding:12px 0;border-top:1px solid var(--line)}li::marker{color:var(--muted)}
    .queue{width:100%;background:var(--accent);color:var(--on-accent);padding:11px;border-radius:var(--radius);font-weight:600}
    @media(max-width:940px){section{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:740px){body{display:block}aside{min-height:0;border:0;display:grid;grid-template-columns:1fr 43%;align-items:center;gap:14px;padding:16px}
    label,strong{margin:0}input{font-size:16px}strong{font-size:19px}nav{grid-column:1/-1;display:flex}
    nav button{justify-content:center;gap:4px;padding:9px 0;font-size:13px}nav svg{width:16px}
    main{padding:18px 16px}h1{font-size:26px}header{margin-bottom:14px}}
    @media(max-width:540px){section{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 12px}}`,
  js: `const $ = s => document.querySelector(s), tabs = [...document.querySelectorAll('nav button')];
    const albums = [...document.querySelectorAll('article')], queue = [], sheet = $('dialog'), search = $('input');
    let view = 0, selected;
    function render() {
      const items = view === 2 ? queue : albums.filter(a => !view || a.querySelector('.heart').ariaPressed === 'true');
      const shown = items.filter(a => a.textContent.toLowerCase().includes(search.value.trim().toLowerCase()));
      $('section').replaceChildren(...shown);
      $('h1').textContent = tabs[view].textContent;
      $('span').textContent = shown.length + (shown.length === 1 ? ' album' : ' albums');
      $('p').hidden = shown.length > 0;
      $('p').textContent = search.value ? 'No matching albums. Try another title or artist.' : view === 1 ? 'Use the heart beside an album to save it here.' : 'Open an album and choose Add to queue.';
      tabs.forEach((tab,i) => tab.ariaPressed = String(i === view));
    }
    tabs.forEach((tab,i) => tab.onclick = () => {view=i;search.value='';render()});
    search.oninput = render;
    albums.forEach(album => {
      const heart = album.querySelector('.heart');
      heart.onclick = () => {
        heart.ariaPressed = String(heart.ariaPressed !== 'true');
        if (view === 1) {render(); ($('.heart') || tabs[view]).focus()}
      };
      album.querySelector('.album').onclick = () => {
        selected = album;
        $('h2').textContent = album.querySelector('b').textContent;
        $('dialog small').textContent = album.querySelector('small').textContent;
        $('ol').replaceChildren(...album.dataset.tracks.split('|').map(title => {
          const li=document.createElement('li');li.textContent=title;return li;
        }));
        $('.queue').textContent = queue.includes(album) ? 'Remove from queue' : 'Add to queue';
        sheet.showModal();
      };
    });
    $('.close').onclick = () => sheet.close();
    $('.queue').onclick = () => {
      const i=queue.indexOf(selected);
      if(i === -1) queue.push(selected); else queue.splice(i,1);
      sheet.close();
      if(view === 2) {render(); ($('.album') || tabs[view]).focus()}
    };
    render();`,
};
