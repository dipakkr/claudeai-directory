import type { WebsiteDesign } from "./types";

const sans = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
const runs = [
  { name: "Riverside loop", date: "Sun, May 17", distance: 8.24, seconds: 2480, route: "M180 236L129 167L172 132L205 162L266 112L324 124L405 78L454 104L497 91L523 141L453 165L407 156L357 190L373 219L415 198L439 230L360 278L305 259L280 220L249 235L233 210Z" },
  { name: "Market hill", date: "Thu, May 14", distance: 5.12, seconds: 1657, route: "M334 204L373 219L415 198L439 230L498 196L529 245L463 284L415 270L360 292L288 268L243 200L281 170L313 185Z" },
  { name: "Park intervals", date: "Tue, May 12", distance: 6.64, seconds: 1966, route: "M125 127L170 91L214 150L268 109L314 123L357 103L380 142L319 175L273 159L208 207L141 186L115 151Z" },
];

export const activityApp: WebsiteDesign = {
  slug: "strava", brand: "Strava", category: "Fitness", example: "Strideway",
  summary: "A running log with mapped routes, pace and distance metrics, and a weekly training goal.",
  light: ["#f5f5f6","#ffffff","#202329","#60666d","#e0e2e5","#cf4105","#ffffff"],
  dark: ["#131517","#1d2023","#fafafa","#b2b7be","#34393f","#ff8046","#191311"],
  font: sans, display: sans, weight: 720, radius: 14,
  rules: [
    "Use a compact activity bar with a unit switch and the runner’s initials.",
    "Place a large street map beside a narrower log of recent runs, with the selected run’s stats beneath the map.",
    "Draw the active route in vivid orange with a contrasting outline. Keep water, parks and street grids quiet.",
    "Use tabular figures for pace and duration and repeat the route shape in the selected activity row.",
    "Below 760px, stack the weekly goal and run list under the map. Keep all three metrics side by side.",
  ],
  body: `<header><div><b><svg viewBox="0 0 34 28" aria-hidden="true"><path fill="currentColor" d="M0 21L11 2H20L9 21ZM11 26L25 2H34L20 26Z"/></svg>Strideway</b>
    <div role="group" aria-label="Distance unit"><button aria-pressed="true">km</button><button aria-pressed="false">mi</button></div><strong>JR</strong></div></header>
  <main><article><div class="title"><h1>Riverside loop</h1><span id="date"></span></div>
    <div class="map"><svg viewBox="0 0 660 360" role="img" aria-label="Running route">
      <defs>
        <pattern id="streets" width="84" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(-31)">
          <path d="M0 0H84V56H0ZM42 0V56M0 28H84" stroke="var(--road)" fill="none" stroke-width="3"/>
          <path d="M0 14H84M21 28V56M63 28V56" stroke="var(--road)" stroke-width="1.4"/>
        </pattern>
        <path id="bridges" d="M-25 282L172 132L205 162L266 112L324 124L563 -12M69 -20L260 257L360 292L713 86M260 -18L459 266L591 350M-24 94L136 178L240 208L320 184L432 121L520 93L740 58M101 387L299 261L390 291L513 219L691 221"/>
      </defs>
      <rect x="-660" y="-360" width="1980" height="1080" fill="url(#streets)"/>
      <path fill="var(--grass)" d="M0 22L87 6L161 68L117 104L64 82L0 97ZM149 124L174 106L217 156L266 118L304 129L269 154L208 203L181 172ZM431 240L519 192L579 259L506 317L447 296ZM238 335L329 301L378 346L355 360H219Z"/>
      <g fill="none"><path stroke="var(--water)" stroke-width="41" d="M-30 333C103 211 203 272 280 191S421 164 475 106S548 82 690 -4"/>
      <use href="#bridges" stroke="var(--edge)" stroke-width="10"/><use href="#bridges" stroke="var(--road)" stroke-width="7"/></g>
      <g fill="var(--label)" font-size="11" letter-spacing="2"><text x="206" y="54">NORTH BANK</text><text x="75" y="311">WEST END</text><text x="433" y="328">OLD MARKET</text><text x="532" y="157">EASTSIDE</text></g>
      <g fill="none" stroke="var(--road)" stroke-linejoin="round" stroke-width="10"><path id="route"/><use href="#route" stroke="#ff5008" stroke-width="5.5"/></g>
      <circle id="start" r="8" stroke="white" stroke-width="3" fill="#21272c"/>
    </svg><div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div></div>
    <div class="stats" aria-live="polite"><p>Distance<b></b></p><p>Moving time<b></b></p><p>Avg. pace<b></b></p></div></article>
  <aside><section><h2>Weekly goal</h2><span>May 11 – 17</span><p><b id="distance"></b><span id="goal"></span></p>
    <div class="bar"><i></i></div><span id="remaining"></span></section>
    <nav aria-label="Running history"><h2>Recent runs</h2>
      ${runs.map(r => `<button><svg viewBox="0 0 660 360" aria-hidden="true"><path d="${r.route}" stroke="currentColor" stroke-linejoin="round" fill="none" stroke-width="23"/></svg><span>${r.name}<small>${r.date}</small></span><strong></strong></button>`).join("")}
    </nav></aside></main>`,
  css: `body{font-size:14px;font-variant-numeric:tabular-nums}
  header,article,section,nav{background:var(--surface);border:1px solid var(--line)}
  header{border-width:0 0 1px}header>div,main{width:min(94%,1180px);margin:auto}
  header>div,header b,header div div,.title,.stats,nav button{display:flex;align-items:center}
  header>div{height:68px;gap:18px}header b{margin-right:auto;gap:8px;font-size:23px;letter-spacing:-.065em}
  header svg{width:31px;color:#ff5008}header strong{border-radius:50%;padding:10px;background:var(--ink);color:var(--surface);font-size:12px}
  button{border:0;background:none;color:var(--ink)}header div div{border:1px solid var(--line);padding:3px;border-radius:30px}
  header button{border-radius:20px;padding:6px 13px;font-weight:600}header button[aria-pressed=true]{background:var(--ink);color:var(--surface)}
  main{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(294px,1fr);gap:20px;margin-block:24px;min-height:calc(100svh - 117px)}
  article,section,nav{border-radius:var(--radius)}article,aside,nav{display:flex;flex-direction:column}
  .title{padding:23px;justify-content:space-between;gap:8px;flex-wrap:wrap}h1{font-size:clamp(25px,3vw,34px);letter-spacing:-.05em}
  span,small,.stats{color:var(--muted)}h2{font-size:19px;letter-spacing:-.035em}
  .map{flex:1;position:relative;min-height:292px;overflow:hidden;background:#e9e7e2;--road:#fff;--edge:#d6d3cc;--grass:#c3dfb7;--water:#9bcced;--label:#63675f}
  [data-theme=dark] .map{background:#252b33;--road:#434951;--edge:#19242c;--grass:#305748;--water:#28597b;--label:#bcc7d3}
  .map svg{position:absolute;width:100%;height:100%;transition:transform .2s}
  .zoom{position:absolute;bottom:16px;right:16px;background:var(--surface);box-shadow:0 2px 8px #12151a20;border-radius:8px}
  .zoom button{display:block;width:37px;height:36px;font-size:21px}.zoom button+button{border-top:1px solid var(--line)}button:disabled{opacity:.35;cursor:default}
  .stats{padding:23px 4%;font-size:13px}.stats p{flex:1}.stats p+p{padding-left:5%;border-left:1px solid var(--line)}
  .stats b,#distance{display:block;color:var(--ink);font-size:clamp(22px,3vw,35px);margin-top:6px;letter-spacing:-.05em}.stats small{font-size:14px;font-weight:500;letter-spacing:0}
  aside{gap:18px}section,nav{padding:22px}section>span:first-of-type{float:right;margin-top:-20px;font-size:13px}
  section p{display:flex;gap:7px;align-items:baseline;margin:16px 0 12px}.bar{background:var(--line);height:9px;border-radius:12px;overflow:hidden;margin-bottom:11px}.bar i{display:block;background:#ff5008;height:100%;border-radius:inherit}
  nav{gap:9px;flex:1;padding:18px 13px}nav h2{margin:3px 7px 8px}
  nav button{flex:1;min-height:70px;gap:7px;border-radius:10px;border:1px solid transparent;text-align:left;padding:9px}
  nav svg{width:48px;color:var(--muted)}nav span{color:inherit;font-weight:600}nav small{display:block;margin-top:5px;font-weight:400}nav strong{font-size:12px;margin-left:auto}
  nav button:hover{background:var(--bg)}nav button[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,transparent)}nav button[aria-pressed=true] svg{color:var(--accent)}
  @media(max-width:759px){main{grid-template-columns:1fr;gap:14px;margin-block:14px}.title{padding:17px}.map{min-height:0;flex:auto;aspect-ratio:1.55}.stats{padding:17px 4%;font-size:12px}.stats p+p{padding-left:3%}.stats small{font-size:11px}aside{gap:14px}section{padding:17px}header>div{height:56px;gap:9px}header b{font-size:20px}}
  @media(max-width:410px){.stats b{font-size:19px}.title span{font-size:12px}nav svg{width:39px}}`,
  js: `const runs = ${JSON.stringify(runs)};
  const one = s => document.querySelector(s), all = s => document.querySelectorAll(s);
  const units = all('header button'), entries = all('nav button'), zoom = all('.zoom button');
  let selected = 0, miles = false, level = 0;
  const clock = n => Math.floor(n/60) + ':' + String(n%60).padStart(2,'0');
  function scale(step) {
    level = step;
    one('.map svg').style.transform = 'scale(' + (1+step*.35) + ')';
    zoom[0].disabled = level === 3;
    zoom[1].disabled = !level;
  }
  function draw() {
    const run = runs[selected], unit = miles ? 'mi' : 'km', factor = miles ? 1/1.609344 : 1;
    const total = runs.reduce((sum,r) => sum + r.distance,0);
    const distance = d => (d*factor).toFixed(2);
    one('h1').textContent = run.name;
    one('#date').textContent = run.date;
    const route = one('#route');
    route.setAttribute('d', run.route);
    const start = route.getPointAtLength(0);
    one('#start').setAttribute('cx', start.x);
    one('#start').setAttribute('cy', start.y);
    all('.stats b').forEach((b,i) => {
      b.textContent = [distance(run.distance),clock(run.seconds),clock(Math.round(run.seconds/(run.distance*factor)))][i];
      const small = document.createElement('small');
      small.textContent = [' '+unit,'',' /'+unit][i];
      b.append(small);
    });
    one('#distance').textContent = distance(total);
    one('#goal').textContent = '/ '+ distance(25) + ' ' + unit;
    one('.bar i').style.width = total*4 + '%';
    one('#remaining').textContent = distance(25-total) + ' ' + unit + ' to go';
    units.forEach((b,i) => b.setAttribute('aria-pressed',String(Boolean(i) === miles)));
    entries.forEach((b,i) => {
      b.setAttribute('aria-pressed',String(i === selected));
      b.querySelector('strong').textContent = distance(runs[i].distance) + ' ' + unit;
    });
  }
  entries.forEach((b,i) => b.onclick = () => {selected = i; scale(0); draw();});
  units.forEach((b,i) => b.onclick = () => {miles = Boolean(i); draw();});
  zoom[0].onclick = () => scale(level+1);
  zoom[1].onclick = () => scale(level-1);
  scale(0);
  draw();`,
};
