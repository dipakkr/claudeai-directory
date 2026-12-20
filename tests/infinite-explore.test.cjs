/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const compile = file => ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const query = { exports:{}, URLSearchParams, require: () => ({artifactFormats:[{id:'images'}]}) };
vm.runInNewContext(compile('src/app/explore/catalog-query.ts'), query);

function setup(snapshot) {
  const states=[], refs=[], requests=[], layouts=[], effects=[];
  let si,ri, first=true,writes=0;
  const history={state:snapshot ? {cadExplore:snapshot}: {}, replaceState(value){this.state=value;}};
  const context={exports:{}, AbortController, URLSearchParams, setTimeout, clearTimeout,
    window:{history,crypto:{randomUUID:()=> 'entry'},scrollY:0,scrollTo:()=>{},addEventListener:()=>{},removeEventListener:()=>{}},
    requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},
    fetch:(url,options)=>new Promise((resolve,reject)=>requests.push({url,...options,resolve,reject})),
    require(name){
      if(name.endsWith('catalog-query')) return query.exports;
      if(name==='react')return {
        useState(initial){const i=si++;if(first)states[i]=initial;return [states[i],value=>{writes++;states[i]=typeof value==='function'?value(states[i]):value;}];},
        useRef(initial){const i=ri++;if(first)refs[i]={current:initial};return refs[i];},
        useCallback:callback=>callback,
        useLayoutEffect(effect){if(first)layouts.push(effect);},
        useEffect(effect){if(first)effects.push(effect);},
      };
      throw new Error(name);
    }
  };
  vm.runInNewContext(compile('src/app/explore/useInfiniteExamples.ts'), context);
  const filters=query.exports.parseFilters({format:'images',q:'café',view:'list',sort:'name'});
  const render=()=>{si=ri=0;const result=context.exports.default([{slug:'one'}],1,3,filters,'current');first=false;return result;};
  render();layouts.forEach(effect=>effect());const cleanups=effects.map(effect=>effect());
  return {initial:render(),render,requests,cleanup:()=>cleanups.forEach(cleanup=>cleanup?.()),writes:()=>writes,
    respond(index,page,items,ok=true){requests[index].resolve({ok,json:async()=>({page,items})});}};
}

test('observer and manual triggers lock together, preserve filters, deduplicate and stop',async()=>{
 const h=setup();const pending=h.initial.loadMore();await h.initial.loadMore();assert.equal(h.requests.length,1);
 assert.equal(h.requests[0].url,'/api/explore/catalogue?format=images&q=caf%C3%A9&view=list&sort=name&page=2');
 h.respond(0,2,[{slug:'one'},{slug:'two'}]);await pending;
 const next=h.render();assert.deepEqual(Array.from(next.items,item=>item.slug),['one','two']);
 const last=next.loadMore();h.respond(1,3,[{slug:'three'}]);await last;
 assert.equal(h.render().hasMore,false);await next.loadMore();assert.equal(h.requests.length,2);
});

test('failure leaves current cards visible and retry requests the same page',async()=>{
 const h=setup();const pending=h.initial.loadMore();h.respond(0,2,[],false);await pending;
 const state=h.render();assert.equal(state.error,true);assert.equal(state.loading,false);assert.equal(state.items.length,1);
 const retry=state.loadMore();assert.equal(h.requests[0].url,h.requests[1].url);h.respond(1,2,[{slug:'two'}]);await retry;
 assert.equal(h.render().error,false);assert.equal(h.render().items.length,2);
});

test('filter replacement aborts requests and ignores late responses',async()=>{
 const h=setup();const pending=h.initial.loadMore();h.cleanup();const writes=h.writes();
 assert.equal(h.requests[0].signal.aborted,true);h.respond(0,2,[{slug:'stale'}]);await pending;
 assert.equal(h.writes(),writes);assert.equal(h.render().items.length,1);
});

test('unexpected, empty or clamped continuations do not advance or append',async()=>{
 for(const [page,items] of [[1,[{slug:'one'}]],[2,[]]]){
  const h=setup();const pending=h.initial.loadMore();h.respond(0,page,items);await pending;
  assert.equal(h.render().error,true);assert.equal(h.render().page,1);
 }
});

test('matching history entries restore loaded cards and resume at the next page; other filters start fresh',async()=>{
 const snapshot={key:'/explore?format=images&q=caf%C3%A9&view=list&sort=name',revision:'current',id:'old',page:2,items:[{slug:'one'},{slug:'two'}],scrollY:1200};
 const h=setup(snapshot);assert.equal(h.initial.items.length,2);assert.equal(h.initial.page,2);
 const pending=h.initial.loadMore();assert.match(h.requests[0].url,/page=3$/);h.respond(0,3,[{slug:'three'}]);await pending;
 assert.equal(setup({...snapshot,key:'/explore?format=presentations'}).initial.items.length,1);
});


test('changed catalog revisions discard history cards that may now be held',()=>{
 const h=setup({key:'/explore?format=images&q=caf%C3%A9&view=list&sort=name',revision:'retired',id:'old',page:2,items:[{slug:'held-card'}],scrollY:1200});
 assert.equal(h.initial.page,1);assert.deepEqual(Array.from(h.initial.items,item=>item.slug),['one']);
});
