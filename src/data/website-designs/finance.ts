import type { WebsiteDesign } from "./types";

const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const chip = `<svg width="46" viewBox="0 0 46 35" aria-hidden="true">
  <rect x="1" y="1" width="44" height="33" rx="7" fill="#eed6a1" stroke="#c0a167"/>
  <path stroke="#96754a" fill="none" d="M1 12h13l4-5V1m10 0v6l4 5h13M1 23h13l4 5v6m10 0v-6l4-5h13M14 12v11m18-11v11M18 7h10M18 28h10"/>
</svg>`;

export const finance: WebsiteDesign[] = [
  {
    slug: "mercury", brand: "Mercury", category: "Fintech", example: "Vespera",
    summary: "A quiet banking overview with a serif greeting, violet balance chart and fine ruled ledger.",
    light: ["#f5f6fb", "#ffffff", "#20213a", "#606379", "#e0e1ee", "#5144c6", "#ffffff"],
    dark: ["#111124", "#1e2037", "#f5f4ff", "#bbc0da", "#393c59", "#aba7ff", "#15132c"],
    font: sans, display: 'Georgia, "Times New Roman", serif', weight: 400, radius: 14,
    rules: [
      "Set a 64px navigation row above a 1040px workspace with generous side margins.",
      "Float a fine landscape engraving behind the greeting. Fade its lower edge into the canvas before the ledger begins.",
      "Use a regular serif at 32 to 46px for the greeting and tabular sans serif figures for every balance.",
      "Place the balance history beside a 32% account column. Let a single violet line and a fading fill carry the trend.",
      "Distinguish the chosen account with a tinted row and a filled radio mark. Update the chart and its label together.",
      "Use one thin divider between payments. Below 740px stack the panels and move transaction dates under the payee.",
      "Pair inflows and outflows in weekly bars. Reveal the selected week’s net figure in the adjacent ruled breakdown.",
      "Split a lavender monthly statement into an allocation ring and a category ledger with precise totals. End with a native disclosure for each scheduled bill.",
    ],
    body: `<svg class="land" viewBox="0 0 1100 260" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="826" cy="75" r="44" fill="var(--surface)" opacity=".72"/>
      ${Array.from({ length: 40 }, (_, i) => `<path transform="translate(0 ${i * 3})" d="M0 162 Q230 202 455 126 T780 ${108 + i} T1100 48" />`).join("")}
      ${Array.from({ length: 28 }, (_, i) => `<path transform="translate(0 ${i * 4})" d="M0 110 Q168 106 340 156 T693 145 T943 ${130 - i} T1100 108" />`).join("")}
    </svg>
    <header id="top">
      <strong><svg width="29" viewBox="0 0 30 30" aria-hidden="true">
      ${[0, 60, 120].map(angle => `<ellipse fill="none" stroke="currentColor" stroke-width="1.4" transform="rotate(${angle} 15 15)" cx="15" cy="15" rx="6.4" ry="14"/>`).join("")}
      </svg>Vespera</strong>
      <nav><a href="#balances">Balances</a><a href="#activity">Activity</a><a href="#cashflow">Cash flow</a></nav>
      <span class="company">Lumen Studio · Demo</span><b class="avatar">AM</b>
    </header>
    <main>
      <h1>Good morning, Ada</h1><span class="mobile-demo">Lumen Studio · Demo</span>
      <div class="panels">
        <section id="balances" aria-live="polite">
          <div class="head"><h2 id="label">Total balance</h2><span>May 1 to 31</span></div>
          <div id="amount">$128,450.00</div>
          <svg class="chart" viewBox="0 0 600 144" preserveAspectRatio="none" role="img" aria-labelledby="trend">
            <title id="trend">May balances</title>
            <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
            <path d="M0 16H600M0 68H600M0 120H600" stroke="var(--line)" stroke-dasharray="3 4"/>
            <path id="area" fill="url(#wash)"/><path id="line" fill="none" stroke="currentColor" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
            <circle id="point" cx="594" r="5" fill="currentColor"/>
          </svg>
          <div class="ticks"><span>May 1</span><span>8</span><span>15</span><span>22</span><span>31</span></div>
        </section>
        <section class="accounts"><h2>Accounts</h2>
          <div role="group" aria-label="Balance chart account">
            <button aria-pressed="true">All accounts</button><button>Checking</button><button>Savings</button>
          </div>
        </section>
      </div>
      <section id="activity"><div class="head"><h2>Recent activity</h2><span>All accounts · USD</span></div>
        <div class="row"><i>↙</i><b>Fieldwork Press</b><span>Checking</span><time>May 31</time><strong>+$4,200.00</strong></div>
        <div class="row"><i>↗</i><b>North Workshop</b><span>Checking</span><time>May 30</time><strong>−$580.00</strong></div>
        <div class="row"><i>↙</i><b>Reserve transfer</b><span>Savings</span><time>May 29</time><strong>+$1,000.00</strong></div>
      </section>
      <div class="chapter" id="cashflow"><h2>Cash flow</h2><span>May · Sample statement</span></div>
      <section class="flows">
        <div>
          <div class="key"><b>Money in</b><b>Money out</b></div>
          <div class="bars" role="group" aria-label="Inspect a week in May"></div>
        </div>
        <div class="ledger" aria-live="polite">
          <div class="head"><h2 id="period">Full month</h2><button id="month">All May</button></div>
          <dl><dt>Received</dt><dd></dd><dt>Paid out</dt><dd></dd><dt>Net change</dt><dd></dd></dl>
        </div>
      </section>
      <section class="allocation">
        <div class="ring"><div>May expenses<b>$24,750</b></div></div>
        <div>
          <h2>Studio spending</h2>
          <p>Operating expenses across both accounts. Transfers between accounts are excluded.</p>
          ${[["Contractors","$12,375","50%"],["Studio rent","$6,435","26%"],["Equipment","$3,960","16%"],["Software","$1,980","8%"]].map(([name,cost,pct],i)=>`<div class="expense"><em style="background:var(--tone${i})"></em>${name}<span>${pct}</span><b>${cost}</b></div>`).join("")}
        </div>
      </section>
      <div class="chapter"><h2>Upcoming payments</h2><span>June · Checking</span></div>
      <section class="upcoming">
        ${[["02","Sundial Properties","6,435","Monthly studio rent","SP-204"],["05","Folio Cloud","89","Annual archive subscription","FC-339"],["12","North Workshop","580","Print proofs and project binders","NW-119"]].map(([date,name,cost,note,id])=>`<details><summary><time>Jun ${date}</time>${name}<b>$${cost}.00</b></summary><p>${note} · Invoice ${id} · Scheduled bank transfer</p></details>`).join("")}
      </section>
      <footer>Vespera &nbsp; / &nbsp; Fictional studio account<a href="#top">Back to overview ↑</a></footer>
    </main>`,
    css: `
    body{font-size:14px;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 12%,var(--bg)),var(--bg) 300px)}
    .land{width:100%;height:260px;position:absolute;z-index:-1;top:0;fill:none;stroke:var(--accent);stroke-width:.75;stroke-opacity:.23;mask-image:linear-gradient(165deg,transparent 24%,black 66%,transparent 93%)}
    header,main{width:min(90%,1040px);margin:auto}
    header,header strong,nav,.head,.ticks,button{display:flex;align-items:center}
    header{height:64px;gap:14px;font-size:13px}
    header strong{gap:7px;font:24px var(--display);letter-spacing:-1px}
    .avatar,i{display:grid;place-items:center;width:31px;height:31px;border-radius:50%;background:var(--bg);font:15px var(--font)}
    .avatar{color:var(--on-accent);background:var(--accent);font-size:11px}
    nav{margin-right:auto;gap:20px;margin-left:3vw}
    a:hover{text-decoration:underline}
    main{padding-bottom:36px}
    h1{font-size:clamp(32px,4.1vw,46px);padding:36px 0 28px;letter-spacing:-.045em}
    .panels{display:grid;grid-template-columns:1fr 32%;gap:18px;margin-bottom:18px}
    section{background:var(--surface);box-shadow:0 3px 14px #21234107;border:1px solid var(--line);border-radius:var(--radius);padding:23px}
    h2{font:500 16px var(--font);letter-spacing:-.02em}
    .head,.ticks,button{justify-content:space-between}
    .head span,.ticks,.row span,time{color:var(--muted);font-size:12px}
    #amount{font-size:34px;letter-spacing:-.05em;margin-top:10px}
    .chart{width:100%;display:block;margin:10px 0 2px;color:var(--accent);height:144px}
    .accounts h2{margin-bottom:18px}
    button{border:none;background:none;color:inherit;font-size:13px}
    .accounts button{position:relative;width:100%;padding:15px 12px 15px 36px;text-align:left;flex-wrap:wrap;gap:6px;border-radius:calc(var(--radius) - 5px);min-height:64px}
    .accounts button::before{content:"";position:absolute;left:11px;top:calc(50% - 7px);width:14px;height:14px;border:1px solid var(--muted);border-radius:50%}
    button:hover{background:var(--bg)}
    button[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 10%,var(--surface));color:var(--accent)}
    button[aria-pressed=true]::before{border:4px solid var(--accent)}
    .row{display:grid;grid-template-columns:31px 1.5fr 1fr .7fr 1fr;gap:14px;align-items:center;border-top:1px solid var(--line);padding:12px 0}
    #activity .head{margin-bottom:16px}
    .row:last-child{padding-bottom:0}
    .row strong{text-align:right;font-weight:500}
    .row b{font-weight:500}
    .mobile-demo{display:none}
    .chapter,footer,.expense,summary,.key,.key b{display:flex;align-items:center;gap:12px}
    .chapter,footer{justify-content:space-between;color:var(--muted);font-size:12px;padding:46px 0 18px}
    .chapter h2,.allocation h2{font:clamp(25px,3vw,32px) var(--display);letter-spacing:-.04em;color:var(--ink)}
    .flows,.allocation{display:grid;grid-template-columns:1.65fr 1fr;align-items:center;gap:4%;padding:34px}
    .key b{font-size:12px;font-weight:500;gap:6px}
    .key b:before,.expense em{content:"";width:9px;height:9px;border-radius:3px;background:var(--accent)}
    .key b+b:before,.bars i+i{background:color-mix(in srgb,var(--accent) 36%,var(--surface))}
    .bars{display:flex;gap:2%;height:212px;margin-top:16px;background:repeating-linear-gradient(transparent 0 43px,var(--line) 43px 44px)}
    .bars button{width:19%;display:grid;grid-template-columns:1fr 1fr;gap:3px;grid-template-rows:176px 32px;border-radius:7px;padding:0 2%;font-size:11px}
    .bars i{align-self:end;width:100%;height:var(--bar);background:var(--accent);border-radius:5px 5px 0 0}
    .bars span{grid-column:span 2;white-space:nowrap}
    #month{color:var(--accent);padding:8px;border-radius:6px}
    .ledger{border-left:1px solid var(--line);padding-left:10%}
    dl{display:grid;grid-template-columns:auto auto;gap:0;margin:12px 0 0}
    dt,dd{margin:0;border-top:1px solid var(--line);padding:19px 0}
    dt{color:var(--muted)}dd{text-align:right}dd:last-child{font-weight:600;color:var(--accent)}
    .allocation{grid-template-columns:1fr 1.6fr;margin-top:18px;gap:8%;padding:44px 7%;background:linear-gradient(120deg,color-mix(in srgb,var(--accent) 13%,var(--surface)),var(--surface));--tone0:#7861de;--tone1:#5abbb4;--tone2:#eda26a;--tone3:#ae9df9}
    .ring,.ring div{display:grid;place-content:center;border-radius:50%;aspect-ratio:1;text-align:center}
    .ring{width:min(100%,244px);margin:auto;background:conic-gradient(var(--tone0) 50%,var(--tone1) 50% 76%,var(--tone2) 76% 92%,var(--tone3) 92%);grid-template-columns:71%}
    .ring div{background:var(--surface);font-size:12px;color:var(--muted)}
    .ring b{font:26px var(--display);margin-top:6px;color:var(--ink)}
    p{color:var(--muted);line-height:1.6;margin:10px 0 18px}
    .expense{border-top:1px solid var(--line);padding:12px 0}
    .expense span,summary b{margin-left:auto}
    .expense span{font-size:12px;color:var(--muted)}.expense b{min-width:72px;text-align:right}
    .upcoming{padding-block:8px}details+details{border-top:1px solid var(--line)}
    summary{cursor:pointer;list-style:none;padding:20px 0}summary::-webkit-details-marker{display:none}
    summary time{min-width:60px}summary:after{content:"+";color:var(--accent)}details[open] summary:after{content:"−"}
    summary:hover,footer a{color:var(--accent)}details p{margin:0 0 18px 72px;font-size:13px}
    @media(max-width:740px){
      .mobile-demo{display:block;font-size:12px;color:var(--muted);margin:-15px 0 18px}
      .flows,.allocation{grid-template-columns:100%;gap:24px;padding:18px}.ledger{border:0;padding:0}
      .chapter{align-items:start;flex-direction:column;gap:5px;padding-top:32px}.ring{width:186px}
      .upcoming{padding-block:0}summary{gap:6px;font-size:12px}summary time{min-width:45px}details p{margin-left:0}.expense{font-size:13px}
      nav{font-size:12px}.avatar{display:none}.accounts button{min-height:48px}footer{flex-wrap:wrap}
    }
    @media(max-width:960px){section{padding:18px}.panels{grid-template-columns:1fr 262px}}
    @media(max-width:740px){.panels{grid-template-columns:1fr}.company,.row span,.row i{display:none}header{gap:8px}nav{margin-left:auto;margin-right:0;gap:12px}button{min-height:48px}.row{grid-template-columns:auto auto;gap:4px;font-size:13px}.row strong{grid-area:1/2/3/3}h1{padding:24px 0}.accounts h2{margin-bottom:12px}}
    @media(max-width:390px){.avatar{display:none}section{padding:15px}.head span{font-size:11px}h2{font-size:15px}.row{font-size:12px}}
    `,
    js: `const checking=[40200,42750,41600,48900,46110,47600,47100,55500,53100,52600,59000,58400,64830,64250,68450];
    const savings=[49000,49000,51000,51000,54000,54000,54000,57000,55000,56000,56000,56500,59000,60000,60000];
    const series=[checking.map((n,i)=>n+savings[i]),checking,savings];
    const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
    const buttons=document.querySelectorAll('.accounts button');
    buttons.forEach((button,i)=>{
      const values=series[i], name=button.textContent, balance=money(values.at(-1));
      button.append(Object.assign(document.createElement('b'),{textContent:balance}));
      button.onclick=()=>{
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        document.querySelector('#label').textContent=i?name+' balance':'Total balance';
        document.querySelector('#amount').textContent=balance;
        document.querySelector('#trend').textContent=name+' in May, from '+money(values[0])+' to '+balance;
        const low=Math.min(...values), range=Math.max(...values)-low;
        const points=values.map((v,k)=>[6+588*k/(values.length-1),122-(v-low)/range*106]);
        const line='M'+points.join(' L');
        document.querySelector('#line').setAttribute('d',line);
        document.querySelector('#area').setAttribute('d',line+'V144H6Z');
        document.querySelector('#point').setAttribute('cy',points.at(-1)[1]);
      };
    });
    buttons[0].click();
    const weeks=[['1–7',14500,4120],['8–14',16700,7250],['15–21',9700,3850],['22–28',18900,8950],['29–31',4200,580]];
    const bars=document.querySelector('.bars');
    function inspect(index){
      const [label,inflow,outflow]=weeks[index]||['Full month',64000,24750];
      document.querySelector('#period').textContent=index<0?label:'May '+label;
      document.querySelectorAll('dd').forEach((el,i)=>el.textContent=money([inflow,outflow,inflow-outflow][i]));
      [...bars.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      document.querySelector('#month').setAttribute('aria-pressed',String(index<0));
    }
    weeks.forEach(([label,received,paid],i)=>{
      const b=document.createElement('button');
      b.innerHTML=[received,paid].map(n=>'<i style="--bar:'+n/200+'%"></i>').join('')+'<span>'+label+'</span>';
      b.setAttribute('aria-label','May '+label+', received '+money(received)+', paid '+money(paid));
      b.onclick=()=>inspect(i);bars.append(b);
    });
    document.querySelector('#month').onclick=()=>inspect(-1);
    inspect(-1);`,
  },
  {
    slug: "ramp", brand: "Ramp", category: "Fintech", example: "Spanway",
    summary: "Sharp lime accents and an angled company card frame a hands-on expense review.",
    light: ["#f6f7f0", "#ffffff", "#132319", "#516154", "#d9dfd4", "#d9f94f", "#14220d"],
    dark: ["#101a13", "#1a2a1d", "#f4f8ec", "#b8c8b9", "#344b39", "#d9f94f", "#14220d"],
    font: sans, display: sans, weight: 600, radius: 8,
    rules: [
      "Align the wordmark and headline to a common left edge on an 1140px grid.",
      "Use tightly tracked sentence case at 60 to 98px. Give the two-line headline an even rag and keep explanatory copy under 40 characters per line.",
      "Reserve lime for the primary decision, brand surfaces and a handful of bold diagonals. Pair it with near-black text in both themes.",
      "Overlap a tilted landscape card with a level expense sheet. Use a fine border and a single soft shadow to separate the layers.",
      "Keep the amount prominent and place a short reason next to each expense. Show both decision buttons at equal height.",
      "Stack at 860px. Keep the sheet centered with at least 14px of space inside it at the smallest width.",
      "Repeat the tilted card geometry at a smaller scale inside a dark purchase-limit simulator. Move receipt markers against a lime track as the threshold changes.",
      "Carry each decision from the hero into a ruled review log. Use disclosure rows for receipt details and finish on an uninterrupted lime block.",
    ],
    body: `<header id="top">
      <strong><svg width="29" viewBox="0 0 32 30" fill="currentColor" aria-hidden="true"><path d="M0 28V19L19 0H28ZM12 28 30 10V28Z"/></svg>spanway</strong>
      <a href="#expenses">Expenses</a><a href="#limits">Card limits</a><a href="#log">Review log</a><button id="reset">Restart demo ↻</button>
    </header>
    <main>
      <section class="hero"><h1>Company<br>spending.</h1>
        <p>Review a receipt, check the amount and decide what happens next. Try three sample expenses.</p>
        <a href="#expenses" class="primary">Review expenses <span>↓</span></a>
      </section>
      <section class="stage" aria-label="Sample company card and expenses">
        <div id="card"><b>spanway</b>${chip}<span>Ada Moss</span><span>•• 3204</span></div>
        <div id="expenses" tabindex="-1">
          <div class="bar"><b>Expense review</b><span id="count">1 of 3</span></div>
          <div aria-live="polite"><h2></h2><p id="reason"></p></div>
          <div class="actions"><button id="hold">Flag</button><button class="primary" id="approve">Approve ✓</button></div>
        </div>
      </section>
    </main>
    <div class="summary"><b>Review summary</b><span id="result" aria-live="polite">3 pending</span></div>
    <section id="limits">
      <div class="simulation">
        <div><small>01 / Card controls</small><h2>Draw the line.</h2>
          <p>Set a sample limit for one purchase. See which receipts would need a second look. Your review decisions stay separate.</p>
          <label for="cap">Purchase limit <output for="cap">$150</output></label>
          <input type="range" min="0" max="300" step="10" value="150" id="cap">
          <div class="bounds"><span>$0</span><span>$300</span></div>
        </div>
        <div class="meters"><div class="meterhead">Ada Moss <b>•• 3204</b></div><div id="compare"></div><span id="hint" role="status"></span></div>
      </div>
    </section>
    <section id="log">
      <small>02 / Expense history</small><h2>Follow the paper trail.</h2>
      <p>Open a receipt to see how the total adds up.</p>
      <div class="receipts">
        ${[["Platform Cafe","$86.40","Lunch for four","$80.00","$6.40"],["Lowland Inn","$240.00","Two nights","$225.00","$15.00"],["Elm Paper","$32.90","Sketchbooks","$30.00","$2.90"]].map(([name,amount,detail,net,tax],i)=>`<details>
          <summary><i>0${i+1}</i><b>${name}</b><span>${amount}</span><em>Pending</em></summary>
          <div class="slip"><b>${name}</b><p>${detail}<span>${net}</span></p><p>Tax<span>${tax}</span></p><p>Total<span>${amount}</span></p></div>
        </details>`).join("")}
      </div>
    </section>
    <footer><small>spanway &nbsp; / &nbsp; Sample workspace</small><div><h2 id="remaining">3 receipts to review.</h2><a id="continue" href="#expenses">Continue review ↑</a></div></footer>`,
    css: `
    header,main,.summary,#log,.simulation{width:min(88%,1140px);margin:auto}
    header,header strong,.summary,.bar,.actions,.primary{display:flex;align-items:center}
    header{height:84px;gap:32px;font-size:14px}
    header strong{font-size:27px;letter-spacing:-1.6px;gap:7px;margin-right:16px}
    button,.primary{padding:13px 21px;font-weight:600;background:none;color:inherit;border:1px solid var(--line);border-radius:var(--radius);font-size:14px}
    button:hover,.primary:hover{box-shadow:inset 0 0 0 1.5px currentColor}
    header a:hover{text-decoration:underline}
    #reset{margin-left:auto;border-color:var(--ink);padding:10px 14px}
    main{display:grid;grid-template-columns:48% 52%;align-items:center;padding:36px 0 48px}
    h1{font-size:clamp(60px,7.9vw,98px);letter-spacing:-.055em;line-height:.99}
    p{color:var(--muted);line-height:1.47}
    .hero p{font-size:19px;max-width:355px;margin:24px 0 28px;width:93%}
    .primary{background:var(--accent);color:var(--on-accent);border-color:transparent;justify-content:center}
    a.primary{width:fit-content;gap:24px;font-size:16px;padding:16px 20px}
    .stage{height:452px;position:relative;isolation:isolate}
    .stage::before{content:"";position:absolute;inset:0 -4% 0 0;background:repeating-linear-gradient(112deg,transparent 0 12px,var(--accent) 12px 78px);clip-path:polygon(36% 0,100% 0,65% 100%,0 100%);z-index:-1}
    #card{position:absolute;top:6%;left:14%;width:70%;max-width:364px;aspect-ratio:1.58;border-radius:16px;transform:rotate(-12deg);background:repeating-linear-gradient(130deg,#ffffff0a 0 1px,transparent 1px 6px),linear-gradient(125deg,#314438,#0e1714 68%,#213524);box-shadow:0 15px 30px #10281442,inset 0 1px 1px #ffffff73;color:#f4f8ed;padding:5%;display:grid;grid-template-columns:1fr auto;align-content:space-between;font-size:14px}
    #card b{font-size:28px;letter-spacing:-1.5px;color:var(--accent)}
    #card svg{grid-row:2;grid-column:1/3;align-self:center}
    #expenses{position:absolute;right:4%;bottom:6%;width:min(89%,370px);padding:24px;border-radius:14px;border:1px solid var(--line);background:var(--surface);box-shadow:0 20px 40px -8px #14271930}
    .bar,.actions,.summary{justify-content:space-between;font-size:14px}
    .bar{padding-bottom:15px;border-bottom:1px solid var(--line)}
    .bar span,.summary span{color:var(--muted)}
    h2{font-size:32px;letter-spacing:-.04em;margin-top:16px}
    #reason{font-size:14px;margin:4px 0 18px}
    .actions{gap:10px}
    .actions button{flex:1;padding-inline:10px}
    [hidden]{display:none}
    .summary{border-top:1px solid var(--line);padding:23px 0;gap:12px;flex-wrap:wrap}
    #limits{margin-top:32px;background:#12251a;color:#f8f8ec}
    .simulation{display:grid;grid-template-columns:42% 49%;gap:9%;align-items:center;padding:90px 0}
    small{font:12px monospace;text-transform:uppercase;letter-spacing:.1em}
    .simulation h2,#log h2,footer h2{font-size:clamp(40px,5vw,72px);line-height:1}
    .simulation p,#log>p{margin:20px 0 40px;max-width:390px;font-size:18px}
    .simulation p,.bounds,#hint{color:#c2d1c6}
    .bounds,label,.meterhead,.meters p,footer div{display:flex;align-items:center;justify-content:space-between}
    output{color:var(--accent);font-size:30px;letter-spacing:-.04em}
    input{width:100%;height:32px;accent-color:var(--accent);cursor:pointer;margin:8px 0}.bounds{font-size:13px}
    .meters{background:linear-gradient(150deg,#294c33,#1c3125);border-radius:18px;padding:36px;position:relative;isolation:isolate;box-shadow:inset 0 1px 1px #fff2,0 20px 34px #0002}
    .meters:before{content:"";position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(-57deg,transparent 0 9%,#fff1 9% 15%);clip-path:polygon(35% 0,100% 0,100% 55%);z-index:-1}
    .meterhead{border-bottom:1px solid #ffffff40;padding-bottom:22px}.meterhead b{color:var(--accent)}
    .meters p{font-size:14px;margin:22px 0 8px;color:inherit}
    .track{height:8px;background:#fff2;border-radius:3px;position:relative}
    .track i{display:block;height:100%;background:var(--accent);border-radius:inherit}
    .track.over i{background:#ffac80}
    .track:after{content:"";position:absolute;left:var(--limit);top:-4px;height:16px;width:2px;background:white}
    #hint{display:block;font-size:13px;margin-top:30px}
    #log{padding:88px 0}
    details{border-top:1px solid var(--line)}details:last-child{border-bottom:1px solid var(--line)}
    summary{display:grid;align-items:center;grid-template-columns:8% 1fr 20% 20% 24px;padding:26px 0;list-style:none;cursor:pointer}
    summary:hover{background:var(--surface)}summary::-webkit-details-marker{display:none}
    summary i{font:14px monospace;color:var(--muted)}summary b{font-size:20px;letter-spacing:-.03em}
    summary em{justify-self:start;padding:6px 10px;border-radius:6px;font:13px var(--font);background:var(--line)}
    summary em.approved{color:#14220d;background:var(--accent)}summary em.flagged{color:#341809;background:#ffac80}
    summary:after{content:"+";font-size:24px}details[open] summary:after{content:"−"}
    .slip{width:min(94%,340px);padding:24px;background:var(--surface);font:14px monospace;margin:0 auto 24px;border:1px dashed var(--muted)}
    .slip p{margin-top:12px}.slip span{float:right}.slip p:last-child{border-top:1px dashed var(--line);padding-top:14px}
    footer{padding:60px max(6%,calc(50% - 570px));background:var(--accent);color:var(--on-accent)}
    footer a{padding:16px 20px;background:#132319;color:white;border-radius:8px}footer a:hover{text-decoration:underline}
    @media(max-width:860px){.simulation{grid-template-columns:100%;gap:32px}.simulation,#log{padding:55px 0}.meters{padding:24px}.simulation p,#log>p{font-size:16px;margin:18px 0 26px}footer div{display:grid;gap:24px}footer a{width:fit-content}
      summary{grid-template-columns:1fr auto 14px;gap:10px;padding:18px 0;font-size:14px}summary i{display:none}summary b{font-size:17px}summary em{grid-column:1/3}summary:after{grid-area:1/3/3/4}}
    @media(max-width:860px){main{grid-template-columns:1fr;gap:38px;padding:28px 0}.stage{width:min(100%,490px);margin:auto}.hero{text-align:center}.hero p,a.primary{margin-inline:auto}h1{font-size:clamp(53px,12vw,84px)}header{height:68px}header a{display:none}}
    @media(max-width:480px){header{gap:5px}header strong{font-size:21px;margin:0}#reset{font-size:12px;padding:10px}.stage{height:395px}.stage::before{inset:0}.hero p{font-size:16px}#card{width:87%;left:6%;font-size:12px}#card b{font-size:21px}#card svg{width:34px}#expenses{padding:16px;width:96%;right:2%;bottom:7%}footer{font-size:13px}}
    `,
    js: `const items=[['$86.40','Platform Cafe · Team lunch'],['$240.00','Lowland Inn · Client visit'],['$32.90','Elm Paper · Office supplies']];
    const approve=document.querySelector('#approve'), hold=document.querySelector('#hold');
    const decisions=[];
    const cap=document.querySelector('#cap');
    function compare(){
      let over=0;
      document.querySelector('output').textContent='$'+cap.value;
      const panel=document.querySelector('#compare');
      panel.style.setProperty('--limit',Number(cap.value)/3+'%');
      panel.innerHTML=items.map(([amount,title])=>{
        const value=Number(amount.slice(1)), above=value>Number(cap.value);
        if(above)over++;
        return '<p>'+title.split(' · ')[0]+'<span>'+amount+(above?' · Over':'')+'</span></p><div class="track'+(above?' over':'')+'"><i style="width:'+value/3+'%"></i></div>';
      }).join('');
      document.querySelector('#hint').textContent=over+' of 3 receipts over the limit';
    }
    cap.oninput=compare;compare();
    function render(){
      const index=decisions.length,approved=decisions.filter(d=>d==='Approved').length;
      const done=index===items.length;
      document.querySelectorAll('summary em').forEach((el,i)=>{
        el.textContent=decisions[i]||'Pending';el.className=el.textContent.toLowerCase();
      });
      const left=items.length-index;
      document.querySelector('#remaining').textContent=done?'Review complete.':left+(left===1?' receipt':' receipts')+' to review.';
      document.querySelector('#continue').textContent=done?'Back to summary ↑':'Continue review ↑';
      document.querySelector('#count').textContent=done?'3 of 3':(index+1)+' of 3';
      document.querySelector('h2').textContent=done?'Review complete':items[index][0];
      document.querySelector('#reason').textContent=done?'All three sample expenses reviewed.':items[index][1];
      document.querySelector('#result').textContent=approved+' approved · '+(index-approved)+' flagged · '+(items.length-index)+' pending';
      hold.hidden=done;
      approve.textContent=done?'Review again':'Approve ✓';
    }
    function reset(){decisions.length=0;cap.value='150';compare();render()}
    document.querySelector('#reset').onclick=reset;
    approve.onclick=()=>{if(decisions.length===items.length)return reset();decisions.push('Approved');render()};
    hold.onclick=()=>{decisions.push('Flagged');render();if(hold.hidden)approve.focus()};
    render();`,
  },
  {
    slug: "revolut", brand: "Revolut", category: "Fintech", example: "Orbitaire",
    summary: "A full-screen card studio with metallic finishes, oversize lettering and pill controls.",
    light: ["#eaf1ff", "#ffffff", "#0c1428", "#344465", "#a1b3d5", "#11182b", "#ffffff"],
    dark: ["#050b1d", "#151f3b", "#ffffff", "#cad7f6", "#536284", "#ffffff", "#091026"],
    font: sans, display: 'Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif', weight: 900, radius: 40,
    rules: [
      "Use a centered, uppercase display line at roughly 11% of viewport width and squeeze it horizontally for a poster silhouette.",
      "Build a blue horizon from a bright radial glow and a curved foreground. Keep the navigation and controls outside the glow.",
      "Give the card a 1.58 aspect ratio, metallic ridges and an edge highlight. Float it over the bottom of the headline with a slight tilt.",
      "Anchor one high-contrast pill action in the header. Group round swatches beneath the product with a visible selection ring and text label.",
      "Keep the finish name constant across a flip. Replace the rotation with an instant face change for reduced motion.",
      "Below 580px reduce the tilt, keep 44px swatch targets and scale the card to 74% of the viewport.",
      "Follow the rotating card with a macro view of its brushed finish. Crop the chip and concentric milled lines to the edges of the frame.",
      "Pair the editable engraving with a level rear proof. Sync the alloy and lettering across all views and finish with a single link back to the studio.",
    ],
    body: `<header id="top"><strong>Orbitaire</strong><nav><a href="#finish">Finish</a><a href="#engrave">Engraving</a></nav><button id="flip">Flip card ↻</button></header>
    <main><div class="studio">
      <h1>Card studio</h1>
      <div class="stage">
        <div id="card" data-finish="silver" data-face="front" aria-hidden="true">
          <div class="front"><b>Orbitaire</b>${chip}<i></i><span>METAL</span></div>
          <div class="back"><b class="name">Ada Moss</b><span>•••• &nbsp; •••• &nbsp; •••• &nbsp; 0421</span></div>
        </div>
      </div>
      <div class="chooser">
        <h2 aria-live="polite">Lunar silver · Front</h2>
        <div role="group" aria-label="Card finish">
          <button aria-label="Lunar silver" data-finish="silver" aria-pressed="true"></button>
          <button aria-label="Solar gold" data-finish="gold" aria-pressed="false"></button>
          <button aria-label="Polar blue" data-finish="blue" aria-pressed="false"></button>
          <button aria-label="Deep space" data-finish="black" aria-pressed="false"></button>
        </div>
      </div>
      </div>
      <section id="finish" data-finish="silver">
        <div class="macro" aria-hidden="true">
          <svg viewBox="0 0 620 520" preserveAspectRatio="xMidYMid slice">
            ${Array.from({length:46},(_,i)=>`<ellipse cx="360" cy="290" rx="${222+i*5}" ry="${137+i*5}" transform="rotate(${-29+i*.6} 360 290)" fill="none" stroke="currentColor" opacity=".26"/>`).join("")}
          </svg>
          ${chip}
        </div>
        <div class="treatment">
          <small>01 / Finish</small>
          <h2 id="metal" aria-live="polite">Lunar silver</h2>
          <p id="description"></p>
          <div class="controls"><button aria-label="Previous finish">←</button><span id="number"></span><button aria-label="Next finish">→</button></div>
        </div>
      </section>
      <section id="engrave">
        <div>
          <small>02 / Engraving</small><h2>Make it yours.</h2>
          <p>Set the lettering on the back. Use a sample name for this local design preview.</p>
          <label for="engraving">Card lettering</label>
          <input id="engraving" value="Ada Moss" maxlength="18" autocomplete="off" spellcheck="false">
          <a href="#top" id="proof">View reverse in studio ↑</a>
        </div>
        <div class="proof" data-finish="silver"><b class="name">Ada Moss</b><span>•••• &nbsp; •••• &nbsp; •••• &nbsp; 0421</span></div>
      </section>
      <footer><strong>Orbitaire</strong><span>Card studio / Design preview</span><a href="#top">Back to top ↑</a></footer>
    </main>`,
    css: `
    body{min-height:100vh}
    header{width:min(90%,1180px);margin:auto;height:78px;display:flex;align-items:center;justify-content:space-between}
    header strong{font-size:26px;letter-spacing:-1.6px}
    button{border:0;border-radius:var(--radius);color:inherit}
    #flip{font-size:14px;padding:13px 21px;background:var(--accent);color:var(--on-accent);font-weight:600}
    #flip:hover{opacity:.85}
    .studio{isolation:isolate;position:relative;overflow:hidden;text-align:center;padding:28px 0 42px}
    .studio::before,.studio::after{content:"";position:absolute;z-index:-1;pointer-events:none}
    .studio::before{inset:0;background:radial-gradient(ellipse 80% 37% at 48% 59%,#f7feff 5%,#a9e7ff 28%,#287afe 61%,transparent 100%)}
    .studio::after{width:160%;height:71%;top:58%;left:-30%;border-radius:50%;background:linear-gradient(#759bca,var(--bg) 24%);box-shadow:0 -4px 9px #fff,0 -12px 46px #bde9ff,inset 0 2px 2px #f4fbff}
    [data-theme=dark] .studio::after{background:linear-gradient(#254186,var(--bg) 21%)}
    h1{text-transform:uppercase;line-height:1;font-size:min(11.8vw,148px);letter-spacing:.012em;transform:scaleX(.91)}
    .stage{height:clamp(290px,28vw,350px);margin-top:max(-14px,-1.1vw);display:grid;place-items:center;perspective:1200px}
    [data-finish=silver]{--alloy:linear-gradient(118deg,#eaf0f2,#818894 23%,#c5ccd6 36%,#fafafa 54%,#b0bbc4 70%,#707a87);--metal-ink:#151822}
    [data-finish=gold]{--alloy:linear-gradient(118deg,#ffebc6,#b88747 24%,#d7b67e 36%,#fff8e7 54%,#dda259 81%,#a2672d);--metal-ink:#30230c}
    [data-finish=blue]{--alloy:linear-gradient(118deg,#395197,#14327d 30%,#4865ad 51%,#0a2661 81%,#263454);--metal-ink:white}
    [data-finish=black]{--alloy:linear-gradient(118deg,#464851,#101115 25%,#4f5360 51%,#101116 81%,#333540);--metal-ink:white}
    #card{width:min(41vw,462px);aspect-ratio:1.58;color:var(--metal-ink);position:relative;transform-style:preserve-3d;transform:rotate(-9deg) rotateY(-16deg);transition:transform .54s cubic-bezier(.2,.6,.3,1)}
    #card[data-face=back]{transform:rotate(-9deg) rotateY(164deg)}
    #card>div{backface-visibility:hidden;position:absolute;inset:0;border-radius:5% / 8%;background:repeating-linear-gradient(0deg,#ffffff22 0 1px,#00000006 1px 2px),var(--alloy);box-shadow:inset 0 1px 2px white,inset 0 -2px 2px #0005,1px 3px 1px #676b7a,0 32px 30px -14px #07153070}
    #card b,#card span,#card i,#card svg{position:absolute;left:8%}
    #card b{top:11%;font-size:clamp(20px,3.3vw,38px);letter-spacing:-.05em}
    #card svg{width:13%;top:43%;filter:grayscale(80%);opacity:.89}
    #card span{font-size:clamp(10px,1vw,13px);bottom:12%;letter-spacing:.18em}
    #card i{inset:auto 9% 10% auto;border-radius:50%;background:currentColor;width:11%;aspect-ratio:1;opacity:.82;box-shadow:-1.8em 0 0 color-mix(in srgb,currentColor 60%,transparent)}
    .back{transform:rotateY(180deg)}
    .back::before{content:"";position:absolute;inset:12% 0 67%;background:#14161d}
    #card .back b{top:55%;font-size:clamp(16px,2vw,24px)}
    .chooser{margin-top:28px}
    h2{font:500 16px var(--font);letter-spacing:-.01em}
    .chooser div{display:flex;justify-content:center;margin-top:12px;gap:5px}
    .chooser button{width:44px;height:44px;background:transparent;display:grid;place-items:center}
    .chooser button::after{content:"";width:30px;height:30px;border-radius:50%;background:var(--alloy);box-shadow:inset 0 0 0 1px #8886}
    .chooser button[aria-pressed=true]::after{outline:2px solid var(--accent);outline-offset:3px}
    .chooser button:hover::after{transform:scale(1.07)}
    @media(max-width:890px){#card{width:50vw}.stage{height:37vw}}
    nav,.controls,footer{display:flex;align-items:center;gap:26px;font-size:14px}
    a:hover{text-decoration:underline}
    section,footer{width:min(90%,1180px);margin:auto}
    section{display:grid;align-items:center}
    section h2{font:900 clamp(46px,5.8vw,85px)/.96 var(--display);letter-spacing:-.04em;text-transform:uppercase;margin:22px 0}
    section small{font:12px monospace;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
    p{font-size:18px;line-height:1.45;color:var(--muted);max-width:355px}
    #finish{grid-template-columns:53% 47%;background:var(--surface);border-radius:32px;overflow:hidden}
    .macro,.proof{color:var(--metal-ink);position:relative;background:repeating-linear-gradient(0deg,#ffffff26 0 1px,#0000000a 1px 3px),var(--alloy)}
    .macro{overflow:hidden;align-self:stretch;min-height:45vw;max-height:660px}
    .macro svg{position:absolute;inset:0;width:100%;height:100%}
    .macro svg+svg{width:60%;left:27%;top:6%;transform:rotate(-18deg);filter:grayscale(.85) drop-shadow(2px 5px 8px #0006)}
    .treatment{padding:12%}
    .controls{margin-top:36px;font-variant-numeric:tabular-nums}
    .controls button{width:48px;height:48px;font-size:22px;background:var(--bg)}
    .controls button:hover,#proof{background:var(--accent);color:var(--on-accent)}
    #engrave{grid-template-columns:44% 46%;gap:10%;padding:104px 0;background:radial-gradient(ellipse 36% 41% at 76% 54%,#357aff82,transparent)}
    label{display:block;font-size:14px;margin:32px 0 9px}
    input{display:block;padding:15px;width:min(100%,350px);font:17px var(--font);border-radius:12px;border:1px solid var(--line);background:var(--surface);color:inherit}
    #proof{display:inline-block;padding:14px 22px;margin-top:18px;border-radius:30px;font-size:14px}
    .proof{aspect-ratio:1.58;border-radius:5%/8%;box-shadow:inset 0 1px 2px #fff,0 3px 1px #69768a,0 30px 44px -5px #05113255;container-type:inline-size}
    .proof:before{content:"";position:absolute;inset:12% 0 67%;background:#14161d}
    .proof b,.proof span{position:absolute;left:8%;bottom:35%;font-size:5.2cqw}
    .proof span{bottom:15%;font-size:3.2cqw;letter-spacing:.11em}
    .name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:84%}
    footer{border-top:1px solid var(--line);padding:32px 0;justify-content:space-between}
    footer strong{font-size:22px;letter-spacing:-.05em}
    @media(max-width:780px){#finish,#engrave{grid-template-columns:100%;gap:0}.macro{min-height:76vw}.treatment{padding:32px}#engrave{padding:60px 0;gap:42px;background-position:0 70%}nav,footer span{display:none}section h2{font-size:clamp(38px,9vw,56px)}p{font-size:16px}.proof{width:min(100%,480px);margin:auto}}
    @media(max-width:580px){header{height:66px}header strong{font-size:22px}.studio{padding-top:62px}.stage{height:65vw;margin-top:0}#card{width:74vw;transform:rotate(-6deg) rotateY(-12deg)}#card[data-face=back]{transform:rotate(-6deg) rotateY(168deg)}#card i{font-size:12px}#card .back span{letter-spacing:.1em}.chooser{margin-top:40px}.studio::before{background-size:100% 84%;background-repeat:no-repeat}.studio::after{top:51%}}
    `,
    js: `const card=document.querySelector('#card');
    const swatches=document.querySelectorAll('.chooser button');
    const tones=['Cool brushed metal with a soft white reflection and graphite lettering.','A warm champagne edge catches the light above bronze lettering.','Deep cobalt shifts to indigo under the milled lines. White lettering sits on the reverse.','A charcoal surface with a narrow stripe of reflected light and white lettering.'];
    function label(){
      const finish=document.querySelector('[aria-pressed=true]').getAttribute('aria-label');
      document.querySelector('h2').textContent=finish+(card.dataset.face==='front'?' · Front':' · Back ending in 0421');
    }
    swatches.forEach(button=>button.onclick=()=>{
      swatches.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      card.dataset.finish=button.dataset.finish;
      const index=[...swatches].indexOf(button);
      document.querySelector('#finish').dataset.finish=document.querySelector('.proof').dataset.finish=card.dataset.finish;
      document.querySelector('#metal').textContent=button.getAttribute('aria-label');
      document.querySelector('#number').textContent='0'+(index+1)+' / 04';
      document.querySelector('#description').textContent=tones[index];
      label();
    });
    swatches[0].click();
    document.querySelectorAll('.controls button').forEach((button,i)=>button.onclick=()=>{
      const selected=[...swatches].findIndex(b=>b.getAttribute('aria-pressed')==='true');
      swatches[(selected+(i?1:3))%4].click();
    });
    document.querySelector('#engraving').oninput=e=>document.querySelectorAll('.name').forEach(el=>{el.textContent=e.target.value});
    document.querySelector('#proof').onclick=()=>{card.dataset.face='back';label()};
    document.querySelector('#flip').onclick=()=>{
      card.dataset.face=card.dataset.face==='front'?'back':'front';
      label();
    };`,
  },
  {
    slug: "coinbase", brand: "Coinbase", category: "Fintech", example: "Coastline",
    summary: "A blue price trace, round asset icons and a watchlist with selectable time ranges.",
    light: ["#ffffff", "#f3f5f9", "#0a0b0d", "#596273", "#dfe3eb", "#0052f5", "#ffffff"],
    dark: ["#0a0b0d", "#191c21", "#f5f8ff", "#aeb7c5", "#2d323d", "#6599ff", "#081127"],
    font: 'system-ui, -apple-system, "Segoe UI", sans-serif', display: sans, weight: 700, radius: 32,
    rules: [
      "Run a fine divider below a 76px masthead. Repeat the brand blue in the chart stroke and active time control.",
      "Allocate two parts to the price history and one part to an outlined watchlist. Cap both columns together at 1140px.",
      "Give each asset a distinct circular glyph and a short paired ticker. Keep prices right-aligned with tabular figures.",
      "Stack a large current price over a smaller signed percentage. Reinforce gains and losses with signs as well as color.",
      "Keep chart, percentage and endpoint dates in sync with the selected range. Give the chart a text equivalent.",
      "Below 820px move the watchlist beneath the plot. Retain the full row as an asset selection target.",
      "Compare five fictional assets on one zero-centered scale. Redraw every bar, the start dates and signed labels when the range changes.",
      "Pair a blue engraved token illustration with short chart-reading disclosures and end with an explicit simulation notice.",
    ],
    body: `<header id="top"><div>
      <strong><svg width="32" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="currentColor"/><path d="M6 18Q10 9 16 15T26 12M6 23Q10 14 16 20T26 17" stroke="var(--bg)" stroke-width="3" fill="none"/></svg>coastline</strong>
      <span>Markets</span><a href="#compare">Compare</a><a href="#learn">Learn</a><small>Simulated prices</small>
    </div></header>
    <main>
      <section>
        <div class="asset"><span class="icon"></span><h1></h1><span id="ticker"></span></div>
        <div aria-live="polite"><h2></h2><div id="change"></div></div>
        <svg id="chart" viewBox="0 0 640 210" preserveAspectRatio="none" role="img" aria-labelledby="title">
          <title id="title">Price history</title>
          <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
          <path d="M0 26H640M0 78H640M0 130H640M0 182H640" stroke="var(--line)" stroke-dasharray="3 3"/>
          <path id="area" fill="url(#fill)"/>
          <path id="line" stroke="currentColor" stroke-linejoin="round" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
          <circle id="dot" cx="632" r="6" fill="currentColor"/>
        </svg>
        <div class="dates"><span id="start"></span><span>Jun 30</span></div>
        <div class="range" role="group" aria-label="Time range">
          <button aria-label="1 week">1W</button><button aria-label="1 month">1M</button><button aria-label="3 months">3M</button>
        </div>
      </section>
      <aside><h3>Watchlist</h3>
        <div class="columns"><span>Asset</span><span>Price · Last sample</span></div>
        <div id="list" role="group" aria-label="Select asset"></div>
      </aside>
    </main>
    <section id="compare">
      <div class="comparison-intro">
        <div><h2>Compare changes</h2><p id="period"></p></div>
        <div class="range" role="group" aria-label="Comparison range">
          <button aria-label="Compare one week">1W</button><button aria-label="Compare one month">1M</button><button aria-label="Compare three months">3M</button>
        </div>
      </div>
      <div class="scale"><span>Market</span><span>Change from opening price</span><span>Change</span></div>
      <div id="rows"></div>
      <p>Select a row to inspect the price chart. All five assets and their prices are fictional.</p>
    </section>
    <section id="learn">
      <div class="token" aria-hidden="true">
        <svg viewBox="0 0 460 420" fill="none">
          <defs><linearGradient id="blue"><stop stop-color="#2a86ff"/><stop offset=".45" stop-color="#0045df"/><stop offset="1" stop-color="#002aa7"/></linearGradient>
          <g id="coin"><ellipse rx="154" ry="114" fill="url(#blue)" stroke="#89c5ff" stroke-width="1.6"/></g></defs>
          <g stroke="#ffffff54" stroke-dasharray="3 6"><path d="M0 65H460M0 210H460M0 355H460M50 0V420M230 0V420M410 0V420"/></g>
          <g transform="translate(225 185) rotate(-28)">
            ${Array.from({length:22},(_,i)=>`<use href="#coin" y="${63-i*3}"/>`).join("")}
            <ellipse rx="135" ry="99" stroke="#fff" stroke-opacity=".75" stroke-width="3"/>
            <path d="M-78 -4Q-40 -48 0 -16T78 -26M-78 31Q-40 -13 0 19T78 9" stroke="white" stroke-width="18"/>
          </g>
          <path d="M365 48L370 76L398 81L370 86L365 114L360 86L332 81L360 76ZM87 271L91 291L111 295L91 299L87 319L83 299L63 295L83 291Z" fill="white"/>
        </svg>
      </div>
      <div><small>COASTLINE / CHART GUIDE</small><h2>Read the chart.</h2>
        <details open><summary>What does the line show?</summary><p>The line connects simulated prices over time. Its vertical scale adjusts to each asset’s range, so two similar curves can represent very different amounts.</p></details>
        <details><summary>How is the change calculated?</summary><p>Subtract the opening price from the closing price, divide by the opening price and multiply by 100. Each bar uses the same percentage scale.</p></details>
        <details><summary>Why does the watchlist differ?</summary><p>The watchlist compares the last two sample prices. The chart compares the opening and closing prices over the selected period.</p></details>
      </div>
    </section>
    <footer><b>coastline</b><span>Simulated data · No live trading</span><a href="#top">Markets ↑</a></footer>`,
    css: `
    body{font-size:14px;font-variant-numeric:tabular-nums;--gain:#087246;--loss:#b61c36}
    [data-theme=dark] body{--gain:#41d89a;--loss:#ff8094}
    header{border-bottom:1px solid var(--line)}
    header div,main{width:min(90%,1140px);margin:auto}
    header div,header strong,.asset,.dates,.columns,.range,#list button,.icon{display:flex;align-items:center}
    header div{height:76px;gap:40px;font-weight:600}
    header strong{font:700 28px var(--display);color:var(--accent);letter-spacing:-.055em;gap:9px}
    header small{margin-left:auto;color:var(--muted);font-weight:500}
    main{display:grid;grid-template-columns:2fr 1fr;gap:5%;padding:64px 0;align-items:start}
    .asset{gap:12px}
    .icon{width:42px;height:42px;justify-content:center;background:var(--coin);border-radius:50%;color:white;font-size:20px;font-weight:800}
    h1{font-size:27px;letter-spacing:-.035em}
    #ticker{font-size:18px;color:var(--muted)}
    h2{font-size:clamp(42px,5.5vw,68px);line-height:1.1;margin:21px 0 5px;letter-spacing:-.05em}
    #change{font-weight:600;font-size:16px}
    #chart{width:100%;height:221px;color:var(--accent);display:block;margin:26px 0 5px}
    .dates,.columns{justify-content:space-between;color:var(--muted);font-size:12px}
    .range{gap:8px;margin:20px auto 0;width:fit-content}
    button{border:0;background:none;font-weight:600;color:inherit}
    .range button{padding:12px 20px;border-radius:var(--radius)}
    button:hover,#list [aria-pressed=true]{background:var(--surface)}
    .range [aria-pressed=true]{background:var(--accent);color:var(--on-accent)}
    aside{border:1px solid var(--line);border-radius:20px;padding:22px 10px 12px}
    h3{font-size:22px;letter-spacing:-.03em;margin:0 12px 18px}
    .columns{padding-bottom:14px;border-bottom:1px solid var(--line);margin:0 12px 8px}
    #list button{width:100%;border-radius:12px;text-align:left;gap:10px;padding:15px 12px}
    #list button[aria-pressed=true] span:nth-child(2){color:var(--accent)}
    #list .icon{width:36px;height:36px;font-size:17px}
    #list small{display:block;font-size:12px;font-weight:500;margin-top:4px;color:var(--muted)}
    #list span:last-child{margin-left:auto;text-align:right}
    #compare,#learn,footer{width:min(90%,1140px);margin:auto;padding:68px 0;border-top:1px solid var(--line)}
    .comparison-intro,footer{display:flex;align-items:center;justify-content:space-between;gap:14px}
    .comparison-intro .range{margin:0}
    section:not(main section) h2{font-size:clamp(32px,4vw,52px);margin:0 0 12px}
    p,footer{color:var(--muted);line-height:1.55}
    .scale,#rows a{display:grid;grid-template-columns:19% 1fr 17%;align-items:center;gap:4%;border-bottom:1px solid var(--line)}
    .scale{padding:14px 0;color:var(--muted);font-size:12px;margin-top:30px}
    .scale span:last-child,#rows b:last-child{text-align:right}
    #rows a{padding:19px 0;font-size:16px}
    #rows a:hover{background:var(--surface)}
    #rows b:first-child{display:flex;align-items:center;gap:12px}
    #rows .icon{width:35px;height:35px;font-size:16px}
    .axis{position:relative;background:var(--surface);height:12px;border-radius:9px}
    .axis:before{content:"";position:absolute;left:50%;height:32px;top:-10px;width:1px;background:var(--muted)}
    .axis i{position:absolute;top:0;left:50%;height:100%;background:currentColor;border-radius:2px}
    .axis i.negative{left:auto;right:50%}
    #compare>p{margin-top:20px;font-size:13px}
    #learn{display:grid;grid-template-columns:43% 49%;gap:8%;align-items:center}
    .token{background:radial-gradient(ellipse at 60% 10%,#73c1ff,#0755eb 65%,#0031bf);border-radius:24px}
    .token svg{display:block;width:100%}
    #learn small{display:block;color:var(--accent);letter-spacing:.12em;font-weight:700;margin-bottom:20px}
    details{border-bottom:1px solid var(--line)}
    summary{display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer;list-style:none;padding:19px 0;font-size:17px;font-weight:600}
    summary::-webkit-details-marker{display:none}summary:after{content:"+";color:var(--accent);font-size:20px}details[open] summary:after{content:"−"}
    summary:hover,a:hover{color:var(--accent)}details p{margin-bottom:20px}
    footer{padding:32px 0;flex-wrap:wrap}footer b{font:700 24px var(--display);color:var(--accent);letter-spacing:-.05em}
    @media(max-width:820px){#compare,#learn{padding:44px 0}.comparison-intro{align-items:start;flex-direction:column}#learn{grid-template-columns:100%;gap:36px}.token{max-width:460px}.scale,#rows a{grid-template-columns:29% 1fr 23%;font-size:12px}#rows .icon{width:24px;height:24px;font-size:13px}#rows b:first-child{gap:6px}.scale{margin-top:12px}header div{gap:16px}footer span{order:3;flex-basis:100%}}
    @media(max-width:510px){header a{display:none}}
    @media(max-width:820px){main{grid-template-columns:1fr;gap:34px;padding:36px 0}#chart{height:clamp(150px,35vw,240px)}}
    @media(max-width:510px){header div{height:64px;gap:0}header strong{font-size:22px}header svg{width:26px}header span{display:none}header small{font-size:11px}#change{font-size:14px}#list button{padding:12px 8px}.range button{padding:12px 17px}}
    `,
    js: `const assets=[
      ['Helio','HLO','✳','#bd5300',2842.73,[63,66,59,76,73,85,78,88,75,71,80,79,86,93]],
      ['Cirrus','CRS','◇','#435add',825.14,[80,75,60,72,71,75,69,62,57,64,60,52,50,44]],
      ['Kite','KTE','K','#7647d6',18.26,[57,38,44,46,54,48,57,58,43,37,41,53,56,59]],
      ['Delta','DLT','△','#087e78',205.91,[60,72,65,80,74,70,68,72,75,66,70,78,80,73]],
      ['Orbit','ORB','◎','#a52359',47.32,[41,48,47,54,68,64,49,46,53,60,61,73,78,81]]
    ];
    const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
    const get=s=>document.querySelector(s);
    const ranges=document.querySelectorAll('.range button');
    const rows=assets.map((asset,i)=>{
      const row=document.createElement('a');
      row.href='#top';
      row.innerHTML='<b><span class="icon"></span>'+asset[0]+'</b><span class="axis"><i></i></span><b></b>';
      icon(row.querySelector('.icon'),asset);
      row.onclick=()=>{current=i;render()};
      get('#rows').append(row);
      return row;
    });
    function compare(since){
      get('#period').textContent=since+' – Jun 30 · Simulated prices';
      const results=assets.map(asset=>asset[5].at(-1)/asset[5].at(-[4,9,14][range])-1);
      const peak=Math.max(...results.map(Math.abs));
      rows.forEach((row,i)=>{
        const bar=row.querySelector('i'), number=row.lastChild;
        const result=results[i];
        bar.classList.toggle('negative',result<0);
        bar.style.width=Math.abs(result)/peak*50+'%';
        number.style.color=bar.style.color=result<0?'var(--loss)':'var(--gain)';
        number.textContent=(result>=0?'+':'')+(100*result).toFixed(2)+'%';
      });
    }
    function change(el,start,end,label){
      el.textContent=(end>=start?'+':'')+((end/start-1)*100).toFixed(2)+'%'+label;
      el.style.color=end>=start?'var(--gain)':'var(--loss)';
    }
    function icon(el,asset){
      el.textContent=asset[2];
      el.style.setProperty('--coin',asset[3]);
      el.setAttribute('aria-hidden','true');
    }
    let current=0, range=1;
    function render(){
      const asset=assets[current], price=asset[4];
      const samples=asset[5].slice(-[4,9,14][range]);
      const history=[samples[0]];
      // Add intermediate quotes to the demo series while preserving each sample.
      for(let i=1;i<samples.length;i++){
        for(let k=1;k<8;k++){
          const noise=Math.sin(5*i+4*k)*1.6+Math.cos(13*i*k)*1.1;
          history.push(samples[i-1]+(samples[i]-samples[i-1])*k/8+noise);
        }
        history.push(samples[i]);
      }
      icon(get('.asset .icon'),asset);
      get('h1').textContent=asset[0];
      get('#ticker').textContent=asset[1];
      get('h2').textContent=money(price);
      const since=['Jun 23','May 31','Mar 31'][range];
      get('#start').textContent=since;
      compare(since);
      ranges.forEach((button,i)=>button.setAttribute('aria-pressed',String(i%3===range)));
      document.querySelectorAll('#list button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
      change(get('#change'),history[0],history.at(-1),[' this week',' this month',' over three months'][range]);
      get('#title').textContent=asset[0]+' from '+money(price*history[0]/history.at(-1))+' on '+since+' to '+money(price)+' on Jun 30';
      const low=Math.min(...history), delta=Math.max(...history)-low;
      const points=history.map((v,i)=>[i*632/(history.length-1),184-(v-low)*164/delta]);
      const line='M'+points.join(' L');
      get('#line').setAttribute('d',line);
      get('#area').setAttribute('d',line+'V210H0Z');
      get('#dot').setAttribute('cy',points.at(-1)[1]);
    }
    assets.forEach((asset,i)=>{
      const button=document.createElement('button');
      button.innerHTML='<span class="icon"></span><span>'+asset[0]+'<small>'+asset[1]+'</small></span><span>'+money(asset[4])+'<small></small></span>';
      icon(button.firstChild,asset);
      change(button.lastChild.lastChild,asset[5].at(-2),asset[5].at(-1),'');
      button.onclick=()=>{current=i;render()};
      get('#list').append(button);
    });
    ranges.forEach((button,i)=>button.onclick=()=>{range=i%3;render()});
    render();`,
  },
];
