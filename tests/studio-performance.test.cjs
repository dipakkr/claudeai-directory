/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, requireOverride) {
 const context={exports:{},URLSearchParams,require:requireOverride??require};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);
 return context.exports;
}
const {queryCatalog,catalogHref,catalogFacets,CATALOG_PAGE_SIZE}=load('src/data/studio/catalog-query.ts');
const {PreviewBudget}=load('src/lib/preview-budget.ts');
const outputs=JSON.parse(fs.readFileSync('src/data/studio/edition-catalog.json','utf8')).outputs;

test('every skill remains reachable once with at most 24 cards per page',()=>{
 const seen=[];const first=queryCatalog(outputs,{});
 assert.equal(first.items.length,CATALOG_PAGE_SIZE);
 for(let page=1;page<=first.pages;page++){
  const result=queryCatalog(outputs,{page:String(page)});
  assert.ok(result.items.length<=24);seen.push(...result.items.map(item=>item.skillSlug ?? item.href.split('?')[0]));
 }
 const skills=new Set(outputs.map(item=>item.skillSlug ?? item.href.split('?')[0]));assert.equal(seen.length,skills.size);assert.equal(new Set(seen).size,skills.size);
});
test('filters and sort apply to the complete catalogue before pagination',()=>{
 const result=queryCatalog(outputs,{output:'Images',tag:'OG collection',sort:'name',page:'999'});
 assert.equal(result.total,new Set(outputs.filter(x=>x.output==='Images'&&x.tags.includes('OG collection')).map(x=>x.skillSlug)).size);assert.equal(result.page,1);
 assert.ok(result.items.every(item=>item.output==='Images'&&item.tags.includes('OG collection')));
 assert.deepEqual([...result.items.map(item=>item.skill)],[...result.items.map(item=>item.skill)].sort((a,b)=>a.localeCompare(b)));
 const empty=queryCatalog(outputs,{q:'zzzz-nonexistent-xyz',page:'4'});assert.equal(empty.total,0);assert.equal(empty.page,1);
 for(const page of ['-1','NaN','Infinity','1.5']) assert.equal(queryCatalog(outputs,{page}).page,1);
 const url=new URL(catalogHref({...result.filters,output:['Images','Video'],q:'a & b'},2),'http://localhost');
 assert.deepEqual(url.searchParams.getAll('output'),['Images','Video']);assert.equal(url.searchParams.get('q'),'a & b');assert.equal(url.searchParams.get('page'),'2');
});
test('two-player budget stops an old decoder before starting the next and releases registrations',()=>{
 const budget=new PreviewBudget(2),playing=new Set(),events=[];
 const keys=Array.from({length:20},()=>({}));
 const stops=keys.map((key,index)=>budget.register(key,active=>{if (active) playing.add(index); else playing.delete(index);events.push([index,active]);assert.ok(playing.size<=2);}));
 keys.forEach(key=>budget.visible(key,true));assert.deepEqual([...playing],[0,1]);
 budget.visible(keys[0],false);assert.deepEqual([...playing],[1,2]);assert.deepEqual(events.slice(-2),[[0,false],[2,true]]);
 stops.forEach(stop=>stop());assert.equal(playing.size,0);
 keys.forEach(key=>budget.visible(key,true));assert.equal(playing.size,0);
});
test('background, reduced-motion and data-saving policy pauses all previews and resumes only visible ones',()=>{
 const budget=new PreviewBudget(2),playing=new Set();const keys=[{}, {}, {}];
 keys.forEach((key,i)=>{budget.register(key,active=>active?playing.add(i):playing.delete(i));budget.visible(key,true);});
 budget.allow(false);assert.equal(playing.size,0);budget.visible(keys[0],false);assert.equal(playing.size,0);
 budget.allow(true);assert.deepEqual([...playing],[1,2]);
});

test('search submission preserves selected filters and resets pagination', () => {
 const pushes = [];
 const context = { exports: {}, window: { scrollTo() {} }, require(name) {
  if (name === 'react') return { useState: initial => [initial, () => {}], useTransition: () => [false, action => action()], useRef: () => ({ current: null }), useEffect: () => {} };
  if (name === './useSkillPrices') return { useSkillPrices: () => () => '$9' };
  if (name === './useInfiniteCatalog') return { default: (items, page) => ({ batches: [{ items, page }], loading: false, error: false, hasMore: false }) };
  if (name === 'next/navigation') return { useRouter: () => ({ push: (...args) => pushes.push(args) }) };
  if (name === '@/data/studio/catalog-query') return { catalogHref, CATALOG_PAGE_SIZE };
  if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
  if (name.endsWith('.css')) return { default: {} };
  return {};
 }, FormData: class { constructor(form) { this.form = form; } get(name) { return this.form[name]; } } };
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/studio/Catalog.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
 }).outputText, context);
 const tree = context.exports.default({ items: [], facets: { output: [], tag: [], role: [], palette: [] }, filters: { q: '', output: ['Video'], tag: [], role: [], palette: [], sort: 'newest' }, total: 0, page: 2, pages: 2, skillCount: 85 });
 function find(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) return node.map(find).find(Boolean);
  if (node.type === 'form') return node;
  return find(node.props?.children);
 }
 let prevented = false;
 find(tree).props.onSubmit({ preventDefault() { prevented = true; }, currentTarget: { q: '  AI Evals  ' } });
 assert.ok(prevented);
 assert.equal(pushes[0][0], '/skills?q=AI+Evals&output=Video');
 assert.equal(pushes[0][1].scroll, false);
});

test('shared observer cancels scroll-through playback and releases timers and listeners', () => {
 const timers = new Map(), observers = [];
 function events(extra = {}) {
  const listeners = new Map();
  return Object.assign(extra, { listeners, addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) });
 }
 const document = events({ hidden: false }), media = events({ matches: false }), connection = events({ saveData: false });
 class Observer {
  constructor(callback) { this.callback = callback; this.observed = new Set(); observers.push(this); }
  observe(target) { this.observed.add(target); }
  unobserve(target) { this.observed.delete(target); }
  disconnect() { this.disconnected = true; }
 }
 const context = { exports: {}, require: () => ({ PreviewBudget }), document, navigator: { connection }, window: { IntersectionObserver: Observer, matchMedia: () => media }, IntersectionObserver: Observer, setTimeout: fn => { const id = {}; timers.set(id, fn); return id; }, clearTimeout: id => timers.delete(id) };
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/preview-observer.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
 const playing = new Set(), keys = [{}, {}, {}];
 const stops = keys.map((key, i) => context.exports.observePreview(key, active => active ? playing.add(i) : playing.delete(i)));
 assert.equal(observers.length, 1);
 const observer = observers[0];
 const visible = (target, yes) => observer.callback([{ target, isIntersecting: yes, intersectionRatio: yes ? 1 : 0 }]);
 visible(keys[0], true); visible(keys[0], false);
 assert.equal(timers.size, 0);
 keys.forEach(key => visible(key, true));
 for (const [id, fn] of timers) { timers.delete(id); fn(); }
 assert.deepEqual([...playing], [0, 1]);
 document.hidden = true; document.listeners.get('visibilitychange')();
 assert.equal(playing.size, 0);
 document.hidden = false; document.listeners.get('visibilitychange')();
 media.matches = true; media.listeners.get('change')();
 assert.equal(playing.size, 0);
 media.matches = false; media.listeners.get('change')();
 connection.saveData = true; connection.listeners.get('change')();
 assert.equal(playing.size, 0);
 visible(keys[2], true);
 stops.forEach(stop => stop());
 assert.equal(timers.size, 0); assert.equal(observer.observed.size, 0); assert.ok(observer.disconnected);
 for (const source of [document, media, connection]) assert.equal(source.listeners.size, 0);
 const stop = context.exports.observePreview({}, () => {});
 assert.equal(observers.length, 2); stop();
});

test('newest is the default across filters and paging while featured preserves the curated order', () => {
 const order = JSON.parse(fs.readFileSync('src/data/studio/catalog-order.json', 'utf8'));
 assert.ok(outputs.every(item => Number.isSafeInteger(order[item.id])));
 assert.equal(new Set(Object.values(order)).size, Object.keys(order).length);
 const indexed = outputs.map(item => ({ ...item, addedOrder: order[item.id] }));
 const latest=indexed.reduce((a,b)=>a.addedOrder>b.addedOrder?a:b);
 assert.equal(queryCatalog(indexed, {}).items[0].skillSlug, latest.skillSlug);
 const newestVideo=indexed.filter(x=>x.output==='Video').reduce((a,b)=>a.addedOrder>b.addedOrder?a:b);
 assert.equal(queryCatalog(indexed, { output: 'Video' }).items[0].skillSlug, newestVideo.skillSlug);
 assert.equal(queryCatalog(indexed, { sort: 'featured' }).items[0].id, outputs[0].id);
 const first = queryCatalog(indexed, {}), next = queryCatalog(indexed, { page: '2' });
 const newestFor=item=>Math.max(...indexed.filter(x=>x.skillSlug===item.skillSlug).map(x=>x.addedOrder));
 assert.ok(newestFor(first.items.at(-1)) > newestFor(next.items[0]));
 assert.equal(catalogHref(first.filters), '/skills');
 assert.match(catalogHref({ ...first.filters, sort: 'featured' }), /sort=featured/);
 assert.equal(queryCatalog(indexed, { sort: 'invalid' }).filters.sort, 'newest');
 // A new example added to an earlier category still leads the feed.
 const fresh = { ...indexed[0], id: 'fresh-example', addedOrder: Math.max(...Object.values(order)) + 1 };
 assert.equal(queryCatalog([fresh, ...indexed], {}).items[0].id, fresh.id);
});

test('secondary-example filters remain discoverable and facets count skills, not variants',()=>{
 const base={...outputs[0],skillSlug:'one',href:'/skills/one',output:'Video',tags:['Motion'],role:'Creator'};
 const sample=[{...base,id:'wide',palette:'White',addedOrder:1},{...base,id:'tall',palette:'Black',addedOrder:3},{...base,id:'other',skillSlug:'two',href:'/skills/two',palette:'Black',addedOrder:2}];
 const all=queryCatalog(sample,{});assert.equal(all.total,2);assert.equal(all.items[0].id,'wide');
 const filtered=queryCatalog(sample,{palette:'Black'});assert.equal(filtered.total,2);assert.equal(filtered.items[0].id,'tall');
 const facets=catalogFacets(sample);assert.equal(facets.output[0].count,2);assert.equal(facets.tag[0].count,2);assert.equal(facets.palette.find(x=>x.value==='Black').count,2);
});

test('website and web app filters partition the legacy Web results and survive URL changes', () => {
  const slugs = output => queryCatalog(outputs, {output}).items.map(x => x.skillSlug);
  const sites = slugs('Websites'), apps = slugs('Web apps');
  assert.ok(sites.includes('product-launch-site'));
  assert.ok(apps.includes('operations-console'));
  assert.ok(apps.includes('customer-evidence-board'));
  assert.ok(sites.every(slug => !apps.includes(slug)));
  assert.deepEqual(new Set([...sites, ...apps]), new Set(slugs('Web')));
  const href = catalogHref(queryCatalog(outputs, {output:'Web apps'}).filters);
  assert.equal(new URL(href, 'http://localhost').searchParams.get('output'), 'Web apps');
});

test('catalogue URL normalization agrees with server filtering and preserves repeated values', () => {
 const { parseCatalogRequest } = load('src/data/studio/catalog-query.ts');
 const params = { q: ['a & b','ignored'], output: ['Images','Video','Images'], tag: ['YouTube thumbnails',''], sort: ['name'], page: ['2'] };
 const parsed = parseCatalogRequest(params);
 const canonical = new URL(catalogHref(parsed.filters, parsed.page), 'http://localhost');
 assert.deepEqual(canonical.searchParams.getAll('output'), ['Images','Video']);
 assert.equal(canonical.searchParams.get('q'), 'a & b');
 const roundtrip = Object.fromEntries([...new Set(canonical.searchParams.keys())].map(key=>[key,canonical.searchParams.getAll(key)]));
 assert.deepEqual(queryCatalog(outputs, params), queryCatalog(outputs, roundtrip));
 assert.equal(parseCatalogRequest({ page:'-4', sort:'unexpected' }).page, 1);
 assert.equal(parseCatalogRequest({ page:'-4', sort:'unexpected' }).filters.sort, 'newest');
});
