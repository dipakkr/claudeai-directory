import type { WebsiteDesign } from './types'

const sans = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif'
const serif = 'Georgia, "Times New Roman", serif'

const hills = `<svg viewBox="0 0 520 230" role="img" aria-label="An ink landscape of a cottage in rolling hills under a copper sun">
  <defs>
    <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(37)"><path d="M0 0V5" stroke="#393429" stroke-width="1.2"/></pattern>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3"/></filter>
    <path id="tree" d="M0 0Q-13 -10 -2 -58Q7 -62 6 -24Q8 -2 0 0" fill="#343a2f"/>
  </defs>
  <path fill="#f5e8cd" d="M0 0H520V230H0Z"/><circle cx="342" cy="85" r="55" fill="#dc7650"/>
  <path fill="#d8baa0" d="M0 123Q55 93 103 108T222 116L310 97L387 119L460 89L520 105V230H0"/>
  <path fill="#a7a580" d="M0 133Q148 173 243 131T520 148V230H0"/>
  <path fill="url(#hatch)" d="M0 168Q204 99 386 166L520 125V230H0"/>
  <g stroke="#343a2f" fill="#fff1d8" stroke-linejoin="round"><path d="M147 155V129L161 113H202L218 128V161Z"/><path fill="#9e422f" d="M161 113H202L218 129H175Z"/>
  <path d="M175 129V156M147 129H175M155 153V138H162V153M190 135V141H196V135Z"/><path d="M192 113V104H197V113"/></g>
  <use href="#tree" transform="translate(119 164) scale(1.3)"/><use href="#tree" x="133" y="159"/><use href="#tree" x="234" y="157"/>
  <path fill="#59654d" d="M0 175Q137 118 343 188Q451 208 520 175V230H0Z"/>
  <path fill="#363c32" d="M0 226Q182 225 350 164Q437 137 520 133V230H0Z"/>
  <path fill="#e3cc9e" d="M181 154Q275 171 192 189Q138 199 205 230H143Q112 201 175 188Q253 175 181 154"/>
  <path stroke="#433e32" stroke-width="2" fill="none" d="M153 51q9 1 12 7q3 -7 11 -8M189 38q7 0 10 5q3 -5 8 -6M203 68q6 0 8 4q2 -4 7 -4"/>
  <rect width="520" height="230" filter="url(#grain)" opacity=".26" style="mix-blend-mode:multiply"/>
</svg>`

const postcard = `<svg viewBox="0 0 560 410" role="img" aria-label="A lighthouse on the headland at dusk, printed on a paper postcard">
  <defs>
    <linearGradient id="peach" x2="0" y2="1"><stop stop-color="#e4a88e"/><stop offset="1" stop-color="#f8dda6"/></linearGradient>
    <path id="wave" d="M-120 0Q-108 -5 -89 0T-45 0T-1 0T43 0T87 0T131 0T175 0T219 0T263 0T307 0T351 0T395 0T439 0T483 0T527 0T571 0"/>
  </defs>
  <rect width="560" height="410" fill="#fff2d8"/>
  <svg x="18" y="18" width="524" height="322" viewBox="0 0 524 322">
    <rect width="524" height="212" fill="url(#peach)"/><circle cx="161" cy="154" r="70" fill="#c64d2f"/>
    <path fill="#a5795a" d="M0 207L0 179 94 198 142 201 238 197 302 172 366 164V210Z"/>
    <rect y="204" width="524" height="118" fill="#5f908c"/>
    <g stroke="#f7ddaf" stroke-width="2" fill="none" opacity=".75">
      ${Array.from({length:13},(_,i)=>`<use href="#wave" x="${-i*6}" y="${211+i*9}"/>`).join('')}
    </g>
    <g stroke="#2b332e" stroke-width="3">
      <path fill="#f7ead1" d="M333 187L346 73H373L386 187Z"/>
      <path fill="#bb3e27" stroke="none" d="M345 91H374L377 110H343ZM340 132H378L381 151H338Z"/>
      <path fill="#262d28" d="M340 73V68H380V73ZM342 48L360 35 377 48ZM354 170V159H363V170Z"/>
      <path fill="#fff8af" d="M348 68V48H372V68Z"/><path d="M360 35V24M360 48V68"/>
      <path d="M379 187V145L397 126H448L464 145V187Z" fill="#fbebc8"/><path d="M397 126H448L464 145H413Z" fill="#bb3e27"/>
      <path d="M413 145V174M389 177V153H397V177M427 154H434V160H427Z" fill="#273132"/>
    </g>
    <path fill="#55583d" d="M194 322L235 278 276 271 263 233 298 223 309 189Q388 177 410 166L524 144V322Z"/>
    <path fill="#223732" d="M79 322L156 289 206 305 263 264 312 252 296 224 350 196 463 208 524 169V322Z"/>
    <path fill="url(#hatch)" d="M123 322L213 279 254 297 363 207 524 181V322Z"/>
    <path fill="none" stroke="#3c412f" stroke-width="3" d="M62 57q9 1 17 10q5 -9 17 -12M112 40q9 1 12 6q7 -8 14 -8M241 113q8 1 14 7q6 -8 15 -9"/>
  </svg>
  <text x="28" y="382" fill="#383229" font-family="Georgia,serif" font-size="23" font-style="italic">Last light at Penrose Point</text>
  <text x="526" y="380" fill="#6e6353" font-size="12" text-anchor="end" letter-spacing="3">NO. 04</text>
  <rect width="560" height="410" filter="url(#grain)" opacity=".39" style="mix-blend-mode:multiply"/>
</svg>`

const writingPrompts = [
  ['Postcard', 'Write to someone you miss.', 'You have room for just three sentences. Describe the view, tell them what you ate and ask the question you came here to ask.'],
  ['Fiction', 'Someone left the light on.', 'The lighthouse has been empty for six years. Tonight the beam sweeps across your bedroom wall. Write what you do next.'],
  ['Memoir', 'Remember a sound.', 'Start with the waves at the foot of the cliffs. Follow the sound back to an afternoon you remember and describe who was there.'],
]

const covers = [
  ['Violet Hour', 'Mei Vale', 'Unwind'],
  ['In Orbit', 'Studio 88', 'Focus'],
  ['Rush / 05', 'Aki Rio', 'Move'],
  ['Tidal Forms', 'North Pier', 'Focus'],
  ['Marigold', 'Luma Lane', 'Unwind'],
  ['Double Time', 'Kay Noon', 'Move'],
]

const stack = `<svg viewBox="0 0 400 260" aria-hidden="true">
  <defs>
    <linearGradient id="glass" x2="1" y2=".6"><stop stop-color="#38ce91"/><stop offset="1" stop-color="#08674f"/></linearGradient>
    <g id="layer" stroke="#79fccc" stroke-linejoin="round">
      <path fill="#054b39" d="M72 73L200 138L328 73V88L200 153L72 88Z"/>
      <path fill="url(#glass)" d="M72 73L200 8L328 73L200 138Z"/>
      <path fill="none" d="M200 138V153M103 95L118 103M124 106L133 111"/>
      <path fill="none" opacity=".6" d="M104 57L232 122M136 41L264 106M168 24L296 89M104 89L232 24M136 106L264 41M168 122L296 57"/>
    </g>
  </defs>
  <path d="M0 30L400 230M400 30L0 230M0 94L330 259M400 94L70 259M0 158L310 3M400 158L90 3" stroke="var(--accent)" opacity=".4" stroke-dasharray="3 5"/>
  <use href="#layer" y="99"/><use href="#layer" y="54"/><use href="#layer" y="9"/>
</svg>`

export const editorial: WebsiteDesign[] = [{
  slug: 'claude', brand: 'Claude', category: 'AI', example: 'Inkwell',
  summary: 'An editorial writing desk with warm paper tones, expressive serif headlines and editable starting points.',
  light: ['#faf6ee','#fffdf8','#302b25','#6d6156','#dfd6c8','#a54527','#fffaf4'],
  dark: ['#24221f','#322e29','#f7f0e3','#c6bcad','#524c45','#ee9671','#2f1b11'],
  font: sans, display: serif, weight: 400, radius: 12,
  rules: [
    'Set the headline in a generous serif with a single italic line in burnt orange.',
    'Leave space around a cream paper sheet with a hand-drawn landscape and a soft offset shadow.',
    'Use quiet sans-serif controls and show the active writing sample with a solid fill.',
    'Stack the sheet below the writing prompts on smaller screens.',
    "Separate the two columns with a 5% gap. Scale the serif headline from 44px to 92px with a line height of 1.02 and −0.065em tracking.",
    "At 740px and below, stack the editor below the introduction and give the header a 68px height. Preserve draft text when switching samples.",
    'Place a tilted, illustrated postcard on a tinted paper band. Offer three writing exercises in the facing column with a dedicated draft for each one.',
    'Set the final editing guide as a wide serif heading opposite three expandable notes. Separate the notes with hairlines and use the same burnt orange for the return link.',
  ],
  body: `<header id="desk"><b><svg viewBox="0 0 30 32" aria-hidden="true"><path fill="currentColor" d="M3 29L10 9L29 0L22 21L3 29L17 14L15 12Z"/><circle cx="16" cy="14" r="3" fill="var(--bg)"/></svg>Inkwell</b><nav><a href="#exercises">Writing prompts</a><a href="#revision">Editing notes</a></nav><button data-page="3" aria-pressed="false">＋ Blank page</button></header>
  <main><section><h1>A little space<br>for <em>big ideas.</em></h1><p>Find a first line, follow a thought, or start with a blank page. The words are yours.</p>
  <h2>Try a writing sample</h2><div><button data-page="0" aria-pressed="true">Journal</button><button data-page="1" aria-pressed="false">Letter</button><button data-page="2" aria-pressed="false">Short story</button></div></section>
  <article>${hills}<div><input aria-label="Draft title" placeholder="Untitled" value="The long way home"><textarea aria-label="Draft text" placeholder="Write your first line here…">I took the old road past the orchards today. Just before the bend, I saw the little white house again. Someone had painted the roof the color of a ripe peach.</textarea>
  <footer><output aria-live="polite"></output><button id="read">Read draft ↗</button></footer></div></article></main>
  <aside id="exercises" aria-label="Writing exercises"><div class="spread">
    ${postcard}
    <div><small>Writing prompts &nbsp; / &nbsp; Penrose Point</small>
      <div class="choices">${writingPrompts.map(([topic],i)=>`<button aria-pressed="${!i}">${topic}</button>`).join('')}</div>
      ${writingPrompts.map(([,title,description],i)=>`<div class="exercise"${i?' hidden':''}><h2>${title}</h2><p>${description}</p><button data-page="${i+4}" aria-pressed="false">Write this piece ↗</button></div>`).join('')}
    </div>
  </div></aside>
  <aside id="revision" class="spread" aria-label="Editing notes">
    <div><small>Editing notes</small><h2>Read it once.<br><em>Then once more.</em></h2></div>
    <div>
      <details open><summary>Start with the second line</summary><p>Cover up the opening sentence. If the next one already puts you in the scene, try beginning there.</p></details>
      <details><summary>Trade an adjective for a detail</summary><p>“The room was cold” becomes “I could see my breath above the kitchen table.” Find one place where a detail can carry the feeling.</p></details>
      <details><summary>Listen for the ending</summary><p>Read the final paragraph aloud. Stop at the line that stays with you. Try removing the explanation that follows it.</p></details>
    </div>
  </aside>
  <div class="colophon"><span>Inkwell</span><a href="#desk">Return to your draft ↑</a></div>
  <dialog aria-label="Reading view"><button id="close">Back to writing</button><h2></h2><p></p></dialog>`,
  css: `header,main,footer,section div,b{display:flex;align-items:center;justify-content:space-between}
  header,main{width:min(88%,1150px);margin:auto}header{height:83px;border-bottom:1px solid var(--line)}
  b{gap:7px;font:600 28px var(--display);letter-spacing:-.06em}b svg{width:26px;color:var(--accent)}
  main{gap:5%;padding:5.5vw 0 7vw}section{flex:1}h1{font-size:clamp(44px,6.8vw,92px);letter-spacing:-.065em;line-height:1.02}em{color:var(--accent)}
  section p{max-width:355px;margin:26px 0 38px;font-size:17px;color:var(--muted);line-height:1.58}
  section h2{font:500 13px var(--font);margin-bottom:13px}section div{justify-content:flex-start;gap:7px;flex-wrap:wrap}
  button{border:1px solid var(--line);border-radius:var(--radius);color:var(--ink);font-size:14px;background:transparent;padding:10px 16px}
  button:hover{border-color:var(--accent)}button[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:transparent}
  article,dialog{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);color:var(--ink)}
  article{width:48%;overflow:hidden;box-shadow:0 5px var(--bg),0 6px var(--line),0 20px 54px #311d1017}
  article svg{width:100%;display:block}article div{padding:6% 7% 3%}
  input,textarea{width:100%;color:inherit;background:none;border:0;padding:0;display:block;font:17px/1.54 var(--display)}
  input,dialog h2{font:clamp(24px,2.85vw,36px) var(--display);letter-spacing:-.045em}
  textarea{resize:vertical;min-height:117px;margin:12px 0;color:var(--muted)}
  footer{border-top:1px solid var(--line);padding-top:9px;color:var(--muted);font-size:12px}footer button{border:0;color:var(--accent);padding-right:0}
  dialog{width:min(92%,560px);padding:32px;overflow-wrap:anywhere}dialog::backdrop{background:#15100580}dialog h2{margin:25px 0 12px}dialog p{white-space:pre-wrap;font:20px/1.55 var(--display)}
  nav{display:flex;gap:28px;margin:0 27px 0 auto;font-size:14px;color:var(--muted)}
  a:hover{color:var(--accent);text-decoration:underline}
  #exercises{background:color-mix(in srgb,var(--line) 40%,var(--bg));border-block:1px solid var(--line)}
  .spread{width:min(88%,1150px);margin:auto;padding:clamp(56px,9vw,130px) 0;display:grid;grid-template-columns:1.1fr 1fr;gap:9%;align-items:center}
  .spread svg{width:100%;transform:rotate(-6deg);box-shadow:0 4px 7px #29190415,0 20px 30px #39281618}
  .spread small{color:var(--accent);font-weight:500;font-size:14px}
  .spread h2{font-size:clamp(38px,4.5vw,66px);line-height:1.08;letter-spacing:-.05em;margin:25px 0 18px}
  .spread p{color:var(--muted);font-size:17px;line-height:1.6;margin-bottom:22px;max-width:420px}
  .choices{display:flex;gap:8px;flex-wrap:wrap;margin-top:20px}
  .choices button{font-size:13px;border:1px solid var(--muted);padding:8px 13px;border-radius:30px}
  .exercise button{border:0;background:var(--ink);color:var(--bg);padding:13px 19px}
  .exercise button:hover{background:var(--accent);color:var(--on-accent)}
  #revision{grid-template-columns:1fr 1.1fr;align-items:start}
  details{border-top:1px solid var(--line)}details:last-child{border-bottom:1px solid var(--line)}
  summary{cursor:pointer;font:clamp(20px,2.2vw,28px) var(--display);letter-spacing:-.03em;padding:22px 28px 22px 0;list-style:none;position:relative}
  summary::after{position:absolute;right:0;content:'+';color:var(--accent)}details[open] summary::after{content:'−'}
  .colophon{width:min(88%,1150px);margin:auto;border-top:1px solid var(--line);padding:30px 0;display:flex;align-items:center;justify-content:space-between}
  .colophon span{font:600 24px var(--display);letter-spacing:-.05em}.colophon a{color:var(--accent);font-size:14px}
  @media(max-width:740px){nav{display:none}.spread,#revision{grid-template-columns:1fr;gap:32px}.spread svg{max-width:440px;justify-self:center}.spread p{font-size:16px}}
  @media(max-width:740px){header{height:68px}main{display:block;padding:38px 0}h1{font-size:13vw}section p{margin:18px 0 23px;font-size:16px}button{padding:10px 13px}article{width:100%;margin-top:25px}textarea{min-height:145px}}`,
  js: `const title = document.querySelector('input'), draft = document.querySelector('textarea'), reader = document.querySelector('dialog');
  const pages = [[title.value,draft.value],['Dear June,','Your postcard made it here before the rain. I have it on the kitchen shelf, between the oranges and the blue bowl you made.'],['The last bus','At midnight, a bus pulled up outside our farm. The driver knew my name. The other passengers were all asleep, their shoes full of sand.'],['','']];
  const choices = document.querySelectorAll('.choices button');
  const exercises = document.querySelectorAll('.exercise');
  exercises.forEach(exercise => pages.push([exercise.querySelector('h2').textContent, '']));
  choices.forEach((button,i) => button.onclick = () => {
    choices.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    exercises.forEach((exercise,j) => exercise.hidden = i !== j);
  });
  let current = 0;
  function count() {
    const n = (draft.value.match(/\\S+/g) || []).length;
    document.querySelector('output').textContent = n + (n === 1 ? ' word' : ' words');
    document.querySelector('#read').disabled = !n;
  }
  draft.oninput = count;
  count();
  const tabs = document.querySelectorAll('[data-page]');
  tabs.forEach(b => b.onclick = () => {
    pages[current] = [title.value,draft.value];
    current = Number(b.dataset.page);
    [title.value,draft.value] = pages[current];
    draft.placeholder = current >= 4 ? exercises[current-4].querySelector('p').textContent : 'Write your first line here…';
    tabs.forEach(t => t.setAttribute('aria-pressed',String(t === b)));
    count();
    document.querySelector('article').scrollIntoView({block:'center'});
    draft.focus({ preventScroll: true });
  });
  document.querySelector('#read').onclick = () => {
    reader.querySelector('h2').textContent = title.value || 'Untitled';
    reader.querySelector('p').textContent = draft.value;
    reader.showModal();
  };
  document.querySelector('#close').onclick = () => reader.close();`
}, {
  slug: 'spotify', brand: 'Spotify', category: 'Media', example: 'Side B',
  summary: 'A record shelf with bold sleeve art, pill-shaped mood filters and a listening queue.',
  light: ['#f9faf8','#e9ece8','#131612','#525850','#d9ddd7','#107a42','#ffffff'],
  dark: ['#101111','#252725','#ffffff','#b5b9b5','#383a38','#55e588','#102115'],
  font: sans, display: sans, weight: 800, radius: 40,
  rules: [
    'Anchor a punchy oversized mix title against violet artwork and a grooved vinyl record.',
    'Let saturated square album covers dominate the shelf, with track and artist on separate lines.',
    'Give every queued item a visible check and keep the queue total in the header.',
    'Wrap the mood controls and reduce the shelf to two columns on phones.',
    "Set the featured title between 44px and 88px with −0.075em tracking. Use 11px uppercase labels with 0.16em tracking.",
    "Reduce the six-column shelf to three columns at 900px and two at 610px. Leave the queue accessible while filters change.",
    'Below the shelf, pair a single large square sleeve with the current track and a waveform progress indicator. Give the play button the strongest green and use compact circular track controls.',
    'Set the radio feature on a full-bleed cyan panel with a printed cassette illustration. Finish with a small return link to the record shelf.',
  ],
  body: `<header id="top"><b><i></i>Side B</b><a href="#player">Listen</a><a href="#radio">Radio</a><button id="queue" aria-pressed="false">Queue · 0</button></header>
  <main><section><div class="vinyl"></div><div class="sleeve"></div><small>FEATURED MIX &nbsp; / &nbsp; 01</small><h1>After hours</h1>
  <p>Soft synths and slow drums for the last train home.</p><button id="mix" aria-pressed="false">＋ Queue mix</button></section>
  <nav aria-label="Filter by mood"><button aria-pressed="true">All</button><button>Focus</button><button>Unwind</button><button>Move</button></nav>
  <h2>Fresh cuts</h2><div class="shelf">${covers.map(([name,artist,mood]) => `<button data-title="${name}" data-mood="${mood}" aria-label="Queue ${name} by ${artist}" aria-pressed="false"><i></i>${name}<span>${artist}</span></button>`).join('')}</div>
  <p hidden>Your queue is empty. Pick a track from the shelf.</p>
  <article id="player">
    <div class="cover" aria-hidden="true"></div>
    <div><small>LISTEN &nbsp; / &nbsp; SYNTH PREVIEWS</small>
      <h2 aria-live="polite">Violet Hour</h2><p>Mei Vale</p>
      <div class="transport"><button id="prev" aria-label="Previous track">❮</button><button id="play" aria-pressed="false">▶ Play</button><button id="next" aria-label="Next track">❯</button></div>
      <div class="wave" aria-hidden="true">${Array.from({length:80},(_,i)=>`<i style="height:${11+Math.round(81*Math.abs(Math.sin(i*.48)*Math.cos(i*.091)))}%"></i>`).join('')}</div>
      <div class="duration"><output>0:00</output><span>0:08</span></div>
      <p id="status" role="status">Play all six previews or add tracks to your queue.</p>
    </div>
  </article></main>
  <aside id="radio"><div><div><small>SIDE B RADIO &nbsp; / &nbsp; 02</small><h2>Fast forward.</h2><p>Two quick cuts for the morning ride. Aki Rio opens with a rolling bass line, then Kay Noon takes the second half.</p>
    <button id="station">Listen to the mix ↗</button></div>
    <svg viewBox="0 0 460 330" role="img" aria-label="Black and citrus cassette tape with two spools">
      <defs>
        <pattern id="herringbone" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M0 5H9" stroke="#373736" stroke-width="2"/></pattern>
        <g id="spool"><circle r="30" fill="#ebe7d9"/><circle r="24" fill="#96eee7"/><circle r="24" stroke="#ebe7d9" stroke-width="9" stroke-dasharray="8 17" fill="none"/></g>
      </defs>
      <g transform="rotate(11 230 165)">
        <rect x="35" y="50" width="390" height="243" rx="14" fill="#232325" style="filter:drop-shadow(8px 16px 0 #06887888)"/>
        <rect x="38" y="48" width="384" height="236" rx="12" fill="url(#herringbone)" stroke="#0f151c" stroke-width="5"/>
        <rect x="55" y="63" width="350" height="166" rx="9" fill="#e2fd54"/>
        <path fill="#ec6a39" d="M55 141H405V204H55Z"/>
        <rect x="100" y="113" width="260" height="87" rx="42" fill="#080d0e"/>
        <path fill="#627a75" d="M190 132H268V183H190Z"/>
        <path d="M190 132Q207 154 190 183ZM268 132Q244 162 268 183Z" fill="#262224"/>
        <use href="#spool" x="146" y="157"/><use href="#spool" x="314" y="157"/>
        <path d="M78 101H382" stroke="#151714" stroke-width="3"/>
        <text x="78" y="93" font-size="22" font-weight="800" font-style="italic">FAST FORWARD</text>
        <text x="378" y="93" text-anchor="end" font-size="15" font-weight="800">B / 02</text>
        <path d="M105 283L119 238H341L355 283Z" fill="#131313" stroke="#555"/>
        <g fill="#96eee7"><circle r="9" cx="147" cy="263"/><circle r="9" cx="313" cy="263"/></g>
      </g>
    </svg>
  </div></aside>
  <footer><b><i></i>Side B</b><a href="#top">Browse records ↑</a></footer>`,
  css: `header,main{width:min(92%,1250px);margin:auto}header,nav,b{display:flex;align-items:center}header{height:70px;justify-content:space-between}
  b{font-size:25px;font-weight:900;gap:9px;letter-spacing:-.06em}i{display:block}b i{width:30px;height:30px;background:repeating-radial-gradient(circle,var(--accent) 0 3px,transparent 4px 5px);border-radius:50%}
  button{background:var(--surface);color:var(--ink);padding:10px 17px;font-size:14px;font-weight:600;border:0;border-radius:var(--radius)}button:hover{filter:brightness(1.13)}button[aria-pressed=true]{color:var(--bg);background:var(--ink)}
  section{isolation:isolate;position:relative;overflow:hidden;padding:34px 4%;background:linear-gradient(118deg,#36165c,#7746a9 62%,#ef9ca8);border-radius:12px;color:white}
  small{font-size:11px;letter-spacing:.16em;font-weight:700}h1{font-size:clamp(44px,7vw,88px);letter-spacing:-.075em;margin:8px 0;line-height:1}
  section p{font-size:15px;line-height:1.5;max-width:52%}#mix{margin-top:21px;background:#59ee8a;color:#0c2311;padding:13px 21px}
  .vinyl,.sleeve{position:absolute;aspect-ratio:1;width:34%;top:50%;right:1%;transform:translateY(-43%);z-index:-1;box-shadow:0 9px 34px #26133a70}
  .vinyl{border-radius:50%;background:radial-gradient(circle,#111 1%,#f6d8a4 1.5% 4%,#df4d28 4.5% 20%,transparent 20.5%),repeating-radial-gradient(#0000 0 3px,#ffffff18 4px),repeating-conic-gradient(from 18deg,#0a0711,#34323c 48deg,#09060d 83deg,#0c0a12 180deg)}
  .sleeve{width:27%;right:15%;transform:translateY(-34%) rotate(-14deg);background:repeating-radial-gradient(ellipse at 100% 100%,#fa7049 0 7%,#4c1443 7.2% 11%,#ffcca1 11.2% 13%)}
  nav{gap:7px;flex-wrap:wrap;margin:24px 0 18px}h2{font-size:25px;letter-spacing:-.045em;margin-bottom:14px}
  .shelf{display:grid;grid-template-columns:repeat(6,1fr);gap:16px;margin-bottom:28px}
  .shelf button{border-radius:6px;background:transparent;color:var(--ink);text-align:left;padding:0;font-size:15px;letter-spacing:-.02em}
  .shelf span,main>p{display:block;color:var(--muted);font-size:13px;font-weight:400;margin-top:5px}
  [hidden]{display:none}.shelf i{position:relative;aspect-ratio:1;border-radius:6px;margin-bottom:12px;background:radial-gradient(circle at 36% 34%,#ffddd7,#f5736d 17%,transparent 45%),radial-gradient(ellipse at bottom,#7c66de 12%,#220b46 68%)}
  .shelf button:nth-child(2) i{background:repeating-radial-gradient(ellipse at 38% 88%,#034e53 0 5%,#7ce7e0 6% 8%,#053043 9% 13%)}
  .shelf button:nth-child(3) i{background:repeating-linear-gradient(125deg,#ee3336 0 10%,#fa9236 11% 15%,#20151c 16% 22%)}
  .shelf button:nth-child(4) i{background:radial-gradient(circle at 61% 38%,#f6f8cb 15%,transparent 16%),linear-gradient(160deg,#1d51aa,#a7ccf7 52%,#162d7d 53%,#0a112c)}
  .shelf button:nth-child(5) i{background:radial-gradient(#501215 16%,transparent 17%),repeating-conic-gradient(#ffb123 0 9deg,#f86731 10deg 18deg)}
  .shelf button:nth-child(6) i{background:repeating-radial-gradient(circle at 0 0,#d3fd63 0 10%,#164731 11% 21%)}
  .shelf i:after{content:'+';position:absolute;right:9px;bottom:9px;width:30px;line-height:30px;background:#101010df;color:white;text-align:center;border-radius:50%;font:normal 22px/30px var(--font)}
  .shelf [aria-pressed=true] i:after{content:'✓';color:var(--on-accent);background:var(--accent)}
  header a,footer a{font-size:14px;font-weight:600}header a:first-of-type{margin-left:auto}header a{margin-right:20px}a:hover{text-decoration:underline}
  #player,#radio>div{display:grid;grid-template-columns:4fr 5fr;gap:9%;align-items:center;padding:clamp(48px,6vw,90px) 5%}
  #player{margin-top:52px;border-top:1px solid var(--line)}
  .cover{aspect-ratio:1;border-radius:8px;box-shadow:0 15px 44px #140d1d26}
  #player h2,#radio h2{font-size:clamp(44px,5.8vw,86px);line-height:1.02;letter-spacing:-.065em;margin:16px 0 8px}
  #player p{font-size:20px;color:var(--muted)}
  .transport{display:flex;gap:15px;margin:28px 0 18px}
  .transport button{height:46px;min-width:46px}
  #play{background:var(--accent);color:var(--on-accent);width:112px;font-size:16px}
  .wave{display:flex;gap:2px;height:60px;align-items:center}
  .wave i{flex:1;background:var(--muted);opacity:.6;border-radius:4px}
  .wave i.on{background:var(--accent);opacity:1}
  .duration{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
  #player #status{margin-top:20px;font-size:14px;line-height:1.45}
  #radio{background:#96eee7;color:#081917}
  #radio>div,footer{width:min(92%,1250px);margin:auto}#radio>div{grid-template-columns:5fr 4fr;gap:5%}
  #radio p{line-height:1.55;max-width:375px;margin:15px 0 24px}
  #radio svg{width:100%}#station{background:#081917;color:white;padding:16px 22px}
  footer{display:flex;align-items:center;justify-content:space-between;padding:36px 0}
  @media(max-width:900px){.shelf{grid-template-columns:repeat(3,1fr)}}
  @media(max-width:690px){#player,#radio>div{grid-template-columns:1fr;gap:30px}.cover{width:min(77%,300px);margin:auto}header a{margin-right:13px;font-size:13px}header a:last-of-type{display:none}}
  @media(max-width:610px){.shelf{grid-template-columns:repeat(2,1fr)}section{padding:25px 6%}section p{max-width:74%;font-size:14px}.vinyl{width:52%;right:-18%;top:81%}.sleeve{display:none}nav{gap:5px}nav button{padding:10px 13px}}`,
  js: `const tracks = [...document.querySelectorAll('[data-mood]')], moods = document.querySelectorAll('nav button');
  const queue = document.querySelector('#queue'), mix = document.querySelector('#mix');
  const picked = new Set();
  let filter = 'All';
  function display() {
    moods.forEach(b => b.setAttribute('aria-pressed',String(b.textContent === filter)));
    queue.textContent = 'Queue · ' + picked.size;
    queue.setAttribute('aria-pressed',String(filter === 'Queue'));
    tracks.forEach(track => {
      track.hidden = filter === 'Queue' ? !picked.has(track) : filter !== 'All' && filter !== track.dataset.mood;
      track.setAttribute('aria-pressed',String(picked.has(track)));
    });
    const full = picked.size === tracks.length;
    mix.textContent = full ? 'Clear mix' : '＋ Queue mix';
    mix.setAttribute('aria-pressed',String(full));
    document.querySelector('h2').textContent = filter === 'Queue' ? 'Your queue' : 'Fresh cuts';
    document.querySelector('main > p').hidden = filter !== 'Queue' || picked.size > 0;
    if (!audio && picked.size && !picked.has(currentTrack)) {
      showTrack(order()[0]);
      status.textContent = 'Ready to play your queue.';
    }
  }
  tracks.forEach(t => t.onclick = () => { if (picked.has(t)) picked.delete(t); else picked.add(t); display(); });
  moods.forEach(b => b.onclick = () => { filter = b.textContent; display(); });
  queue.onclick = () => { filter = filter === 'Queue' ? 'All' : 'Queue'; display(); };
  mix.onclick = () => { if (picked.size === tracks.length) picked.clear(); else tracks.forEach(t => picked.add(t)); display(); };

  const player = document.querySelector('#player'), play = document.querySelector('#play');
  const status = document.querySelector('#status'), bars = player.querySelectorAll('.wave i');
  const notes = [[0,7,10,14,7,10,5,2],[0,3,10,7,14,12,3,7],[0,0,12,7,3,7,5,12],[9,5,0,12,9,2,5,7],[7,12,9,5,7,4,5,7],[0,7,0,14,5,12,7,10]];
  let currentTrack = tracks[0], audio, timer;
  const radio = tracks.filter(track => track.dataset.mood === 'Move');
  let radioPlaying = false;
  const order = () => radioPlaying ? radio : picked.size ? [...picked] : tracks;
  function progress(seconds) {
    player.querySelector('output').value = '0:0' + Math.floor(seconds);
    bars.forEach((bar,i) => bar.classList.toggle('on',i < seconds * 10));
  }
  function showTrack(track) {
    currentTrack = track;
    player.querySelector('h2').textContent = track.dataset.title;
    player.querySelector('p').textContent = track.querySelector('span').textContent;
    player.querySelector('.cover').style.background = getComputedStyle(track.querySelector('i')).background;
    progress(0);
  }
  function stop() {
    clearInterval(timer);
    if (audio) audio.close();
    audio = null;
    play.textContent = '▶ Play';
    play.setAttribute('aria-pressed','false');
  }
  function start(track) {
    stop();
    showTrack(track);
    if (!window.AudioContext) {
      status.textContent = 'Audio playback is unavailable in this browser.';
      return;
    }
    audio = new AudioContext();
    const startTime = audio.currentTime, index = tracks.indexOf(track);
    const beats = track.dataset.mood === 'Move' ? 32 : 16;
    for (let i = 0; i < beats; i++) {
      const at = startTime + i * 8 / beats;
      const tone = audio.createOscillator(), volume = audio.createGain();
      tone.type = index % 2 === 0 ? 'triangle' : 'sine';
      tone.frequency.value = (i % 4 ? 220 : 110) * 2 ** ((notes[index][i % 8] + index) / 12);
      volume.gain.setValueAtTime(0,at);
      volume.gain.linearRampToValueAtTime(.11,at+.025);
      volume.gain.exponentialRampToValueAtTime(.0001,at+8/beats);
      tone.connect(volume).connect(audio.destination);
      tone.start(at); tone.stop(at+8/beats);
    }
    play.textContent = '■ Stop';
    play.setAttribute('aria-pressed','true');
    status.textContent = 'Now playing · ' + player.querySelector('h2').textContent;
    timer = setInterval(() => {
      const time = Math.min(8,audio.currentTime - startTime);
      progress(time);
      if (time < 8) return;
      const list = order(), index = list.indexOf(currentTrack);
      if (index >= 0 && list[index+1]) start(list[index+1]);
      else { stop(); radioPlaying = false; status.textContent = 'End of previews.'; }
    }, 100);
  }
  showTrack(currentTrack);
  play.onclick = () => {
    if (audio) { stop(); radioPlaying = false; progress(0); status.textContent = 'Playback stopped.'; }
    else start(order().includes(currentTrack) ? currentTrack : order()[0]);
  };
  function move(step) {
    const list = order(), i = list.indexOf(currentTrack);
    const track = list[i < 0 ? 0 : (i + step + list.length) % list.length];
    if (audio) start(track);
    else { showTrack(track); status.textContent = 'Ready to play.'; }
  }
  document.querySelector('#prev').onclick = () => move(-1);
  document.querySelector('#next').onclick = () => move(1);
  document.querySelector('#station').onclick = () => {
    radioPlaying = true;
    player.scrollIntoView({block:'center'});
    play.focus({preventScroll:true});
    start(order()[0]);
  };
  window.addEventListener('pagehide', stop);`
}, {
  slug: 'supabase', brand: 'Supabase', category: 'Developer tools', example: 'Rowstack',
  summary: 'A developer homepage with emerald isometric artwork and a working, searchable inventory table.',
  light: ['#f8faf9','#ffffff','#141e1a','#4c6259','#d7e2dc','#08764e','#ffffff'],
  dark: ['#101211','#181b19','#f6faf8','#abb7af','#323733','#42da9b','#0b2319'],
  font: sans, display: sans, weight: 600, radius: 7,
  rules: [
    'Use a quiet neutral canvas and reserve emerald for the key verb and primary controls.',
    'Pair the headline with translucent layers aligned on an isometric grid.',
    'Show the working table directly below the pitch with compact monospace data and subtle borders.',
    'Keep editable quantities, filtering and the stock total available on narrow screens.',
    "Pair a 68px header and 13px navigation with a 36–66px headline at 1.04 line height. Reserve 36% of the hero for the diagram.",
    "At 690px and below, remove the illustration and row ID column. Retain the stock controls, search field and totals.",
    'Pair a reorder threshold control with a live horizontal stock chart. Draw all bars against the same scale and mark the threshold on each row.',
    'Switch to a dark code surface for the query explorer. Keep the left-hand query choices beside a SQL statement and compact JSON results. Stack the demonstration at 690px.',
  ],
  body: `<header id="top"><b><svg viewBox="0 0 30 30" aria-hidden="true"><path fill="currentColor" d="M0 8L15 0L30 8L15 16ZM0 13L15 21L30 13V21L15 29L0 21Z"/></svg>Rowstack</b><span>Local playground</span><nav><a href="#levels">Stock chart</a><a href="#query">SQL</a></nav><a href="#inventory">Table editor ↓</a></header>
  <main><section><div><h1>Build your backend.<br><em>Start with a table.</em></h1><p>Search products and update inventory in a live table. Your changes stay in this tab.</p></div>${stack}</section>
  <article id="inventory"><div><strong>▦ &nbsp; inventory</strong><input type="search" placeholder="Search" aria-label="Search products"><button id="reset">Reset</button></div>
  <table><thead><tr><th>ID</th><th>Product</th><th>Status</th><th>Stock</th></tr></thead><tbody>
  ${['Slate desk lamp','Oak tray','Pebble clock','Paper weight','Brass hook'].map((name,i)=>`<tr><td>00${i+1}</td><th scope="row">${name}</th><td><span></span></td><td><button aria-label="Decrease ${name}">−</button><output>${[18,3,0,12,6][i]}</output><button aria-label="Increase ${name}">+</button></td></tr>`).join('')}
  </tbody></table><footer aria-live="polite"></footer></article>
  <aside id="levels" class="split">
    <div><small>01 / STOCK LEVELS</small><h2>When should you <em>restock?</em></h2>
      <p>Move the threshold to flag products running low. The chart follows every edit in the table above, even for items hidden by search.</p>
      <label for="threshold">Reorder below <span>5 units</span></label><input type="range" id="threshold" min="1" max="20" value="5">
    </div>
    <div class="chart"><div id="summary" role="status"></div><div id="bars"></div><a href="#inventory">Edit stock ↑</a></div>
  </aside>
  </main>
  <div class="terminal"><aside id="query" class="split">
    <div><small>02 / QUERY EXPLORER</small><h2>From rows to <em>JSON.</em></h2>
      <p>Choose a query to preview its results from your local inventory. The SQL updates with your reorder threshold.</p>
      <div class="queries" role="group" aria-label="Inventory queries"><button aria-pressed="true">Low stock</button><button aria-pressed="false">Sold out</button><button aria-pressed="false">All rows</button></div>
    </div>
    <div class="console"><div><i></i> inventory.sql</div>
      <pre><em>select</em> product, stock
<em>from</em> inventory<span id="condition"></span>
<em>order by</em> stock, product;</pre>
      <div id="results" role="status"></div><pre id="json"></pre>
    </div>
  </aside></div>
  <div class="base"><b>Rowstack</b><a href="#top">Back to playground ↑</a></div>`,
  css: `header,section,article>div,b{display:flex;align-items:center;gap:16px}header,main{width:min(90%,1050px);margin:auto}
  header{height:68px;font-size:13px;border-bottom:1px solid var(--line)}b{font-size:22px;letter-spacing:-.045em;gap:7px}b svg{width:25px;color:var(--accent)}
  header span{color:var(--muted);padding-left:15px;border-left:1px solid var(--line)}
  header>a{background:var(--accent);color:var(--on-accent);padding:10px 15px;font-weight:600;border-radius:var(--radius)}
  nav{margin-left:auto;display:flex;gap:24px}a:hover{text-decoration:underline}
  section{justify-content:space-between;padding:26px 0;background:radial-gradient(ellipse at 80% 60%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 45%)}
  section svg{width:36%}h1{font-size:clamp(36px,5.3vw,66px);letter-spacing:-.065em;line-height:1.04}em{font-style:normal;color:var(--accent)}
  section p{max-width:420px;margin-top:18px;line-height:1.55;color:var(--muted)}
  article{background:var(--surface);border:1px solid var(--line);border-radius:11px;margin-bottom:42px;scroll-margin:10px;font:13px ui-monospace,monospace}
  article>div{padding:14px 18px;gap:9px}strong{margin-right:auto}
  input,button{border:1px solid var(--line);background:var(--bg);border-radius:var(--radius);padding:8px 11px;color:var(--ink);font:13px var(--font)}
  button:enabled:hover{border-color:var(--accent);color:var(--accent)}button:disabled{opacity:.35;cursor:default}
  table{width:100%;border-collapse:collapse;text-align:left}
  td,th{padding:10px 18px;border-block:1px solid var(--line);font-weight:400}thead,td:first-child,footer{color:var(--muted)}
  thead{background:var(--bg);font-size:12px}tbody th{font:500 14px var(--font)}
  td:last-child,th:last-child{text-align:right}td button{font:16px/26px var(--font);width:28px;padding:0}
  output{display:inline-block;text-align:center;min-width:4ch}td span{color:var(--accent);font-size:12px}
  td span:before{content:'●';margin-right:7px}td span[data-empty=true]{color:var(--muted)}
  footer{padding:14px 18px;font-size:12px}
  .split{display:grid;align-items:center;grid-template-columns:4fr 5fr;gap:7%;padding:clamp(56px,9vw,128px) 0}
  .split>div{min-width:0}#levels{border-top:1px solid var(--line)}
  small{font:12px ui-monospace,monospace;letter-spacing:.06em;color:var(--accent)}
  h2{font-size:clamp(38px,4.7vw,62px);line-height:1.04;letter-spacing:-.058em;margin:18px 0}
  .split p{color:var(--muted);line-height:1.55;max-width:380px;margin-bottom:30px}
  #levels label,.base{display:flex;align-items:center;justify-content:space-between;font-size:14px}
  #levels label span{font:14px ui-monospace,monospace;color:var(--accent)}
  #threshold{width:100%;padding:0;cursor:pointer;accent-color:var(--accent);margin:12px 0}
  .chart{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:7%;font-size:14px}
  #summary{font-size:18px;font-weight:600;letter-spacing:-.03em}
  .chart a{color:var(--accent);font-size:13px;font-weight:600}
  #bars{padding:14px 0}
  #bars div{display:grid;grid-template-columns:minmax(90px,33%) 1fr 3ch;align-items:center;gap:10px;font-size:13px;margin:19px 0}
  #bars span{font:13px ui-monospace,monospace;text-align:right}
  #bars i{position:relative;height:18px;border-radius:3px;background:linear-gradient(90deg,var(--fill) var(--width),var(--line) var(--width))}
  #bars i:after{content:'';position:absolute;left:var(--cut);top:-5px;bottom:-5px;border-left:1px dashed var(--ink)}
  .terminal{--accent:#62deaa;--muted:#b4bfb9;--line:#36433c;background:#101813;color:#fff}
  #query,.base{width:min(90%,1050px);margin:auto}
  .queries{display:flex;gap:6px;flex-wrap:wrap}
  .queries button{background:transparent;color:#fff;border-color:#798b80}
  .queries button[aria-pressed=true]{background:var(--accent);color:#081f16;border-color:var(--accent)}
  .console{background:#0a100e;border:1px solid var(--line);border-radius:10px;overflow:hidden;box-shadow:0 20px 80px #0e8e5229}
  .console>div,pre{font:13px/1.8 ui-monospace,monospace}
  .console>div{background:#19231e;padding:10px 5%;color:#d0dcd7;border-bottom:1px solid var(--line)}
  .console i{display:inline-block;width:7px;height:7px;background:var(--accent);border-radius:50%;margin-right:6px}
  pre{padding:5%;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
  #json{min-height:185px;color:#b7d6c6}.base{padding:32px 0}
  @media(max-width:860px){nav{display:none}header>a{margin-left:auto}}
  @media(max-width:690px){header span,section svg,td:first-child,thead th:first-child{display:none}section{padding:40px 0}article>div{padding:12px 9px;gap:5px}strong{font-size:11px}input{width:40%;min-width:0}td,th{padding:10px 7px}td:last-child{white-space:nowrap}td span{font-size:10px}td span:before{display:none}tbody th{font-size:12px}td button{width:30px;line-height:32px}.split{grid-template-columns:1fr;gap:32px}.queries button{padding-inline:9px}pre{font-size:12px}}`,
  js: `const rows = [...document.querySelectorAll('tbody tr')], search = document.querySelector('input');
  const original = rows.map(row => Number(row.querySelector('output').value));
  let counts = [...original];
  const level = document.querySelector('#threshold'), queries = document.querySelectorAll('.queries button');
  const products = rows.map(row => row.querySelector('th').textContent);
  const bars = products.map(product => {
    const row = document.createElement('div');
    row.append(product,document.createElement('i'),document.createElement('span'));
    document.querySelector('#bars').append(row);
    return row;
  });
  let selected = 0;
  function report() {
    const cutoff = Number(level.value);
    const scale = Math.max(20,...counts);
    document.querySelector('#levels label span').textContent = cutoff + (cutoff === 1 ? ' unit' : ' units');
    bars.forEach((bar,i) => {
      bar.style.setProperty('--cut', cutoff / scale * 100 + '%');
      bar.style.setProperty('--width', counts[i] / scale * 100 + '%');
      bar.style.setProperty('--fill', counts[i] < cutoff ? '#d18437' : 'var(--accent)');
      bar.querySelector('span').textContent = counts[i];
    });
    document.querySelector('#summary').textContent = counts.filter(n => n < cutoff).length + ' of ' + counts.length + ' below threshold';
    const data = products.map((product,i) => ({product,stock:counts[i]}))
      .filter(row => selected === 0 ? row.stock < cutoff : selected === 1 ? !row.stock : true)
      .sort((a,b) => a.stock - b.stock || a.product.localeCompare(b.product));
    document.querySelector('#condition').textContent = ['\\nwhere stock < ' + cutoff,'\\nwhere stock = 0',''][selected];
    document.querySelector('#results').textContent = 'Results · ' + data.length + (data.length === 1 ? ' row' : ' rows');
    document.querySelector('#json').textContent = data.length ? '[\\n  ' + data.map(row => JSON.stringify(row)).join(',\\n  ') + '\\n]' : '[]';
  }
  queries.forEach((button,i) => button.onclick = () => {
    selected = i;
    queries.forEach(b => b.setAttribute('aria-pressed',String(button === b)));
    report();
  });
  level.oninput = report;
  function update() {
    let items = 0, units = 0;
    rows.forEach((row,i) => {
      const n = counts[i], status = row.querySelector('span');
      row.hidden = !row.querySelector('th').textContent.toLowerCase().includes(search.value.trim().toLowerCase());
      if (!row.hidden) { items++; units += n; }
      row.querySelector('output').value = n;
      row.querySelector('button').disabled = n === 0;
      status.textContent = n ? 'In stock' : 'Sold out';
      status.dataset.empty = String(!n);
    });
    document.querySelector('footer').textContent = items ? items + (items === 1 ? ' product' : ' products') + ' · ' + units + ' units' : 'No matching products';
    report();
  }
  rows.forEach((row,i) => row.querySelectorAll('button').forEach((button,j) => {
    button.onclick = () => { counts[i] += j ? 1 : -1; update(); };
  }));
  search.oninput = update;
  document.querySelector('#reset').onclick = () => { counts = [...original]; search.value = ''; update(); };
  update();`
}]
