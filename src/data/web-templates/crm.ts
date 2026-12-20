import type { ProjectTemplate, TemplateFamily } from "./types";
import { baseScript, dialog, editorScript, icon, search, ui } from "./workspace-ui";

const crmStyles =
  ui +
  `
.brand { display:flex; align-items:center; gap:9px; font-size:25px; letter-spacing:-.04em; font-family:var(--display) }
.brand svg { color:var(--accent) }
.top { padding:13px clamp(16px,3vw,55px); border-bottom:1px solid var(--line); background:var(--surface) }
.top .face { --tone:var(--accent) }
.top .muted { padding-right:12px; margin-right:3px; border-right:1px solid var(--line) }
main { padding:clamp(14px,3vw,55px); display:grid; grid-template-columns:minmax(0,1fr); gap:20px; max-width:1560px; margin:auto }
h1 { font-size:clamp(32px,3.55vw,52px) }
h2 { font-size:23px; letter-spacing:-.04em }
h3 { font-family:var(--font); font-weight:600 }
header p { margin-top:5px; font-size:13px }
.brand i { color:var(--accent) }
.kicker { font-size:11px; letter-spacing:.08em }
.company { display:inline-grid; place-items:center; flex-shrink:0; font-size:19px; width:33px; height:33px; border-radius:10px; color:white; font-weight:700 }
.face { border-radius:50% }
.tag { border-radius:24px }
.clamp { overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
@media(max-width:600px){
  main { gap:14px }
  .top .muted { display:none }
  .brand { font-size:22px }
}`;
function masthead(title: string) {
  return `<div class="top between"><div class="brand">
    <svg width="28" height="28" viewBox="0 0 30 30" aria-hidden="true" fill="currentColor"><path d="M2 3Q14 3 14 15Q2 15 2 3M2 16Q14 16 14 28Q2 28 2 16M28 3Q16 3 16 15Q28 15 28 3M28 16Q16 16 16 28Q28 28 28 16"/></svg>
    ${title}</div><div class="row"><span class="muted">Sales workspace</span><span class="face">MJ</span>Mira Jones</div></div>`;
}
const identities = `
const companies=['Nimbus','Layer Works','Forma','Everoak','Quarry','Monogram','Ventus','Folio','Fieldstone','Sunday Co.','Contour','Relay'];
const owners=['Mira Jones','Alex Ross','Dana Park'];
function logo(index){
  const colors=['#3b55bf','#135e45','#c34e25','#453079','#087885','#293546','#977012','#38744a','#a7406a','#695fc7','#24445a','#ad393a'];
  const signs=['✺','◩','F','✦','◍','M','◆','◪','✲','☀','C','◈'];
  const n=index%colors.length;
  return '<span class="company" aria-hidden="true" style="background:'+colors[n]+'">'+signs[n]+'</span>';
}
`;

const pipeline: ProjectTemplate = {
  slug: "sales-pipeline",
  title: "Sales pipeline",
  example: "Bramble",
  summary: "Move deals between stages, edit values and see open and won revenue update across the board.",
  components: [
    {
      name: "Pipeline totals",
      selector: "#totals",
      description: "Recalculate open value and booked revenue when a deal moves or a filter changes.",
    },
    {
      name: "Owner filters",
      selector: "#controls",
      description: "Combine text and owner filters to narrow the visible pipeline.",
    },
    {
      name: "Deal board",
      selector: "#board",
      description: "Drag, use arrow shortcuts or open a card to change its stage.",
    },
    {
      name: "Opportunity card",
      selector: "#board .stage:first-child .deal:first-of-type",
      description: "Inspect the account, value and owner before editing a deal.",
    },
  ],
  tasks: [
    "Create a deal with a company name, value and owner.",
    "Move it to Won using drag and drop, the edit form or Shift + Right Arrow.",
    "Filter by owner and compare won revenue with open value.",
  ],
  integrations: [
    "A shared store for deals, pipeline stages and activity history",
    "Workspace identity, ownership checks and conflict handling",
  ],
  body:
    masthead("Bramble") +
    `
    <main>
      <header class="between"><div><h1>Sales pipeline</h1><p id="totals" aria-live="polite"></p></div><button id="add" class="primary">${icon("plus")}Add deal</button></header>
      <section class="between" id="controls">${search("Search deals or companies")}<select id="owner" aria-label="Filter by owner"></select></section>
      <section id="board" aria-label="Pipeline stages"></section>
      <small>Open a card to edit. Drag between stages or focus a card and press Shift + ← or → to move it.</small>
    </main>${dialog}`,
  css:
    crmStyles +
    `
#totals strong { color:var(--ink) }
#board { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; align-items:stretch }
.stage { min-width:0; padding:10px; border-radius:17px; background:color-mix(in srgb,var(--tone) 7%,var(--surface)); border:1px solid color-mix(in srgb,var(--tone) 13%,var(--line)) }
.stage.active { outline:2px dashed var(--tone); outline-offset:2px }
.stage>header { padding:4px 4px 12px }
.stage h3 { font-size:14px }
.stage .dot { display:inline-block; width:9px; height:9px; background:var(--tone); margin-right:7px; border-radius:50% }
.stage header b { font-size:20px; font-weight:550; letter-spacing:-.035em }
.stage .count { color:var(--tone); margin-left:4px; font-size:12px }
.stage header button { padding:5px; min-height:25px; border-radius:50% }
.deal { display:block; text-align:left; padding:15px; width:100%; margin-bottom:9px; box-shadow:0 2px 4px #14231805; cursor:grab; overflow-wrap:anywhere }
.deal:active { cursor:grabbing }
.deal:hover { background:var(--surface); transform:translateY(-1px) }
.deal .row { margin-bottom:18px; font-size:14px; letter-spacing:-.01em }
.deal small { display:block; font-size:12px; font-weight:400; margin-bottom:5px }
.deal strong { font-weight:600; font-size:17px; letter-spacing:-.025em }
.deal .face { width:25px; height:25px; font-size:10px }
@media(max-width:890px){#board { grid-template-columns:repeat(2,minmax(0,1fr)) }}
@media(max-width:500px){#board { grid-template-columns:minmax(0,1fr) }}
`,
  js:
    baseScript +
    editorScript +
    identities +
    `
const stages=['Discovery','Proposal','Negotiation','Won'];
const deals=['Brand platform','Team license','Design sprint','Launch support','Annual renewal','Studio identity','Growth plan','Site migration','Pilot expansion','Research program','Enterprise plan','Member portal'].map((title,id)=>({
  id,company:companies[id],title,amount:[18500,9800,12600,24000,16300,15200,4800,7800,17000,8100,34600,12300][id],
  stage:stages[id%4],owner:owners[id%3]
}));
$('owner').innerHTML=options(['All owners',...owners]);
function draw(){
  const q=$('search').value.trim().toLowerCase();
  const visible=deals.filter(d=>(!$('owner').selectedIndex||d.owner===$('owner').value)&&(d.title+' '+d.company).toLowerCase().includes(q));
  const total=list=>money(list.reduce((sum,d)=>sum+d.amount,0));
  $('totals').innerHTML='<strong>'+total(visible.filter(d=>d.stage!=='Won'))+'</strong> open · <strong>'+total(visible.filter(d=>d.stage==='Won'))+'</strong> won · '+visible.length+' deals';
  $('board').innerHTML=stages.map((stage,i)=>{
    const matches=visible.filter(d=>d.stage===stage);
    return '<section class="stage" data-index="'+i+'" style="--tone:var(--'+['blue','orange','red','green'][i]+')">'
      +'<header><div class="between"><h3><i class="dot"></i>'+stage+' <span class="count">'+matches.length+'</span></h3>'
      +'<button aria-label="Add deal to '+stage+'">${icon("plus", 14)}</button></div><b>'+total(matches)+'</b></header>'
      +(matches.map(d=>'<button class="deal" draggable="true" data-id="'+d.id+'" aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight">'
        +'<span class="row">'+logo(d.id)+'<b>'+escapeText(d.company)+'</b></span><small>'+escapeText(d.title)+'</small>'
        +'<span class="between"><strong>'+money(d.amount)+'</strong><span title="'+d.owner+'" aria-label="'+d.owner+'">'+avatar(d.owner)+'</span></span></button>').join('')
        ||'<div class="empty">No matching deals</div>')+'</section>';
  }).join('');
}
function form(deal,stage='Discovery'){
  const d=deal||{stage,owner:$('owner').value};
  edit(deal?'Edit deal':'Add deal',field('Company','company',d.company)+field('Opportunity','title',d.title)+field('Value in USD','amount',d.amount,null,'number')+field('Owner','owner',d.owner,owners)+field('Stage','stage',d.stage,stages),values=>{
    Object.assign(d,values,{amount:+values.amount});
    if(!deal)deals.unshift(Object.assign(d,{id:deals.length}));
    $('search').value='';
    if($('owner').value!==d.owner)$('owner').selectedIndex=0;
    draw();return 'Deal saved';
  },deal?'Save changes':'Create deal');
}
function findDeal(card){return deals.find(d=>d.id===+card.dataset.id)}
function move(card,index){
  const deal=findDeal(card);
  if(!stages[index]||deal.stage===stages[index])return;
  deal.stage=stages[index];draw();
  $('board').querySelector('[data-id="'+deal.id+'"]').focus();
  notify(deal.company+' moved to '+deal.stage);
}
$('board').onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.matches('.deal'))form(findDeal(button));
  else form(null,stages[button.closest('.stage').dataset.index]);
};
$('board').onkeydown=event=>{
  const card=event.target.closest('.deal');
  if(card&&event.shiftKey&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    move(card,+card.closest('.stage').dataset.index+(event.key==='ArrowRight'?1:-1));
  }
};
let dragged;
$('board').ondragstart=e=>{
  dragged=e.target.closest('.deal');
  if(dragged)e.dataTransfer.setData('text/plain',dragged.dataset.id);
};
$('board').ondragover=e=>{
  const stage=e.target.closest('.stage');
  if(!dragged||!stage)return;
  e.preventDefault();stage.classList.add('active');
};
$('board').ondragleave=e=>{
  const stage=e.target.closest('.stage');
  if(stage&&!stage.contains(e.relatedTarget))stage.classList.remove('active');
};
function clearDrag(){
  dragged=null;
  document.querySelectorAll('.stage.active').forEach(el=>el.classList.remove('active'));
}
$('board').ondragend=clearDrag;
$('board').ondrop=e=>{
  const stage=e.target.closest('.stage');
  if(!dragged||!stage)return;
  e.preventDefault();move(dragged,+stage.dataset.index);clearDrag();
};
$('search').oninput=$('owner').onchange=draw;
$('add').onclick=()=>form();
draw();
`,
};

const customers: ProjectTemplate = {
  slug: "customer-directory",
  title: "Customer directory",
  example: "Linden",
  summary: "Search accounts, edit contact records and capture a note in the selected customer’s history.",
  components: [
    {
      name: "Account list",
      selector: "#directory",
      description: "Choose a company to open its record beside the directory.",
    },
    {
      name: "Customer profile",
      selector: "#profile",
      description: "Review the account plan, contract value and contact information.",
    },
    {
      name: "Interaction history",
      selector: "#history",
      description: "Browse a timeline and add private notes to a sample record.",
    },
  ],
  tasks: [
    "Search for Forma and open its record.",
    "Update the customer’s plan and contract value.",
    "Save a note and confirm it stays with the same company when switching profiles.",
  ],
  integrations: ["Secure customer and billing records", "Account-specific access to timestamped team notes"],
  body:
    masthead("Linden") +
    `
    <main><header class="between"><div><h1>Customers</h1><p id="total"></p></div><button class="primary" id="new">${icon("plus")}Add customer</button></header>
      <div class="split"><section class="card" id="directory">${search("Search company or contact")}<div id="results"></div></section>
      <div class="detail"><section id="profile" tabindex="-1" class="card"></section>
        <section id="history" class="card"><h2>Activity</h2>
          <div id="compose"><textarea aria-label="Account note" required maxlength="500" rows="2" placeholder="Write a note for this account…"></textarea><button id="saveNote" type="button" class="primary">Save note</button></div>
          <div id="notes"></div>
        </section>
      </div></div></main>${dialog}`,
  css:
    crmStyles +
    `
main { max-width:1200px }
.split { display:grid; grid-template-columns:minmax(260px,32%) minmax(0,1fr); gap:18px; align-items:start }
.detail { display:grid; gap:16px; min-width:0 }
#directory { padding:12px }
.search { max-width:none; margin-bottom:12px }
#results { max-height:660px; overflow:auto }
#results button { display:flex; width:100%; justify-content:start; padding:11px; gap:11px; text-align:left; border:1px solid transparent; margin-bottom:2px }
#results button[aria-pressed=true] { background:var(--tint); border-color:color-mix(in srgb,var(--accent) 35%,transparent) }
#results button small { display:block; margin-top:3px; font-weight:400 }
#results button svg { margin-left:auto; color:var(--accent) }
#profile { position:relative; overflow:hidden; padding-top:92px }
#profile::before { content:""; position:absolute; inset:0 0 auto; height:65px; background:repeating-radial-gradient(ellipse 90% 650% at 0% 170%,transparent 0 6px,#e3ffbe44 6px 7px),linear-gradient(115deg,#133e31,#238264 55%,#e3e993) }
#profile .company { width:58px; height:58px; font-size:34px; border-radius:16px; box-shadow:0 0 0 5px var(--surface); position:absolute; top:36px }
#profile h2 { font-size:30px }
#profile header { margin:8px 0 17px }
dl { display:grid; grid-template-columns:1fr 1fr; gap:18px; margin:0; padding-top:18px; border-top:1px solid var(--line) }
dt { color:var(--muted); font-size:12px }
dd { font-size:14px; font-weight:550; margin:3px 0 0 }
#compose { display:grid; gap:9px; margin:16px 0; justify-items:end }
textarea { width:100%; resize:vertical }
#notes article { border-top:1px solid var(--line); padding:12px 0; display:flex; gap:12px; align-items:start; font-size:13px }
#notes article p { white-space:pre-wrap; margin-top:4px }
@media(max-width:720px) {
  .split { grid-template-columns:minmax(0,1fr) }
  #results { max-height:180px }
}
`,
  js:
    baseScript +
    editorScript +
    identities +
    `
const plans=['Starter','Business','Enterprise'];
const records=['Ren Lee','Mia Shaw','Jon Bell','Lou Day','Max Cole','Pia Chan','Ann Diaz','Dan Li','Lia White','Val Sun'].map((name,id)=>({
  id,company:companies[id],name,email:name.toLowerCase().replace(' ','.')+'@studio.example',
  value:1200*(id+3),plan:plans[(id+1)%3],draft:'',
  notes:[{author:owners[id%3],when:'May 14',text:['Confirmed the new reporting cadence with the finance team.','The pilot is complete. Schedule onboarding next week.','Send the renewal proposal by Friday.'][id%3]},
    {author:owners[(id+1)%3],when:'May 6',text:'Welcome call with '+name+'. Shared setup notes and assigned a workspace owner.'}]
}));
let current=records[0];
const note=$('compose').querySelector('textarea');
function directory(){
  const q=$('search').value.trim().toLowerCase();
  const matches=records.filter(r=>(r.name+' '+r.company).toLowerCase().includes(q));
  $('results').innerHTML=matches.map(r=>'<button aria-pressed="'+(r===current)+'">'+logo(r.id)+'<span>'+escapeText(r.company)+'<small>'+escapeText(r.name)+'</small></span>'+(r===current?'${icon("arrow")}':'')+'</button>').join('')||'<p class="empty">No matching accounts</p>';
  [...$('results').children].forEach((b,i)=>b.onclick=()=>{
    if(!matches[i])return;
    current=matches[i];draw();$('profile').focus();
  });
}
function draw(){
  directory();
  $('total').textContent=records.length+' accounts · '+money(records.reduce((n,r)=>n+r.value,0))+' annual revenue';
  const r=current;
  $('profile').innerHTML=logo(r.id)+'<header class="between"><h2>'+escapeText(r.company)+'</h2><button id="change">${icon("edit")}Edit</button></header>'
    +'<dl><div><dt>Primary contact</dt><dd>'+escapeText(r.name)+'</dd></div><div><dt>Email</dt><dd>'+escapeText(r.email)+'</dd></div>'
    +'<div><dt>Plan</dt><dd>'+badge(r.plan)+'</dd></div><div><dt>Annual contract</dt><dd>'+money(r.value)+'</dd></div></dl>';
  $('change').onclick=()=>account(current);
  note.value=r.draft;note.setCustomValidity('');
  $('notes').innerHTML=r.notes.map(n=>'<article>'+avatar(n.author)+'<div><b>'+n.author+'</b> <small> · '+n.when+'</small><p>'+escapeText(n.text)+'</p></div></article>').join('');
}
function account(record){
  const r=record||{id:records.length,notes:[],draft:''};
  edit(record?'Edit customer':'Add customer',field('Company','company',r.company)+field('Contact','name',r.name)+field('Email','email',r.email,null,'email')+field('Plan','plan',r.plan,plans)+field('Annual contract in USD','value',r.value,null,'number'),data=>{
    Object.assign(r,data,{value:+data.value});
    if(!record)records.unshift(r);
    current=r;$('search').value='';draw();
    $('results').scrollTop=0;return 'Customer saved';
  });
}
note.oninput=()=>{current.draft=note.value;note.setCustomValidity('')};
$('saveNote').onclick=()=>{
  if(!note.value.trim()){note.setCustomValidity('Enter a note.');note.reportValidity();return}
  current.notes.unshift({author:owners[0],when:new Date().toLocaleTimeString(),text:note.value.trim()});
  current.draft='';draw();notify('Note added to '+current.company);
};
$('new').onclick=()=>account();
$('search').oninput=directory;
draw();
`,
};

const leads: ProjectTemplate = {
  slug: "lead-tracker",
  title: "Lead tracker",
  example: "Canopy",
  summary: "Prioritize inbound leads by fit, filter by source and assign the next sales follow-up.",
  components: [
    {
      name: "Lead summary",
      selector: "#summary",
      description: "Review stage counts and the share of all leads already qualified.",
    },
    {
      name: "Triage controls",
      selector: "#triage",
      description: "Combine stage tabs with a source filter and text search.",
    },
    {
      name: "Priority queue",
      selector: "#queue",
      description: "Sort by fit, open a prospect and record their next action.",
    },
  ],
  tasks: [
    "Show only leads from the website and sort by fit.",
    "Qualify a prospect, assign an owner and enter the next step.",
    "Add an inbound lead and check the updated counts.",
  ],
  integrations: [
    "Inbound form or webhook ingestion with deduplication",
    "Sales assignments and a follow-up notification service",
  ],
  body:
    masthead("Canopy") +
    `
    <main>
      <header class="between"><div><h1>Lead inbox</h1><p>Review inbound requests and assign a next step.</p></div>
      <button class="primary" id="new">${icon("plus")}Add lead</button></header>
      <section id="summary" aria-label="All leads"></section>
      <section class="card" id="triage"><div class="between"><div class="tabs" id="stages" aria-label="Lead stage" role="group"></div>
        <div class="actions">${search("Search leads")}<select aria-label="Lead source" id="source"></select></div></div>
        <div class="labels record"><span>Prospect</span><span>Source</span><span>Stage</span><button id="sort">Fit ↓</button><span>Next step</span><span>Owner</span></div>
        <div id="queue"></div></section>
    </main>${dialog}`,
  css:
    crmStyles +
    `
#summary { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px }
#summary article { padding:18px; position:relative; overflow:hidden }
#summary article:last-child { background:#144436; color:white }
#summary article:last-child small { color:#d3eddf }
#summary strong { display:block; font-size:33px; letter-spacing:-.05em; font-weight:500; margin-top:6px }
#summary .paint { display:flex; gap:2px; height:18px; margin-top:10px; transform:skew(-20deg) }
.paint i { flex:1; border-radius:2px }
.record { display:grid; grid-template-columns:minmax(0,1.5fr) 1fr 1fr minmax(70px,.7fr) minmax(0,1.3fr) 56px 19px; align-items:center; gap:12px; min-width:0; text-align:left; width:100%; padding:13px 6px; font-size:13px; border:none; border-radius:0; border-top:1px solid var(--line) }
.record small { display:block; margin-top:4px; font-weight:400 }
.record .face { margin:auto }
.record .tag { display:inline-block }
.record .fit { display:flex; gap:5px; align-items:center }
.fit i { height:6px; flex:1; border-radius:6px; background:linear-gradient(to right,var(--accent) var(--score),var(--line) var(--score)) }
.labels { font-size:12px; color:var(--muted); border-top:none; margin-top:18px; padding-block:6px }
#sort { padding:0; border:none; color:var(--ink); width:fit-content }
@media(max-width:850px){
  .record { grid-template-columns:minmax(0,1.4fr) 85px 60px 20px }
  .record>:nth-child(2),.record>:nth-child(5),.record>:nth-child(6) { display:none }
}
@media(max-width:610px){
  #summary { grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px }
  #summary article { padding:12px }
  #summary strong { font-size:24px; margin:0 }
  #triage .record { grid-template-columns:1fr 76px 38px; padding-inline:0; gap:5px }
  .record .company,.record>svg,.record .fit i { display:none }
  .record .tag { font-size:10px; padding:5px }
  .tabs button { padding:5px 6px }
}`,
  js:
    baseScript +
    editorScript +
    identities +
    `
const stages=['New','Contacted','Qualified'];
const sources=['Website','Event','Referral','Partner'];
const leads=['Anne Hsu','Leo Chen','Mika Patel','Ari Stone','Iris West','Ava Yu','Ken Hall','Taylor Wu','Drea Lane','Nina Cole','Nico Dean','Adam Kent'].map((name,id)=>({
  id,name,company:companies[id],source:sources[id%4],fit:[96,72,91,68,82,78,86,93,64,71,88,55][id],
  stage:stages[[0,2,1,0,2,1,0,2,1,0,0,0][id]],owner:owners[(id*2)%3],action:['Follow up','Book call','Send pricing','Product tour','Scope pilot'][id%5]
}));
let stage='All',order=-1;
$('source').innerHTML=options(['All sources',...sources]);
function draw(){
  const q=$('search').value.trim().toLowerCase();
  const counts=stages.map(s=>leads.filter(l=>l.stage===s).length);
  $('summary').innerHTML=[...stages,'Qualification rate'].map((label,i)=>{
    const ratio=(counts[i]??counts[2])/leads.length;
    return '<article class="card"><small>'+label+'</small><strong>'+(counts[i]??Math.round(100*ratio)+'%')+'</strong><div class="paint" aria-hidden="true">'
      +Array.from({length:24},(_,j)=>'<i style="background:'+['var(--orange)','var(--blue)','var(--accent)','#e9fc84'][i]+';opacity:'+(j<Math.round(ratio*24)?1:.16)+'"></i>').join('')+'</div></article>';
  }).join('');
  const matches=leads.filter(l=>(stage==='All'||stage===l.stage)&&(!$('source').selectedIndex||l.source===$('source').value)&&(l.name+' '+l.company).toLowerCase().includes(q)).sort((a,b)=>order*(a.fit-b.fit));
  $('queue').innerHTML=matches.map(l=>'<button class="record"><span class="row">'+logo(l.id)+'<span><b>'+escapeText(l.name)+'</b><small>'+escapeText(l.company)+'</small></span></span>'
    +'<span>'+l.source+'</span>'+badge(l.stage,['orange','blue','green'][stages.indexOf(l.stage)])+'<span class="fit">'+l.fit+'<i style="--score:'+l.fit+'%"></i></span>'
    +'<span>'+escapeText(l.action)+'</span><span title="'+l.owner+'">'+avatar(l.owner)+'</span>${icon("arrow")}</button>').join('')||'<p class="empty">No matching leads. Try another filter.</p>';
  $('queue').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>details(matches[i]));
}
function filters(){tabs('stages',['All',...stages],stage,item=>{stage=item;draw()})}
function details(current){
  const lead=current||{id:leads.length,fit:75};
  edit(current?'Review lead':'Add lead',field('Prospect','name',lead.name)+field('Company','company',lead.company)+field('Source','source',lead.source,sources)+field('Fit score (1–100)','fit',lead.fit,null,'number')+field('Stage','stage',lead.stage,stages)+field('Owner','owner',lead.owner,owners)+field('Next action','action',lead.action),data=>{
    Object.assign(lead,data,{fit:+data.fit});
    if(!current)leads.push(lead);
    if(stage!=='All')stage=lead.stage;
    if($('source').value!==lead.source)$('source').selectedIndex=0;
    $('search').value='';filters();draw();return 'Saved lead for '+lead.owner;
  });
  $('entry').elements.namedItem('fit').max='100';
}
$('new').onclick=()=>details();
$('sort').onclick=()=>{order*=-1;$('sort').textContent=order===1?'Fit ↑':'Fit ↓';draw()};
$('search').oninput=$('source').onchange=draw;
filters();draw();
`,
};

export const crm: TemplateFamily = {
  category: "CRM",
  system: {
    slug: "juniper",
    brand: "Juniper",
    category: "Productivity",
    summary: "Leaf greens and expressive serif headings bring a lighter touch to dense customer records.",
    light: ["#f8f8f2", "#ffffff", "#192e25", "#5e6c64", "#dedfd5", "#176049", "#ffffff"],
    dark: ["#111e19", "#1c2b25", "#edf4ed", "#b7c6bd", "#354a40", "#92e4b7", "#0a3327"],
    font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "Georgia, 'Times New Roman', serif",
    weight: 400,
    radius: 10,
    rules: [
      "Set editorial headings in a serif face and keep customer records in compact sans serif type.",
      "Reserve forest green for actions and selection. Pair every status tint with a short stage label.",
      "Choose rounded squares for companies and circles for people. Give repeated identities consistent marks.",
      "Preserve the account name, stage and value as columns collapse. Make the record editor reachable by keyboard and touch.",
    ],
  },
  templates: [pipeline, customers, leads],
};
