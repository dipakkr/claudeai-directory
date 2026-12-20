/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
const code=ts.transpileModule(fs.readFileSync('src/app/studio/SkillDownloadActions.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
function nodes(node){if(!node||typeof node!=='object')return [];return [node,...[node.props?.children].flat(Infinity).flatMap(nodes)];}
function text(node){if(typeof node==='string'||typeof node==='number')return String(node);if(!node||typeof node!=='object')return '';return [node?.props?.children].flat(Infinity).map(text).join('');}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup({owned=false,enabled=true,loading=false,viewOnly=false,configError,libraryError,fail=false,clipboardFail=false}={}){
 const states=[];let index=0;const calls=[];const events=[];
 const model={user:owned?{id:'owner'}:null,loading,viewOnly,configError,libraryError,refresh:()=>calls.push(['refresh']),config:{enabled,currency:'usd',products:[{slug:'test',amount:900,purchasable:enabled}]},library:owned?{skills:[{slug:'test',name:'Test',access:'purchased',downloadable:true}]}:undefined};
 const imports={'@/lib/analytics':{track:(name,props)=>events.push([name,{...props}])},'./SkillRuntimeCard':{default:'runtime'},'@/data/studio/runtime':{compatibleHosts:()=>['claude'],skillHosts:{codex:{name:'Codex',directory:'.agents/skills'},claude:{name:'Claude Code',directory:'.claude/skills'}}},react:{useState(initial){const i=index++;if(!(i in states))states[i]=initial;return [states[i],v=>states[i]=v]}},'next/link':{default:'a'},'lucide-react':new Proxy({},{get:(_,key)=>key}),'./detail.module.css':{default:new Proxy({},{get:(_,key)=>key})},'./useCommerce':{useCommerce:()=>model},'@/components/auth/SignInDialog':{useSignIn:()=>({requireAuth:async(reason,action)=>{calls.push(['auth',reason]);await action()},openSignIn:()=>calls.push(['signin'])})},'@/lib/studio-commerce':{money:n=>`$${n/100}`,skillInstallCommand:()=> null,skillInstallPrompt:()=> 'Install from test.zip',commerceError:()=> 'Please try again.',studioRequest:async(endpoint,body)=>{calls.push([endpoint,body]);if(fail)throw Error('failed');return {url:'https://checkout.stripe.com/test'}},paymentRedirect:url=>calls.push(['redirect',url]),downloadSkill:async slug=>{calls.push(['download',slug]);if(fail)throw Error('failed')}}};
 const ctx={exports:{},requestAnimationFrame:()=>{},require:name=>imports[name]??require(name),navigator:{clipboard:{writeText:async prompt=>{if(clipboardFail)throw Error('denied');calls.push(['copy',prompt])}}}};vm.runInNewContext(code,ctx);
 const render=(extra={})=>{index=0;return ctx.exports.default({slug:'test',name:'Test',archive:{bytes:100},exampleCount:4,...extra})};
 const primary=()=>nodes(render()).find(n=>n.type==='button'&&n.props.className==='downloadPrimary');
 const copy=()=>nodes(render()).find(n=>n.type==='button'&&/install prompt/i.test(n.props['aria-label']||''));
 return {render,calls,primary,copy,model,events};
}
test('unowned skill displays price, starts account-bound checkout and cannot download/copy',async()=>{
 const h=setup();assert.match(text(h.render()),/\$9/);assert.match(text(h.primary()),/Buy this skill/);assert.equal(h.copy().props.disabled,true);
 assert.equal(nodes(h.render()).some(n=>n.type==='a'&&n.props.download),false);
 h.primary().props.onClick();await flush();assert.equal(h.calls[0][0],'auth');assert.deepEqual(JSON.parse(JSON.stringify(h.calls[1])),['/checkout',{kind:'skill',slug:'test'}]);assert.equal(h.calls[2][0],'redirect');
 h.copy().props.onClick();await flush();assert.equal(h.calls.some(c=>c[0]==='copy'||c[0]==='download'),false);
});
test('verified ownership exposes adjacent download and prompt actions',async()=>{
 const h=setup({owned:true});assert.match(text(h.primary()),/Download ZIP/);assert.equal(h.copy().props.disabled,false);
 const row=nodes(h.render()).find(n=>n.props?.className==='downloadActions');assert.equal(nodes(row).filter(n=>n.type==='button').length,2);
 h.primary().props.onClick();await flush();assert.ok(h.calls.some(c=>c[0]==='download'));assert.match(text(h.render()),/download has started/);
 h.copy().props.onClick();await flush();assert.ok(h.calls.some(c=>c[0]==='copy'));assert.match(text(h.render()),/Paste it into your agent/);
});
test('disabled commerce, pending access, access errors and view-only accounts cannot start checkout',async()=>{
 for(const options of [{enabled:false},{loading:true},{libraryError:'unavailable'},{viewOnly:true}]){
  const h=setup(options);assert.equal(h.primary().props.disabled,true);h.primary().props.onClick();await flush();assert.equal(h.calls.length,0);
 }
});
test('payment failures keep downloads locked and offer feedback',async()=>{
 const h=setup({fail:true});h.primary().props.onClick();await flush();assert.match(text(h.render()),/Please try again/);assert.equal(h.copy().props.disabled,true);assert.ok(h.calls.some(c=>c[0]==='refresh'));
});
test('clipboard denial offers a selectable install prompt only to an owner',async()=>{
 const h=setup({owned:true,clipboardFail:true});h.copy().props.onClick();await flush();const area=nodes(h.render()).find(n=>n.type==='textarea');assert.equal(area.props.readOnly,true);assert.equal(area.props.value,'Install from test.zip');
});
test('cancelled return does not grant access',()=>{
 const h=setup();assert.match(text(h.render({checkoutCancelled:true})),/Checkout was cancelled/);assert.equal(h.copy().props.disabled,true);
});

test('pack uses account-bound purchase and server price, never its planned price',async()=>{
 const h=setup(); const tree=h.render({kind:'pack',includedCount:6,plannedAmount:3900});
 assert.match(text(tree),/6 reusable skills/); assert.match(text(tree),/\$9/); assert.doesNotMatch(text(tree),/\$39/);
 const buy=nodes(tree).find(n=>n.type==='button'&&n.props.className==='downloadPrimary');
 assert.match(text(buy),/Buy this pack/); buy.props.onClick(); await flush();
 assert.equal(h.calls[0][1],'buy this pack'); assert.deepEqual(JSON.parse(JSON.stringify(h.calls[1])),['/checkout',{kind:'skill',slug:'test'}]);
});

test('unreleased pack labels its planned price and keeps purchase locked',()=>{
 const h=setup({enabled:false});h.model.config.products=[];
 const tree=h.render({kind:'pack',includedCount:6,plannedAmount:3900});
 assert.match(text(tree),/\$39/);assert.match(text(tree),/Planned one-time price/);
 assert.equal(nodes(tree).find(n=>n.type==='button'&&n.props.className==='downloadPrimary').props.disabled,true);
});

test('a staged skill absent from the live catalog shows its planned price without unlocking access',()=>{
 const h=setup({enabled:false});
 const plannedAmount=require('../src/data/studio/planned-skill-prices.json')['orbital-horizon-og'];
 assert.ok(plannedAmount>0);
 h.model.config.products=[];
 const props={directory:true,plannedAmount};
 const tree=h.render(props);
 assert.ok(text(tree).includes(`$${plannedAmount/100}Planned one-time price`));
 assert.match(text(tree),/isn’t available to download yet/);
 assert.doesNotMatch(text(tree),/Price unavailable|Free|Buy this skill|Download ZIP/);
 assert.ok(nodes(tree).some(n=>n.props?.href==='#prompt'));
 nodes(tree).find(n=>text(n)==='Check again').props.onClick();
 assert.deepEqual(h.calls,[['refresh']]);
 h.model.config.products=[{slug:'test',amount:1700,purchasable:true}];
 h.model.config.enabled=true;
 assert.match(text(h.render(props)),/\$17One-time purchase/);
 h.model.config.products[0].amount=null;
 assert.doesNotMatch(text(h.render(props)),/Planned one-time price/);
 h.model.config.products[0].free_until='2099-01-01T00:00:00Z';
 assert.match(text(h.render(props)),/Sign in to download ZIP/);
 assert.doesNotMatch(text(h.render(props)),/Planned one-time price|Regular price/);
});

test('planned skill prices never override errors or a verified purchase',()=>{
 for(const options of [{configError:'offline'},{libraryError:'offline'},{owned:true}]){
   const h=setup(options);h.model.config.products=[];
   const tree=h.render({directory:true,plannedAmount:1500});
   assert.doesNotMatch(text(tree),/\$15|Planned one-time price/);
   assert.match(text(tree),options.owned?/Download ZIP/:/Access unavailable/);
 }
});

test('the directory provides a public sample request while local checkout is off',()=>{
 const {render}=setup({enabled:false});
 const tree=render({directory:true});
 assert.ok(nodes(tree).some(n=>n.type==='a'&&n.props.href==='#prompt'));
 assert.equal(nodes(tree).some(n=>n.props?.className==='copyInstall'),false);
 assert.match(text(tree), /Checkout is disabled/);
 const library=setup({owned:true,enabled:false}).render({directory:true});
 assert.match(text(library), /Download ZIP/);
 assert.ok(nodes(library).some(n=>n.props?.className==='copyInstall'&&!n.props.disabled));
});


test('failed pricing or library reads never make a paid skill free or unlock its ZIP', async () => {
 const h=setup({configError:'Network unavailable'});
 h.model.config=undefined;
 assert.match(text(h.render()),/Pricing couldn’t be loaded/);
 assert.match(text(h.render()),/Access unavailable/);
 assert.doesNotMatch(text(h.render()),/\$9|Free|Download ZIP/);
 assert.equal(h.primary().props.disabled,true);
 h.primary().props.onClick(); await flush();
 assert.equal(h.calls.length,0);
 const account=setup({libraryError:'Network unavailable'});
 assert.match(text(account.render()),/We couldn’t check your purchases/);
 assert.equal(account.primary().props.disabled,true);
 assert.equal(account.copy().props.disabled,true);
});

test('free individual downloads use sign-in and skip checkout without marking purchases', async () => {
 const h=setup({enabled:false});
 const product=h.model.config.products[0];
 product.free_until=new Date(Date.now()+60000).toISOString();
 assert.match(text(h.primary()),/Sign in to download ZIP/);
 assert.equal(h.primary().props.disabled, false);
 h.model.viewOnly=true;
 assert.equal(h.primary().props.disabled, true);
 h.model.viewOnly=false;
 h.model.user={id:'member'};
 assert.match(text(h.primary()),/Download ZIP/);
 assert.equal(h.primary().props.disabled, false);
 assert.doesNotMatch(text(h.render()), /Purchased|payment unlocks|Checkout is disabled/);
 assert.doesNotMatch(text(h.render({kind:'pack'})),/Free|free ZIP/);
 h.primary().props.onClick(); await flush();
 assert.deepEqual(h.calls.map(call=>call[0]),['auth','download']);
 product.free_until='2020-01-01T00:00:00Z';
 assert.match(text(h.render()),/\$9/);
 assert.equal(h.primary().props.disabled,true);
});

test('guided setup is separate from a download and uses only the selected host', () => {
  const h = setup({ owned: true });
  const render = () => h.render({ directory: true, runtime: { package: 'cad-test' } });
  const guide = () => nodes(render()).find(n => n.props?.className === 'installAction');
  assert.match(text(guide()), /Install in your agent/);
  assert.equal(guide().props['aria-expanded'], false);
  guide().props.onClick();
  assert.equal(guide().props['aria-expanded'], true);
  assert.equal(guide().props['aria-haspopup'], 'dialog');
  assert.doesNotMatch(text(guide()), /Close guide/);
  const panel = nodes(render()).find(n => n.type === 'runtime');
  assert.equal(panel.props.setup.host, 'claude');
  panel.props.setup.select(null);
  assert.equal(guide().props['aria-expanded'], false);
  assert.deepEqual(h.calls, []);
});

test('subscription access survives a config outage, and a loading state has no false price', () => {
  const h = setup({ owned: true, configError: 'Pricing unavailable' });
  h.model.config = undefined;
  h.model.library.skills[0].access = 'premium';
  assert.match(text(h.render()), /IncludedWith your membership/);
  assert.equal(h.primary().props.disabled, false);
  const pending = setup({ loading: true });
  assert.equal(text(pending.render()).match(/Checking access/g)?.length, 1);
  assert.equal(pending.primary().props['aria-busy'], true);
  assert.doesNotMatch(text(pending.render()), /Buy this|One-time purchase|\$9/);
  assert.equal(pending.primary().props.disabled, true);
});

test('copyable setup prompt names the actual agent folder and works without a README', () => {
  const context = { exports: {}, require: () => ({}) };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/studio-commerce.ts', 'utf8'),
    {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, context);
  const prompt = context.exports.skillInstallPrompt('test', 'Test', {agent:'Codex', folder:'.agents/skills/cad-test'});
  assert.match(prompt, /test\.zip/);
  assert.match(prompt, /Codex/);
  assert.ok(prompt.includes('.agents/skills/cad-test/SKILL.md'));
  assert.doesNotMatch(prompt, /README/);
});


test('offer uses the configured regular price and exclusive UTC deadline only while active', () => {
 const h = setup();
 const item = h.model.config.products[0];
 item.amount = 1500;
 item.free_until = '2099-01-01T00:00:00Z';
 assert.match(text(h.render()), /FreeLimited-time offer/);
 assert.match(text(h.render()), /Through Dec 31, 2098 \(UTC\)/);
 assert.match(text(nodes(h.render()).find(n => n.type === 's')), /\$15/);
 assert.doesNotMatch(text(h.render()), /No payment required/);
 item.amount = null;
 assert.equal(nodes(h.render()).some(n => n.type === 's'), false);
 item.amount = 1500;
 item.free_until = '2020-01-01T00:00:00Z';
 assert.match(text(h.render()), /\$15One-time purchase/);
 assert.doesNotMatch(text(h.render()), /Limited-time|Free/);
 assert.equal(nodes(h.render()).some(n => n.type === 's'), false);
});

test('one-line command checks the ZIP and refuses overwrite for each project agent folder', () => {
  const {execFileSync} = require('node:child_process');
  const path = require('node:path');
  const home = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'cad-setup-'));
  try {
    const ctx = {exports:{}, require:()=>({})};
    vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/studio-commerce.ts','utf8'),
      {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, ctx);
    const command = ctx.exports.skillInstallCommand;
    const opts = {cwd:home, env:{...process.env, HOME:home}, stdio:'pipe'};
    const zip = path.join(home,'Downloads','test.zip');
    fs.mkdirSync(path.dirname(zip));
    execFileSync('python3',['-c','import zipfile; z=zipfile.ZipFile("Downloads/test.zip","w"); z.writestr("cad-test/SKILL.md","fixture"); z.writestr("cad-test/assets/file","ok"); z.close()'], opts);
    const sha = require('node:crypto').createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
    assert.equal(command('test', '../elsewhere', sha), null);
    assert.equal(command('test',' .claude/skills/cad-test'), null);
    for (const host of ['claude','agents','cursor']) {
      const folder = '.'+host+'/skills/cad-test';
      const run = digest => execFileSync('sh',['-c',command('test',folder,digest)],opts);
      assert.throws(()=>run('0'.repeat(64)), /Wrong ZIP/);
      assert.ok(!fs.existsSync(path.join(home,folder)));
      run(sha);
      assert.equal(fs.readFileSync(path.join(home,folder,'assets/file'),'utf8'),'ok');
      assert.throws(()=>run(sha), /File exists/);
    }
  } finally { fs.rmSync(home,{recursive:true,force:true}); }
});

test('guide opens, switches and dialog clicks each emit once, and closing or reselecting is silent', async () => {
 const h = setup({owned:true});
 const render = () => nodes(h.render({directory:true,runtime:{slug:'test',package:'cad-test'}}));
 const guide = () => render().find(n => n.type === 'runtime').props.setup;
 render().find(n => n.props?.className === 'installAction').props.onClick();
 guide().select('claude');
 guide().select('codex');
 nodes(guide().prompt).find(n => n.type === 'button').props.onClick();
 await flush();
 nodes(guide().download).find(n => n.type === 'button').props.onClick();
 await flush();
 guide().select(null);
 assert.deepEqual(h.events, [
   ['skill_setup_opened',{resource_id:'test',agent:'claude',action:'open',surface:'skill_detail'}],
   ['skill_setup_opened',{resource_id:'test',agent:'codex',action:'switch',surface:'skill_detail'}],
   ['skill_setup_copied',{resource_id:'test',agent:'codex',method:'prompt',kind:'skill',surface:'install_dialog'}],
   ['skill_download_intent',{resource_id:'test',access:'owned',signed_in:true,surface:'install_dialog'}],
 ]);
});

test('disabled and denied copies never report clipboard success', async () => {
 for(const options of [{owned:true,clipboardFail:true},{owned:false},{owned:true,viewOnly:true}]) {
   const h=setup(options);
   h.copy().props.onClick();
   await flush();
   assert.deepEqual(h.events,[]);
 }
});
