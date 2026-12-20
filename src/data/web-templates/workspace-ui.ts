// Shared source for the standalone workspace demos.
const paths = {
  growth: "M3 17 10 10 14 14 21 6 M14 6H21V13",
  stack: "M12 3 2 8 12 13 22 8ZM2 12 12 17 22 12M2 16 12 21 22 16",
  pulse: "M2 12H7L10 3 14 21 17 12H22",
  people: "M3 20V18A6 5 0 0 1 15 18V20 M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M17 4Q23 7 17 10 M18 14Q22 15 21 20",
  search: "M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M15 15 21 21",
  plus: "M4 12H20M12 4V20",
  edit: "M4 16 16 4 20 8 8 20H4ZM13 7 17 11",
  check: "M4 12 10 18 21 6",
  arrow: "M5 12H19M13 6 19 12 13 18",
  clock: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 7V12L16 14",
  calendar: "M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7",
  close: "M5 5 19 19M19 5 5 19",
  shield: "M12 2 3 6V12Q3 18 12 22Q21 18 21 12V6ZM8 12 11 15 16 9",
  grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  file: "M5 3H15L19 7V21H5ZM9 12H15M9 16H15M14 3V8H19",
};

export function icon(name: keyof typeof paths, size = 16) {
  return `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
}

export function search(label: string) {
  return `<label class="search">${icon("search")}<input id="search" type="search" placeholder="${label}" aria-label="${label}"></label>`;
}

export const dialog = `<dialog aria-labelledby="editorTitle" id="editor">
  <form id="entry">
    <header class="between"><h2 id="editorTitle"></h2><button type="button" id="close" aria-label="Close">${icon("close")}</button></header>
    <div id="fields"></div>
    <div class="actions"><button type="button" id="cancel">Cancel</button><button type="button" class="primary" id="save">Save</button></div>
  </form>
</dialog><div id="status" role="status"></div>`;

export const ui = `
:root {
  --tint: color-mix(in srgb, var(--accent) 10%, var(--surface));
  --subtle: color-mix(in srgb, var(--ink) 4%, var(--surface));
  --green:#14704d; --orange:#9e510a; --blue:#2a59ac; --red:#ad3a45;
}
:root[data-theme=dark] { --green:#75dfaa; --orange:#ffbd75; --blue:#96bfff; --red:#ffa4aa }
body { font-size:14px; line-height:1.45; font-variant-numeric:tabular-nums; -webkit-font-smoothing:antialiased }
h1 { font-size:clamp(26px,2.6vw,36px); line-height:1.15; letter-spacing:-.046em }
h2 { font-size:17px; line-height:1.3; letter-spacing:-.025em }
h3 { font-size:14px; letter-spacing:-.012em }
small,.muted { font-size:12px; color:var(--muted) }
p { color:var(--muted) }
button,select,input,textarea { color:inherit; font:inherit; font-size:13px; border:1px solid var(--line); border-radius:var(--radius); min-height:36px; background:var(--surface); padding:7px 12px; max-width:100% }
button,select { font-weight:550; cursor:pointer }
button { display:inline-flex; align-items:center; justify-content:center; gap:7px; transition:background .15s,border-color .15s; line-height:1.3 }
button:hover,select:hover { background:var(--subtle); border-color:var(--muted) }
button.primary { background:var(--accent); color:var(--on-accent); border-color:transparent }
button.primary:hover { filter:brightness(1.1) }
button:disabled { cursor:default; opacity:.5 }
[hidden] { display:none!important }
svg { display:block; flex-shrink:0 }
input::placeholder,textarea::placeholder { color:var(--muted) }
input[type=checkbox] { accent-color:var(--accent); min-height:0; width:17px; height:17px; cursor:pointer }
.card { min-width:0; background:var(--surface); border:1px solid var(--line); border-radius:calc(var(--radius) + 6px); padding:20px }
.row,.between,.actions,.search { display:flex; align-items:center; gap:10px; min-width:0 }
.row>* { min-width:0 }
.between,.actions { flex-wrap:wrap }
.between { justify-content:space-between }
.actions { justify-content:flex-end; gap:8px }
.row,.between,.card { overflow-wrap:anywhere }
.search { flex:1; position:relative; min-width:min(188px,100%); max-width:340px; color:var(--muted) }
.search svg { position:absolute; left:11px }
.search input { width:100%; color:var(--ink); padding-left:34px }
.kicker { font-size:10px; font-weight:650; color:var(--muted); letter-spacing:.11em; text-transform:uppercase }
.tag { width:fit-content; font-size:11px; font-weight:600; color:var(--tone,var(--accent)); background:color-mix(in srgb,currentColor 11%,var(--surface)); border-radius:5px; padding:4px 7px; line-height:1.15 }
.face { display:inline-grid; place-items:center; width:32px; height:32px; border-radius:50%; flex-shrink:0; font-weight:650; font-size:11px; color:var(--tone); background:color-mix(in srgb,currentColor 15%,var(--surface)) }
.tabs { display:flex; gap:3px; padding:3px; border:1px solid var(--line); border-radius:calc(var(--radius) + 2px); background:var(--subtle); flex-wrap:wrap }
.tabs button { min-height:30px; border:none; padding:5px 10px; color:var(--muted); background:transparent; font-size:12px }
.tabs [aria-pressed=true] { color:var(--ink); background:var(--surface); box-shadow:0 1px 4px #10122616 }
.tabs button:hover { color:var(--ink) }
.empty { padding:24px 12px; text-align:center; color:var(--muted); font-size:13px }
dialog { color:var(--ink); margin:auto; border:1px solid var(--line); width:min(435px,calc(100% - 24px)); background:var(--surface); padding:22px; border-radius:16px; box-shadow:0 20px 90px #12152b33 }
dialog::backdrop { background:#11182760; backdrop-filter:blur(3px) }
#fields { display:grid; gap:15px; margin:20px 0; font-size:13px }
#fields label { display:grid; gap:5px; font-weight:550 }
#fields :is(input,select,textarea) { width:100%; font-size:15px; font-weight:400; min-width:0 }
#fields textarea { resize:vertical }
#close { min-height:30px; padding:6px; border:none }
#status:not(:empty) { position:fixed; z-index:5; bottom:20px; left:50%; transform:translateX(-50%); width:max-content; max-width:90%; border-radius:10px; padding:10px 16px; background:var(--ink); color:var(--bg); box-shadow:0 5px 20px #0002 }
@media (max-width:600px) {
  .card { padding:15px }
  .search { max-width:none }
  select,input,button { min-height:40px }
  .actions { justify-content:start }
}`;

export const baseScript = String.raw`
const $ = id => document.getElementById(id);
document.querySelectorAll('a[href^="#"]').forEach(link=>link.onclick=event=>{
  event.preventDefault();
  $(link.hash.slice(1)).scrollIntoView({block:'start'});
});
const money = value => '$' + value.toLocaleString('en-US');
function escapeText(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
}
function avatar(name) {
  const initials = name.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  const color = ['green','orange','blue','red','accent'][name.charCodeAt(0)%5];
  return '<span aria-hidden="true" class="face" style="--tone:var(--'+color+')">'+escapeText(initials)+'</span>';
}
function badge(text,tone='accent') {
  return '<span class="tag" style="--tone:var(--'+tone+')">'+escapeText(text)+'</span>';
}
function options(choices,active) {
  return choices.map(item=>'<option'+(item===active?' selected':'')+'>'+escapeText(item)+'</option>').join('');
}
function tabs(group,choices,active,change) {
  $(group).innerHTML = choices.map(item=>'<button aria-pressed="'+(item===active)+'">'+escapeText(item)+'</button>').join('');
  $(group).onclick = event=>{
    const button=event.target.closest('button');
    if(!button) return;
    for(const item of $(group).children) item.setAttribute('aria-pressed',item===button);
    change(button.textContent);
  };
}
`;

export const editorScript = `
let clearMessage;
function notify(text) {
  $('status').textContent=text;
  clearTimeout(clearMessage);
  clearMessage=setTimeout(()=>$('status').textContent='',2700);
}
function field(label,name,value='',choices=null,type='text') {
  const safe=escapeText(value);
  const control=choices
    ? '<select name="'+name+'">'+options(choices,value)+'</select>'
    : '<input required name="'+name+'" type="'+type+'" value="'+safe+'" maxlength="64" '+(type==='number'?'min="1" max="9999999"':'')+'>';
  return '<label>'+label+control+'</label>';
}
$('close').onclick=$('cancel').onclick=()=>$('editor').close();
// The preview iframe disables native form submissions. Keep local edits in memory.
$('entry').onsubmit=event=>event.preventDefault();
$('entry').onkeydown=event=>{
  if(event.key==='Enter'&&event.target.matches('input')&&!event.isComposing){
    event.preventDefault();
    $('save').click();
  }
};
function edit(title,fields,save,action='Save changes') {
  $('editorTitle').textContent=title;
  $('fields').innerHTML=fields;
  $('save').textContent=action;
  $('save').onclick=()=>{
    const form=$('entry');
    if(!form.reportValidity())return;
    const values=Object.fromEntries(new FormData(form));
    for(const key in values){
      values[key]=values[key].trim();
      if(!values[key]){
        const control=form.elements.namedItem(key);
        control.setCustomValidity('Please enter a value.');
        control.oninput=()=>control.setCustomValidity('');
        control.reportValidity();
        return;
      }
    }
    const message=save(values);
    if(message){$('editor').close();notify(message)}
  };
  $('editor').showModal();
}
`;
