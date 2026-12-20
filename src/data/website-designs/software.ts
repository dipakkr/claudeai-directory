import type { WebsiteDesign } from "./types";

const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const system = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const software: WebsiteDesign[] = [
  {
    slug: "stripe",
    brand: "Stripe",
    category: "Fintech",
    summary: "A diagonal spectrum, oversized type and overlapping payment screens.",
    example: "Currentpay",
    light: ["#f7faff", "#ffffff", "#102846", "#425875", "#d9e4f1", "#4833bf", "#ffffff"],
    dark: ["#07132a", "#102341", "#f4f8ff", "#b5c9e3", "#304361", "#b8afff", "#171238"],
    font: sans, display: sans, weight: 750, radius: 14,
    rules: [
      "Cut a saturated mesh gradient at an angle behind the opening headline.",
      "Use tightly tracked navy headlines and sentence case for product actions.",
      "Offset the checkout panel against a larger ledger to communicate the payment flow.",
      "Align monetary amounts on a tabular baseline and use a smaller currency label.",
      "Switch to a single reading column on small screens while retaining the layered screens.",
      "Align a 76px header and two equal columns inside a maximum width of 1120px. Use a 54–101px headline at 0.99 line height.",
      "At 820px and below, stack content with a 34px gap. Keep checkout feedback next to the sample payment action.",
      "Give each product selector a one-line outcome. Use a slim accent edge for the active state, paired with a preview of the same order through checkout, invoice and payout.",
      "Reuse the same amounts, product and payment state throughout. Align the totals on right edges and label pretend transactions and sample exchange rates.",
      "Follow the pale product section with a navy field. Echo the opening diagonal at the divider and build the globe from radial color, meridians and fine dotted texture.",
    ],
    body: `<div class="spectrum"></div>
    <header id="home"><b class="word"><i></i>Currentpay</b><nav><a href="#products">Products</a><button data-go="1">Invoices</button><a href="#markets">Currencies</a></nav><button class="pill" data-start>Try a payment ↗</button></header>
    <main>
      <section class="lead"><h1>Get paid.<br>Stay in flow.</h1><p>Send an invoice, take a payment and track every payout from one place.</p>
        <div class="actions"><button class="pill" data-start>Try checkout →</button><a href="#products">See products ↓</a></div>
      </section>
      <section class="stage" aria-label="Interactive payment preview">
        <div class="ledger">
          <div class="bar"><i></i><strong>Aster Studio</strong><small>Overview</small></div>
          <div class="between"><b>Payments</b><small>Last 7 days</small></div>
          <div class="total" aria-live="polite">$8,540.00 <small>USD</small></div>
          <svg viewBox="0 0 330 112" aria-hidden="true">
            <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#7066ff" stop-opacity=".32"/><stop offset="1" stop-color="#7066ff" stop-opacity="0"/></linearGradient></defs>
            <path d="M0 24H330M0 56H330M0 88H330" stroke="var(--line)" fill="none"/>
            <path d="M0 94L20 87 38 89 62 66 78 71 104 44 130 60 154 41 174 52 199 25 218 38 246 32 264 46 287 24 300 29 326 7V112H0Z" fill="url(#fill)"/>
            <path d="M0 94L20 87 38 89 62 66 78 71 104 44 130 60 154 41 174 52 199 25 218 38 246 32 264 46 287 24 300 29 326 7" stroke="#7263ff" fill="none" stroke-width="3"/><circle cx="326" cy="7" r="4" fill="#7263ff"/>
          </svg>
          <div class="between"><small>Mon</small><small>Wed</small><small>Fri</small><small>Sun</small></div>
          <div class="between transfer"><span>Next payout</span><b id="payout">$2,940.00</b></div>
        </div>
        <div class="receipt"><div class="sample"><i></i>Sample checkout</div><div class="print"><span>arc</span></div><b>Aster print · 01</b><p>Edition of 40</p><button id="pay">Pay $48.00</button><small id="note" aria-live="polite">Demo only · No charge</small></div>
      </section>
    </main>

    <section class="flow" id="products"><div class="split">
      <div><div class="eyebrow">Products</div><h2>One sale, from link to ledger.</h2>
        <div class="switch" role="group" aria-label="Product preview">
          <button data-go="0" aria-pressed="true">Payment links<span>Share a checkout for a limited print.</span></button>
          <button data-go="1" aria-pressed="false">Invoices<span>Give your buyer an itemized record.</span></button>
          <button data-go="2" aria-pressed="false">Payouts<span>See your next transfer change after a sale.</span></button>
        </div>
      </div>
      <div class="billing"><article aria-live="polite">
        <div class="between"><b class="studio">Aster<span>✳</span></b><span id="orderState">Awaiting payment</span></div>
        <h3 id="orderTitle">Payment link</h3><small id="ref">currentpay / aster / arc-01</small>
        <div class="purchase"><div class="print"><span>arc</span></div><div><b>Aster print · 01</b><small>1 × Art print</small></div><b>$48.00</b></div>
        <div class="between"><span id="label">Amount due</span><b id="amount">$48.00</b></div>
        <button id="purchase">Try sample payment →</button>
      </article></div>
    </div></section>
    <section class="world" id="markets"><div class="split">
      <div><div class="eyebrow">Local currencies</div><h2>One print.<br>Three storefronts.</h2>
      <p>See what the same $48 print costs a buyer in another currency.</p>
      <div class="markets" role="group" aria-label="Buyer currency"><button aria-pressed="true">EUR</button><button aria-pressed="false">GBP</button><button aria-pressed="false">JPY</button></div>
      <small>Sample rates for this checkout</small></div>
      <div class="globe">
        <svg viewBox="0 0 500 390" aria-hidden="true">
          <defs><radialGradient id="earth" cx=".23" cy=".13" r=".96"><stop stop-color="#39cced"/><stop offset=".43" stop-color="#494ae7"/><stop offset=".91" stop-color="#0a2245"/></radialGradient>
          <pattern id="pixel" width="6" height="6" patternUnits="userSpaceOnUse"><circle r=".9" cx="2" cy="2" fill="#d8eeff" opacity=".4"/></pattern></defs>
          <g transform="translate(250 195) rotate(28)"><circle r="170" fill="url(#earth)"/><circle r="170" fill="url(#pixel)"/>
          <g fill="none" stroke="#96e5ff" stroke-opacity=".33"><ellipse rx="130" ry="170"/><ellipse rx="66" ry="170"/><ellipse rx="170" ry="52"/><ellipse rx="170" ry="124"/></g></g>
          <path d="M58 234Q182 -48 389 99M96 125Q329 -8 441 219" fill="none" stroke="#80ffff" stroke-width="2"/>
          <g fill="#baffff"><circle cx="58" cy="234" r="5"/><circle cx="389" cy="99" r="5"/><circle cx="96" cy="125" r="5"/><circle cx="441" cy="219" r="5"/></g>
        </svg>
        <output><span>Buyer pays</span><b>€44.16</b><span>1 USD = 0.92 EUR</span></output>
      </div></div></section>
    <footer><div class="word"><i></i>Currentpay</div><div><a href="#products">Products</a><button data-start>Try checkout ↗</button><a href="#home">Top ↑</a></div></footer>`,
    css: `
    body{overflow-x:hidden;min-height:100vh;position:relative;isolation:isolate}
    .spectrum{position:absolute;z-index:-1;inset:0 0 auto;height:465px;clip-path:polygon(0 0,100% 0,100% 54%,0 20%);background:radial-gradient(ellipse at 89% -8%,#ffd669 4%,transparent 38%),radial-gradient(ellipse at 58% 13%,#fc84ab 4%,transparent 44%),radial-gradient(ellipse at 7% 8%,#68e6f3,transparent 46%),linear-gradient(112deg,#708bff,#a667ff 44%,#ff8256 80%)}
    header,main,footer{width:min(88%,1120px);margin:auto}
    header,nav,.word,.actions,.between,.bar,.sample,footer div{display:flex;align-items:center}
    header,.between{justify-content:space-between}
    header{height:76px;color:#0b2141;font-size:14px;font-weight:600}
    .word{font-size:23px;letter-spacing:-1.1px;gap:9px}
    .word i,.bar i,.sample i{display:inline-block;width:21px;height:21px;border:5px solid currentColor;border-right-color:transparent;transform:rotate(-28deg);border-radius:50%}
    button{border:none;color:inherit;background:none;padding:0}
    nav,.actions{gap:25px}
    .pill{background:#102846;color:white;padding:12px 19px;border-radius:40px;font-size:14px;font-weight:bold}
    header .pill{padding:10px 16px;font-size:13px}
    main{display:grid;grid-template-columns:1fr 1fr;gap:2%;padding:94px 0 60px;align-items:center}
    .lead{position:relative;z-index:1}
    h1{font-size:clamp(54px,7.8vw,101px);letter-spacing:-.073em;line-height:.99}
    .lead p{line-height:1.55;max-width:355px;font-size:18px;color:var(--muted);margin:23px 0}
    .actions{font-size:14px;color:var(--accent);font-weight:600}
    .actions .pill{background:var(--ink);color:var(--bg)}
    .stage{position:relative;height:361px;font-size:13px;font-variant-numeric:tabular-nums}
    .ledger,.receipt{position:absolute;box-shadow:0 20px 40px -15px #041d5138,0 2px 8px #041d5112;border-radius:var(--radius);background:var(--surface);border:1px solid var(--line)}
    .ledger{width:85%;right:-2%;padding:20px;transform:rotate(-3deg)}
    .bar{gap:8px;padding-bottom:17px;margin-bottom:16px;border-bottom:1px solid var(--line)}
    .bar i,.sample i{width:14px;height:14px;border-width:3px;color:var(--accent)}
    .bar small{margin-left:auto}
    .between{gap:5px}
    small,.receipt p{color:var(--muted);font-size:11px}
    .total{font-size:28px;letter-spacing:-1px;font-weight:600;margin-top:6px}
    .total small{letter-spacing:0}
    .ledger svg{width:100%;display:block;margin:8px auto}
    .transfer{margin-top:12px;padding-top:15px;border-top:1px solid var(--line);justify-content:flex-end;gap:12px;font-size:12px}
    .receipt{left:-1%;bottom:-7px;width:37%;min-width:148px;padding:14px;text-align:center}
    .sample{font-size:11px;justify-content:center;gap:5px}
    .print{position:relative;overflow:hidden;margin:12px auto 10px;width:64px;height:72px;color:#fdf6d3;background:repeating-radial-gradient(ellipse at 98% 100%,#372eab 0 8px,#ff985b 9px 15px);box-shadow:2px 4px 5px #0002}
    .print span{display:block;text-align:left;padding:2px 5px;letter-spacing:-3px;font:bold 23px Georgia,serif}
    .receipt p{margin:3px 0 10px}
    #pay{display:block;background:var(--accent);color:var(--on-accent);border-radius:6px;width:100%;padding:10px 2px;font-weight:600}
    #note{display:block;margin-top:8px;font-size:10px}
    button:hover,a:hover{opacity:.78}
    footer{padding:20px 0 24px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;font-size:14px;color:var(--muted)}
    footer div{gap:22px;font-weight:600}footer button[aria-pressed=true]{color:var(--accent)}
    @media(max-width:820px){nav{display:none}main{grid-template-columns:1fr;padding:65px 0 36px;gap:34px}.spectrum{height:245px;clip-path:polygon(0 0,100% 0,100% 47%,0 28%)}.stage{width:min(100%,470px);margin:auto}.word{font-size:19px}.lead p{font-size:17px}header .pill{padding:10px;font-size:12px}h1{font-size:clamp(49px,15vw,76px)}footer div{gap:15px}.actions{gap:15px}.ledger{right:0;width:90%}.transfer{flex-direction:column;align-items:end}.receipt{bottom:0}footer{font-size:13px}}

    .split{display:grid;grid-template-columns:44% 49%;justify-content:space-between;align-items:center;width:min(88%,1120px);margin:auto}
    .flow{margin-top:24px;background:color-mix(in srgb,var(--accent) 5%,var(--bg));padding:90px 0 158px}
    .eyebrow{font-weight:650;font-size:16px;color:var(--accent);margin-bottom:18px}
    h2{font-size:clamp(36px,4.4vw,58px);letter-spacing:-.054em;line-height:1.04;text-wrap:balance}
    .switch{display:grid;margin-top:34px}
    .switch button{font-size:18px;text-align:left;font-weight:600;padding:13px 19px;border-left:2px solid var(--line)}
    .switch button[aria-pressed=true]{color:var(--accent);border-color:currentColor}
    .switch span{display:block;color:var(--muted);font-size:15px;font-weight:400;line-height:1.4;margin-top:6px}
    .billing{border-radius:20px;padding:clamp(24px,4vw,55px);background:radial-gradient(ellipse at 100% 10%,#ffb68d,transparent 57%),linear-gradient(32deg,#41dbec,#6050ec 50%,#fc93be)}
    .billing article{padding:clamp(18px,3vw,34px);border-radius:var(--radius);box-shadow:0 23px 45px #18097544;background:var(--surface);font-size:14px;font-variant-numeric:tabular-nums}
    .studio{font-size:25px;letter-spacing:-1px}.studio span{color:var(--accent)}#orderState{font-size:12px;color:var(--accent)}
    h3{margin:28px 0 5px;font-size:22px;letter-spacing:-.7px}
    .purchase{display:flex;align-items:center;gap:12px;padding:18px 0;margin:20px 0;border-block:1px solid var(--line)}
    .purchase .print{width:41px;height:48px;margin:0}.purchase small{display:block;margin-top:5px}.purchase>b{margin-left:auto}
    #purchase{background:var(--accent);color:var(--on-accent);padding:12px;width:100%;border-radius:6px;margin-top:24px}
    .world{background:#092241;color:white;margin-top:-78px;padding:120px 0 60px;clip-path:polygon(0 80px,100% 0,100% 100%,0 100%)}
    .world .eyebrow{color:#74e4ff}.world p{color:#c3d6ee;line-height:1.6;font-size:18px;max-width:350px;margin-top:18px}
    .markets{display:flex;gap:8px;margin:28px 0 12px}.markets button{font-weight:600;border-radius:24px;border:1px solid #547293;padding:9px 18px;font-size:14px}
    .markets button[aria-pressed=true]{color:#08284f;background:#84e9fb;border-color:transparent}.world small{color:#abc3e0;font-size:13px}
    .globe{position:relative}.globe svg{width:100%;display:block}.globe output{position:absolute;bottom:10%;left:23%;right:23%;display:grid;gap:6px;background:#0e2d57e8;box-shadow:0 16px 35px #0003;color:#c7deff;text-align:center;border:1px solid #6598ca66;border-radius:14px;padding:18px 4px;font-size:13px}
    .globe output b{font-size:clamp(28px,4vw,45px);color:white;letter-spacing:-.04em}
    @media(max-width:820px){.split{grid-template-columns:100%;max-width:490px;gap:38px}.flow{padding:55px 0 130px}.world{padding:116px 0 36px}.purchase{font-size:12px}.globe output{left:18%;right:18%}footer{padding-block:28px}}
    `,
    js: `const pay=document.querySelector('#pay');
    document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{pay.scrollIntoView({block:'center'});pay.focus();document.querySelector('#note').textContent='Sample payment · No charge'});
    let paid=false;
    pay.onclick=()=>{paid=!paid;pay.textContent=paid?'Reset demo':'Pay $48.00';
      document.querySelector('.total').firstChild.textContent=paid?'$8,588.00 ':'$8,540.00 ';
      document.querySelector('#payout').textContent=paid?'$2,988.00':'$2,940.00';
      document.querySelector('#note').textContent=paid?'Demo payment received':'Demo only · No charge';showOrder()};

    const el=s=>document.querySelector(s);
    let mode=0;
    function showOrder(){
      el('#orderTitle').textContent=['Payment link','Invoice 0048','Next payout'][mode];
      el('#ref').textContent=['currentpay / aster / arc-01','Aster Studio · Print sales','Opening balance · $2,940.00'][mode];
      el('#orderState').textContent=paid?'Payment received':'Awaiting payment';
      el('#label').textContent=mode===2?'Transfer total':paid?'Amount paid':'Amount due';
      el('#amount').textContent=mode===2?el('#payout').textContent:'$48.00';
      el('#purchase').textContent=paid?'Reset sample':'Try sample payment →';
    }
    el('#purchase').onclick=()=>pay.click();
    document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
      mode=Number(b.dataset.go);
      document.querySelectorAll('.switch button').forEach(t=>t.ariaPressed=String(t.dataset.go===b.dataset.go));
      showOrder();
      if(b.closest('nav'))el('#products').scrollIntoView();
    });
    const markets=[...document.querySelectorAll('.markets button')];
    markets.forEach((b,i)=>b.onclick=()=>{
      markets.forEach(t=>t.ariaPressed=String(t===b));
      const rate=[.92,.79,150][i];
      el('output b').textContent=new Intl.NumberFormat('en-US',{style:'currency',currency:b.textContent}).format(rate*48);
      el('output span:last-child').textContent='1 USD = '+rate+' '+b.textContent;
    });`,
  },
  {
    slug: "linear",
    brand: "Linear",
    category: "Productivity",
    summary: "A restrained product workspace framed by hairline dividers and a soft violet glow.",
    example: "Cadence",
    light: ["#f5f5f9", "#ffffff", "#191a24", "#5d6074", "#dadae5", "#5547c4", "#ffffff"],
    dark: ["#090a0d", "#14151a", "#f2f3f7", "#a1a3b0", "#2b2d36", "#b4adff", "#14102e"],
    font: sans, display: sans, weight: 600, radius: 7,
    rules: [
      "Align the headline to the left edge of the product workspace.",
      "Use one line of supporting copy and a quiet secondary action.",
      "Keep table rows compact and separate them with hairlines.",
      "Use a small colored status mark with text for every task state.",
      "Hide supplemental columns before reducing the task title size.",
      "Use a 67px header with a hairline divider and a 45–84px headline with −0.069em tracking. Keep issue status legible in compact rows.",
      "At 680px and below, hide the sidebar and secondary row details, keeping issue creation and status controls available.",
      "Repeat the workspace’s outer edges at every section. Use a 1px divider between features and a quiet violet halo behind the progress graphic.",
      "Build a release gauge with concentric tick marks and an actual completion percentage. Update it from the same issue data as the workspace and handoff.",
      "Keep the release handoff plain enough to read as a document. Put tiny monospace metadata above a bold title and group finished issues with checkmarks.",
    ],
    body: `<header id="home"><b><i></i>Cadence</b><a href="#queue">Workspace</a><a href="#cycle">Cycles</a><a href="#report">Updates</a><button id="guide">Shortcuts</button><button class="bright" id="add">New issue +</button></header>
    <main><section><div class="news">● &nbsp; Inside the workspace &nbsp; / &nbsp; 01</div>
      <h1>One rhythm for<br>your product team.</h1><p>Plan the release, assign the work and see what’s left.</p>
    </section>
    <div id="queue"><aside><b>◆ &nbsp; Studio</b><a href="#home">⌂ &nbsp; Overview</a><strong>◩ &nbsp; My issues</strong><a href="#cycle">◴ &nbsp; Cycles</a><a href="#report">◈ &nbsp; Updates</a></aside>
      <div class="work"><div class="top"><b>My issues</b><span id="count" aria-live="polite"></span><button id="open" aria-pressed="false">Open only</button></div>
      <div id="composer" role="group" aria-label="New issue" hidden><input name="issue" placeholder="Name this issue" aria-label="Issue title" required maxlength="72"><button class="bright">Add</button></div>
      <div id="tasks"></div><p class="hint">Select an issue to change its status.</p></div>
    </div></main>
    <dialog><h2>Keyboard shortcuts</h2><p>C &nbsp; Create an issue</p><p>F &nbsp; Toggle open issues</p><button class="bright">Close</button></dialog>
    <section id="cycle" class="feature">
      <div><div class="news">02 &nbsp; / &nbsp; Cycle tracking</div><h2>Know what’s left.</h2>
      <p>Mark issues complete in the workspace. The cycle updates as you go.</p>
      <a href="#queue">Review issues ↗</a></div>
      <div class="gauge">
        <svg viewBox="0 0 320 320" aria-hidden="true" fill="none">
          <g transform="translate(160 160) rotate(-90)" stroke="var(--line)">
            <circle r="144" stroke-width="10" stroke-dasharray="1 7" pathLength="800"/>
            <circle r="121" stroke-width="20" stroke-dasharray="6.8 1.2" pathLength="640"/>
            <circle id="completed" stroke="var(--accent)" r="121" pathLength="100" stroke-width="20"/>
            <circle r="99"/>
          </g>
        </svg>
        <output><b id="percent"></b><span id="summary"></span></output>
      </div>
    </section>
    <section id="report" class="feature">
      <div><div class="news">03 &nbsp; / &nbsp; Team updates</div><h2>From issues to release notes.</h2>
      <p>See what shipped this cycle. Switch to upcoming work to plan the next team check-in.</p></div>
      <article>
        <div class="tabs"><button aria-pressed="false">Shipped</button><button aria-pressed="true">Upcoming</button></div>
        <div class="sheet"><small>STUDIO &nbsp; / &nbsp; CYCLE 07</small><h3>Release notes</h3><ul id="update" aria-live="polite"></ul></div>
      </article>
    </section>
    <footer><b>Cadence</b><a href="#home">Overview ↑</a><button class="bright" id="create">New issue +</button></footer>`,
    css: `
    body{min-height:100vh;background:radial-gradient(ellipse 54% 490px at 74% 490px,#7767fe28,transparent),var(--bg)}
    header,main{width:min(86%,990px);margin:auto}
    header,.top,header b,.row,#composer:not([hidden]){display:flex;align-items:center;gap:18px}
    header{height:67px;font-size:13px;color:var(--muted);border-bottom:1px solid var(--line)}
    header b{margin-right:auto;font-size:20px;letter-spacing:-.85px;color:var(--ink);gap:10px}
    i{width:20px;height:21px;background:repeating-linear-gradient(90deg,currentColor 0 5px,transparent 5px 7.5px);transform:skew(-24deg);border-radius:6px}
    button{padding:0;background:none;color:inherit;border:none}button:hover,a:hover{color:var(--accent)}
    .bright,.bright:hover{padding:9px 14px;background:var(--ink);color:var(--bg);border-radius:var(--radius);font-weight:600}
    .bright:hover{opacity:.82}
    section{padding:48px 0 34px}
    .news{font-size:12px;color:var(--accent);margin-bottom:17px}
    h1{font-size:clamp(45px,7vw,84px);line-height:1.015;letter-spacing:-.069em}
    p{color:var(--muted)}section p{font-size:18px;line-height:1.45;margin-top:18px}
    #queue,dialog{background:var(--surface);border:1px solid var(--line);box-shadow:0 0 0 5px #8987ff0b,0 20px 80px #0002;border-radius:12px;color:var(--ink)}
    #queue{display:grid;grid-template-columns:20% minmax(0,1fr);font-size:14px;overflow:hidden;margin-bottom:30px}
    aside{border-right:1px solid var(--line);padding:22px 14px;font-size:13px}
    aside b,aside a,aside strong{padding:9px;display:block}aside b{margin-bottom:20px}
    aside strong,#open[aria-pressed=true]{border-radius:6px;background:#8884fa21;color:var(--accent)}
    .top{padding:15px 20px;gap:9px}#count,.hint{font-size:12px;color:var(--muted)}
    #open{margin-left:auto;border:1px solid var(--line);padding:6px 9px;border-radius:5px;font-size:12px}
    .row{width:100%;border-top:1px solid var(--line);padding:13px 20px;text-align:left;gap:12px}
    .row:hover{background:#8a87fd0d}.row span{color:var(--muted);font:11px monospace;min-width:50px}
    .row em{font-style:normal;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1}
    .row small{color:var(--muted);width:82px}.row b{color:var(--accent);font-size:17px}
    .row[aria-pressed=true] em{text-decoration:line-through;color:var(--muted)}
    .hint,#composer{padding:12px 20px;border-top:1px solid var(--line)}
    input{font:inherit;background:var(--bg);color:inherit;border:1px solid var(--line);padding:10px;min-width:0;flex:1;border-radius:6px}
    dialog{padding:28px}dialog p{margin:16px auto}dialog::backdrop{background:#0007}
    @media(max-width:680px){main,header{width:90%}header a,aside,.row small{display:none}header{gap:12px}#queue{display:block}.row{padding:14px 10px;gap:8px}.top{padding:12px}.bright{padding:9px}section p{font-size:16px}h1{font-size:11.4vw}}

    .feature,footer{border-top:1px solid var(--line);width:min(86%,990px);margin:auto}
    .feature{display:grid;grid-template-columns:40% 52%;align-items:center;justify-content:space-between;padding:90px 0}
    .feature h2{font-size:clamp(38px,4.7vw,60px);line-height:1.02;letter-spacing:-.064em}
    .feature p{max-width:340px;line-height:1.6;font-size:16px}
    .feature a{display:inline-block;font-size:14px;margin-top:26px}
    .gauge{position:relative;background:radial-gradient(ellipse,#9081ff23,transparent 69%);text-align:center}
    .gauge svg{width:min(100%,374px);display:block;margin:auto}
    .gauge output{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:7px}
    #percent{font-weight:500;font-size:clamp(36px,5.2vw,70px);letter-spacing:-.07em}
    #summary,.sheet small{font:12px monospace;color:var(--muted)}
    article{background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 50px #04071910;overflow:hidden}
    .tabs,footer{display:flex;align-items:center;gap:20px;font-size:13px;color:var(--muted)}
    .tabs{border-bottom:1px solid var(--line);padding:0 24px}
    .tabs button{padding:15px 0;border-bottom:2px solid transparent}
    .tabs button[aria-pressed=true]{color:var(--ink);border-color:var(--accent)}
    .sheet{padding:32px;min-height:266px}.sheet small{font-size:11px;letter-spacing:.08em}
    h3{font-size:30px;letter-spacing:-.055em;margin:10px 0 25px}
    ul{padding:0;list-style:none;margin:0;font-size:14px;line-height:1.5}
    li{padding:9px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}
    #update li::before{content:attr(data-icon);margin-right:12px;color:var(--accent)}
    footer{padding:32px 0 48px}footer b{font-size:21px;letter-spacing:-1px;margin-right:auto;color:var(--ink)}
    @media(max-width:680px){.feature,footer{width:90%}.feature{grid-template-columns:100%;gap:34px;padding:58px 0}.sheet{padding:24px}.gauge svg{max-width:300px}footer{gap:12px}}
    `,
    js: `const issues=['Polish onboarding screens','Map the account settings flow','Add an empty state for drafts','Validate checkout events'].map((title,i)=>({title,done:i===2,id:84-i}));
    const $=s=>document.querySelector(s),only=$('#open'),composer=$('#composer'),input=$('#composer input'),guide=$('dialog');
    function render(){
      $('#tasks').replaceChildren();
      $('#count').textContent=issues.filter(x=>!x.done).length+' open';
      issues.filter(x=>!x.done||only.ariaPressed!=='true').forEach(x=>{
        const row=document.createElement('button');
        row.className='row';row.ariaPressed=String(x.done);
        row.innerHTML='<span>CD–'+x.id+'</span><b>'+(x.done?'✓':'◯')+'</b><em></em><small>'+(x.done?'Completed':'Open')+'</small>';
        row.querySelector('em').textContent=x.title;
        row.onclick=()=>{const idx=[...$('#tasks').children].indexOf(row);x.done=!x.done;render();($('#tasks').children[idx]||$('#tasks').lastElementChild||only).focus({preventScroll:true})};
        $('#tasks').append(row);
      });
      report();
    }
    only.onclick=()=>{only.ariaPressed=String(only.ariaPressed!=='true');render()};
    $('#add').onclick=()=>{composer.hidden=false;input.focus()};
    function createIssue(){
      const title=input.value.trim();
      if(!title){input.focus();return}
      issues.unshift({title,done:false,id:issues.length+81});
      input.value='';composer.hidden=true;render();
      $('#tasks button').focus();
    }
    $('#composer button').onclick=createIssue;
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();createIssue()}};
    $('#guide').onclick=()=>guide.showModal();guide.querySelector('button').onclick=()=>guide.close();
    document.onkeydown=e=>{if(guide.open||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;if(e.key==='f')only.click();if(e.key==='c')$('#add').click()};render();
    function report(){
      const done=issues.filter(issue=>issue.done).length;
      const progress=Math.round(done/issues.length*100);
      $('#percent').textContent=progress+'%';
      $('#completed').setAttribute('stroke-dasharray',progress+' 100');
      $('#summary').textContent=done+' of '+issues.length+' complete';
      const shipped=$('.tabs button').ariaPressed==='true';
      $('.sheet h3').textContent=shipped?'Release notes':'Coming up';
      const list=$('#update');list.replaceChildren();
      for(const issue of issues.filter(i=>i.done===shipped)){
        const item=document.createElement('li');item.textContent=issue.title;item.dataset.icon=shipped?'✓':'○';list.append(item);
      }
      if(!list.children.length)list.textContent=shipped?'Complete an issue to add it here.':'All issues complete.';
    }
    document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
      document.querySelectorAll('.tabs button').forEach(t=>t.ariaPressed=String(t===b));report();
    });
    $('#create').onclick=()=>$('#add').click();`,
  },
  {
    slug: "vercel",
    brand: "Vercel",
    category: "Developer tools",
    summary: "A monochrome engineering grid with precise technical illustrations and one spectrum of color.",
    example: "Relaybox",
    light: ["#ffffff", "#fafafa", "#101010", "#606060", "#e5e5e5", "#101010", "#ffffff"],
    dark: ["#090909", "#121212", "#fafafa", "#ababab", "#292929", "#fafafa", "#090909"],
    font: sans, display: sans, weight: 650, radius: 30,
    rules: [
      "Center a short technical promise inside a precise square grid.",
      "Mark major grid intersections with small registration crosses.",
      "Reserve colorful lines for the infrastructure diagram and status lights.",
      "Give the primary action a solid contrasting fill and its companion a thin outline.",
      "Present changing build details in a compact monospace panel.",
      "Use a 66px header and a centered 39–94px headline at line height 1. Give the grid a thin outline and keep the main action close to the branch picker.",
      "Below 540px, reduce side padding to 8px, wrap the build log and retain both branch and build controls.",
      "Continue the single engineering grid beneath the build log. Pair the branch picker with a real miniature page whose type, layout and content change with the selected branch.",
      "Use fine dotted arcs and crossed registration marks to explain routing. Highlight only the currently selected path and label the destination in plain text.",
      "Put a high contrast final action on a full-width band. Retain the current branch as users move back to the build controls.",
    ],
    body: `<header id="home"><b><i></i>Relaybox</b><a href="#previews">Previews</a><a href="#network">Network</a><button id="history">Build history</button><a href="#logs">Console ↓</a></header>
    <main><section><div class="status"><span></span> Interactive sandbox</div>
    <h1>Every branch gets<br>its own preview.</h1>
    <p>Test a new build in isolation before it goes live.</p>
    <div class="actions"><button id="build">Run sample build ↗</button><button id="branch">Branch · main ⇄</button></div></section>
    <div class="art"><svg viewBox="0 0 1000 210" width="100%" aria-hidden="true">
      <defs><linearGradient id="glow"><stop stop-color="#9465ff"/><stop offset=".45" stop-color="#328aff"/><stop offset=".65" stop-color="#ed54ac"/><stop offset="1" stop-color="#ff7a17"/></linearGradient></defs>
      <g id="paths" fill="none" stroke="url(#glow)" stroke-width="1.35"></g>
      <g stroke="var(--ink)" fill="var(--bg)" stroke-width="1.6">
      <path d="M415 128L500 86 585 128 500 170Z"/><path d="M415 109L500 67 585 109 500 151Z"/>
      <path d="M415 90L500 48 585 90 500 132Z" fill="var(--ink)"/>
      <path d="M462 90L500 71 538 90 500 109Z" stroke="var(--bg)" fill="none"/>
      <path d="M483 90L500 81 517 90 500 99Z" fill="var(--bg)"/></g></svg></div>
    <div id="logs" role="status"><b>~/main</b><span>Ready for a sample build.</span></div>
    <section class="block" id="previews">
      <div><small>01 &nbsp; / &nbsp; Branch previews</small><h2>Three branches.<br>One project.</h2>
      <p>Compare the current site with a redesign or a new pricing page before you merge.</p>
      <div class="branches" role="group" aria-label="Preview branch"><button>main</button><button>design</button><button>pricing</button></div></div>
      <div class="browser">
        <div>● ● ● &nbsp; &nbsp; <span id="address">main.preview</span></div>
        <div class="sample" aria-live="polite">
          <div>✹ &nbsp; Studio North<span>Volume 03</span></div>
          <b id="sampleTitle">Form studies</b>
          <div class="sculpture" aria-hidden="true">${Array.from({length:14},(_,i)=>`<span style="--n:${i}"></span>`).join("")}</div>
          <div id="sampleText">A journal of objects and spaces</div>
        </div>
      </div>
    </section>
    <section class="block" id="network">
      <div><small>02 &nbsp; / &nbsp; Edge routing</small><h2>Take the shorter path.</h2>
      <p>Trace a sample request from a visitor’s city to the closest region.</p>
      <label>Visitor <select id="region"><option>San Diego</option><option>London</option><option>Osaka</option></select></label></div>
      <div class="map">
        <svg viewBox="0 0 480 245" aria-hidden="true">
          <defs><pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="var(--muted)"/></pattern></defs>
          <path fill="url(#dots)" d="M12 47L53 21 89 29 123 14 156 45 144 61 123 59 98 90 110 109 79 99 54 72 58 53ZM160 12L206 15 183 50 168 43ZM114 108L139 113 171 136 158 170 145 176 138 212 126 195 122 151 105 131ZM212 67L235 54 235 37 263 24 272 42 316 21 350 30 370 18 464 40 416 62 399 93 364 111 370 144 348 132 336 102 319 133 295 96 271 88 253 64 234 77ZM213 80L255 82 268 111 287 115 271 139 266 167 248 185 236 143 224 130 199 127 193 107ZM369 170L404 155 426 184 418 210 389 193 363 199ZM429 200L444 184 439 209ZM411 74L402 98 411 89Z"/>
          <g fill="none" stroke="var(--muted)" stroke-dasharray="3 5"><path d="M71 80Q159 -14 234 63T403 90"/><path d="M71 80Q238 280 403 90"/></g>
          <g id="route" fill="#348aff"><path stroke="#348aff" stroke-width="2.5" fill="none"/><circle r="13" opacity=".2"/><circle r="5"/></g>
        </svg>
        <output id="edge"></output>
      </div>
    </section>
    <footer><h2>Ready to test?</h2><a href="#home">Back to the sandbox ↑</a><span id="last">No sample builds yet.</span></footer>
    </main><dialog><h2>Build history</h2><p>No builds yet.</p><ol></ol><button>Close</button></dialog>`,
    css: `
    header,main{width:min(92%,1100px);margin:auto}
    header,header b,.actions,#logs{display:flex;align-items:center;gap:14px}
    header{height:66px;font-size:13px}header b{margin-right:auto;font-size:21px;letter-spacing:-1px;gap:10px}
    i{width:20px;height:20px;border:3px solid;transform:rotate(30deg);box-shadow:inset 0 0 0 3px var(--bg);background:currentColor}
    button,header a{border:1px solid var(--line);border-radius:var(--radius);background:var(--bg);color:inherit;padding:11px 18px;font-weight:500}
    header a:last-child,#build{background:var(--accent);color:var(--on-accent)}
    header a:not(:last-child){border:0;padding:5px 8px}
    header button{border:0;padding:5px}button:hover,a:hover{opacity:.7}
    main{position:relative;border:1px solid var(--line);background:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:64px 64px;background-position:center top}
    section{text-align:center;padding:36px 8px 25px;background:radial-gradient(ellipse at center,var(--bg) 44%,transparent 77%)}
    main::before,main::after{content:"+";position:absolute;top:-11px;font:18px monospace}main::before{left:-6px}main::after{right:-6px}
    .status{font:12px monospace;color:var(--muted)}.status span{display:inline-block;width:8px;height:8px;border-radius:100%;background:#23bc77;margin-right:6px}
    h1{font-size:clamp(39px,7.3vw,94px);line-height:1;letter-spacing:-.075em;margin:21px 0 14px}
    section p{font-size:clamp(16px,1.8vw,21px);line-height:1.45;color:var(--muted)}
    .actions{justify-content:center;margin-top:23px;font-size:14px}
    .art{overflow:hidden}
    svg{display:block;min-width:740px;position:relative;left:50%;transform:translateX(-50%)}
    #logs{font:13px monospace;padding:20px;background:var(--surface);color:var(--muted);border-top:1px solid var(--line)}
    #logs b{color:var(--ink)}
    dialog{background:var(--bg);border:1px solid var(--line);color:inherit;border-radius:12px;max-height:70vh;max-width:90%;padding:25px}
    dialog p,ol{margin:18px 0}dialog::backdrop{background:#0006}
    @media(max-width:540px){header a{display:none}section{padding:48px 8px 24px}.actions{gap:6px;font-size:12px}button{padding:12px 9px}#logs{flex-wrap:wrap;font-size:12px}section p{max-width:260px;margin:auto}header b{margin-left:7px}}

    .block,footer{position:relative;border-top:1px solid var(--line);background:var(--bg);padding:clamp(40px,7vw,90px) 5%}
    .block{display:grid;text-align:left;align-items:center;grid-template-columns:41% 53%;justify-content:space-between}
    .block::before,.block::after{content:'+';position:absolute;top:-11px;left:-6px;font:18px monospace}
    .block::after{left:auto;right:-6px}
    .block small,.browser>div:first-child,#edge,footer span{font:12px monospace;color:var(--muted)}
    .block h2,footer h2{font-size:clamp(36px,4.2vw,58px);line-height:1.03;letter-spacing:-.065em;margin:24px 0 16px}
    .block p{font-size:17px;max-width:330px;margin:0}
    .branches,.block label{display:flex;gap:6px;align-items:center;margin-top:24px;font:13px monospace}
    .branches button{padding:9px 13px}.branches [aria-pressed=true],footer a{background:var(--ink);color:var(--bg)}
    .browser{border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:0 16px 50px #0001}
    .browser>div:first-child{padding:12px;background:var(--surface)}
    .sample{display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden;isolation:isolate;padding:5%;aspect-ratio:1.46;background:#ebe9e3;color:#211e1c;font-size:12px}
    .sample span{float:right}.sample b{font-size:clamp(32px,4.6vw,54px);font-weight:500;line-height:.94;letter-spacing:-.065em;width:49%}
    .sculpture{position:absolute;right:7%;top:24%;height:60%;width:36%;z-index:-1}
    .sculpture span{position:absolute;inset:0 35%;border:1px solid;border-radius:50%;transform:rotate(calc(var(--n)*11deg))}
    .sample[data-mode=design]{background:#2835e9;color:white;font-family:Georgia,serif}
    [data-mode=design] .sculpture span{border-radius:8%;inset:10% 25%;transform:rotate(calc(var(--n)*5deg))}
    [data-mode=pricing]{background:#1c2027;color:#d7f6ac}
    [data-mode=pricing] .sculpture span{border-radius:0;inset:calc(var(--n)*6%) 0 0 calc(var(--n)*6%)}
    .block select{background:var(--surface);color:inherit;border:1px solid var(--line);border-radius:8px;padding:10px;font:inherit;margin-left:10px}
    .map svg{min-width:0;width:100%}#edge{display:block;text-align:center;color:var(--ink);margin-top:12px}
    footer{background:var(--ink);color:var(--bg);text-align:center}
    footer h2{margin-top:0}footer a{display:inline-block;background:var(--bg);color:var(--ink);border-radius:30px;padding:14px 20px;font-size:14px;margin:8px auto 18px}
    footer span{display:block;color:inherit}
    @media(max-width:780px){.block{grid-template-columns:100%;gap:36px}.sample b{font-size:9vw}.sample{font-size:11px}header a:not(:last-child){display:none}.block p{font-size:16px}}
    `,
    js: `const $=s=>document.querySelector(s),branches=['main','design','pricing'];let index=0,total=0;
    for(let i=0;i<24;i++){
      const y=-5+i*10;
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');
      p.setAttribute('d','M-10 '+y+' C285 '+y+' 307 '+(26+i*7)+' 500 102 S710 '+y+' 1010 '+y);
      $('#paths').append(p);
    }
    $('#branch').onclick=()=>{index=(index+1)%branches.length;$('#branch').textContent='Branch · '+branches[index]+' ⇄';$('#logs b').textContent='~/'+branches[index];$('#logs span').textContent='Ready for a sample build.';sync()};
    $('#build').onclick=()=>{const n=++total;tabs.forEach(b=>b.disabled=true);$('#build').disabled=$('#branch').disabled=true;$('#logs span').textContent='Building sample…';
      setTimeout(()=>{const text='Build #'+n+' · '+branches[index]+' · Passed';$('#logs span').textContent=text;
      const li=document.createElement('li');li.textContent=text;$('ol').prepend(li);$('#last').textContent=text;$('dialog p').hidden=true;
      tabs.forEach(b=>b.disabled=false);$('#build').disabled=$('#branch').disabled=false;$('#build').textContent='Run again ↗'},650)};
    $('#history').onclick=()=>$('dialog').showModal();$('dialog button').onclick=()=>$('dialog').close();
    const tabs=[...document.querySelectorAll('.branches button')];
    function sync(){
      tabs.forEach((b,n)=>b.ariaPressed=String(index===n));
      $('#address').textContent=branches[index]+'.preview';
      $('.sample').dataset.mode=branches[index];
      $('#sampleTitle').textContent=['Form studies','Object archive','$12 per issue'][index];
      $('#sampleText').textContent=['A journal of objects and spaces','New work from the collection','Print edition · Ships quarterly'][index];
    }
    tabs.forEach((b,i)=>b.onclick=()=>{if(!$('#branch').disabled){index=(i+2)%3;$('#branch').click()}});
    function route(){
      const i=$('#region').selectedIndex;
      $('#route path').setAttribute('d',['M77 94Q50 88 71 80','M232 61Q241 42 248 63','M400 96Q390 77 407 90'][i]);
      document.querySelectorAll('#route circle').forEach(dot=>{dot.setAttribute('cx',[71,248,407][i]);dot.setAttribute('cy',[80,63,90][i])});
      $('#edge').textContent=$('#region').value+' → '+['San Francisco','Frankfurt','Tokyo'][i];
    }
    $('#region').onchange=route;route();sync();`,
  },
  {
    slug: "notion",
    brand: "Notion",
    category: "Productivity",
    summary: "Quiet editorial typography, a loose ink drawing and an editable notebook.",
    example: "Dayleaf",
    light: ["#fffefb", "#f6f5f0", "#22231f", "#606059", "#e3e1da", "#255ecc", "#ffffff"],
    dark: ["#181917", "#20221f", "#f7f5eb", "#babbb3", "#363732", "#a4c7ff", "#112345"],
    font: system, display: sans, weight: 700, radius: 7,
    rules: [
      "Anchor the opening message beside an original, hand-drawn illustration.",
      "Use a short brush stroke under one meaningful word.",
      "Set the editor on a paper surface with quiet rules and compact tabs.",
      "Give the main writing action a blue fill and keep supporting actions plain.",
      "Preserve generous margins around editable text.",
      "Use a 72px header. Set the heading at 48–88px with a line height of 1 and −0.065em tracking.",
      "At 690px and below, stack the illustration and notebook sections, reduce supporting copy to 16px and keep the selected note editable.",
      "Use a folded corner, a thin ruled baseline and two slightly rotated sheets to give a document preview depth. Match the category marker to the selected paper.",
      "Shift from loose illustration to a functional document as readers scroll. Let them preview a template, make an editable copy and carry checklist state into a new note.",
      "End on the same ink drawing with a smaller scale. Keep the blue action for writing, with plain text for navigation and a visible note about session storage.",
    ],
    body: `<header id="home"><b>☘ Dayleaf</b><a href="#templates">Templates</a><a href="#checklist">Checklist</a><a href="#notebook">Notebook</a><button class="new">New note +</button></header>
    <main><section><div><h1>A little room<br>for <em>big ideas.</em></h1><p>Collect thoughts, draft a plan and turn a blank page into your next project.</p><button class="new">Start writing →</button></div>
    <svg id="goose" viewBox="0 0 420 315" role="img" aria-label="A goose keeping notes at a desk">
      <g stroke="currentColor" stroke-width="4.3" fill="var(--bg)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M36 249L367 245M77 274L394 273M54 249L63 274M370 246L385 271"/>
      <path d="M179 245Q174 199 220 176Q243 161 235 131C192 149 162 122 188 81C210 41 280 54 286 115Q289 146 281 166Q285 193 322 177L352 154Q338 238 268 245Z"/>
      <path d="M189 88Q175 102 137 111Q151 136 195 114Z" fill="#ffc849"/>
      <path d="M144 116L179 110M230 66L223 47M236 62L248 43" fill="none"/>
      <ellipse cx="212" cy="91" rx="4" ry="6" fill="currentColor"/>
      <path d="M194 80Q238 39 280 94Q288 53 252 43Q211 34 194 80" fill="currentColor"/>
      <path d="M177 72L218 71M111 235L235 223 275 248 121 256Z"/>
      <path d="M132 245L163 242M187 238L229 235" stroke-width="2"/>
      <path d="M177 238L180 221 235 146 246 154 193 229Z" fill="#ffc849"/>
      <path d="M282 193Q277 228 239 229Q199 229 194 202Q193 185 222 182L252 176"/>
      <path d="M67 197L114 194 110 245 76 246Z" fill="currentColor"/>
      <path d="M66 205Q34 200 44 219Q49 228 71 228M79 173Q57 161 77 141M99 171Q85 159 98 151" fill="none"/>
      <path d="M88 37L96 64 124 70 98 78 92 106 82 81 56 75 81 65Z" fill="#ffd45b" stroke-width="3"/>
      <path d="M325 77L343 59M332 91L360 87M327 106L345 115"/>
      </g></svg></section>
    <div id="notebook"><aside><strong>My notebook</strong><div id="pages"></div></aside>
      <div class="editor"><input aria-label="Note title" maxlength="60"><textarea aria-label="Note text" placeholder="Start writing here…"></textarea><small>Session notes · Changes last until you refresh.</small></div>
    </div></main>
    <section class="library" id="templates">
      <div><h2>Borrow a<br>starting point.</h2>
      <p>Preview a page, then make a copy in your notebook.</p>
      <div class="library-tabs" role="group" aria-label="Notebook templates">
        <button aria-pressed="true"><span>✺</span> Field journal</button>
        <button aria-pressed="false"><span>✎</span> Meeting notes</button>
        <button aria-pressed="false"><span>◫</span> Reading log</button>
      </div><button id="copy">Use this template →</button></div>
      <div class="paper-stack">
        <article aria-live="polite"><small>DAYLEAF &nbsp; / &nbsp; 01</small><h3>Field journal</h3><div id="prompts"></div></article>
      </div>
    </section>
    <section class="library" id="checklist">
      <div class="list">
        <h3>Sunday walk</h3>
        <label><input type="checkbox" checked> Choose a trail</label>
        <label><input type="checkbox" checked> Pack a sketchbook</label>
        <label><input type="checkbox"> Fill the water bottles</label>
        <label><input type="checkbox"> Draw the view</label>
        <output></output>
      </div>
      <div><h2>Little plans,<br>big <em>weekend.</em></h2><p>Check things off as you pack. Save a snapshot of your list as a note for later in this session.</p>
        <button id="snapshot">Add to notebook →</button>
      </div>
    </section>
    <footer><svg viewBox="0 0 420 315" aria-hidden="true"><use href="#goose"/></svg>
      <h2>What’s on your mind?</h2><button class="new">Start a new note</button>
      <nav><a href="#notebook">Notebook</a><a href="#templates">Templates</a><a href="#home">Back to top ↑</a></nav>
    </footer>`,
    css: `
    header,main{width:min(88%,1000px);margin:auto}
    header{display:flex;align-items:center;gap:24px;height:72px;font-size:14px}
    header b{margin-right:auto;letter-spacing:-1.2px;font-size:23px}
    button{background:var(--accent);color:var(--on-accent);border:0;border-radius:var(--radius);padding:11px 17px;font-weight:600}
    button:hover,a:hover{opacity:.78}
    section{display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:12px;margin:48px 0 52px}
    h1{font-size:clamp(48px,7.35vw,88px);line-height:1;letter-spacing:-.065em}
    em{font-style:normal;position:relative}
    em::after{content:"";height:.16em;background:#ffcc4d99;position:absolute;inset:auto 0 .04em;transform:rotate(-2deg);z-index:-1}
    section p{font-size:19px;letter-spacing:-.3px;max-width:420px;line-height:1.48;margin:20px 0;color:var(--muted)}
    svg{width:100%;transform:rotate(-2deg)}
    #notebook{display:grid;grid-template-columns:24% 1fr;border-radius:14px;border:1px solid var(--line);overflow:hidden;box-shadow:0 12px 36px #1b180c0b;margin-bottom:40px}
    aside{padding:22px 14px;background:var(--surface);font-size:14px}
    aside strong{display:block;padding:0 9px 15px}
    aside button{padding:8px 10px;color:var(--muted);width:100%;text-align:left;background:none;font-weight:450;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    aside [aria-pressed=true]{background:#90909024;color:var(--ink)}
    aside{min-width:0}.editor{min-width:0;padding:30px 7%}
    input,textarea{width:100%;display:block;font:inherit;color:inherit;background:transparent;border:0;padding:4px 0}
    input{font:bold 30px var(--display);letter-spacing:-1px}textarea{resize:vertical;min-height:136px;line-height:1.8;margin:10px 0}
    small{color:var(--muted);font-size:12px}
    @media(max-width:690px){header a{display:none}section,#notebook{grid-template-columns:100%}section{margin:30px 0 20px}h1{font-size:13vw}section p{font-size:16px}svg{width:82%;margin:auto}#pages{display:flex;gap:4px;overflow:auto}aside button{flex:none;width:auto;max-width:180px}.editor{padding:20px}input{font-size:25px}}

    .library{width:min(88%,1000px);margin:auto;grid-template-columns:46% 46%;gap:8%;padding:90px 0;border-top:1px solid var(--line)}
    h2{font-size:clamp(38px,5vw,62px);letter-spacing:-.058em;line-height:1.02}
    .library p{font-size:17px;max-width:335px}
    .library-tabs{display:grid;gap:4px;margin:26px 0;max-width:300px}
    .library-tabs button{background:transparent;text-align:left;color:var(--ink);font-size:16px;display:flex;gap:12px;align-items:center;padding:10px 14px}
    .library-tabs [aria-pressed=true]{background:var(--surface)}
    .library-tabs span{display:grid;place-items:center;width:29px;height:29px;color:#232018;background:#ffdc76;border-radius:8px;font-size:19px}
    .library-tabs button:nth-child(2) span{background:#c1ddff}.library-tabs button:nth-child(3) span{background:#b8e4cc}
    .paper-stack{isolation:isolate;position:relative;margin:5%;transform:rotate(2deg);color:#282419}
    .paper-stack::before,.paper-stack::after,.paper-stack article{border-radius:4px;border:1px solid #251d1826;box-shadow:0 8px 25px #28231714}
    .paper-stack::before,.paper-stack::after{content:'';position:absolute;inset:0;z-index:-2;background:var(--tint,#ffdc76);transform:rotate(-9deg)}
    .paper-stack::after{background:#faf7ec;z-index:-1;transform:rotate(-5deg)}
    .paper-stack article{padding:12% 9%;background:linear-gradient(45deg,#ddd5be 50%,var(--tint,#ffdc76) 51%) right top/42px 42px no-repeat,#fffdf6}
    .paper-stack small{font:11px monospace;color:#716954;letter-spacing:.08em}
    h3{font-size:clamp(26px,3vw,37px);letter-spacing:-.05em;margin:17px 0 28px}
    #prompts div{border-bottom:1px solid #dedbcf;font-size:15px;margin-top:22px;padding-bottom:24px}
    .list{padding:9%;border-radius:18px;background:var(--surface);display:grid;gap:17px}
    .list h3{margin:0 0 6px}
    .list label{display:flex;gap:12px;align-items:center;cursor:pointer}
    .list label:has(:checked){color:var(--muted);text-decoration:line-through}
    .list input{height:20px;width:20px;accent-color:var(--accent);margin:0}
    .list output{border-top:1px solid var(--line);padding-top:20px;margin-top:10px;color:var(--muted);font-size:14px}
    footer{text-align:center;padding:54px 6% 30px;border-top:1px solid var(--line)}
    footer svg{width:164px}footer h2{margin:18px 0 28px}footer nav{display:flex;gap:24px;justify-content:center;font-size:14px;color:var(--muted);margin-top:65px}
    @media(max-width:690px){.library{grid-template-columns:100%;gap:40px;padding:55px 0}.library-tabs{max-width:none}.list{order:2}footer nav{font-size:13px;gap:16px}}
    `,
    js: `const notes=[['Project sketch','What would we make if we had a free afternoon?\\n\\n• A tiny city guide\\n• A library of favorite recipes'],['Reading list','Pride and Prejudice\\nThe Secret Garden'],['Weekly plan','Monday — sketch the prototype.\\nFriday — test the first draft.']];
    const input=document.querySelector('input'),area=document.querySelector('textarea'),pages=document.querySelector('#pages');let selected;
    function openPage(i){
      selected=i;input.value=notes[i][0];area.value=notes[i][1];
      pages.replaceChildren();notes.forEach(([title],j)=>{const b=document.createElement('button');b.textContent='▧  '+title;b.ariaPressed=String(i===j);b.onclick=()=>{openPage(j);pages.children[j].focus({preventScroll:true})};pages.append(b)});
    }
    input.oninput=()=>{notes[selected][0]=input.value;pages.children[selected].textContent='▧  '+(input.value||'Untitled')};area.oninput=()=>notes[selected][1]=area.value;
    document.querySelectorAll('.new').forEach(b=>b.onclick=()=>addNote('Untitled',''));openPage(0);
    function addNote(name,text){
      notes.unshift([name,text]);openPage(0);input.scrollIntoView({block:'center'});
      if(text)area.focus({preventScroll:true});else input.select();
    }
    const templates=[
      ['Field journal','#ffdc76','Where I went','What I noticed','A question to bring back'],
      ['Meeting notes','#c1ddff','People in the room','Decisions we made','Next steps and owners'],
      ['Reading log','#b8e4cc','Title and author','A passage worth keeping','What changed my mind']
    ];
    const tabs=[...document.querySelectorAll('.library-tabs button')];
    tabs.forEach((button,i)=>button.onclick=()=>{
      tabs.forEach(t=>t.ariaPressed=String(button===t));
      const [title,tint,...lines]=templates[i];
      document.querySelector('.paper-stack').style.setProperty('--tint',tint);
      document.querySelector('article small').textContent='DAYLEAF  /  0'+(i+1);
      document.querySelector('h3').textContent=title;
      document.querySelector('#prompts').replaceChildren(...lines.map(line=>{const row=document.createElement('div');row.textContent=line;return row}));
      document.querySelector('#copy').onclick=()=>addNote(title,lines.join('\\n\\n')+'\\n');
    });tabs[0].click();
    const boxes=[...document.querySelectorAll('.list input')];
    function update(){document.querySelector('output').textContent=boxes.filter(b=>b.checked).length+' of '+boxes.length+' done'}
    boxes.forEach(b=>b.onchange=update);update();
    document.querySelector('#snapshot').onclick=()=>addNote('Sunday walk',boxes.map(b=>(b.checked?'☑':'☐')+b.parentElement.textContent).join('\\n'));`,
  },
  {
    slug: "figma",
    brand: "Figma",
    category: "Design tools",
    summary: "A playful shared canvas with vector stickers, live color controls and expressive type.",
    example: "Jellypad",
    light: ["#fdfbf7", "#ffffff", "#181616", "#5e5b59", "#d9d6d1", "#473bff", "#ffffff"],
    dark: ["#121113", "#26252a", "#fdfbf7", "#c0bdc6", "#4e4b54", "#bcb8ff", "#161241"],
    font: sans, display: sans, weight: 750, radius: 10,
    rules: [
      "Use a full-width color field as the working canvas.",
      "Center a bold, tightly spaced headline between outlined vector stickers.",
      "Pin contrasting cursor labels near the objects they refer to.",
      "Put editing tools in a raised palette with generously sized controls.",
      "Keep the main headline clear of decorative elements at every breakpoint.",
      "Use an oversized 66–164px headline with a 0.9 line height and −0.091em tracking, balanced by a much smaller 18–26px supporting line.",
      "At 650px and below, keep the canvas 570px high and reduce stickers to 26% of the available width. Keep palette selection, shuffle and reset visible.",
      "Let visitors edit two short lines of display type. Mirror the active paper color and rotation in a second proof so the relationship between controls and artwork is visible.",
      "Build the poster shelf from independent, reusable SVG shapes. Rotate each piece only a few degrees and repeat the same illustration in its full-size canvas state.",
      "Separate the canvas, editor and gallery with full-width color fields. Reduce the three designs to a single vertical stack on small screens and keep captions outside the artwork.",
    ],
    body: `<header id="home"><b>✹ Jellypad</b><span><a href="#editor">Edit poster</a> &nbsp; / &nbsp; <a href="#shelf">Templates</a></span><button id="reset">Reset</button><button id="shuffle">Shuffle ↝</button></header>
    <main><div class="canvas" id="poster">
      <svg id="sticker" class="flower" viewBox="0 0 180 180" aria-hidden="true">
      <g stroke="#191515" stroke-width="3" fill="#ff815e">
        <path d="M62 53C18 -9 130 -14 108 52C145 -12 208 79 135 86C210 122 122 196 113 126C101 203 12 158 62 119C-10 149 -11 43 62 53Z"/>
        <circle cx="88" cy="89" r="34" fill="#fff1a5"/><path d="M73 92Q83 108 103 97M85 74L83 83M99 77L97 86" stroke-linecap="round" fill="none"/>
      </g></svg>
      <svg id="shape" class="squiggle" viewBox="0 0 200 200" aria-hidden="true">
        <path id="wave" d="M25 35C184 -25 204 70 93 88S0 143 103 124S181 160 64 178" fill="none" stroke="#181418" stroke-width="34" stroke-linecap="round"/>
        <use href="#wave" stroke="#6051fa" style="stroke-width:28px"/>
        <path d="M25 35C184 -25 204 70 93 88S0 143 103 124S181 160 64 178" fill="none" stroke="#6051fa" stroke-width="28" stroke-linecap="round"/>
      </svg>
      <span class="pointer one">Ari</span><span class="pointer two">Juno</span>
      <div class="type"><h1><span>Design</span><br><span>out loud.</span></h1><p>Pick a palette. Play with shapes.</p></div>
      <div class="tools" role="group" aria-label="Poster tools">
        <button class="swatch" aria-label="Lime" style="--color:#d9f975"></button>
        <button class="swatch" aria-label="Pink" style="--color:#ffbddb"></button>
        <button class="swatch" aria-label="Sky" style="--color:#a6ddff"></button>
        <button class="swatch" aria-label="Vanilla" style="--color:#ffe7ac"></button>
        <button id="rotate" aria-label="Rotate stickers" title="Rotate stickers">↻</button>
        <button id="dots" aria-pressed="false">Grid</button>
      </div>
    </div></main><footer><a href="#editor">Edit this poster ↓</a> <span id="live" role="status"></span></footer>
    <section id="editor">
      <div><h2>Say it<br>your way.</h2><p>Two lines. Nine characters each. Make a poster for your next event.</p>
      <label>First line<input maxlength="9" value="Design"></label>
      <label>Second line<input maxlength="9" value="out loud."></label>
      <a class="jump" href="#poster">See full size ↗</a></div>
      <div class="desk"><div class="proof">
        <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sticker" width="100" height="100"/></svg>
        <b>Design</b><b>out loud.</b>
        <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#shape" width="100" height="100"/></svg>
        <small>✹ JELLYPAD &nbsp; / &nbsp; 01</small>
      </div></div>
    </section>
    <section id="shelf"><h2>Pick a mood.</h2><p>Choose a poster to remix it on the canvas.</p>
      <div class="posters">
        <button><span>Night<br>market</span><svg id="music" viewBox="0 0 160 160" aria-hidden="true">
          <g fill="#23201d"><circle cx="80" cy="80" r="73"/><g fill="none" stroke="#888" stroke-width="1.4"><circle cx="80" cy="80" r="63"/><circle cx="80" cy="80" r="57"/><circle cx="80" cy="80" r="51"/></g>
          <circle cx="80" cy="80" r="35" fill="#ff6a3e"/><path d="M80 49L88 70 110 69 93 83 101 105 80 92 60 105 67 83 49 69 72 70Z" fill="#ffef90"/><circle cx="80" cy="80" r="5"/></g>
        </svg><small>01 &nbsp; / &nbsp; Open poster ↗</small></button>
        <button><svg id="sun" viewBox="0 0 160 160" aria-hidden="true">
          <g stroke="#191515" stroke-width="2" fill="#ffcb40"><path d="M80 4L90 31 112 9 111 39 139 24 126 52 156 51 130 71 157 84 129 91 149 117 119 110 125 141 101 122 92 154 79 129 61 155 56 125 32 140 38 111 8 117 30 93 3 82 30 70 5 49 36 52 20 25 50 38 48 8 69 31Z"/>
          <circle cx="80" cy="78" r="37" fill="#fff4d0"/><path d="M59 80Q80 106 101 80M69 65v9M91 65v9" fill="none" stroke-width="4" stroke-linecap="round"/></g></svg>
          <span>Good<br>morning!</span><small>02 &nbsp; / &nbsp; Open poster ↗</small></button>
        <button><span>Open<br>studio</span><svg id="loop" viewBox="0 0 160 160" aria-hidden="true">
          <g stroke="#191515" stroke-width="2.5">${Array.from({length:8},(_,i)=>`<ellipse cx="80" cy="80" rx="28" ry="74" transform="rotate(${i*22.5} 80 80)" fill="${i%2?'#7b69ff':'#bff3a3'}"/>`).join('')}</g></svg>
          <small>03 &nbsp; / &nbsp; Open poster ↗</small></button>
      </div>
    </section>
    <nav><a href="#home">✹ Jellypad</a><a href="#editor">Edit poster ↑</a></nav>`,
    css: `
    header,footer,.tools{display:flex;align-items:center;gap:18px}
    header,footer{padding:16px 4%;font-size:14px}
    header b{font-size:25px;letter-spacing:-1.5px;margin-right:auto}
    header span,footer{color:var(--muted)}
    button{border:none;background:none;padding:10px;color:inherit;border-radius:var(--radius);font-weight:600}
    button:hover{opacity:.72}
    #shuffle{background:var(--ink);color:var(--bg);padding-inline:17px}
    .canvas{height:clamp(500px,52vw,680px);background-color:var(--paper,#d9f975);color:#181418;display:grid;place-items:center;position:relative;overflow:hidden}
    .canvas.grid{background-image:radial-gradient(#19151544 1px,transparent 1px);background-size:18px 18px}
    .type{text-align:center;margin-bottom:50px}
    h1{font-size:clamp(66px,12.9vw,164px);line-height:.9;letter-spacing:-.091em;padding-right:.07em}
    p{font-size:clamp(18px,2vw,26px);letter-spacing:-.65px;margin-top:30px}
    .canvas svg,.pointer,.tools{position:absolute}
    .canvas svg{width:min(18%,270px)}
    .flower{top:14%;left:4%;transform:rotate(var(--spin,0deg))}
    .squiggle{bottom:15%;right:3%;transform:rotate(calc(12deg - var(--spin,0deg)))}
    .pointer{background:#164de6;color:white;border-radius:5px;font-size:14px;font-weight:bold;padding:7px 12px}
    .pointer::before{content:"";position:absolute;top:-21px;left:-15px;width:20px;height:23px;background:inherit;clip-path:polygon(0 0,100% 59%,53% 62%,31% 100%)}
    .one{left:17%;bottom:24%;transform:rotate(-7deg)}
    .two{right:18%;top:18%;background:#9a2587;transform:rotate(8deg)}
    .tools{bottom:24px;gap:8px;justify-content:center;background:var(--surface);color:var(--ink);border:1px solid #1113;border-radius:16px;padding:8px 14px;box-shadow:0 6px 18px #0002}
    .swatch{height:32px;width:32px;background:var(--color);border:1px solid #0002;border-radius:100%}
    .swatch[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}
    #rotate{font-size:25px;line-height:1;padding:4px 9px;margin-left:4px}
    #dots{font-size:14px}#dots[aria-pressed=true]{background:var(--accent);color:var(--on-accent)}
    footer{justify-content:space-between;font-size:13px}
    @media(max-width:650px){header span{display:none}header{gap:4px}.canvas{height:570px}.canvas svg{width:26%}.flower{top:3%}.squiggle{bottom:18%}.one{left:13%;bottom:24%}.two{right:11%;top:12%}h1{font-size:21vw}p{font-size:16px;margin-top:20px}.tools{gap:7px;padding:8px 10px}footer{font-size:12px}}

    #editor,#shelf{padding:clamp(54px,8vw,118px) 7%;border-top:1px solid var(--line)}
    #editor{display:grid;grid-template-columns:40% 53%;justify-content:space-between;align-items:center}
    h2{font-size:clamp(56px,7vw,96px);letter-spacing:-.083em;line-height:.92}
    section p{font-size:clamp(17px,1.7vw,23px);margin:18px 0 30px;line-height:1.4}
    #editor p{max-width:350px}#editor label{display:block;font-size:14px;margin-bottom:16px}
    #editor input{font:inherit;font-size:19px;display:block;width:min(100%,340px);background:var(--surface);color:var(--ink);padding:11px 14px;border:1px solid var(--line);border-radius:9px;margin-top:6px}
    .jump{display:inline-block;margin-top:9px;background:var(--ink);color:var(--bg);padding:13px 19px;border-radius:10px}
    .desk{display:grid;place-items:center;background:#aa9afb;background-image:radial-gradient(#4934ba88 1px,transparent 1px);background-size:18px 18px;padding:13% 0;border-radius:16px}
    .proof{width:62%;position:relative;aspect-ratio:4/5;background:var(--paper);color:#181418;text-align:center;display:flex;justify-content:center;transform:rotate(7deg);box-shadow:5px 14px 24px #351f8733;flex-direction:column;container-type:inline-size}
    .proof b{display:block;font-size:18cqw;min-width:0;letter-spacing:-.088em;line-height:.94;white-space:pre}
    .proof small{position:absolute;bottom:4%;font:3.2cqw monospace;left:6%}
    .proof svg{width:29%;position:absolute;left:6%;top:4%;transform:rotate(var(--spin))}
    .proof svg:last-of-type{inset:auto 4% 5% auto}
    #shelf{background:#ffcf5f;color:#181418;text-align:center}
    .posters{display:grid;grid-template-columns:repeat(3,1fr);gap:4%;max-width:1190px;margin:56px auto 0}
    .posters button{background:#ffbddb;padding:8%;aspect-ratio:3/4;border:2px solid #191515;box-shadow:6px 6px #191515;border-radius:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;transform:rotate(-4deg);container-type:inline-size}
    .posters button:nth-child(2){background:#a6ddff;transform:rotate(3deg)}
    .posters button:last-child{background:#d9f975;transform:rotate(-2deg)}
    .posters button:hover,.posters button:focus-visible{opacity:1;transform:rotate(0) translateY(-6px)}
    .posters span{font-size:23cqw;font-weight:750;line-height:.9;letter-spacing:-.09em}
    .posters svg{width:77%}.posters small{font:5cqw monospace}
    nav{display:flex;align-items:center;justify-content:space-between;padding:30px 5%}nav a:first-child{font-size:26px;font-weight:700;letter-spacing:-.055em}
    h1 span{display:inline-block;white-space:pre}.type p{max-width:85%;margin-inline:auto}
    @media(max-width:650px){#editor,.posters{grid-template-columns:100%;gap:36px}.posters{max-width:312px}.type p{max-width:200px}.tools{max-width:98%;gap:4px}}
    `,
    js: `const $=s=>document.querySelector(s),paper=$('.canvas'),colors=[...document.querySelectorAll('.swatch')];let selected=0,angle=0;
    function draw(){colors.forEach((b,i)=>b.ariaPressed=String(i===selected));
      document.documentElement.style.setProperty('--paper',colors[selected].style.getPropertyValue('--color'));
      document.documentElement.style.setProperty('--spin',angle+'deg');$('#dots').ariaPressed=String(paper.classList.contains('grid'));
      $('#live').textContent=colors[selected].ariaLabel+' / '+angle+'°'}
    colors.forEach((b,i)=>b.onclick=()=>{selected=i;draw()});
    $('#rotate').onclick=()=>{angle=(angle+30)%360;draw()};
    $('#dots').onclick=()=>{paper.classList.toggle('grid');draw()};
    $('#shuffle').onclick=()=>{selected=(selected+1+Math.floor(Math.random()*3))%4;angle=(angle+45)%360;draw()};

    const fields=[...document.querySelectorAll('input')],copies=document.querySelectorAll('.proof b');
    const originals=[$('.flower').innerHTML,$('.squiggle').innerHTML];
    function typeset(){
      fields.forEach((f,i)=>{copies[i].textContent=document.querySelectorAll('h1 span')[i].textContent=f.value||' '});
      document.querySelectorAll('h1 span').forEach(line=>{line.style.transform='scaleX('+Math.min(1,innerWidth*(innerWidth<=650 ? .91 : .58)/line.offsetWidth)+')'});
      copies.forEach(line=>{line.style.transform='scaleX('+Math.min(1,line.offsetWidth*.92/line.scrollWidth)+')'});
    }
    fields.forEach(field=>field.oninput=typeset);window.onresize=typeset;
    function template(i){
      const titles=[['Design','out loud.'],['Night','market'],['Good','morning!'],['Open','studio']];
      const shapes=['#music','#sun','#loop'];
      fields.forEach((field,n)=>field.value=titles[i][n]);
      [$('.flower'),$('.squiggle')].forEach((svg,n)=>{
        const shape=i&&$(shapes[(i-1+n)%3]);
        svg.setAttribute('viewBox',i?'0 0 160 160':n?'0 0 200 200':'0 0 180 180');
        svg.innerHTML=i?shape.innerHTML:originals[n];
      });
      selected=[0,1,2,0][i];angle=0;paper.classList.remove('grid');typeset();draw();
    }
    document.querySelectorAll('.posters button').forEach((b,i)=>b.onclick=()=>{template(i+1);paper.scrollIntoView();colors[selected].focus({preventScroll:true})});
    $('#reset').onclick=()=>template(0);typeset();draw();`,
  },
];
