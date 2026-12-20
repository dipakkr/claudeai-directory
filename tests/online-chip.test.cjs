const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
const code=ts.transpileModule(fs.readFileSync('src/components/layout/OnlineChip.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const now=Date.parse('2026-10-23T10:30:00Z');
function render(data,isError=false,clock=now){
 const context={exports:{},require(name){
  if(name==='react')return {useState:v=>[v===null?clock:v,()=>{}],useEffect:()=>{}};
  if(name==='@tanstack/react-query')return {useQuery:()=>({data,isError})};
  if(name==='@/lib/api')return {api:{}};
  if(name==='@/components/ui/dialog')return {};
  if(name==='next/link')return 'a';
  return require(name);
 }};
 vm.runInNewContext(code,context);
 const slot=context.exports.OnlineChip().props.children[0];
 const trigger=slot.props.children;
 if (!trigger) return false;
 return trigger.props.children.props.children[1].props.children.join('');
}
const pulse=(visitors_24h,generated_at=new Date(now).toISOString())=>({
 generated_at,stats:{visitors_24h,live_now:11,page_views_24h:500,launches:{total:6,week:1},installs:{total:7,today:2}},
 rows:[{date:'2026-10-23',visitors:900}],
});
test('uses rolling visitors, never concurrent visitors, page views or calendar day totals',()=>{
 assert.equal(render(pulse(42)), '42 visitors today');
});
test('keeps zero honest and hides absent, invalid, failed, or expired data',()=>{
 assert.equal(render(pulse(0)), '0 visitors today');
 for(const value of [undefined,null,-1,1.5,'11'])assert.equal(render(pulse(value)),false);
 assert.equal(render(undefined),false);
 assert.equal(render(pulse(11),true),false);
 assert.equal(render(pulse(11,new Date(now-720001).toISOString())),false);
});
test('a fresh rolling count remains valid across UTC midnight',()=>{
 const midnight=Date.parse('2026-10-24T00:00:00Z');
 assert.equal(render(pulse(11,'2026-10-23T23:59:59Z'),false,midnight),'11 visitors today');
});
