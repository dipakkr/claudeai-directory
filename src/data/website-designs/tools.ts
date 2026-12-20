import type { WebsiteDesign } from "./types";

const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const system = '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

const ridge = `<svg class="ridge" viewBox="0 0 1100 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#90afb9"/><stop offset=".42" stop-color="#f6dca9"/><stop offset="1" stop-color="#d98663"/></linearGradient>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3"/></filter>
    <path id="fir" d="M0 0L6 -32H2L9 -53H6L12 -90L17 -55H15L22 -32H18L23 0Z"/>
    <g id="grove"><use href="#fir"/><use href="#fir" transform="translate(13) scale(.8)"/><use href="#fir" transform="translate(29) scale(1.25)"/><use href="#fir" transform="translate(44) scale(.65)"/></g>
  </defs>
  <path fill="url(#sky)" d="M0 0H1100V450H0Z"/>
  <circle cx="1036" cy="86" r="41" fill="#fff8cc"/>
  <path d="M0 123L80 86L123 113L178 100L332 157L659 80L883 197L981 154L1005 166L1100 104V450H0Z" fill="#c18871"/>
  <path d="M0 182L41 194L112 145L210 179L415 211L830 229L885 190L958 215L1100 169V450H0Z" fill="#946965"/>
  <path d="M0 158Q42 231 170 241T595 279L783 234L902 261L1025 205L1100 242V450H0Z" fill="#475d5f"/>
  <path d="M0 278Q144 328 312 307T712 371L920 330L1100 251V450H0Z" fill="#253f44"/>
  <g fill="#182f32">
    <use href="#grove" transform="translate(7 390) scale(2.25)"/><use href="#grove" transform="translate(120 398) scale(1.26)"/><use href="#grove" transform="translate(986 372) scale(1.65)"/><use href="#grove" transform="translate(895 403)"/>
    <path d="M0 330L189 382L543 450L906 391L1100 325V450H0Z"/>
  </g>
  <path d="M60 72q9 0 14 7q4 -9 14 -9M99 48q8 0 10 5q4 -7 11 -6M127 70q6 0 8 4q4 -6 9 -5" stroke="#46515b" stroke-width="2" fill="none"/>
  <rect width="1100" height="450" filter="url(#paper)" opacity=".3" style="mix-blend-mode:overlay"/>
</svg>`;

const cursor: WebsiteDesign = {
  slug: "cursor", brand: "Cursor", category: "Developer tools", example: "Branchlet",
  summary: "Warm neutrals and a wide landscape frame a two-pane code review with a reversible patch.",
  light: ["#f7f7f1", "#ffffff", "#21201a", "#66655e", "#e0dfd8", "#27261e", "#ffffff"],
  dark: ["#171714", "#21211d", "#f0efe6", "#bab9ab", "#3c3b35", "#f0efe6", "#202019"],
  font: sans, display: sans, weight: 450, radius: 24,
  rules: [
    "Keep the wordmark, headline and landscape on a common left edge inside a 1200px rail.",
    "Use 36 to 56px sentence case with tight tracking and a short measure. Keep the right side of the introduction empty.",
    "Reserve the warmest color for the landscape. Let a charcoal or ivory pill carry the main action.",
    "Float a solid editor over the illustration with a 12px radius, fine dividers and a centered project label.",
    "Split the review into a 38% explanation pane and a monospace change list. Pair red and green fills with minus and plus signs.",
    "Below 720px, stack the suggestion over the code and keep the decision button beside the explanation.",
    "Pair an illustrated stack of prints with a quantity control and a ruled test bench. Recalculate the expected and actual amounts as the patch changes.",
    "Use an orange branch line to connect the three checks in the review history. Finish on a quiet editorial note and a link to the editor.",
  ],
  body: `<header id="top"><strong><svg viewBox="0 0 28 28" fill="currentColor" aria-hidden="true"><path d="M1 6L14 0L27 6L14 12Z M1 9L12.5 15V28L1 22Z M15.5 15L27 9V16L15.5 22Z"/></svg>Branchlet</strong><nav><a href="#bench">Test bench</a><a href="#checks">Checks</a></nav><button id="reset">Reset demo ↻</button></header>
    <main>
      <h1>Review the fix right where<br> you write your code.</h1>
      <button class="pill" id="open">Try a review ↓</button>
      <section aria-label="Interactive code review">
        ${ridge}
        <div class="editor">
          <div class="bar"><i></i>field-guide / main</div>
          <article>
            <div class="review">
              <b>Review assistant</b>
              <p class="prompt">Why is the cart total off?</p>
              <p>We only count one of each item. Multiply the price by its quantity before adding it to the total.</p>
              <button class="pill" id="apply">Apply fix</button>
            </div>
            <div class="file">
              <div class="name"><b>TS</b> cart.ts <span id="status" role="status">1 change pending</span></div>
              <pre><em>export function</em> total(items) {
  <em>let</em> sum = 0
  <em>for</em> (const item of items) {
<del>−   sum += item.price</del><ins>+   sum += item.price * item.qty</ins>  }
  <em>return</em> sum
}</pre>
              <div class="test">2 prints × $12 <output>$12 · Test failed</output></div>
            </div>
          </article>
        </div>
      </section>
      <div id="bench">
        <div>
          <small>01 &nbsp; / &nbsp; Test bench</small>
          <h2>Test it with a real cart.</h2>
          <p>One print costs $12. Change the quantity and compare the cart total with the expected price before and after the fix.</p>
          <div class="counter"><b>Ridge print</b><button aria-label="Remove one print">−</button><output id="copies">2</output><button aria-label="Add one print">+</button></div>
          <dl aria-live="polite"><dt>Expected</dt><dd id="expected"></dd><dt>Cart total</dt><dd id="actual"></dd></dl>
          <button id="patch" class="pill">Apply fix to cart</button>
        </div>
        <div class="print-shop" aria-label="Ridge landscape art print">
          <div class="print"><svg viewBox="0 0 290 300" aria-hidden="true">
            <rect fill="#efb079" width="290" height="300"/><circle fill="#fff2bd" cx="93" cy="92" r="53"/>
            <path fill="#db6133" d="M0 131L46 97L100 129L182 69L290 133V300H0Z"/>
            <path fill="#714443" d="M0 130L78 177L156 105L188 136L250 99L290 143V300H0Z"/>
            <path fill="#244340" d="M0 148Q91 163 136 206Q189 151 290 132V300H0Z"/>
            ${Array.from({length:13},(_,i)=>`<path fill="none" d="M0 ${157+10*i}Q92 ${180+8*i} 135 ${222+10*i}Q251 ${162+10*i} 290 ${150+10*i}" stroke="#aebf93" stroke-width="1.5"/>`).join("")}
          </svg><div>Ridge <small>Field guide &nbsp; № 01</small></div></div>
        </div>
      </div>
      <div id="checks">
        <div><small>02 &nbsp; / &nbsp; cart.test.ts</small><h2>Check the edge cases.</h2></div>
        <div><div class="verdict" role="status"></div>
          <ol>${["Empty cart","One print","Three prints"].map((label,i)=>`<li><b>${label}</b><code>${[0,1,3][i]} × $12</code><span></span></li>`).join("")}</ol>
          <p>Both versions pass for a single item. The third test catches the missing quantity and guards against the same bug later.</p>
        </div>
      </div>
      <footer><h2>One line worth a second look.</h2><a href="#top" class="pill">Back to the review ↑</a></footer>
    </main>`,
  css: `
    header,main{width:min(91%,1200px);margin:auto}
    header,strong,.bar,.name,.test{display:flex;align-items:center}
    header{height:70px;justify-content:space-between}strong{gap:8px;font-size:22px;letter-spacing:-.05em}strong svg{width:25px}
    button{border:1px solid var(--line);border-radius:var(--radius);background:none;color:inherit;padding:8px 15px;font-size:13px}
    button:hover{opacity:.8}.pill{background:var(--accent);color:var(--on-accent);border:0}
    h1{margin:31px 0 18px;font-size:clamp(36px,4.5vw,56px);line-height:1.02;letter-spacing:-.055em}
    #open{font-size:16px;padding:12px 21px}
    section{margin:36px 0;position:relative;isolation:isolate;padding:38px 0;border-radius:8px;overflow:hidden}
    .ridge{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
    .editor{width:min(77%,848px);margin:auto;border-radius:12px;overflow:hidden;background:var(--surface);box-shadow:0 22px 54px #10201755;font-size:14px}
    .bar{position:relative;justify-content:center;background:var(--bg);color:var(--muted);height:36px;font-size:12px;border-bottom:1px solid var(--line)}
    .bar i{position:absolute;left:16px;background:#fc7367;box-shadow:16px 0 #f9c458,32px 0 #68c68b;width:10px;height:10px;border-radius:50%}
    article{display:grid;grid-template-columns:38% 1fr}
    .review{padding:22px;line-height:1.48;background:var(--bg);border-right:1px solid var(--line)}
    .prompt{padding:11px;background:var(--surface);border:1px solid var(--line);border-radius:9px;margin:17px 0 13px}
    #apply{margin-top:17px;padding:9px 17px}
    .file{padding:16px 21px}.name,.test{gap:8px;font-size:13px}.name b{color:var(--muted);font-size:11px}span,output{margin-left:auto;color:var(--muted);font-size:12px}
    pre{font:13px/1.65 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:17px 0}
    del,ins{display:block;text-decoration:none;padding-left:4px}del{background:#f55a5a25}ins{background:#41b16d33}em{font-style:normal;color:var(--muted)}
    .test{padding-top:12px;border-top:1px solid var(--line)}output{font-weight:600}
    .applied del{display:none}.applied ins{background:transparent;padding:0}
    nav{display:flex;gap:22px;font-size:14px}nav a:hover{text-decoration:underline}
    #bench,#checks{display:grid;grid-template-columns:42% 50%;gap:8%;padding:72px 0;align-items:center}
    small{font:12px monospace;color:var(--muted)}
    h2{font-size:clamp(33px,4.1vw,54px);line-height:1.04;letter-spacing:-.05em;margin:20px 0}
    #bench p,#checks p{font-size:17px;color:var(--muted);line-height:1.52;max-width:430px}
    .print-shop{display:grid;place-items:center;position:relative;isolation:isolate;min-height:460px;height:100%;border-radius:8px;background:linear-gradient(137deg,#d2b59d,#f3debd 54%,#caa079);overflow:hidden}
    .print-shop:before,.print-shop:after,.print{content:"";width:min(58%,300px);aspect-ratio:.8;background:#fffae9;box-shadow:0 12px 22px #5424173d;transform:rotate(6deg)}
    .print-shop:before,.print-shop:after{position:absolute;transform:rotate(-7deg);background:#f3e3cc}
    .print-shop:after{z-index:-1;transform:rotate(-13deg);background:#ffeacc}
    .print-shop[data-count="1"]:before,.print-shop[data-count="1"]:after,.print-shop[data-count="2"]:after{display:none}
    .print{padding:4%;color:#352e21;display:grid;align-content:space-between}
    .print svg{display:block;width:100%}.print div{display:flex;align-items:center;justify-content:space-between;font:italic 26px Georgia,serif}.print small{color:inherit;font-size:10px}
    .counter{display:flex;gap:10px;align-items:center;margin:32px 0 18px}.counter b{margin-right:auto}
    .counter button{width:38px;height:38px;padding:0;font-size:18px}.counter button:disabled{opacity:.4;cursor:default}
    #copies{margin:0;font-size:16px;color:inherit}
    dl{display:grid;grid-template-columns:auto auto;margin:0 0 18px}dt,dd{margin:0;border-top:1px solid var(--line);padding:14px 0}dd{text-align:right;font:14px monospace}
    #patch,footer a{padding:13px 20px;font-size:15px}
    #checks{border-top:1px solid var(--line);align-items:start}
    ol{list-style:none;padding:0 0 0 20px;margin:18px 0 22px}
    li{display:flex;align-items:center;gap:12px;border-left:2px solid #d97c42;padding:18px 0 18px 24px;position:relative;font-size:15px}
    li:before{content:"";background:var(--bg);border:3px solid #d97c42;position:absolute;width:14px;height:14px;left:-8px;border-radius:50%}
    li span{font-size:14px}li code,.verdict{font:14px monospace}
    footer{background:var(--surface);text-align:center;padding:54px 18px 72px;border-radius:8px;margin-bottom:40px}
    footer a{border-radius:28px;display:inline-block;margin-top:12px}footer a:hover{opacity:.8}
    @media(max-width:720px){nav{display:none}#bench,#checks{grid-template-columns:100%;gap:22px;padding:36px 0}.print-shop{min-height:0;padding:14% 0}.print small{font-size:8px}.print div{font-size:21px}#checks ol{padding-left:8px}li{font-size:14px;gap:8px;padding-left:16px}li code,li span{font-size:12px}footer{padding:36px 16px 48px}}
    @media(max-width:900px){.editor{width:90%}}
    @media(max-width:720px){article{grid-template-columns:1fr}.review{padding:16px;border:0;border-bottom:1px solid var(--line)}h1{margin-top:30px}h1 br{display:none}section{margin-top:30px;padding:28px 0}.file{padding:15px}pre{font-size:clamp(11px,3vw,13px)}.bar{justify-content:flex-end;padding-right:16px}}
  `,
  js: `const apply=document.querySelector('#apply'), editor=document.querySelector('.editor');
    document.querySelector('#open').onclick=()=>{editor.scrollIntoView({block:'center'});apply.focus({preventScroll:true})};
    let copies=2;
    const counters=document.querySelectorAll('.counter button');
    function review(done) {
      editor.classList.toggle('applied',done);
      document.querySelector('ins').textContent=(done?' ':'+')+'   sum += item.price * item.qty';
      document.querySelector('#status').textContent=done?'Fix applied':'1 change pending';
      document.querySelector('output').textContent=done?'$24 · Test passed':'$12 · Test failed';
      apply.textContent=done?'Undo fix':'Apply fix';
      const total=n=>n?(done?n*12:12):0;
      document.querySelector('#patch').textContent=done?'Undo fix in cart':'Apply fix to cart';
      document.querySelector('#copies').textContent=copies;
      document.querySelector('.print-shop').dataset.count=copies;
      counters[0].disabled=copies===1;counters[1].disabled=copies===9;
      document.querySelector('#expected').textContent='$'+copies*12;
      document.querySelector('#actual').textContent='$'+total(copies)+(total(copies)===copies*12?' · Correct':' · Mismatch');
      document.querySelectorAll('#checks li span').forEach((el,i)=>{
        const n=[0,1,3][i];el.textContent='$'+total(n)+(total(n)===n*12?' · Pass':' · Fail');
      });
      document.querySelector('.verdict').textContent=done?'✓ All 3 checks pass':'2 of 3 checks pass';
    }
    counters.forEach((button,i)=>button.onclick=()=>{copies+=i?1:-1;review(editor.classList.contains('applied'))});
    document.querySelector('#patch').onclick=()=>apply.click();
    review(false);
    apply.onclick=()=>review(!editor.classList.contains('applied'));
    document.querySelector('#reset').onclick=()=>{copies=2;review(false);document.querySelector('#status').textContent='Reset · 1 change pending';editor.scrollIntoView({block:'center'})};`,
};

const raycast: WebsiteDesign = {
  slug: "raycast", brand: "Raycast", category: "Productivity", example: "Keylight",
  summary: "A keyboard launcher on a streak of red light, with a frosted search panel and compact keycaps.",
  light: ["#f8f5f6", "#ffffff", "#211d21", "#635a61", "#dcd6d9", "#b81a36", "#ffffff"],
  dark: ["#09090b", "#211e22", "#faf9fa", "#c0b8bf", "#4a4047", "#ff586a", "#1e0f14"],
  font: system, display: sans, weight: 600, radius: 8,
  rules: [
    "Center a single short line of display type above a 550px command window. Leave a 34px gap after the subtitle.",
    "Light the stage with angled bands of red and a dark edge fade. Keep the brightest streaks behind the window.",
    "Use a translucent surface, a one-pixel rim and a broad shadow for the launcher. Keep the search field flush with its frame.",
    "Use a 46px row height and an inset highlight. Pair each command with a distinct 26px icon tile.",
    "Use a small raised keycap to teach each shortcut. Let pointer, arrow keys and Enter activate the same commands.",
    "Hide secondary shortcut hints on narrow screens and retain a text label for each action.",
    "Show the focus timer as a minute dial with a red arc, a steady tabular clock and an adjacent set of session lengths.",
    "Present three diagonal wallpapers at the same ratio and use the chosen color behind the launcher. Finish with a compact keyboard reference.",
  ],
  body: `<div class="light" aria-hidden="true"></div>
    <header id="top"><b><i></i>Keylight</b><nav><a href="#focus">Timer</a><a href="#wallpapers">Wallpapers</a></nav><button id="try">Try the launcher <kbd>/</kbd></button></header>
    <main>
      <h1>Type less. Do more.</h1>
      <p>Find a command and run it from your keyboard.</p>
      <section aria-label="Command launcher">
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg>
          <input type="search" aria-label="Search commands" placeholder="Search commands…" autocomplete="off">
          <kbd>esc</kbd>
        </label>
        <div class="menu">
          <small id="count" role="status">Quick actions</small>
          <button data-action="color" class="current"><i><svg viewBox="0 0 24 24"><path d="M3 18L10 10L14 15L17 12L22 18"/><circle cx="16" cy="6" r="2"/></svg></i>Change wallpaper<span>Appearance</span></button>
          <button data-action="focus"><i><svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="8"/><path d="M9 2H15M12 6V2M12 10V14L15 16"/></svg></i><strong>Start focus timer</strong><span>25 min</span></button>
          <button data-action="note"><i><svg viewBox="0 0 24 24"><path d="M4 4H20V20H4ZM8 9H16M8 14H13"/></svg></i>Quick note<span>Scratchpad</span></button>
        </div>
        <div class="note" hidden><textarea placeholder="Write a note…" aria-label="Temporary note"></textarea><button id="back">Back to commands</button></div>
        <footer><output>Choose a command</output><span><kbd>↑</kbd><kbd>↓</kbd> Select</span><b><kbd>↵</kbd> Run</b></footer>
      </section>
      <div class="extras">
        <div id="focus">
          <div class="clock"><div><span id="time">25:00</span><small id="mode">Ready</small></div></div>
          <div>
            <small>COMMAND 02 &nbsp; / &nbsp; FOCUS</small>
            <h2>Time for one thing.</h2>
            <p>Pick a session length, then start the countdown here or from the launcher. Keep this tab open while you work.</p>
            <div class="lengths" role="group" aria-label="Session length">
              <button>15 min</button><button aria-pressed="true">25 min</button><button>45 min</button>
            </div>
            <button id="start">Start focus timer</button>
          </div>
        </div>
        <div id="wallpapers">
          <small>APPEARANCE</small><h2>Set the light.</h2>
          <p>Choose a wallpaper for the launcher.</p>
          <div class="picker" role="group" aria-label="Wallpaper">
            ${["Crimson","Violet","Sea glass"].map((name,i)=>`<button aria-pressed="${i===0}"><i style="filter:hue-rotate(${[0,245,156][i]}deg)"></i>${name}</button>`).join("")}
          </div>
        </div>
        <div id="keys">
          <h2>Keep your hands on the keys.</h2>
          <dl>
            <dt>Focus the launcher</dt><dd><kbd>/</kbd></dd>
            <dt>Move through commands</dt><dd><kbd>↑</kbd> <kbd>↓</kbd></dd>
            <dt>Run the selected command</dt><dd><kbd>Enter</kbd></dd>
            <dt>Return to commands</dt><dd><kbd>Esc</kbd></dd>
          </dl>
        </div>
        <div class="return">Keylight <a href="#top">Back to launcher ↑</a></div>
      </div>
    </main>`,
  css: `
    body{position:relative;isolation:isolate;min-height:100vh;padding-bottom:70px}
    .light{position:absolute;z-index:-1;inset:0;overflow:hidden;mask-image:linear-gradient(transparent 12%,#0003 32%,#000 49%,#000 79%,transparent)}
    .light:before,.light:after{content:"";position:absolute;inset:-20% -50%;transform:rotate(-25deg);background:linear-gradient(180deg,transparent 19%,#6c061c55 32%,#cd0d28 49%,#ff9d88 50%,#ff2f32 51%,#870717 58%,transparent 81%)}
    .light:after{background:repeating-linear-gradient(transparent 0 9px,#ffb5ab22 12px,#26081929 13px,transparent 16px);mask-image:linear-gradient(transparent 20%,#000 44%,#000 67%,transparent 84%)}
    :root[data-theme=light] .light{opacity:.67}
    header,header b,button,label,footer,footer b,footer span,.menu i{display:flex;align-items:center}
    header{width:min(90%,1100px);height:76px;justify-content:space-between}header,section{margin:auto}
    header b{gap:12px;font-size:21px;letter-spacing:-.04em}
    header i{height:24px;width:6px;background:var(--accent);transform:skew(-25deg);box-shadow:9px 0 var(--accent);margin:0 11px 0 4px}
    button{color:inherit;border-radius:var(--radius);border:0;background:none;font-size:14px}
    #try,#back{border:1px solid var(--line);padding:8px 12px;gap:10px;background:var(--surface);font-size:13px}
    #try:hover,#back:hover{border-color:var(--accent)}
    kbd{font:12px var(--font);min-width:21px;padding:2px 5px;text-align:center;background:color-mix(in srgb,var(--ink) 7%,transparent);border-radius:4px;box-shadow:0 1px 1px #0003;border:1px solid var(--line)}
    h1,p{text-align:center}h1{margin:48px 0 12px;font-size:clamp(39px,6.3vw,82px);letter-spacing:-.065em;line-height:1.03;text-wrap:balance}
    p{width:90%;margin:0 auto 34px;font-size:clamp(15px,1.8vw,20px);line-height:1.45;letter-spacing:-.02em;color:var(--muted)}
    section{width:min(550px,92%);background:color-mix(in srgb,var(--surface) 92%,transparent);border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);border-radius:18px;box-shadow:0 26px 70px #15040b69,0 2px 8px #10001247;backdrop-filter:blur(32px)}
    label{padding:0 19px;gap:13px;height:64px;border-bottom:1px solid var(--line);color:var(--muted)}
    svg{width:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    input,textarea{background:none;border:0;font:17px var(--font);color:var(--ink);min-width:0;flex:1}
    input::placeholder,textarea::placeholder{color:var(--muted)}input:focus{outline:none}label:focus-within{box-shadow:0 1px var(--accent)}
    .menu,.note{padding:10px;min-height:190px}
    small{display:block;margin:4px 10px 8px;font-size:12px;font-weight:600;color:var(--muted)}
    .menu button{width:100%;height:46px;gap:12px;padding:0 10px;text-align:left}
    .menu button.current,.menu button:hover{background:color-mix(in srgb,var(--ink) 10%,transparent)}
    .menu .current{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 8%,transparent)}
    .menu i{width:26px;height:26px;border-radius:6px;color:white;justify-content:center;background:linear-gradient(130deg,#55b4ff,#4940ee)}
    .menu svg{width:18px}.menu button:nth-of-type(2) i{background:linear-gradient(135deg,#ff9658,#df213d)}.menu button:nth-of-type(3) i{background:linear-gradient(135deg,#3cc99a,#147b66)}
    strong{font-weight:inherit}.menu span,footer{font-size:12px;color:var(--muted)}.menu span{margin-left:auto}
    footer{border-top:1px solid var(--line);height:48px;padding:0 16px;gap:18px}footer b,footer span{gap:6px}footer b{color:var(--ink)}output{margin-right:auto}
    [hidden]{display:none}textarea{display:block;resize:vertical;width:100%;min-height:124px;padding:8px;margin-bottom:10px}
    @media(max-width:520px){header{height:62px}h1{margin-top:44px;font-size:clamp(32px,10.5vw,42px)}p{font-size:16px;max-width:270px}.menu button:not([data-action=focus]) span,footer span,#try kbd{display:none}.light{inset:25% 0 0}label{padding:0 12px;gap:8px}input{font-size:16px}.menu button{font-size:15px}footer{gap:6px}}
    nav,.lengths,.return{display:flex;align-items:center;gap:18px;font-size:14px}
    nav a:hover,.return a:hover{color:var(--accent)}
    .light{inset:0 0 auto;height:724px}
    .extras{width:min(90%,1040px);margin:160px auto 0}
    .extras small{margin:0;color:var(--accent);font:12px monospace;letter-spacing:.09em}
    h2{font-size:clamp(36px,4.5vw,64px);line-height:1;letter-spacing:-.058em;margin:20px 0}
    .extras p{text-align:left;margin:0 0 26px;font-size:17px;max-width:390px;width:auto}
    #focus,#keys{display:grid;grid-template-columns:45% 46%;gap:9%;align-items:center;padding:72px 0}
    .clock{width:min(100%,380px);aspect-ratio:1;border-radius:50%;position:relative;margin:auto;display:grid;place-items:center;text-align:center;background:conic-gradient(var(--accent) var(--progress,100%),var(--line) 0);box-shadow:0 0 88px #f327411a}
    .clock:before,.clock:after{position:absolute;content:"";inset:4px;border-radius:50%;background:repeating-conic-gradient(var(--muted) 0 .5deg,var(--bg) .5deg 6deg);border:14px solid var(--bg)}
    .clock:after{background:var(--bg);inset:30px;border:none}
    .clock div{z-index:1}
    #time{font:600 clamp(52px,6vw,80px) var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.05em}
    #mode{margin-top:10px}
    .lengths{gap:8px}
    .extras button{background:var(--surface);padding:12px 16px;border:1px solid var(--line)}
    .extras button:hover,.extras button[aria-pressed=true]{border-color:var(--accent)}
    .extras button:disabled{cursor:default;opacity:.7}
    #start{margin-top:18px;background:var(--accent);color:var(--on-accent);padding:14px 24px;font-weight:600}
    #wallpapers,#keys,.return{border-top:1px solid var(--line)}
    #wallpapers{padding:72px 0}
    .picker{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
    .picker button{display:block;text-align:left;font-weight:600;padding:9px 9px 15px;box-shadow:0 8px 22px #0001}
    .picker button[aria-pressed=true]:after{content:"✓";color:var(--accent);float:right}
    .picker i{display:block;aspect-ratio:1.7;border-radius:4px;margin-bottom:15px;background:repeating-linear-gradient(155deg,transparent 0 6px,#ffd3c022 7px,transparent 8px),linear-gradient(155deg,#15040b 8%,#730620 39%,#e22336 49%,#ffd9a1 50%,#ff2121 51%,#840016 59%,#130a10 87%)}
    dl{display:grid;grid-template-columns:auto auto;font-size:14px}
    dt,dd{border-bottom:1px solid var(--line);padding:18px 0;margin:0}dd{text-align:right}
    .return{padding-top:28px;justify-content:space-between}
    @media(max-width:720px){nav{display:none}.extras{margin-top:104px}.light{height:638px;top:76px}#focus,#keys{grid-template-columns:100%;gap:28px;padding:42px 0}.clock{width:min(85%,310px)}#wallpapers{padding:44px 0}.picker{gap:7px}.picker button{font-size:12px;padding:5px 5px 9px}.picker i{aspect-ratio:.85;margin-bottom:10px}.extras p{font-size:16px}#keys{gap:0}.lengths button{padding:12px}}
  `,
  js: `const input=document.querySelector('input'), output=document.querySelector('output');
    const menu=document.querySelector('.menu'), note=document.querySelector('.note');
    const actions=[...menu.querySelectorAll('button')];
    let visible=actions, current=0, color=0, timer, minutes=25;
    function select(n) {
      current=visible.length?(n+visible.length)%visible.length:0;
      actions.forEach(b=>b.classList.toggle('current',b===visible[current]));
    }
    function search(){
      const query=input.value.trim().toLowerCase();
      actions.forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(query));
      visible=actions.filter(b=>!b.hidden);
      document.querySelector('#count').textContent=visible.length?'Quick actions':'No matching commands';
      select(0);
    }
    function reset(){
      note.hidden=true;menu.hidden=false;input.disabled=false;input.value='';search();input.focus();
    }
    const lengths=document.querySelectorAll('.lengths button'), start=document.querySelector('#start');
    const display=left=>{
      const value=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      document.querySelector('#time').textContent=value;
      document.querySelector('.clock').style.setProperty('--progress',left/(minutes*60)*100+'%');
      actions[1].querySelector('span').textContent=timer?value:minutes+' min';
    };
    lengths.forEach(b=>b.onclick=()=>{
      minutes=parseInt(b.textContent);
      lengths.forEach(s=>s.setAttribute('aria-pressed',String(s===b)));
      display(minutes*60);
      document.querySelector('#mode').textContent='Ready';
    });
    function focusTimer(button){
      if(timer){
        clearInterval(timer);timer=null;
        start.textContent=button.querySelector('strong').textContent='Start focus timer';
        display(minutes*60);
        document.querySelector('#mode').textContent='Ready';
        output.textContent='Focus timer stopped';
      }else{
        const end=Date.now()+minutes*60000;
        start.textContent=button.querySelector('strong').textContent='Stop focus timer';
        document.querySelector('#mode').textContent='In focus';
        output.textContent='Focus timer started';
        function tick(){
          const left=Math.max(0,Math.ceil((end-Date.now())/1000));
          display(left);
          if(!left){focusTimer(button);output.textContent='Focus session complete';document.querySelector('#mode').textContent='Complete'}
        }
        timer=setInterval(tick,1000);tick();
      }
      lengths.forEach(b=>b.disabled=Boolean(timer));
    }
    start.onclick=()=>focusTimer(actions[1]);
    const wallpapers=[...document.querySelectorAll('.picker button')];
    wallpapers.forEach((b,i)=>b.onclick=()=>{
      color=i;
      wallpapers.forEach(s=>s.setAttribute('aria-pressed',String(s===b)));
      document.querySelector('.light').style.filter='hue-rotate('+[0,245,156][color]+'deg)';
      output.textContent=b.textContent+' wallpaper';
    });
    actions.forEach(button=>button.onclick=()=>{
      reset();select(actions.indexOf(button));
      if(button.dataset.action==='color'){
        wallpapers[(color+1)%3].click();
      }else if(button.dataset.action==='focus')focusTimer(button);
      else {menu.hidden=true;note.hidden=false;input.disabled=true;document.querySelector('textarea').focus();output.textContent='Note clears on reload'}
    });
    document.querySelector('#try').onclick=reset;
    document.querySelector('#back').onclick=reset;
    input.oninput=search;
    document.onkeydown=e=>{
      if(e.key==='Escape'||(e.key==='/'&&!e.target.matches('input,textarea'))){e.preventDefault();reset()}
      else if(e.target===input){
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(current+(e.key==='ArrowDown'?1:-1))}
        if(e.key==='Enter')visible[current]?.click();
      }
    };`,
};

const framer: WebsiteDesign = {
  slug: "framer", brand: "Framer", category: "Design tools", example: "Formplay",
  summary: "Large, tightly set type above a live design canvas with a sculptural poster and a compact inspector.",
  light: ["#f6f6f8", "#ffffff", "#151516", "#595961", "#dcdce2", "#005bdc", "#ffffff"],
  dark: ["#070708", "#19191c", "#fafafa", "#ababaf", "#353538", "#0869e8", "#ffffff"],
  font: sans, display: sans, weight: 600, radius: 9,
  rules: [
    "Pair a bold 44 to 88px headline with a small blue action. Align their baselines inside a 1120px rail.",
    "Build the editor with three surfaces. Place the slim toolbar over a dotted workspace and a 210px inspector.",
    "Anchor the artwork in a landscape frame and set the editable title in container units so it scales with the poster.",
    "Use repeated elliptical strokes to create depth. Reserve saturated gradients for the design itself.",
    "Identify the active swatch with a double outline and give each named palette a distinct hue.",
    "Stack the inspector below the artwork at 720px. Keep Preview in the toolbar so it stays reachable in either mode.",
    "Carry the live palette, rotation and title into two scale proofs, a square record sleeve and a wide admission ticket with a perforated stub.",
    "Offer three named starting points as oversized color studies. Selecting one loads every setting back into the main canvas.",
  ],
  body: `<header><b><svg width="23" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M1 1H23L16 8H1ZM1 10H17L10 17H1ZM1 19H8L1 24Z"/></svg>Formplay</b><nav><a href="#identity">Applications</a><a href="#presets">Presets</a></nav><button id="reset">Reset design</button></header>
    <main>
      <div class="intro"><h1>Design in public.</h1><button class="blue" id="edit">Edit this poster ↘</button></div>
      <section aria-label="Poster editor">
        <div class="tools"><i></i>Festival poster <span>/</span> <span>Cover</span><button id="preview" aria-pressed="false">▷ &nbsp; Preview</button></div>
        <div class="workspace">
          <div class="canvas">
            <article>
              <div class="ribbon" aria-hidden="true"></div>
              <small>Festival of sound &amp; light</small>
              <h2>Signal</h2>
              <footer>SEPT 12–14 <span>HALL 05</span></footer>
            </article>
          </div>
          <aside>
            <h3>Design</h3>
            <label for="title">Title</label>
            <input id="title" maxlength="10" value="Signal" autocomplete="off">
            <fieldset><legend>Palette</legend>
              <button aria-label="Ultraviolet" aria-pressed="true"></button>
              <button aria-label="Solar" aria-pressed="false"></button>
              <button aria-label="Lagoon" aria-pressed="false"></button>
            </fieldset>
            <label for="angle">Rotation <output for="angle">0°</output></label>
            <input type="range" id="angle" min="-90" max="90" value="0">
          </aside>
        </div>
      </section>
      <div id="identity">
        <h3>One poster, two more formats.</h3>
        <p>Change the poster above to see the artwork on a record sleeve and a festival pass.</p>
        <div class="proofs">
          <div>
            <div class="record">
              <div class="vinyl"></div>
              <div class="sleeve"><div class="ribbon" aria-hidden="true"></div><small>ORIGINAL RECORDINGS</small><b class="word">Signal</b><i>VOL. 01</i></div>
            </div>
            <div class="meta">Record sleeve <span>1:1</span></div>
          </div>
          <div>
            <div class="admit">
              <div class="ticket"><div class="ribbon" aria-hidden="true"></div><small>HALL 05 &nbsp; / &nbsp; ADMIT ONE</small><b class="word">Signal</b><i>SEPT 12–14</i><div class="stub">PASS 024</div></div>
            </div>
            <div class="meta">Festival pass <span>2:1</span></div>
          </div>
        </div>
      </div>
      <div id="presets">
        <h3>Explore a new direction.</h3>
        <p>Choose a starting point to replace the title, color and rotation in the editor.</p>
        ${[["Signal","Ultraviolet","0"],["Orbit","Solar","60"],["Echo","Lagoon","-55"]].map(([name,tone,rotation],i)=>`<button class="preset" data-angle="${rotation}">
          <i style="filter:hue-rotate(${[0,115,-90][i]}deg);--turn:${rotation}deg"></i>
          <b>${name}</b><span>${tone} &nbsp; / &nbsp; ${rotation}°</span><em>Load preset ↗</em>
        </button>`).join("")}
      </div>
      <div class="end"><b>Formplay</b><button class="blue" id="return">Edit your poster ↑</button></div>
    </main>`,
  css: `
    header,main{width:min(91%,1120px);margin:auto}
    header,header b,.intro,.tools,footer{display:flex;align-items:center}
    header,.intro,footer{justify-content:space-between}header{height:74px}
    header b{font-size:22px;gap:8px;letter-spacing:-.05em}
    button,input{background:var(--bg);border:1px solid var(--line);font-size:13px;color:inherit;border-radius:var(--radius);padding:10px 14px}
    button:hover{border-color:var(--muted)}
    .intro{margin:48px 0 38px;align-items:flex-end;gap:18px}
    h1{font-size:clamp(44px,7.45vw,88px);letter-spacing:-.063em;line-height:.98}
    .blue{background:var(--accent);color:var(--on-accent);font-size:16px;font-weight:600;padding:14px 19px;border:0}
    .blue:hover{filter:brightness(1.12)}
    section{background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden;margin-bottom:45px}
    .tools{font-size:13px;font-weight:500;gap:10px;height:55px;padding:0 14px 0 20px;border-bottom:1px solid var(--line)}
    .tools i{width:14px;height:14px;border-radius:4px;background:linear-gradient(135deg,#fb70da,#5046ff)}
    .tools span{color:var(--muted)}
    #preview{margin-left:auto;padding:7px 11px;font-weight:500}
    .workspace{display:grid;grid-template-columns:minmax(0,1fr) 210px}
    .canvas{padding:32px max(5%,16px);background:radial-gradient(var(--line) 1px,transparent 1px) center/14px 14px var(--bg);display:grid;align-items:center}
    article{container-type:inline-size;isolation:isolate;position:relative;aspect-ratio:2.1;background:#170937;overflow:hidden;color:white;box-shadow:0 8px 18px #0004}
    .ribbon{position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 20% 105%,#c03eff,transparent 59%),linear-gradient(140deg,#361a98,#200c61 66%,#6429ff);overflow:hidden}
    .ribbon i{position:absolute;top:-13%;left:43%;width:45%;height:120%;border-radius:50%;transform:rotate(calc(var(--angle,0deg) + var(--i)*4deg)) translateX(32%);background:linear-gradient(135deg,#141225 10%,#3715a1 37%,#865dff 54%,#ffbcf1 66%,#4746eb 72%,#1a156c 74%,#8bd4ff 94%);box-shadow:inset 1px 1px 1px #fff7,0 -2px 14px #26034357}
    article small,footer,h2{position:absolute;left:6%;letter-spacing:-.025em}
    article small{top:11%;font-size:max(10px,2.1cqw)}footer{bottom:10%;right:6%;font:max(9px,1.6cqw) monospace;letter-spacing:.06em}
    h2{top:50%;white-space:nowrap;transform:translateY(-50%);font-size:19cqw;letter-spacing:-.065em;line-height:1}
    aside{padding:22px 18px;border-left:1px solid var(--line)}
    h3{font-size:14px}label,legend{font-size:13px;color:var(--muted);display:block;margin:0 0 10px;padding:0}
    input{width:100%;margin:0;font:14px var(--font);accent-color:var(--accent)}
    label,fieldset{margin-top:25px}fieldset{border:0;padding:0;margin-inline:0}
    fieldset button{width:28px;height:28px;padding:0;margin:3px 7px 0 3px;border-radius:50%;background:linear-gradient(135deg,#ff9edc,#4616fa);border:none}
    fieldset button:nth-of-type(2){filter:hue-rotate(115deg)}fieldset button:nth-of-type(3){filter:hue-rotate(-90deg)}
    fieldset button[aria-pressed=true]{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--ink)}
    fieldset button:hover{transform:scale(1.1)}fieldset button:focus-visible{outline-offset:6px}
    output{float:right;color:var(--ink)}#angle{padding:0}
    .full .workspace{display:block}.full aside{display:none}.full .canvas{padding:0}
    nav{display:flex;gap:22px;color:var(--muted);font-size:14px}
    nav a:hover{color:var(--ink)}
    #identity,#presets{padding:56px 0 76px}
    #identity h3,#presets h3{font-size:clamp(36px,5.2vw,68px);line-height:1.02;letter-spacing:-.06em}
    p{font-size:18px;line-height:1.5;max-width:520px;color:var(--muted);margin:16px 0 38px}
    .proofs{display:grid;grid-template-columns:1fr 1fr;gap:20px}
    .record,.admit{height:clamp(300px,39vw,480px);background:linear-gradient(130deg,#b3b5bd,#f2f1f3 48%,#c7c7d3);border-radius:16px;display:grid;place-items:center;position:relative;overflow:hidden}
    .admit{background:radial-gradient(ellipse at 60% 14%,#414148,#1b1a20 70%)}
    .vinyl,.sleeve,.ticket{position:absolute;aspect-ratio:1;width:56%;box-shadow:0 18px 35px #1113,0 3px 6px #0004}
    .vinyl{border-radius:50%;right:10%;background:radial-gradient(circle,#86878a 1%,#100e14 1.5% 17%,transparent 17.5%),repeating-radial-gradient(#0006 0 1px,transparent 1px 3px),conic-gradient(#0b0b0d,#52525e 17%,#050506 29%,#27262e 43%,#050507 56%,#6e6d77 65%,#111115 83%,#0b0b0d)}
    .sleeve,.ticket{isolation:isolate;transform:rotate(-7deg);color:white;container-type:inline-size}
    .sleeve{left:12%}.ticket{width:81%;aspect-ratio:2;transform:rotate(12deg);box-shadow:0 24px 32px #0009}
    .sleeve small,.ticket small,.sleeve i,.ticket i,.word{position:absolute;left:7%;font:3cqw monospace}
    .sleeve small,.ticket small{top:10%}.sleeve i,.ticket i{bottom:10%}
    .word{top:50%;transform:translateY(-50%);font:600 20cqw/1 var(--display);letter-spacing:-.065em}
    .stub{background:#f8f7fa;color:#212124;position:absolute;right:0;top:0;height:100%;width:20%;border-left:2px dashed #16151d66;display:grid;place-items:center;writing-mode:vertical-rl;font:3cqw monospace}
    .stub:after{content:"";background:repeating-linear-gradient(#101013 0 2px,transparent 2px 4px,#101013 4px 5px,transparent 5px 7px);width:6cqw;height:76%;margin-right:2cqw}
    .meta,.end{display:flex;align-items:center;justify-content:space-between;gap:14px}
    .meta{font-size:15px;margin-top:16px}.meta span,.preset span{font:13px monospace;color:var(--muted)}
    #presets,.end{border-top:1px solid var(--line)}
    .preset{display:grid;align-items:center;grid-template-columns:22% 1fr 27% auto;text-align:left;gap:4%;border:none;border-top:1px solid var(--line);border-radius:0;width:100%;padding:18px 0}
    .preset:hover{background:var(--surface)}.preset b{font-size:clamp(24px,3.4vw,42px);letter-spacing:-.05em}
    .preset i{aspect-ratio:2;border-radius:8px;background:repeating-radial-gradient(ellipse 52% 112% at 70% 30%,transparent 0 5%,#d0aafeaa 7%,#4029f7 13%,#5c14ca33 23%),conic-gradient(from var(--turn),#491572,#9e72ff,#ce8aff,#24036e,#491572)}
    .preset em{font-style:normal;font-size:15px}
    .end{padding:42px 0}.end b{font-size:24px;letter-spacing:-.05em}
    @media(max-width:720px){nav{display:none}#identity,#presets{padding:30px 0 46px}.proofs{grid-template-columns:100%;gap:28px}.admit,.record{height:76vw}.preset{grid-template-columns:24% auto 18px;row-gap:5px}.preset i{grid-row:span 2;aspect-ratio:1.3}.preset em{grid-area:1/3/3/4;font-size:0}.preset em:after{content:"↗";font-size:20px}.preset span{font-size:11px}.end b{font-size:20px}p{font-size:16px}}
    @media(max-width:720px){.intro{align-items:flex-start;flex-direction:column;margin:24px 0}h1{font-size:11vw}.blue{padding:12px 15px;font-size:14px}.tools span{display:none}.workspace{display:block}.canvas{padding:22px 12px}aside{border:0;border-top:1px solid var(--line);padding:18px}label,fieldset{margin-top:18px}#title{font-size:16px}.tools{padding:0 10px;gap:6px}}
  `,
  js: `const ribbon=document.querySelector('.ribbon'), title=document.querySelector('#title'), angle=document.querySelector('#angle');
    const preview=document.querySelector('#preview'), swatches=[...document.querySelectorAll('fieldset button')];
    for(let i=0;i<68;i++){
      const petal=document.createElement('i');
      petal.style.setProperty('--i',i);
      ribbon.appendChild(petal);
    }
    const proofs=[...document.querySelectorAll('.sleeve .ribbon,.ticket .ribbon')];
    proofs.forEach(root=>{root.innerHTML=ribbon.innerHTML});
    title.oninput=()=>{
      document.querySelectorAll('.word').forEach((el,i)=>{
        el.textContent=title.value;
        el.style.fontSize='18cqw';
        const target=el.parentElement.clientWidth*(i ? .68 : .85);
        if(el.scrollWidth>target)el.style.fontSize=18*target/el.scrollWidth+'cqw';
      });
      const heading=document.querySelector('h2');
      heading.textContent=title.value;
      heading.style.fontSize='19cqw';
      if(heading.scrollWidth>heading.parentElement.clientWidth*.88){
        heading.style.fontSize=19*heading.parentElement.clientWidth*.88/heading.scrollWidth+'cqw';
      }
    };
    angle.oninput=()=>{
      document.querySelector('output').textContent=angle.value+'°';
      document.querySelector('main').style.setProperty('--angle',angle.value+'deg');
    };
    swatches.forEach((b,n)=>b.onclick=()=>{
      swatches.forEach(s=>s.setAttribute('aria-pressed',String(s===b)));
      ribbon.style.filter='hue-rotate('+[0,115,-90][n]+'deg)';
      proofs.forEach(root=>root.style.filter=ribbon.style.filter);
    });
    function expand(full){
      document.querySelector('section').classList.toggle('full',full);
      preview.setAttribute('aria-pressed',String(full));preview.textContent=full?'Back to editor':'▷  Preview';
    }
    preview.onclick=()=>expand(preview.getAttribute('aria-pressed')!=='true');
    document.querySelector('#edit').onclick=()=>{expand(false);title.focus();title.select()};
    document.querySelector('#return').onclick=()=>document.querySelector('#edit').click();
    document.querySelectorAll('.preset').forEach((b,i)=>b.onclick=()=>{
      expand(false);
      title.value=b.querySelector('b').textContent;angle.value=b.dataset.angle;
      title.oninput();angle.oninput();swatches[i].click();
      document.querySelector('section').scrollIntoView({block:'center'});
      title.focus({preventScroll:true});
    });
    title.oninput();
    document.querySelector('#reset').onclick=()=>{
      expand(false);title.value='Signal';angle.value='0';title.oninput();angle.oninput();swatches[0].click();
      document.querySelector('section').scrollIntoView({block:'center'});
    };`,
};

const letter = `<svg viewBox="0 0 480 420" aria-hidden="true">
  <defs>
    <linearGradient id="edge" x2="1" y2=".3"><stop stop-color="#353638"/><stop offset=".25" stop-color="#dadde0"/><stop offset=".53" stop-color="#3a3b3e"/><stop offset=".78" stop-color="#d8dadd"/><stop offset="1" stop-color="#29292b"/></linearGradient>
    <linearGradient id="metal" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".32" stop-color="#abaeb1"/><stop offset=".56" stop-color="#f6f7f9"/><stop offset="1" stop-color="#85888f"/></linearGradient>
    <linearGradient id="glass" x2=".85" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".57" stop-color="#141417" stop-opacity=".5"/><stop offset="1" stop-color="#555558" stop-opacity=".95"/></linearGradient>
    <g id="tile" stroke-linejoin="round">
      <path d="M39 136L208 229Q218 235 228 229L441 113V126Q441 131 433 135L228 246Q218 251 208 246L47 158Q39 154 39 149Z" fill="url(#edge)" stroke="#e3e4e6"/>
      <path d="M45 129L253 17Q262 12 271 17L436 106Q446 112 435 118L228 230Q218 235 207 229L45 141Q33 135 45 129Z" stroke="#ebebed" stroke-width="2"/>
      <path d="M218 233V248" stroke="#fff" stroke-opacity=".6" />
    </g>
  </defs>
  <g stroke="currentColor" stroke-opacity=".16" fill="none"><path d="M0 278L256 416M0 225L354 416M124 417L480 225M223 416L480 277M0 170L310 3M480 156L202 6" stroke-dasharray="2 4"/></g>
  <use href="#tile" y="148" fill="url(#glass)"/><use href="#tile" y="101" fill="url(#glass)"/><use href="#tile" y="54" fill="url(#glass)"/>
  <use href="#tile" fill="url(#metal)"/>
  <g stroke-linejoin="round"><path d="M51 138L252 142Q270 142 271 132L269 21L435 111L220 226Z" fill="#787a8066"/>
    <path d="M46 140L255 135Q263 135 263 129V16M208 137L209 230M262 113L438 111" fill="none" stroke="#55555d" stroke-width="3"/>
    <path d="M54 142L255 138Q267 138 267 129V18M212 138V231M269 116L436 114" stroke="#fff" fill="none"/>
  </g>
</svg>`;

const resend: WebsiteDesign = {
  slug: "resend", brand: "Resend", category: "Developer tools", example: "Mailform",
  summary: "A serif headline and metallic envelope sit above a monochrome email API playground.",
  light: ["#ffffff", "#f7f7f7", "#111113", "#59595f", "#e0e0e2", "#121214", "#ffffff"],
  dark: ["#050506", "#101011", "#fafafa", "#adadb1", "#2b2b2d", "#fafafa", "#111113"],
  font: sans, display: 'Georgia, "Times New Roman", serif', weight: 400, radius: 8,
  rules: [
    "Cap the page at 1024px. Use a thin header divider and a 54% text column beside an isometric illustration.",
    "Set the two-line serif title at 64 to 100px with 0.95 line height and slight negative tracking.",
    "Shade the envelope with reflective grey bands. Repeat its outline in translucent layers along one vertical axis.",
    "Pair an inverted primary button with an unboxed secondary action. Keep status messages near the preview.",
    "Keep the sample code at 14px in a monospace face. Use a bottom rule to identify the selected language.",
    "Below 660px, place the illustration after the introduction and wrap sample code inside its frame.",
    "Arrange the subject and body fields opposite a typeset letter on a fine dot grid. Keep each field, the live proof and every language sample in sync.",
    "Use ruled disclosure rows for the field reference and echo the metallic envelope in the closing postal mark.",
  ],
  body: `<header id="top"><b><svg viewBox="0 0 30 28" aria-hidden="true"><path fill="currentColor" d="M0 3H30L15 15ZM0 7L15 19L30 7V25H0Z"/></svg>Mailform</b><a href="#sample">Code samples ↓</a><a href="#write">Editor ↓</a><a href="#reference">Fields ↓</a></header>
    <main>
      <section>
        <div><h1>Mail from<br>your code.</h1>
        <p>Write a welcome email in your favorite language. Preview it here without sending anything.</p>
        <button id="run">Preview email →</button><button id="next">Change sample</button></div>
        ${letter}
      </section>
      <article id="sample" aria-label="Local email preview">
        <nav aria-label="Language"><button aria-pressed="true">Node.js</button><button aria-pressed="false">Python</button><button aria-pressed="false">Ruby</button><span>Local demo</span></nav>
        <pre><code></code></pre>
        <div id="message" role="status" hidden><small>To &nbsp; sam@example.test · Preview only</small><h2></h2><p></p></div>
      </article>
      <section id="write">
        <div>
          <small>01 &nbsp; / &nbsp; COMPOSE</small>
          <h2>Try your own words.</h2>
          <p>See your edits in the letter and all three code samples. They stay on this page until you reload.</p>
          <label for="subject">Subject</label>
          <input id="subject" maxlength="64" autocomplete="off">
          <label for="copy">Message <span id="remaining"></span></label>
          <textarea rows="4" maxlength="220" id="copy"></textarea>
          <a href="#sample" id="inspect">See updated code ↑</a>
        </div>
        <div class="paper">
          <div class="sheet">
            <div class="stamp"><svg viewBox="0 0 62 72" aria-hidden="true">
              <circle cx="31" cy="24" r="14" fill="#ececec"/>
              ${Array.from({length:9},(_,i)=>`<path d="M0 ${34+i*4} Q18 ${12+i*4} 32 ${34+i*4} T62 ${34+i*4}" stroke="white" stroke-width="2" fill="none"/>`).join("")}
            </svg></div>
            <b>Mailform</b><small>To sam@example.test</small>
            <h3 id="letter-heading"></h3><div id="letter-copy"></div>
            <div class="postmark">LOCAL PROOF &nbsp; / &nbsp; 01</div>
          </div>
        </div>
      </section>
      <section id="reference">
        <div><small>02 &nbsp; / &nbsp; REFERENCE</small><h2>Inside a message.</h2></div>
        <div>
          <details open><summary>to <span>String</span></summary><p>The recipient address is fixed to sam@example.test in this example. The preview makes no network requests.</p></details>
          <details><summary>subject <span>String</span></summary><p>The first line in the inbox. This editor allows up to 64 characters so you can practice writing a short subject.</p></details>
          <details><summary>body <span>String</span></summary><p>Plain text for the letter. Line breaks and quotes are escaped in the sample code, and text stays editable in the composer.</p></details>
        </div>
      </section>
      <footer>
        <svg viewBox="0 0 180 62" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="36" cy="31" r="29"/><circle cx="36" cy="31" r="24"/>
          <path d="M21 21H51V41H21ZM21 21L36 33L51 21"/>
          ${Array.from({length:6},(_,i)=>`<path d="M55 ${18+i*6}q15 -10 30 0t30 0t30 0t30 0"/>`).join("")}
        </svg>
        <a href="#top">Mailform &nbsp; / &nbsp; Back to top ↑</a>
      </footer>
    </main>`,
  css: `
    header,main{width:min(88%,1024px);margin:auto}
    header,header b,nav{display:flex;align-items:center}
    header{justify-content:space-between;border-bottom:1px solid var(--line);height:76px}
    header b{font-size:23px;letter-spacing:-.055em;gap:8px}
    header svg{width:25px}header a{color:var(--muted);font-size:14px}
    section{display:grid;grid-template-columns:54% 46%;align-items:center;padding:46px 0}
    section svg{display:block;width:100%;margin:auto}
    h1{font-size:clamp(64px,8.6vw,100px);line-height:.95;letter-spacing:-.06em}
    p{font-size:clamp(16px,1.7vw,19px);letter-spacing:-.015em;line-height:1.5;color:var(--muted);max-width:390px;margin:21px 0 24px}
    button{background:none;border:0;color:var(--ink);font-size:14px;padding:12px 0}
    #run{background:var(--accent);color:var(--on-accent);border-radius:var(--radius);padding:13px 18px;font-weight:500;margin-right:22px}
    button:hover,a:hover{opacity:.76}
    article{background:var(--surface);border:1px solid var(--line);border-radius:14px;margin-bottom:44px}
    nav{border-bottom:1px solid var(--line);gap:24px;padding:0 25px}
    nav button,nav span,small{color:var(--muted);font-size:13px}
    nav button{border-bottom:2px solid transparent;padding:16px 0}
    nav button[aria-pressed=true]{color:var(--ink);border-color:var(--accent)}
    nav span{margin-left:auto}
    pre,#message{padding:23px 25px;margin:0;min-height:168px}
    pre{white-space:pre-wrap;overflow-wrap:anywhere}
    code{font:14px/1.65 ui-monospace,monospace}
    h2{font-size:30px;letter-spacing:-.04em;margin-top:18px}
    #message p{margin:6px 0;font-size:16px}
    header b{margin-right:auto}header a+a{margin-left:24px}
    #write,#reference,footer{border-top:1px solid var(--line);padding:76px 0}
    #write,#reference{grid-template-columns:42% 50%;gap:8%}
    section h2{font-size:clamp(44px,5.2vw,66px);line-height:.99;letter-spacing:-.055em}
    section small,.postmark{font:12px monospace;letter-spacing:.04em}
    label{display:flex;justify-content:space-between;font-size:14px;margin:20px 0 8px}
    #remaining{color:var(--muted);font:12px monospace}
    input,textarea{border:1px solid var(--line);background:var(--surface);color:inherit;width:100%;font:16px/1.5 var(--font);padding:12px;border-radius:8px;display:block}
    textarea{resize:vertical}
    #inspect{display:inline-block;margin-top:22px;padding:14px 18px;background:var(--accent);color:var(--on-accent);border-radius:8px;font-size:14px}
    .paper{display:grid;align-items:center;padding:9%;background:radial-gradient(var(--line) 1px,transparent 1px) center/10px 10px var(--surface);border:1px solid var(--line);border-radius:18px;align-self:stretch}
    .sheet{position:relative;background:#fffffd;color:#18181a;border:1px solid #d9d9da;padding:10% 8%;box-shadow:0 12px 20px #0002;transform:rotate(-3deg);min-height:370px}
    .sheet b{font-size:20px;letter-spacing:-.06em}
    .sheet small{display:block;margin-top:8px;font-size:11px;color:#646469;letter-spacing:0}
    .stamp{position:absolute;right:8%;top:22px;width:52px;padding:3px;border:2px dotted #a4a4a5;transform:rotate(8deg)}
    .stamp svg{background:linear-gradient(140deg,#111,#909090)}
    #letter-heading{font:36px/1.06 var(--display);letter-spacing:-.04em;margin:66px 0 16px}
    #letter-copy{font-size:15px;line-height:1.5;color:#48484b;min-height:76px}
    #letter-heading,#letter-copy,#message{overflow-wrap:anywhere;white-space:pre-wrap}
    .postmark{margin-top:30px;padding-top:16px;border-top:1px solid #d9d9da;font-size:11px}
    #reference{align-items:start}
    details{border-bottom:1px solid var(--line)}
    summary{display:flex;align-items:center;gap:20px;list-style:none;padding:20px 0;font:17px monospace;cursor:pointer}
    summary:hover{color:var(--muted)}summary::-webkit-details-marker{display:none}
    summary span{margin-left:auto;font-size:13px;color:var(--muted)}
    summary:after{content:"+"}details[open] summary:after{content:"−"}
    details p{margin:0 0 26px;font-size:16px;max-width:unset}
    footer{display:flex;justify-content:space-between;align-items:center;padding:48px 0;gap:20px;font-size:14px}
    footer svg{width:30%;max-width:145px;color:var(--muted)}
    @media(max-width:780px){header a+a{margin-left:16px}#write,#reference{display:grid;grid-template-columns:100%;gap:36px;padding:48px 0}#reference h2{margin:12px 0 0}.paper{padding:8%}.sheet{padding:32px 18px}.stamp{width:36px;right:6%}#letter-heading{font-size:29px;margin-top:44px}#write .stamp svg{margin:0}header a:last-child{display:none}#write .sheet small{font-size:10px}}
    @media(max-width:375px){header a+a{display:none}#next{font-size:12px}.stamp{top:18px}}
    @media(max-width:660px){section{display:block;padding:36px 0 18px}section svg{max-width:300px;margin-top:22px}header{height:65px}header a{font-size:12px}header b{font-size:20px}nav{padding:0 16px;gap:18px}nav span{display:none}pre,#message{padding:18px 16px}code{font-size:13px}#run{margin-right:15px;padding:12px 14px}}
  `,
  js: `const examples=[
      ['Welcome to the studio','Your first sketchbook is ready.'],
      ['Thanks for joining the workshop','Your seat in the Saturday class is reserved.'],
      ['Welcome to the reading room','Your first book club pick is available.']
    ];
    const languages=[...document.querySelectorAll('nav button')];
    const preview=document.querySelector('#message'), code=document.querySelector('code'), run=document.querySelector('#run');
    let language=0, sample=0;
    const fields=[document.querySelector('#subject'),document.querySelector('#copy')];
    function load(){
      fields.forEach((field,i)=>field.value=examples[sample][i]);
    }
    fields.forEach(field=>field.oninput=()=>render(!preview.hidden));
    load();
    function render(show) {
      const [subject,body]=fields.map(field=>field.value);
      document.querySelector('#remaining').textContent=body.length+' / 220';
      document.querySelector('#letter-heading').textContent=subject||'No subject';
      document.querySelector('#letter-copy').textContent=body;
      const start=['const mail = new Message({','mail = Message(','mail = Message.new('][language];
      const end=language===0?'})':')';
      const pairs=['to','subject','body'].map((field,i)=>'  '+field+(language===1?'=':': ')+JSON.stringify(['sam@example.test',subject,body][i]));
      code.textContent=start+'\\n'+pairs.join(',\\n')+'\\n'+end;
      preview.querySelector('h2').textContent=subject;
      preview.querySelector('p').textContent=body;
      preview.hidden=!show;code.parentElement.hidden=show;
      run.textContent=show?'View code →':'Preview email →';
      languages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===language)));
    }
    languages.forEach((b,i)=>b.onclick=()=>{language=i;render(false)});
    run.onclick=()=>{render(preview.hidden);document.querySelector('#sample').scrollIntoView({block:'nearest'})};
    document.querySelector('#next').onclick=()=>{sample=(sample+1)%examples.length;load();render(!preview.hidden);document.querySelector('#sample').scrollIntoView({block:'nearest'})};
    document.querySelectorAll('a[href="#sample"]').forEach(a=>a.onclick=()=>render(false));
    render(false);`,
};

export const tools: WebsiteDesign[] = [cursor, raycast, framer, resend];
