import type { WebsiteDesign } from "./types";

const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';

export const plannerApp: WebsiteDesign = {
  slug: "things",
  brand: "Things",
  category: "Productivity",
  example: "Daymark",
  summary: "A quiet personal planner with colorful lists, a blue selection state and focused daily tasks.",
  light: ["#ffffff", "#f4f6fa", "#222b3f", "#646f82", "#e4e8ef", "#1566db", "#ffffff"],
  dark: ["#1d2027", "#16191f", "#edf2fd", "#a4afc2", "#343945", "#80b6ff", "#0c2444"],
  font, display: font, weight: 700, radius: 9,
  rules: [
    "Anchor a narrow list sidebar beside a roomy, centered task column.",
    "Pair each list with a distinctive color and icon. Reserve blue for focus and actions.",
    "Keep task titles left aligned and project labels quiet at the right edge.",
    "Show progress as a thin line and a completed count. Keep completed tasks reversible.",
    "Turn the sidebar into scrollable list selectors on a phone.",
  ],
  body: `<aside>
    <div class="brand"><b>✓</b>Daymark</div>
    <nav id="lists" aria-label="Task lists"></nav>
    <h2>Projects</h2><nav id="projects" aria-label="Projects"></nav>
    <div class="person"><b>AM</b>Alex Morgan</div>
  </aside>
  <main>
    <header><div><p id="date"></p><h1></h1></div><button id="new" aria-expanded="false" aria-controls="create">＋ New task</button></header>
    <div class="progress"><progress aria-label="Task completion" value="0" max="1"></progress><span role="status"></span></div>
    <form id="create" hidden>
      <input name="task" aria-label="Task title" placeholder="What needs doing?" maxlength="100" required autocomplete="off">
      <select name="when" aria-label="Schedule"><option>Today</option><option>This evening</option><option>Upcoming</option><option>Inbox</option></select>
      <select name="project" aria-label="Project"></select>
      <button type="button" id="add">Add task</button>
    </form>
    <div id="tasks"></div>
  </main>`,
  css: `
    body{display:grid;grid-template-columns:clamp(212px,23%,280px) minmax(0,1fr);min-height:100vh;font-size:15px}
    button,input,select{color:inherit;font:inherit;border:0;background:none}
    button{display:flex;align-items:center;gap:10px;padding:10px 13px;border-radius:var(--radius);font-weight:550}
    button:hover,label:hover{background:color-mix(in srgb,var(--muted) 8%,transparent)}
    aside{background:var(--surface);border-right:1px solid var(--line);padding:34px 17px 18px;display:flex;flex-direction:column}
    .brand,.person,h1,.progress,header,label,form:not([hidden]),.tag{display:flex;align-items:center}
    .brand,.person{gap:10px;margin:0 12px 30px;font-size:20px;font-weight:730;letter-spacing:-.8px}
    .brand b,.person b{display:grid;place-items:center;width:30px;height:30px;background:var(--accent);color:var(--on-accent);border-radius:9px}
    .person{border-top:1px solid var(--line);margin:auto 5px 0;padding:18px 7px 0;letter-spacing:0;font-size:13px;font-weight:550}
    .person b{background:#ddd9ff;color:#534590;border-radius:50%;font-size:11px}
    nav button{width:100%;margin-bottom:3px;white-space:nowrap;font-size:14px}
    nav button[aria-pressed=true]{color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent)}
    nav small{font-size:12px;color:var(--muted);margin-left:auto;font-variant-numeric:tabular-nums}
    nav svg{width:19px;height:19px}
    h2{margin:32px 12px 11px;color:var(--muted);font-size:12px;letter-spacing:.02em}
    main{width:min(83%,740px);margin:0 auto;padding:clamp(36px,6vw,76px) 0}
    header,.progress{justify-content:space-between;gap:10px}
    #date{font-size:13px;font-weight:500;color:var(--muted);margin-bottom:7px}
    h1{font-size:34px;letter-spacing:-1.5px;gap:12px;line-height:1.2}
    h1 svg{width:33px;height:33px;flex:none}
    #new,form button{font-size:14px;color:var(--on-accent);background:var(--accent);white-space:nowrap}
    #new:hover,form button:hover{opacity:.82}
    .progress{margin:24px 0 18px;color:var(--muted);font-size:12px;gap:16px}
    progress{appearance:none;border:0;height:5px;flex:1;min-width:0;border-radius:6px;overflow:hidden;background:var(--line)}
    progress::-webkit-progress-bar{background:var(--line)}
    progress::-webkit-progress-value{background:var(--accent)}
    progress::-moz-progress-bar{background:var(--accent)}
    h3{font-size:16px;font-weight:650;letter-spacing:-.3px;margin:29px 0 8px;border-bottom:1px solid var(--line);padding-bottom:12px}
    h3 i{margin-right:7px;color:#9182f8;font-style:normal;font-size:20px}
    label{gap:12px;min-height:50px;padding:9px 5px;border-radius:6px;cursor:pointer}
    input[type=checkbox]{appearance:none;width:18px;height:18px;flex:none;margin:0;border:1.5px solid color-mix(in srgb,var(--muted) 64%,transparent);border-radius:5px;cursor:pointer}
    input:checked{background:var(--accent);border-color:var(--accent)}
    input:checked::after{content:"";display:block;margin:1px 5px;width:6px;height:11px;border:solid var(--on-accent);border-width:0 2px 2px 0;transform:rotate(45deg)}
    input:checked+span{color:var(--muted);text-decoration:line-through}
    label span{overflow-wrap:anywhere;flex:1}
    .tag{font-size:12px;color:var(--muted);gap:6px}
    .tag i{width:7px;height:7px;border-radius:50%}
    form{gap:8px;flex-wrap:wrap;border:1px solid var(--line);padding:12px;border-radius:var(--radius);box-shadow:0 6px 18px #0001}
    form input{width:100%;padding:9px}
    select{min-width:0;padding:7px;background:var(--surface);border-radius:6px;font-size:13px}
    form button{margin-left:auto}
    #tasks p{padding:25px 0;color:var(--muted)}
    @media(max-width:760px){
      body{display:block}aside{padding:15px 0 8px;border:0;border-bottom:1px solid var(--line)}
      .brand{margin:0 18px 11px;font-size:18px}.person,h2{display:none}
      nav{display:flex;overflow-x:auto;gap:3px;padding:0 12px;scrollbar-width:none}
      nav button{width:auto;flex:none;gap:6px;font-size:13px;padding:9px;margin:0}nav small{display:none}
      main{width:90%;padding:27px 0}header{align-items:start;flex-wrap:wrap}
      h1{font-size:26px;gap:7px}h1 svg{width:26px;height:26px}
      #new{font-size:13px;padding:10px}
      label{flex-wrap:wrap;gap:4px 10px;font-size:14px}.tag{width:100%;padding-left:28px;font-size:11px}
      form select{flex:1;max-width:100%}
    }`,
  js: `const $=s=>document.querySelector(s);
    const colors=['#438bf6','#ffb71a','#ee6276','#16ac83','#8f73f6','#eb8243','#1ab2bf'];
    const names=['Inbox','Today','Upcoming','Logbook','Studio','Home','Travel'];
    const shapes=[
      '<path d="M5 4h14l4 10v7H1v-7z"/><path fill="var(--surface)" d="M3 13h6l1 3h4l1-3h6l-3-7H6z"/>',
      '<path d="m12 0 3.6 7.8 8.4.9-6.2 6 1.8 8.4L12 19l-7.6 4.1 1.8-8.4-6.2-6 8.4-.9Z"/>',
      '<rect x="2" y="3" width="20" height="19" rx="4"/><path d="M6 10h12v8H6z" fill="var(--surface)"/>',
      '<rect x="3" y="2" width="18" height="20" rx="4"/><path d="m7 12 3 3 7-7" stroke="var(--surface)" stroke-width="2" fill="none"/>'
    ];
    function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+colors[n]+'">'+(shapes[n]||'<circle cx="12" cy="12" r="8" fill="none" stroke="'+colors[n]+'" stroke-width="4"/>')+'</svg>'}
    const tasks=[
      ['Sketch the new welcome screen',4,0,true],['Send Mia the color studies',4,0,false],
      ['Pick up film from the lab',5,0,false],['Reserve train seats to Kyoto',6,0,false],
      ['Water the balcony herbs',5,1,false],['Pack the camera bag',6,1,false],
      ['Find a frame for the hallway',5,3,false],['Check passport dates',6,3,false],
      ['Prepare the studio review',4,2,false],['Order new drawing pens',4,2,false],['Book the guesthouse',6,2,false]
    ];
    let view=1;
    const form=$('form'),newButton=$('#new');
    $('#date').textContent=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(new Date());
    const buttons=names.map((name,n)=>{
      const b=document.createElement('button');b.innerHTML=icon(n)+name+'<small></small>';
      $(n<4?'#lists':'#projects').append(b);
      if(n>=4)form.elements.project.add(new Option(name,n));
      b.onclick=()=>{view=n;toggle(false);render()};return b;
    });
    const belongs=([,project,when,done],n)=>[when===3,when<=1,when===2,done][n]??project===n;
    function render(){
      buttons.forEach((b,n)=>{b.setAttribute('aria-pressed',String(n===view));b.querySelector('small').textContent=tasks.filter(t=>belongs(t,n)&&(n===3||!t[3])).length});
      $('h1').innerHTML=icon(view)+names[view];
      const list=$('#tasks'),visible=tasks.filter(t=>belongs(t,view));
      const completed=visible.filter(t=>t[3]).length;
      $('progress').max=visible.length||1;$('progress').value=completed;
      $('[role=status]').textContent=completed+' of '+visible.length+' done';
      list.replaceChildren();
      if(!visible.length)list.innerHTML='<p>Nothing here yet.</p>';
      const groups=view===1?['Today','This evening']:[''];
      groups.forEach((heading,i)=>{
        const group=visible.filter(t=>view!==1||t[2]===i);
        if(!group.length)return;
        if(i)list.insertAdjacentHTML('beforeend','<h3><i>☾</i>This evening</h3>');
        group.forEach(t=>{
          const row=document.createElement('label');
          row.innerHTML='<input type="checkbox"><span></span><small class="tag"><i style="background:'+colors[t[1]]+'"></i>'+names[t[1]]+'</small>';
          row.querySelector('span').textContent=t[0];
          const check=row.firstChild;check.checked=t[3];
          check.onchange=()=>{t[3]=check.checked;const idx=visible.indexOf(t);render();(list.querySelectorAll('input')[idx]||buttons[view]).focus({preventScroll:true})};
          list.append(row);
        });
      });
    }
    function toggle(open){
      form.hidden=!open;newButton.setAttribute('aria-expanded',String(open));newButton.textContent=open?'Cancel':'＋ New task';
      if(open){form.elements.when.selectedIndex=[3,0,2][view]??0;form.elements.project.value=String(view>=4?view:4);form.elements.task.focus()}
    }
    newButton.onclick=()=>toggle(form.hidden);
    function addTask(){
      const title=form.elements.task.value.trim();
      if(!title){form.elements.task.value='';form.elements.task.reportValidity();return}
      const t=[title,Number(form.elements.project.value),form.elements.when.selectedIndex,false];tasks.unshift(t);
      if(!belongs(t,view))view=[1,1,2,0][t[2]];
      form.reset();toggle(false);render();newButton.focus()
    }
    $('#add').onclick=addTask;
    form.elements.task.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();addTask()}};
    render();`,
};
