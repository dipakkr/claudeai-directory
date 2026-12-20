import type { ProjectTemplate, TemplateFamily } from "./types";
import { baseScript, dialog, editorScript, icon, search, ui } from "./workspace-ui";

const mark = `<svg width="30" height="30" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M2 16 16 2H27L13 16ZM2 30 16 16H27L13 30Z"/></svg>`;
const common =
  ui +
  `
.word { display:flex; align-items:center; gap:7px; font-size:21px; font-weight:700; letter-spacing:-.05em }
.word svg { color:var(--accent) }
main { margin:auto; max-width:1470px; padding:clamp(16px,3.3vw,52px); display:grid; grid-template-columns:minmax(0,1fr); gap:18px }
header>div>p { font-size:13px; margin-top:6px }
.bar { padding:13px clamp(16px,3.3vw,52px); background:var(--surface); border-bottom:1px solid var(--line) }
.bar nav { display:flex; gap:18px; font-size:13px; font-weight:550; color:var(--muted) }
nav a:hover { color:var(--accent) }
.track { height:7px; border-radius:5px; background:var(--line); overflow:hidden }
.track i { display:block; height:100%; background:var(--accent); border-radius:5px }
.line { border-top:1px solid var(--line); padding:14px 0 }
.line:last-child { padding-bottom:0 }
.record { display:grid; gap:10px; align-items:center; font-size:13px; overflow-wrap:anywhere }
.record b { font-weight:600 }
.record small { display:block; margin-top:3px }
@media(max-width:570px){
  .bar nav { order:3; width:100%; padding:6px 0 }
  main { gap:12px }
}`;

const analytics: ProjectTemplate = {
  slug: "analytics-dashboard",
  title: "Analytics dashboard",
  example: "Facet",
  summary: "Compare traffic and signups across reporting periods, then trace visits back to a channel or page.",
  components: [
    {
      name: "Report controls",
      selector: "#report",
      description: "Switch the reporting window between one, two and four weeks.",
    },
    {
      name: "Metric selector",
      selector: "#metrics",
      description: "Four accessible toggle buttons select the series plotted below.",
    },
    {
      name: "Trend chart",
      selector: "#trend",
      description: "A vector area plot with a comparison line and day-by-day values.",
    },
    {
      name: "Channel mix",
      selector: "#channels",
      description: "A segmented ring and text legend pair each traffic source with its share.",
    },
    { name: "Page report", selector: "#pages", description: "Sort popular paths by sessions or signups." },
  ],
  tasks: [
    "Set the window to 28 days and select Signups.",
    "Move the day slider to inspect a pair of values, then turn off the comparison.",
    "Sort the page report by signups.",
  ],
  integrations: [
    "Analytics events grouped by day, traffic source and path",
    "A reporting API with timezone and date-range controls",
  ],
  body: `<aside><div class="word">${mark}Facet</div>
    <div class="project"><span>F</span> Figment studio</div>
    <div class="kicker">Reports</div>
    <nav><a href="#report">${icon("grid")}Overview</a><a href="#trend">${icon("growth")}Trends</a><a href="#channels">${icon("stack")}Acquisition</a><a href="#pages">${icon("file")}Pages</a></nav>
    <div class="row user"><span class="face" style="--tone:var(--accent)">AK</span><div>Ari Kim<small>Workspace admin</small></div></div>
  </aside>
  <main>
    <header class="between" id="report"><div><h1>Site overview</h1><p id="window"></p></div>
      <div id="period" class="tabs" role="group" aria-label="Reporting period"></div></header>
    <section id="metrics" aria-label="Choose chart metric"></section>
    <div class="pair">
      <section class="card" id="trend">
        <div class="between"><h2 id="chartName"></h2><label class="row"><input type="checkbox" id="compare" checked> Previous period</label></div>
        <div class="chart"><div id="ticks"></div>
          <svg id="plot" viewBox="0 0 560 190" preserveAspectRatio="none" role="img" aria-labelledby="chartName reading"></svg>
          <input type="range" aria-label="Inspect day" min="0" id="cursor">
          <div class="between" id="dates"></div>
        </div>
        <output id="reading" for="cursor"></output>
      </section>
      <section class="card" id="channels"><h2>Traffic sources</h2><div class="ring"><div><strong id="total"></strong><small>Visits</small></div></div><div id="shares"></div></section>
    </div>
    <section class="card" id="pages"><div class="between"><h2>Top pages</h2><select id="order" aria-label="Order pages"><option>Most visits</option><option>Most signups</option></select></div>
      <div class="record kicker"><span>Page</span><span>Visits</span><span>Signups</span><span>Rate</span></div><div id="rows"></div></section>
  </main>`,
  css:
    common +
    `
body { display:grid; grid-template-columns:182px minmax(0,1fr) }
aside { display:flex; flex-direction:column; gap:11px; padding:25px 15px; background:var(--surface); border-right:1px solid var(--line) }
aside .kicker,.word { padding-left:10px }
.project { display:flex; gap:9px; align-items:center; padding:10px; border-radius:9px; border:1px solid var(--line); font-weight:550; margin:16px 0; font-size:13px }
.project span { padding:1px 6px; background:#292443; color:white; border-radius:6px }
nav a { display:flex; gap:11px; align-items:center; padding:10px 12px; border-radius:8px; font-size:13px; font-weight:550; color:var(--muted) }
nav a:first-child { background:var(--tint); color:var(--accent) }
.user { border-top:1px solid var(--line); margin-top:auto; padding-top:18px }
.user small { display:block; font-size:11px }
main { width:100%; padding:clamp(18px,2.65vw,44px) }
#metrics { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px }
#metrics button { display:grid; justify-content:stretch; text-align:left; gap:9px; padding:16px; border-radius:14px; font-size:13px; color:var(--muted) }
#metrics strong { display:block; font-size:clamp(20px,2.15vw,32px); color:var(--ink); letter-spacing:-.045em; font-weight:620 }
#metrics [aria-pressed=true] { background:var(--accent); color:var(--on-accent); border-color:var(--accent) }
#metrics [aria-pressed=true] strong { color:inherit }
#metrics [aria-pressed=true] .tag { color:inherit; background:color-mix(in srgb,currentColor 15%,transparent) }
.pair { display:grid; grid-template-columns:minmax(0,1fr) minmax(215px,31%); gap:16px }
#trend label { font-size:12px; gap:3px; color:var(--muted) }
.chart { position:relative; margin:27px 8px 14px 40px }
#ticks { position:absolute; right:calc(100% + 8px); top:-7px; width:38px; white-space:nowrap; height:205px; display:flex; flex-direction:column; justify-content:space-between; text-align:right }
#plot { width:100%; height:190px; overflow:visible }
#cursor { width:100%; position:absolute; top:0; height:190px; left:0; padding:0; margin:0; opacity:0; cursor:ew-resize }
.chart:focus-within { outline:2px solid var(--accent); outline-offset:6px }
#dates,#ticks { color:var(--muted); font-size:11px }
#dates { margin-top:10px }
#reading { font-size:12px; color:var(--muted) }
#reading b { color:var(--accent) }
.ring { display:grid; place-items:center; width:148px; height:148px; margin:16px auto; border-radius:50% }
.ring>div { text-align:center; width:75%; height:75%; background:var(--surface); border-radius:50%; display:grid; place-content:center }
.ring strong { font-size:22px; letter-spacing:-.05em }
#shares { font-size:12px; display:grid; gap:6px }
#shares i { display:inline-block; height:9px; width:9px; border-radius:3px; margin-right:8px }
.record { grid-template-columns:1fr 20% 20% 14%; text-align:right }
.record>:first-child { text-align:left }
.record.kicker { margin:22px 0 10px; font-size:10px }
@media(max-width:950px) {
  body { display:block }
  aside { flex-direction:row; padding:12px; justify-content:space-between; align-items:center; border-bottom:1px solid var(--line) }
  .project,aside .kicker,.user { display:none }
  nav { display:flex }
}
@media(max-width:740px) {
  .pair { grid-template-columns:minmax(0,1fr) }
  #metrics { grid-template-columns:repeat(2,minmax(0,1fr)) }
  #metrics button { padding:12px }
  aside { flex-wrap:wrap }
  nav { flex-wrap:wrap }
  nav a { font-size:12px; padding:6px }
  nav svg { display:none }
  .record { gap:5px }
  .record.kicker { letter-spacing:0; font-size:9px }
}`,
  js:
    baseScript +
    `
const visits = [420,573,596,504,694,706,582,720,613,790,1023,880,960,875,1082,940,856,1024,680,829,1020,1292,1054,1221,1370,1465,1312,1545,1109,1401,1150,1220,1450,1387,1586,1773,1352,1597,1637,1802,1511,1574,1794,1712,1659,1528,1938,2017,1884,1691,1813,1924,2088,2011,2432,2208];
const series = {
  Visits:visits, Visitors:visits.map((v,i)=>Math.round(v*(.69+i%4*.05))),
  Signups:visits.map((v,i)=>Math.round(v*(.04+i%6*.004))),
  'Page views':visits.map((v,i)=>Math.round(v*(1.6+i%3*.22)))
};
let metric='Visits',days=14;
const date=i=>'May '+(29-days+i);
const sum=list=>list.reduce((a,b)=>a+b,0);
const current=key=>series[key].slice(-days),previous=key=>series[key].slice(-days*2,-days);
const number=n=>n.toLocaleString('en-US');
function table(){
  const paths=['/','/pricing','/templates','/blog','/pricing/teams'];
  const split=(total,ratios)=>ratios.map((n,i)=>Math.round(total*sum(ratios.slice(0,i+1))/100)-Math.round(total*sum(ratios.slice(0,i))/100));
  const traffic=split(sum(current('Visits')),[42,22,16,12,8]);
  const signups=split(sum(current('Signups')),[20,45,13,4,18]);
  const ids=paths.map((_,i)=>i);
  if($('order').selectedIndex) ids.sort((a,b)=>signups[b]-signups[a]);
  $('rows').innerHTML=ids.map(i=>'<div class="record line"><b>'+paths[i]+'</b><span>'+number(traffic[i])+'</span><span>'+number(signups[i])+'</span><span>'+(100*signups[i]/traffic[i]).toFixed(1)+'%</span></div>').join('');
}
function chart(){
  const a=current(metric),b=previous(metric),compare=$('compare').checked;
  const cap=Math.ceil(Math.max(...a,...b)/4/25)*100;
  const x=i=>560*i/(days-1),y=n=>190-190*n/cap;
  const line=data=>data.map((v,i)=>(i?'L':'M')+x(i)+','+y(v)).join(' ');
  const ticks=[4,3,2,1,0];
  $('chartName').textContent=metric+' by day';
  $('ticks').innerHTML=ticks.map(t=>'<span>'+number(cap*t/4)+'</span>').join('');
  $('dates').innerHTML=[0,Math.floor(days/2),days-1].map(i=>'<span>'+date(i)+'</span>').join('');
  const i=+$('cursor').value;
  $('plot').innerHTML='<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".3"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".01"/></linearGradient></defs>'
    +ticks.map(t=>'<path d="M0 '+y(cap*t/4)+'H560" stroke="var(--line)" stroke-dasharray="3 3"/>').join('')
    +'<path d="'+line(a)+'L560 190H0Z" fill="url(#fill)"/>'
    +(compare?'<path d="'+line(b)+'" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 5"/>':'')
    +'<path d="'+line(a)+'" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>'
    +'<path d="M'+x(i)+' 0V190" stroke="var(--accent)" stroke-dasharray="3 3"/><circle cx="'+x(i)+'" cy="'+y(a[i])+'" r="5" stroke="var(--surface)" stroke-width="2" fill="var(--accent)"/>';
  $('reading').innerHTML=date(i)+' · <b>'+number(a[i])+'</b>'+(compare?' vs '+number(b[i])+' in prior period':'');
  $('cursor').setAttribute('aria-valuetext',$('reading').textContent);
}
function draw(){
  $('window').textContent='figment.example  ·  '+date(0)+' – 28, 2026';
  $('metrics').innerHTML=Object.keys(series).map(key=>{
    const count=sum(current(key)),rate=(100*(count/sum(previous(key))-1)).toFixed(1);
    return '<button aria-pressed="'+(key===metric)+'">'+key+'<strong>'+number(count)+'</strong>'+badge((rate>0?'↑ ':'↓ ')+Math.abs(rate)+'% vs prior',rate>0?'green':'red')+'</button>';
  }).join('');
  [...$('metrics').children].forEach((button,i)=>button.onclick=()=>{
    metric=Object.keys(series)[i];
    for(const b of $('metrics').children)b.setAttribute('aria-pressed',button===b);
    chart();
  });
  const colors=['var(--accent)','#26b8ac','#f8b348','#d3bafa'];
  const shares=days===7?[50,23,15,12]:days===14?[43,29,18,10]:[39,30,21,10];
  document.querySelector('.ring').style.background='conic-gradient('+shares.map((n,i)=>colors[i]+' '+sum(shares.slice(0,i))+'% '+sum(shares.slice(0,i+1))+'%').join(',')+')';
  $('total').textContent=number(sum(current('Visits')));
  $('shares').innerHTML=['Organic search','Direct','Referral','Social'].map((s,i)=>'<div class="between"><span><i style="background:'+colors[i]+'"></i>'+s+'</span><b>'+shares[i]+'%</b></div>').join('');
  $('cursor').max=days-1;
  $('cursor').value=Math.floor(days*.7);
  chart();table();
}
tabs('period',['7 days','14 days','28 days'],'14 days',label=>{days=parseInt(label);draw()});
$('cursor').oninput=$('compare').onchange=chart;
$('order').onchange=table;
draw();
`,
};

const operations: ProjectTemplate = {
  slug: "operations-dashboard",
  title: "Operations dashboard",
  example: "Dockline",
  summary: "Plan a studio production week, reschedule work and track each teammate’s assignments.",
  components: [
    {
      name: "Sprint header",
      selector: "#sprint",
      description: "Switch project scope or create a task for this week.",
    },
    {
      name: "Work schedule",
      selector: "#schedule",
      description: "Edit the owner, start day, duration and progress of a task directly from its timeline.",
    },
    {
      name: "Workload",
      selector: "#workload",
      description: "Compare remaining assigned days against a five-day week.",
    },
    {
      name: "Completion",
      selector: "#progress",
      description: "Track the share of finished tasks as records change.",
    },
  ],
  tasks: [
    "Create a two-day task starting on Thursday.",
    "Select its bar and mark it done.",
    "Switch projects and verify that progress and workloads reflect the filter.",
  ],
  integrations: ["Shared project and assignment storage", "Team directory and calendar availability"],
  body: `<div class="bar between"><div class="word">${mark}Dockline</div><div class="row">${icon("calendar")} May 18 – 22, 2026</div></div>
  <main><header class="between" id="sprint"><div><h1>Production week</h1><p>Studio 03 · Sprint 21</p></div>
    <div class="actions"><select id="project" aria-label="Project"></select><button id="add" class="primary">${icon("plus")}New task</button></div></header>
    <section id="schedule" class="card"><div class="between"><h2>Team schedule</h2><small>Select a task to edit</small></div>
      <div class="days"><span>Assignment</span><span>Mon 18</span><span>Tue 19</span><span>Wed 20</span><span>Thu 21</span><span>Fri 22</span></div>
      <div id="timeline"></div></section>
    <div class="bottom"><section class="card" id="workload"><h2>Remaining workload</h2><div id="roster"></div></section>
      <section class="card" id="progress"><div class="between"><h2>Task completion</h2>${icon("pulse", 24)}</div><div id="result"></div></section></div>
  </main>${dialog}`,
  css:
    common +
    `
main { padding-top:26px }
.days,.assignment { display:grid; grid-template-columns:minmax(165px,26%) repeat(5,minmax(0,1fr)); align-items:center }
.days { margin-top:16px; font-size:12px; color:var(--muted); text-align:center }
.days>:first-child { text-align:left }
.assignment { padding:10px 0; border-top:1px solid var(--line); min-height:61px; font-size:13px }
#timeline { margin-top:10px; background:repeating-linear-gradient(to right,var(--line) 0 1px,transparent 1px 20%) right/74% 100% no-repeat }
.assignment small { display:block; font-size:11px }
.assignment button { min-height:34px; text-align:left; justify-content:start; margin:0 5px; min-width:0; color:var(--tone); background:color-mix(in srgb,var(--tone) 14%,var(--surface)); border:none; border-left:3px solid var(--tone); border-radius:5px; padding:7px; font-size:12px }
.assignment button:hover { outline:1px solid var(--tone) }
.bottom { display:grid; grid-template-columns:1.8fr 1fr; gap:18px }
#roster { margin-top:14px; display:grid; gap:12px }
#roster .row { font-size:13px }
#roster b { width:100px }
#roster .track { flex:1 }
#progress { background:#30275e; color:white; border:none }
#progress small { color:#e6ddff }
#result strong { display:block; font-size:44px; letter-spacing:-.06em; margin-top:12px }
.blocks { display:flex; gap:3px; margin-top:20px }
.blocks i { flex:1; height:26px; border-radius:3px; background:#ffffff40 }
.blocks i.done { background:#c8ed77 }
@media(max-width:800px) {
  .days,.assignment { grid-template-columns:repeat(5,minmax(0,1fr)) }
  .days { font-size:11px }
  .days>:first-child { display:none }
  .assignment .row { grid-column:1/-1; margin-bottom:6px }
  .assignment button { grid-row:2; font-size:11px; margin:0 1px; padding:3px }
  #timeline { background:none }
  .bottom { grid-template-columns:minmax(0,1fr) }
}`,
  js:
    baseScript +
    editorScript +
    `
const people=['Luca Stone','Maya Ito','Sam Reid','Nina Chen'];
const projects=['Arc Studio','Mori House'];
const week=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const states=['Planned','Active','Done'];
const tasks=[
  ['Product brief',0,0,0,2,2],['Wireframes',1,0,1,2,1],['Product shoot',2,1,0,3,1],
  ['Visual library',3,0,2,3,0],['Photo selects',1,1,3,2,0],['Usage rights',0,1,0,1,2],
].map(([title,owner,project,start,length,state])=>({title,owner:people[owner],project:projects[project],start:week[start],length,state:states[state]}));
$('project').innerHTML=options(['All projects',...projects]);
function draw(){
  const visible=tasks.filter(t=>!$('project').selectedIndex||t.project===$('project').value);
  $('timeline').innerHTML=visible.map(t=>{
    const tone=['blue','accent','green'][states.indexOf(t.state)];
    return '<div class="assignment"><div class="row">'+avatar(t.owner)+'<div><b>'+escapeText(t.title)+'</b><small>'+t.project+' · '+t.owner+'</small></div></div>'
      +'<button aria-label="Edit '+escapeText(t.title)+'" style="grid-column:'+(week.indexOf(t.start)+2)+' / span '+t.length+';--tone:var(--'+tone+')">'+t.state+'</button></div>';
  }).join('');
  $('timeline').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>openTask(visible[i]));
  const done=visible.filter(t=>t.state==='Done').length;
  $('result').innerHTML='<strong>'+Math.round(100*done/visible.length)+'%</strong><small>'+done+' of '+visible.length+' tasks done</small><div class="blocks">'+visible.map((t,i)=>'<i class="'+(i<done?'done':'')+'"></i>').join('')+'</div>';
  $('roster').innerHTML=people.map(name=>{
    const days=visible.reduce((sum,t)=>sum+(t.owner===name&&t.state!=='Done'?+t.length:0),0);
    return '<div class="row">'+avatar(name)+'<b>'+name+'</b><div class="track"><i style="width:'+Math.min(100,days*20)+'%;background:var(--'+(days>5?'red':'accent')+')"></i></div><small>'+days+' / 5 days</small></div>';
  }).join('');
}
function openTask(task){
  const t=task||{project:$('project').value,start:'Monday',length:1};
  edit(task?'Edit task':'New task',field('Assignment','title',t.title)+field('Project','project',t.project,projects)+field('Owner','owner',t.owner,people)+field('Start','start',t.start,week)+field('Days','length',t.length,['1'])+field('Progress','state',t.state,states),values=>{
    if(task)Object.assign(task,values);else tasks.push(values);
    if($('project').value!==values.project)$('project').selectedIndex=0;
    draw();return 'Schedule updated';
  },task?'Save changes':'Create task');
  const fields=$('entry').elements;
  function choices(n){
    const days=5-week.indexOf(fields.namedItem('start').value);
    fields.namedItem('length').innerHTML=options(['1','2','3','4','5'].slice(0,days),String(Math.min(days,n)));
  }
  fields.namedItem('start').onchange=()=>choices(+fields.namedItem('length').value);
  choices(+t.length);
}
$('project').onchange=draw;
$('add').onclick=()=>openTask();
draw();
`,
};

const admin: ProjectTemplate = {
  slug: "team-admin",
  title: "Team admin panel",
  example: "Lumen",
  summary: "Manage workspace access with searchable members, role definitions and a local invitation flow.",
  components: [
    { name: "Access controls", selector: "#access", description: "Add members to a simulated invite queue." },
    {
      name: "Role definitions",
      selector: "#roles",
      description: "Filter by access level with role cards and member counts.",
    },
    {
      name: "Member table",
      selector: "#team",
      description: "Find members and change their role or suspend access.",
    },
    {
      name: "Audit trail",
      selector: "#activity",
      description: "Record session changes in chronological order, newest first.",
    },
  ],
  tasks: [
    "Filter members by Editor, then select a member to change their role.",
    "Invite another teammate with a unique email.",
    "Pause an active member and inspect the activity log.",
  ],
  integrations: [
    "An identity service with server-side role enforcement",
    "Email delivery and a durable audit log",
  ],
  body: `<div class="bar between"><div class="word">${mark}Lumen</div><nav><a href="#roles">Permissions</a><a href="#team">Members</a><a href="#activity">Activity log</a></nav><span class="row">${icon("shield")}Admin</span></div>
  <main><header id="access" class="between"><div><h1>Team access</h1><p id="seats"></p></div><button class="primary" id="add">${icon("plus")}Invite member</button></header>
    <section id="roles" aria-label="Role filters"></section>
    <section id="team" class="card"><div class="between"><h2>Members</h2>${search("Find by name or email")}<select id="filter" aria-label="Status"><option>All statuses</option><option>Active</option><option>Invited</option><option>Paused</option></select></div>
      <div class="record kicker"><span>Name</span><span>Role</span><span>Status</span><span>Last seen</span></div><div id="rows"></div></section>
    <section class="card" id="activity"><h2>Activity log</h2><div id="log"><p>No changes in this session.</p></div></section>
  </main>${dialog}`,
  css:
    common +
    `
main { max-width:1200px; padding-top:30px }
#roles { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px }
#roles button { display:grid; justify-content:stretch; font-weight:500; text-align:left; gap:6px; border-radius:14px; padding:16px 18px }
#roles button[aria-pressed=true] { background:var(--tint); border-color:var(--accent) }
#roles .token { padding:8px; background:var(--tint); color:var(--accent); border-radius:10px }
#roles strong { font-size:24px; letter-spacing:-.045em }
#team .search { margin-left:auto }
.record { grid-template-columns:minmax(155px,2fr) 1fr 1fr 1fr 42px }
.record.kicker { color:var(--muted); font-size:11px; margin:22px 0 10px }
#log p { padding-top:12px; font-size:13px }
#rows button { min-height:32px; padding:6px }
@media(max-width:680px){
  .record { grid-template-columns:1fr 1fr 42px }
  .record.kicker { display:none }
  #rows { margin-top:18px }
  .record .row { grid-column:1/-1 }
  .record>small { display:none }
  #roles { gap:5px }
  #roles button { padding:10px }
  #roles small,#roles .token { display:none }
  #roles .between { flex-direction:column }
}`,
  js:
    baseScript +
    editorScript +
    `
const roles=['Admin','Editor','Viewer'];
const permissions=['Manage access and billing','Create and edit projects','Read and comment'];
const team=['Irene Blair','Maya Patel','Leo Nash','Sana Cole','Owen Reed','Noah Finn','Finn Clark','Elle Park'].map((name,i)=>({
  name,role:roles[[0,1,2,1,1,2,0,2][i]],email:name.toLowerCase().replace(' ','.')+'@lumen.example',
  status:i===2?'Invited':i===5?'Paused':'Active',seen:['Now','10 min ago','—','2 hr ago','Yesterday','12 days ago','Today','3 days ago'][i]
}));
let role='';
function draw(){
  $('seats').textContent=team.length+' members · '+team.filter(m=>m.status==='Active').length+' active · Select a role to filter';
  const icons=['${icon("shield")}','${icon("edit")}','${icon("people")}'];
  $('roles').innerHTML=roles.map((item,i)=>'<button aria-pressed="'+(role===item)+'"><span class="between"><span class="row"><span class="token">'+icons[i]+'</span><b>'+item+'</b></span><strong>'+team.filter(m=>m.role===item).length+'</strong></span><small>'+permissions[i]+'</small></button>').join('');
  [...$('roles').children].forEach((button,i)=>button.onclick=()=>{role=role===roles[i]?'':roles[i];draw();$('roles').children[i].focus()});
  const q=$('search').value.trim().toLowerCase();
  const visible=team.filter(m=>(!role||m.role===role)&&(!$('filter').selectedIndex||m.status===$('filter').value)&&(m.name+' '+m.email).toLowerCase().includes(q));
  $('rows').innerHTML=visible.map(m=>'<div class="record line"><div class="row">'+avatar(m.name)+'<div><b>'+escapeText(m.name)+'</b><small>'+escapeText(m.email)+'</small></div></div><span>'+m.role+'</span>'+badge(m.status,m.status==='Active'?'green':m.status==='Invited'?'blue':'orange')+'<small>'+m.seen+'</small><button aria-label="Edit '+escapeText(m.name)+'">${icon("edit")}</button></div>').join('')||'<p class="empty">No members match. Try another role or name.</p>';
  $('rows').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>member(visible[i]));
}
function member(current){
  const person=current||{role:'Viewer'};
  edit(current?'Manage '+person.name:'Invite member',
    (current?'':field('Full name','name')+field('Email','email','',null,'email'))
    +field('Role','role',person.role,roles)
    +(current?field('Access','status',person.status,['Active','Invited','Paused']):'<p>Demo only. This queues a local invitation without sending email.</p>')
    +'<p role="alert" id="error"></p>',data=>{
    if(!current&&team.some(m=>m.email.toLowerCase()===data.email.toLowerCase())){
      $('error').textContent='This email already belongs to the team.';return;
    }
    if(current&&current.role==='Admin'&&current.status==='Active'&&(data.role!=='Admin'||data.status!=='Active')&&!team.some(m=>m!==current&&m.role==='Admin'&&m.status==='Active')){
      $('error').textContent='Keep one active admin.';return;
    }
    if(current)Object.assign(person,data);else team.unshift(Object.assign(person,data,{status:'Invited',seen:'—'}));
    if(!$('log').querySelector('[data-action]'))$('log').replaceChildren();
    const record=document.createElement('p');record.dataset.action='change';
    record.textContent=person.name+' · '+person.role+' · '+person.status+' · '+new Date().toLocaleTimeString();
    $('log').prepend(record);
    role='';$('search').value='';$('filter').selectedIndex=0;draw();
    return current?'Member updated':'Local invitation queued';
  },current?'Save changes':'Queue invitation');
}
$('add').onclick=()=>member();
$('search').oninput=$('filter').onchange=draw;
draw();
`,
};

export const dashboard: TemplateFamily = {
  category: "Dashboard",
  system: {
    slug: "aperture",
    brand: "Aperture",
    category: "Productivity",
    summary:
      "Violet controls, precise type and bright charts give reporting and operations tools a common rhythm.",
    light: ["#f6f7fb", "#ffffff", "#1e1c34", "#62657d", "#e2e4ee", "#6146db", "#ffffff"],
    dark: ["#10101b", "#1a1b2a", "#f4f3ff", "#b9b9d2", "#35364b", "#b6a3ff", "#1e1248"],
    font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    weight: 650,
    radius: 8,
    rules: [
      "Align the report title with its scope controls. Let them wrap above the data on narrower screens.",
      "Use one violet action per section. Pair lavender, teal and amber chart series with labels or numerical values.",
      "Set numbers in tabular figures. Keep thin dividers between rows and group controls with an 8px radius.",
      "Replace dense columns with stacked labels on phones. Keep editing and filtering in the same view.",
    ],
  },
  templates: [analytics, operations, admin],
};
