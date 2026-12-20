import type { ProjectTemplate, TemplateFamily } from "./types";

type Landing = Pick<ProjectTemplate, "slug" | "example" | "title" | "summary" | "tasks" | "integrations"> & {
  palette?: ProjectTemplate["palette"];
  action: string;
  heading: string;
  pitch: string;
  feature: string;
  art: string;
  demo: string;
  behavior: string;
  style: string;
  features: [string, string][];
  plan: [number, number];
  faq: [string, string][];
};

function landing(site: Landing): ProjectTemplate {
  const { slug, title, example, summary, tasks, integrations } = site;
  const plans = ["Solo", "Team"]
    .map(
      (name, i) => `
    <article><h3>${name}</h3><p>${i ? "For up to 12 collaborators" : "For one person"}</p>
    <div class="price"><strong data-rate="${site.plan[i]}">$${site.plan[i]}</strong> / month</div>
    <p class="terms">Billed monthly</p><button class="cta" data-plan="${name}">Choose ${name} <span>↗</span></button></article>`,
    )
    .join("");
  return {
    slug,
    title,
    example,
    summary,
    tasks,
    integrations,
    palette: site.palette,
    components: [
      {
        name: "Navigation",
        selector: "header",
        description: "Section links collapse into a menu on narrow screens.",
      },
      { name: "Product introduction", selector: ".hero", description: site.pitch },
      { name: site.feature, selector: "#demo", description: site.tasks[0] },
      {
        name: "Feature grid",
        selector: "#features",
        description: site.features.map(([item]) => item).join(" · "),
      },
      {
        name: "Plan comparison",
        selector: "#pricing",
        description: "Switch billing periods to compare monthly rates and yearly totals.",
      },
      { name: "Common questions", selector: "#faq", description: "Expand a question to read its answer." },
    ],
    body: `<header id="home" class="wrap"><a class="logo" href="#home"><i></i>${example}</a>
      <button class="menu" aria-expanded="false" aria-controls="links">Menu</button>
      <nav id="links"><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></nav>
      <button class="cta" data-plan="Solo">Get started <span>↗</span></button></header>
    <main><div class="wrap hero"><div class="copy">
      <h1>${site.heading}</h1><p>${site.pitch}</p>
      <div class="actions"><a class="cta" href="#demo">${site.action} <span>↓</span></a><a href="#pricing">View pricing</a></div>
      </div>${site.art}</div>
      <div class="wrap"><section id="demo"><h2>${site.feature}</h2>${site.demo}</section>
      <section id="features"><h2>Inside ${example}</h2><div class="features">
        ${site.features.map(([head, body], n) => `<article><small>0${n + 1} /</small><h3>${head}</h3><p>${body}</p></article>`).join("")}
      </div></section>
      <section id="pricing"><div class="plans"><h2>Pricing</h2>
      <div class="switch"><button aria-pressed="true" data-period="month">Monthly</button><button aria-pressed="false" data-period="year">Annual · 20% off</button></div></div>
      <div class="rates" aria-live="polite">${plans}</div></section>
      <section id="faq"><h2>Questions</h2>${site.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section></div>
    </main>
    <footer class="wrap"><b>${example}</b><span>Demo with sample data</span><a href="#home">Back to top ↑</a></footer>
    <dialog aria-labelledby="dialog-heading"><button class="close" aria-label="Close">×</button><h2 id="dialog-heading">Try ${example}</h2>
      <form><p class="chosen"></p><label>Work email<input type="email" autocomplete="off" placeholder="you@example.com" required></label>
      <button type="button" class="cta">Preview signup <span>→</span></button></form>
      <p role="status" id="notice"></p></dialog>`,
    css: `
      body{--sub:color-mix(in srgb,var(--ink) 73%,var(--bg));line-height:1.5}
      .wrap{max-width:1260px;width:90%;margin:auto}
      button{background:none;border:0;color:inherit;padding:0}
      header,nav,.actions,.cta,.logo,.plans,.switch,footer{display:flex;align-items:center;gap:24px}
      header,.plans,footer{justify-content:space-between}
      header{height:78px;position:relative;z-index:2}
      nav,.cta,.actions,.menu,footer{font-size:14px;font-weight:550}
      a:not(.cta):hover{text-decoration:underline;text-underline-offset:4px}
      .menu{display:none}.logo{font-size:24px;font-weight:730;letter-spacing:-.06em;gap:9px}
      .logo i{display:block;width:25px;height:25px;background:var(--accent);border-radius:50% 50% 4px}
      .cta{background:var(--accent);color:var(--on-accent);padding:12px 19px;gap:14px;justify-content:center;border-radius:var(--radius);transition:filter .2s}
      .cta:hover{filter:brightness(1.1)}.cta span{font-size:17px;line-height:1}
      header .cta{padding:10px 16px}
      .hero{display:grid;grid-template-columns:1fr 1fr;gap:4vw;padding:72px 0 84px;align-items:center}
      .hero>*{min-width:0}h1,h2,h3{letter-spacing:-.056em;line-height:1.04}
      h1{font-size:clamp(48px,6.6vw,96px)}h2{font-size:clamp(32px,4vw,54px);margin-bottom:32px}
      h3{font-size:24px;margin:20px 0 10px}p{color:var(--sub);max-width:60ch}
      .copy p{font-size:clamp(17px,1.55vw,21px);max-width:44ch;margin:24px 0 32px}
      .features,.rates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
      article{padding:clamp(20px,3vw,42px);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius)}
      small,.terms{font-size:13px;color:var(--muted)}section,footer{border-top:1px solid var(--line);padding:62px 0}
      .switch{padding:4px;border:1px solid var(--line);gap:4px;border-radius:var(--radius);width:fit-content}
      .switch button{padding:9px 14px;border-radius:calc(var(--radius) * .8);font-size:14px;font-weight:550}
      .switch [aria-pressed=true]{background:var(--ink);color:var(--bg)}
      .plans,.switch,footer,.actions{flex-wrap:wrap}.plans{margin-bottom:32px}.plans h2,.rates h3{margin:0 0 8px}
      .rates{grid-template-columns:1fr 1fr}.price{margin-top:26px}.price strong{font-size:40px;letter-spacing:-.05em}
      .rates button{margin-top:24px}details{border-top:1px solid var(--line);padding:20px 0}
      summary{cursor:pointer;font-size:19px;letter-spacing:-.025em}details p{margin-top:12px}
      footer{padding:30px 0}footer span{font-size:12px;color:var(--muted)}
      dialog{padding:36px;max-width:min(92vw,430px);border:none;border-radius:16px;background:var(--surface);color:var(--ink)}
      dialog::backdrop{background:#10121a88}dialog h2{font-size:32px;margin-right:28px}
      dialog input{display:block;font:inherit;background:var(--bg);border:1px solid var(--line);border-radius:8px;color:inherit;width:100%;padding:12px;margin:6px 0 20px}
      dialog p{margin:12px 0}dialog #notice{font-size:13px}.close{position:absolute;right:14px;top:10px;font-size:26px;width:35px}
      @media(max-width:760px){
        header{height:66px;gap:12px}.menu{display:block;margin-left:auto;padding:10px 0}
        nav{display:none;position:absolute;top:100%;left:0;right:0;padding:22px;background:var(--surface);box-shadow:0 15px 25px #10141818;border-radius:12px}
        .menu[aria-expanded=true]+nav{display:flex;flex-wrap:wrap}.hero{grid-template-columns:1fr;padding:48px 0;gap:42px}
        h1{font-size:clamp(42px,11vw,72px)}section{padding:44px 0}.features,.rates{grid-template-columns:1fr}
        .logo{font-size:20px;gap:6px}.logo i{width:20px;height:20px}header .cta{padding:10px 11px;font-size:12px}header .cta span{display:none}
        .switch button{padding:8px 10px}.actions,footer{gap:14px}footer span{order:3;width:100%}
      }
      ${site.style}`,
    js: `const one=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
      const menu=one('.menu'),box=one('dialog'),form=one('form');
      menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
      all('a[href^="#"]').forEach(link=>link.onclick=event=>{
        event.preventDefault();
        menu.setAttribute('aria-expanded','false');
        one(link.hash).scrollIntoView({block:'start'});
      });
      let annual=false;
      const price=cents=>'$'+(cents/100).toFixed(cents%100?2:0);
      const monthly=rate=>Math.round(Number(rate)*(annual?80:100));
      all('[data-period]').forEach(b=>b.onclick=()=>{
        annual=b.dataset.period==='year';
        all('[data-period]').forEach(x=>x.setAttribute('aria-pressed',x===b));
        all('[data-rate]').forEach(x=>{
          const rate=monthly(x.dataset.rate);
          x.textContent=price(rate);
          x.parentElement.nextElementSibling.textContent=annual?price(rate*12)+' billed yearly':'Billed monthly';
        });
      });
      all('[data-plan]').forEach(b=>b.onclick=()=>{
        form.reset();form.hidden=false;
        const rate=monthly(one('.rates [data-plan="'+b.dataset.plan+'"]').closest('article').querySelector('[data-rate]').dataset.rate);
        one('.chosen').textContent=b.dataset.plan+' plan · '+(annual?price(rate*12)+' per year':price(rate)+' per month');
        one('#notice').textContent='Sample form. No data is sent and no payment is taken.';
        box.showModal();
      });
      one('.close').onclick=()=>box.close();
      // Native submissions are blocked inside the sandbox. Validate locally.
      form.onsubmit=e=>e.preventDefault();
      const preview=one('form button');
      preview.onclick=()=>{
        if(!form.reportValidity())return;
        form.hidden=true;
        one('#notice').textContent='Preview complete. No account was created.';
        one('.close').focus();
      };
      one('form input').onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();preview.click()}
      };
      ${site.behavior}`,
  };
}

const bars = Array.from(
  { length: 68 },
  (_, i) =>
    `<i style="height:${Math.round(10 + 72 * Math.abs(Math.sin(i * 0.21) * Math.cos(i * 0.045)) * (0.68 + 0.4 * Math.sin(i * 8)))}%"></i>`,
).join("");
const notes = landing({
  slug: "ai-landing-page",
  title: "AI meeting assistant",
  example: "Murmur",
  summary: "A voice notes landing page with a working transcript demo and two subscription plans.",
  heading: "Good ideas <br>sound <em>like this.</em>",
  pitch: "Murmur turns the messy parts of your meetings into clear decisions and next steps.",
  action: "Try a sample",
  feature: "From voice to action",
  art: `<div class="studio"><div class="orb"></div><div class="wave"><b>● &nbsp; Product review</b><div>${bars}</div><small>00:25 &nbsp; / &nbsp; 01:48</small></div>
  <div class="memo"><b>✳ &nbsp; Action item</b><p>Send the first prototype to Eva for review.</p><small>Friday &nbsp; · &nbsp; Alex</small></div></div>`,
  demo: `<div class="sample"><div><div class="switch"><button aria-pressed="true">Product</button><button aria-pressed="false">Marketing</button></div><p id="transcript"></p></div>
    <article><b>✳ &nbsp; Meeting notes</b><p id="result" aria-live="polite"></p><button class="cta" id="summarize">Summarize sample</button></article></div>`,
  features: [
    ["Transcripts", "Find a sentence in context, down to the speaker and timestamp."],
    ["Short summaries", "See what changed since your last meeting in a few lines."],
    ["Assigned actions", "Take the next step with a name and a due date attached."],
  ],
  plan: [10, 40],
  faq: [
    [
      "Can I use my own recording?",
      "This demo works with two prepared conversations. A live version needs a recording service and participant consent.",
    ],
    ["Where is the summary saved?", "Sample notes stay on this page and reset when you reload."],
  ],
  tasks: [
    "Select Marketing and summarize the sample. Check that Jo owns the launch email.",
    "Switch back to Product and check that the earlier summary clears.",
    "Toggle annual prices and preview the Team signup.",
  ],
  integrations: [
    "Audio capture and consent",
    "Transcription and summarization service",
    "Accounts and subscription billing",
  ],
  behavior: `const samples=[['Alex · I can send the first prototype over to Eva.\\n\\nEva · Lovely. Friday works, then we can test on Monday.','Alex will send Eva the prototype by Friday. Testing starts Monday.'],['Jo · The launch email is ready. I’ll schedule it for Tuesday.\\n\\nSam · Perfect. I’ll update the press kit.','Jo will schedule the launch email for Tuesday. Sam will update the press kit.']];
    all('#demo .switch button').forEach((b,i)=>b.onclick=()=>{
      all('#demo .switch button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      one('#transcript').textContent=samples[i][0];
      one('#result').textContent='Choose a conversation and run the sample.';
      one('#summarize').onclick=()=>one('#result').textContent=samples[i][1];
    });one('#demo button').click();`,
  style: `.logo i{border-radius:100%;background:repeating-linear-gradient(90deg,var(--accent) 0 3px,transparent 3px 5px)}
    .hero{padding-block:48px 76px}h1{font-size:clamp(43px,6.4vw,90px);line-height:1.01}
    h1 em{font:italic 1.03em Georgia,serif;letter-spacing:-.07em;color:var(--accent)}
    .studio{position:relative;aspect-ratio:1.05;isolation:isolate;container-type:inline-size}
    .orb{position:absolute;inset:0 4% 3%;border-radius:49% 52% 43% 54%;transform:rotate(-13deg);background:radial-gradient(ellipse at 32% 14%,#ffeaca 0%,#ffa4a7 27%,#d989ef 48%,#7545eb 68%,#351486 82%);box-shadow:inset -14px -10px 32px #fccbf480;z-index:-1}
    .orb:before{content:"";position:absolute;inset:0;border-radius:inherit;background:repeating-radial-gradient(ellipse at 37% 28%,transparent 0 6px,#fff3 7px 8px)}
    .wave,.memo{background:var(--surface);box-shadow:0 2cqw 6cqw #35148630;border-radius:4cqw;padding:4cqw;font-size:3.2cqw;position:absolute}
    .wave{width:77%;left:1%;top:17%;transform:rotate(-5deg)}.wave div{display:flex;height:20cqw;gap:.42cqw;align-items:center}.wave i{flex:1;background:var(--accent);border-radius:2px}
    .memo{width:64%;right:0;bottom:12%;transform:rotate(4deg)}.memo b{color:var(--accent)}.memo p{margin:2cqw 0;font-size:3.7cqw;color:var(--ink);letter-spacing:-.03em;line-height:1.25}.studio small{font-size:2.5cqw}
    .sample{display:grid;grid-template-columns:1fr 1fr;gap:28px}.sample p{margin:24px 0;white-space:pre-line}.sample article{padding:24px}
    @media(max-width:760px){.sample{grid-template-columns:1fr}.hero{padding:40px 0}h1{font-size:11vw}}`,
});

const reports = landing({
  slug: "b2b-reporting",
  title: "B2B SaaS landing page",
  example: "Meterly",
  summary: "A reporting product with a live forecast calculator, feature overview and annual plan comparison.",
  action: "Model revenue",
  feature: "Forecast the next twelve months",
  heading: "Know your <br>next number.",
  pitch: "Connect your subscriptions, spot revenue changes and model the months ahead with your team.",
  art: `<div class="chart"><b>Revenue overview</b><span>Last 12 months</span><h3>$84,260 <em>↗ 18.4%</em></h3>
    <div>${[24, 32, 28, 37, 36, 53, 62, 54, 70, 75, 86, 96].map((n, i) => `<i style="height:${n}%"><span>${"JFMAMJJASOND"[i]}</span></i>`).join("")}</div></div>`,
  demo: `<article class="calculator"><div>
    <label>Monthly revenue <output id="mrr"></output><input type="range" min="1000" max="100000" step="1000" value="18000"></label>
    <label>Monthly growth <output id="growth"></output><input type="range" min="-10" max="15" value="4"></label>
    </div><div><p>Projected monthly revenue in a year</p><strong aria-live="polite" id="forecast"></strong><p>Assumes a constant monthly growth rate.</p></div></article>`,
  features: [
    ["Subscription sync", "Bring recurring payments and cancellations together by plan."],
    ["Weekly changes", "Separate expansion from churn to see what drove this week’s revenue."],
    ["Scenarios", "Compare monthly growth assumptions with your current recurring revenue."],
  ],
  plan: [20, 60],
  faq: [
    [
      "How is the forecast calculated?",
      "Your starting monthly revenue is multiplied by the monthly growth factor twelve times. This is an illustration based on your inputs.",
    ],
    [
      "Can I connect a billing provider?",
      "This preview uses sample data. Add a server-side connection to import actual subscriptions.",
    ],
  ],
  tasks: [
    "Set revenue to $18,000 and growth to zero. Check that the projected monthly revenue stays at $18,000.",
    "Set a negative growth rate and confirm that the forecast decreases.",
    "Select annual billing and compare the two totals.",
  ],
  integrations: ["Billing data connector", "Team authorization and invitations", "Subscription checkout"],
  behavior: `const sliders=all('.calculator input'),usd=v=>'$'+Math.round(v).toLocaleString('en-US');
    function forecast(){
      const [m,g]=Array.from(sliders,el=>Number(el.value));
      one('#mrr').textContent=usd(m);one('#growth').textContent=g+'%';
      one('#forecast').textContent=usd(m*(1+g/100)**12);
    }sliders.forEach(el=>el.oninput=forecast);forecast();`,
  palette: {
    light: ["#fcfaf8", "#ffffff", "#201a2a", "#6e6470", "#e5dfea", "#124837", "#efffa7"],
    dark: ["#171420", "#252030", "#fcfaff", "#c0b6cd", "#3d3749", "#cdf87e", "#103c33"],
  },
  style: `
    .logo i{border-radius:0;clip-path:polygon(0 100%,0 48%,22% 48%,22% 100%,38% 100%,38% 26%,60% 26%,60% 100%,76% 100%,76% 0,100% 0,100% 100%)}
    .hero{display:block;text-align:center;padding-block:54px 0;background:radial-gradient(ellipse at bottom,#7fcd881f,transparent 75%)}
    .copy p{margin-inline:auto}.actions{justify-content:center}h1 br{display:none}h1{letter-spacing:-.057em;word-spacing:.045em}
    .chart{margin:50px auto 0;padding:4% 5% 6%;text-align:left;width:min(96%,930px);background:#10382f;color:#f3f7ec;border-radius:22px 22px 0 0}
    .chart>span{float:right;font-size:12px;opacity:.8}.chart h3{font-size:clamp(30px,4vw,50px);letter-spacing:-.04em}
    .chart em{font:500 14px sans-serif;vertical-align:middle;background:#235645;color:#dcfc8c;padding:6px 10px;border-radius:20px;letter-spacing:0}
    .chart>div{display:flex;height:clamp(125px,17vw,220px);gap:3%;align-items:end;background:repeating-linear-gradient(#ffffff22 0 1px,transparent 1px 25%)}
    .chart i{background:linear-gradient(#dafa88,#8fcd74);flex:1;border-radius:5px 5px 0 0;position:relative}
    .chart i:last-child{background:repeating-linear-gradient(-45deg,#dafa88 0 3px, transparent 3px 7px);outline:1px solid #dafa88}
    .chart i span{position:absolute;top:104%;left:32%;font:12px monospace;margin-top:5px}
    .calculator{display:grid;grid-template-columns:1fr 1fr;gap:5vw}.calculator input{display:block;width:100%;accent-color:var(--accent);margin:14px 0}
    output{float:right;font-weight:650}#forecast{font-size:clamp(32px,5vw,74px);letter-spacing:-.05em}
    @media(max-width:760px){.calculator{grid-template-columns:1fr}.chart{width:100%;padding-bottom:44px;font-size:13px}.chart>span{font-size:11px}h1 br{display:block}}`,
});

const events = landing({
  slug: "startup-launch",
  title: "Startup launch page",
  example: "Outset",
  heading: "Get people <br>in the <em>room.</em>",
  pitch: "Plan a gathering, publish a ticket page and welcome your guests. All from one little calendar.",
  action: "Make a ticket",
  feature: "Design your guest pass",
  summary: "An event startup homepage with a customizable ticket, feature cards, FAQs and signup preview.",
  art: `<div class="posters" aria-hidden="true"><div class="flyer"><small>OUTSET PRESENTS</small><b>Sound<br>check.</b>
  <div class="record"></div></div><div class="pass"><small>ADMIT ONE &nbsp; / &nbsp; 001</small><strong>Night<br>School</strong><div class="burst"></div><b>FRI 19 JUN &nbsp; ↗</b><div class="barcode"></div></div></div>`,
  demo: `<div class="workshop"><div><label>Event name<input id="event-name" maxlength="28" value="Night School"></label>
  <div class="switch"><button data-tone="#ff6435" aria-pressed="true">Clay</button><button data-tone="#d8baff" aria-pressed="false">Lilac</button><button data-tone="#e9fc86" aria-pressed="false">Lime</button></div></div>
  <div class="ticket"><b>OUTSET &nbsp; / &nbsp; ADMIT ONE</b><strong id="ticket-title">Night School</strong><div class="barcode"></div></div></div>`,
  features: [
    ["Invitations", "Match your event page and passes to your own palette."],
    ["Guest lists", "Keep RSVPs, waiting lists and last-minute additions together."],
    ["Check-in", "Help the door team find a guest by name or by ticket."],
  ],
  plan: [5, 25],
  faq: [
    [
      "Can I scan these tickets?",
      "The striped artwork is decorative. Connect a ticket issuer and scanner before admitting real guests.",
    ],
    [
      "Who can manage an event?",
      "The Solo plan is for an independent host. Team adds shared access for collaborators.",
    ],
  ],
  tasks: [
    "Rename the event and choose Lilac. Check that the ticket updates immediately.",
    "Clear the name to check the fallback title.",
    "Open a plan, preview the signup and close it with Escape.",
  ],
  integrations: [
    "Event storage and ticket issuance",
    "Email invitations and RSVP tracking",
    "Identity and checkout",
  ],
  behavior: `one('#event-name').oninput=e=>one('#ticket-title').textContent=e.target.value.trim()||'Your event';
  all('[data-tone]').forEach(b=>b.onclick=()=>{one('.ticket').style.background=b.dataset.tone;all('[data-tone]').forEach(x=>x.setAttribute('aria-pressed',x===b))});`,
  palette: {
    light: ["#faf6ed", "#ffffff", "#201a2a", "#6e6470", "#e5dfea", "#22211d", "#fff8ee"],
    dark: ["#171420", "#252030", "#fcfaff", "#c0b6cd", "#3d3749", "#ffc5a3", "#23140c"],
  },
  style: `
    .logo i,.burst{border-radius:0;background:#ff6435;clip-path:polygon(50% 0,60% 26%,85% 8%,77% 37%,100% 42%,76% 55%,96% 80%,65% 73%,60% 100%,44% 77%,21% 98%,25% 66%,0 63%,21% 46%,2% 26%,35% 29%)}
    .hero{padding-top:60px}.copy h1{line-height:.98;font-weight:750;letter-spacing:-.059em;word-spacing:.035em}.copy em{font:italic 1.04em Georgia,serif}
    .posters{container-type:inline-size;aspect-ratio:1.02;position:relative;color:#211f1a}
    .posters>div,.ticket{border:2px solid #211f1a;border-radius:3cqw;box-shadow:.9cqw 1cqw #211f1a;background:#ff703b;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between}
    .posters>div{position:absolute;font-size:3.2cqw;width:58%;height:83%;padding:5cqw}
    .posters small{font:bold 2.8cqw monospace;color:inherit}.posters .flyer{background:#cab5fe;transform:rotate(-12deg);left:6%;top:3%}
    .flyer b,.pass strong{font-size:11.2cqw;letter-spacing:-.08em;line-height:.88}.posters .pass{transform:rotate(12deg);right:8%;bottom:4%}
    .record{width:92%;aspect-ratio:1;background:radial-gradient(circle,#cab5fe 0 3%,#ff703b 3% 18%,transparent 19%),repeating-radial-gradient(#292332 0 3px,#504651 3px 4px);border-radius:50%}
    .burst{width:26cqw;aspect-ratio:1;background:#23201b;align-self:flex-end}.barcode{height:28px;background:repeating-linear-gradient(90deg,#211f1a 0 2px,transparent 2px 6px,#211f1a 6px 11px,transparent 11px 13px,#211f1a 13px 14px,transparent 14px 16px)}
    .workshop{display:grid;grid-template-columns:1fr 1fr;gap:36px}.workshop>*{min-width:0}#event-name{display:block;width:100%;border:1px solid var(--line);background:var(--surface);padding:14px;font:inherit;border-radius:10px;color:inherit;margin:10px 0 18px}
    .ticket{padding:24px;color:#211f1a;gap:20px;border-radius:14px;box-shadow:4px 4px #211f1a;background:#ff6435}.ticket strong{font-size:clamp(32px,4vw,64px);line-height:.94;letter-spacing:-.05em;overflow-wrap:anywhere}
    @media(max-width:760px){.workshop{grid-template-columns:1fr}.copy h1{font-size:12vw}}`,
});
export const saas: TemplateFamily = {
  category: "SaaS",
  system: {
    slug: "signal",
    brand: "Signal",
    category: "Productivity",
    summary: "Bold type, playful product illustrations and hands-on demonstrations for software launch pages.",
    light: ["#fcfaf8", "#ffffff", "#201a2a", "#6e6470", "#e5dfea", "#6740c2", "#ffffff"],
    dark: ["#171420", "#252030", "#fcfaff", "#c0b6cd", "#3d3749", "#c9afff", "#1b1232"],
    font: "Arial, Helvetica, sans-serif",
    display: "Arial, Helvetica, sans-serif",
    weight: 650,
    radius: 12,
    rules: [
      "Lead with a short product promise, a primary button to try the product and a quieter pricing link.",
      "Keep one expressive illustration beside the main heading. For reporting products, center the heading over the chart.",
      "Use a 90% content width capped at 1260px. Stack the product and the copy at 760px.",
      "Pair the two plans on desktop. Keep rates, billing terms and local form feedback visible on phones.",
    ],
  },
  templates: [notes, reports, events],
};
