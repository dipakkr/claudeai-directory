/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
function render(total){
 const tree={exports:{},require(name){
  if(name==='react/jsx-runtime')return {jsx:(type,props)=>({type,...props}),jsxs:(type,props)=>({type,...props}),Fragment:'fragment'};
  if(name==='react')return {useEffect:()=>{},useRef:()=>({current:null})};
  if(name.endsWith('useInfiniteExamples'))return {default:()=>({items:[{}],loading:false,error:false,hasMore:false,restored:true})};
  if(name.endsWith('/cards'))return {default:'cards'};
  if(name.endsWith('.css'))return {default:{}};
  throw Error(name);
 }};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/explore/InfiniteExamples.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,tree);
 const result=tree.exports.default({initial:[{}],page:1,pages:1,total,filters:{savedOnly:false}});
 function text(node){if(Array.isArray(node))return node.map(text).join('');if(node&&typeof node==='object')return text(node.children);return typeof node==='string'?node:'';}
 return text(result);
}
test('Explore end copy uses natural singular and counted plural',()=>{assert.match(render(1),/only matching artifact\./);assert.doesNotMatch(render(1),/1 artifacts/);assert.match(render(2),/all 2 artifacts\./);});
