/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const ts = require('typescript');
const fs = require('node:fs');
const code = ts.transpileModule(fs.readFileSync('src/components/home/SkillOfferDialog.tsx','utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022},
}).outputText;

function fixture({manual = false, stored = new Map(), active = true, busy = false, signedIn = true, viewOnly = false} = {}) {
  const events = [], routes = [];
  let resume;
  let now = Date.parse("2026-12-31T23:59:00Z");
  const end = now + 60000;
  const effects = [];
  let remaining = 0, timeout, interval;
  const ref = { current: undefined };
  const imports = {
    "@/lib/member-attribution": {offerEvent: () => "test-flow"},
    react: {useRef:()=>ref, useEffect: f => effects.push(f), useState:()=>[remaining, value => {remaining = value;}]},
    '@radix-ui/react-dialog':{Root:'root'}, 'lucide-react':{}, 'next/navigation':{useRouter:()=>({push:path=>routes.push(path)})},
    '@/lib/auth':{useAuth:()=>({isAuthenticated:signedIn,viewOnly})},
    '@/components/auth/SignInDialog':{useSignIn:()=>({requireAuth:(_reason,action)=>{resume=action;}})},
    './skill-offer.module.css':{default:{}},
    '@/lib/analytics':{track: name=>events.push(name)},
    '@/app/studio/useSkillPrices':{
      usePublicPrices:()=>({products:[{slug:'test',free_until:new Date(end).toISOString()}]}),
      activeSkillOffer:()=>active?{end,all:true}:null, offerDeadline:()=> 'December 31, 2026 at 11:59 PM UTC',
    },
  };
  const body = {};
  const ctx = {Date:class extends Date {static now(){return now;}},exports:{}, require:name=>imports[name]??require(name),
    localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
    document:{getElementById:id=>({scrollIntoView:()=>routes.push("#"+id)}),body,activeElement:body,querySelector:()=>busy,addEventListener(){}},
    window:{setTimeout:fn=>{timeout=fn;},setInterval:fn=>{interval=fn;}},
  };
  vm.runInNewContext(code,ctx);
  const element=ctx.exports.default({manual});
  const render=()=>{
    effects.length=0;
    const node=element.type(element.props);
    effects.forEach(f=>f());
    return node;
  };
  return {events,routes,resume:()=>resume(),element,render,show:()=>timeout(),expire:()=>{now=end; interval();},get remaining(){return remaining;}};
}

test('offer follows real pricing eligibility, skips other dialogs and expires while open',()=>{
  assert.equal(fixture({active:false}).element,null);
  const busy=fixture({busy:true});
  busy.render(); busy.show(); assert.equal(busy.remaining,0);
  const f=fixture();
  f.render(); f.show(); assert.ok(f.remaining>0);
  f.render(); f.expire();
  assert.equal(f.remaining,0);
  assert.deepEqual(f.events,['skill_offer_viewed']);

});

test('offer remembers display and distinguishes exploration from dismissal',()=>{
  const stored=new Map();
  const f=fixture({stored}); f.render(); f.show(); const opened=f.render();
  opened.props.onOpenChange(false);
  assert.deepEqual(f.events,['skill_offer_viewed','skill_offer_dismissed']);
  const reload=fixture({stored}); reload.render(); reload.show(); assert.equal(reload.remaining,0);
  const g=fixture(); g.render(); g.show();
  const button=g.render().props.children[1].props.children[1].props.children.find(child=>child.type==='button');
  assert.equal(button.props.children[0],'Explore skills');
  button.props.onClick();
  assert.deepEqual(g.routes,['/skills']);
  assert.deepEqual(g.events,['skill_offer_viewed','skill_offer_explored']);
});

test('a signed-out CTA requests sign-in and waits for success before continuing to Skills',()=>{
  assert.equal(fixture({viewOnly:true}).element,null);
  const f=fixture({signedIn:false});
  f.render(); f.show();
  const button=f.render().props.children[1].props.children[1].props.children.find(child=>child.type==='button');
  assert.equal(button.props.children[0],'Sign in to claim');
  button.props.onClick();
  assert.equal(f.remaining,0);
  assert.deepEqual(f.routes,[]);
  assert.deepEqual(f.events,['skill_offer_viewed','skill_offer_sign_in_clicked']);
  f.resume();
  assert.deepEqual(f.routes,['/skills']);
  assert.deepEqual(f.events,['skill_offer_viewed','skill_offer_sign_in_clicked','skill_offer_explored']);
});

test('Skills has a reusable offer trigger and a direct path to the catalog after sign-in', () => {
  for (const signedIn of [false, true]) {
    const f = fixture({manual:true, signedIn});
    const trigger = f.render().props.children[0].props.children;
    assert.equal(f.remaining, 0);
    assert.deepEqual(f.events, []);
    trigger.props.onClick();
    assert.ok(f.remaining > 0);
    const dialog = f.render();
    dialog.props.onOpenChange(false);
    assert.equal(f.remaining, 0);
    trigger.props.onClick();
    const button = f.render().props.children[1].props.children[1].props.children.find(child=>child.type==='button');
    assert.equal(button.props.children[0], signedIn ? 'Choose a skill' : 'Sign in to claim');
    button.props.onClick();
    if (!signedIn) {
      assert.deepEqual(f.routes, []);
      f.resume();
    }
    assert.deepEqual(f.routes, ['#collection']);
  }
  assert.equal(fixture({manual:true, active:false}).element, null);
});
