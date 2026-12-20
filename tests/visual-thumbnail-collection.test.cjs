/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test fixture and local JSON/module loading. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript'),crypto=require('node:crypto');
const catalog=require('../src/data/studio/edition-catalog.json');
const covers=require('../src/data/studio/card-covers.json');
const media=require('../src/data/studio/media.json').assets;
const downloads=require('../src/data/studio/downloads.json');
const root=path.resolve(__dirname,'../..');
test('gallery covers contain real, distinct examples of the same skill',()=>{
  const mosaics=Object.values(covers).filter(c=>c.exampleIds);
  assert.ok(mosaics.length>=40);
  for(const cover of mosaics){
    const skill=catalog.skills.find(s=>s.examples.some(e=>e.assetId===cover.id));
    assert.ok(skill&&skill.type==='Images');
    assert.ok(cover.exampleIds.includes(cover.id));
    assert.equal(new Set(cover.exampleIds).size,cover.exampleIds.length);
    for(const id of cover.exampleIds)assert.ok(skill.examples.some(e=>e.assetId===id)&&media.some(a=>a.id===id&&a.kind==='image'),id);
  }
});
test('YouTube thumbnail discovery returns distinct original workflows',()=>{
  const context={exports:{},URLSearchParams};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/data/studio/catalog-query.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);
  const result=context.exports.queryCatalog(catalog.outputs,{tag:'YouTube thumbnails',output:'Images'});
  assert.deepEqual(new Set(result.items.map(x=>x.skillSlug)),new Set(['video-thumbnail-studio','story-reveal-thumbnails','product-contrast-thumbnails','interview-editorial-thumbnails','bold-conversation-thumbnails','ai-tech-story-thumbnails','experiment-thumbnails','automation-tutorial-thumbnails','studio-interview-thumbnails']));
  assert.equal(result.total,9);
});
test('new interview skill ships four original covers and a locally registered package',()=>{
  const slug='interview-editorial-thumbnails', skill=catalog.skills.find(s=>s.slug===slug);
  assert.equal(skill.examples.length,4);assert.equal(skill.original,true);
  const product=require('../../backend/app/data/studio-products.json').find(x=>x.slug===slug);
  const zip=fs.readFileSync(path.join(root,'backend/private/studio',product.filename));
  const record=downloads.find(x=>x.slug===slug);
  assert.equal(record.bytes,zip.length);assert.equal(crypto.createHash('sha256').update(zip).digest('hex'),record.sha256);assert.equal(product.sha256,record.sha256);
  const source=path.join(root,'docs/products/studio/thumbnail-collection/source/cad-interview-editorial-thumbnails');
  const {render}=require(path.join(source,'scripts/composition.cjs'));
  for(const id of ['amber','midnight','library','berry']){
    const b=require(path.join(source,'examples',id+'.json'));
    assert.match(render(b),/xlink:href="data:image\/jpeg;base64,/);
    assert.match(render(b,true),/12:34/);
    assert.doesNotMatch(render(b),/12:34/);
    assert.throws(()=>render({...b,reviewed:false}),/Review/);
    assert.throws(()=>render({...b,approvedCopy:'unapproved'}),/Review/);
  }
});


test('bold conversation and AI tech skills contain original editable outputs and validated delivery',async()=>{
  const sharp=require('sharp');
  const collections=require('../../docs/products/studio/high-impact-thumbnail-collection/collections.cjs');
  const products=require('../../backend/app/data/studio-products.json');
  const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
  for(const c of collections){
    const skill=catalog.skills.find(s=>s.slug===c.slug);
    assert.equal(skill.original,true);
    assert.equal(skill.examples.length,4);
    assert.equal(covers[skill.examples[0].assetId].exampleIds.length,4);
    const dest=path.join(root,'docs/products/studio/high-impact-thumbnail-collection',c.slug),source=path.join(dest,'source',c.package);
    const engine=require(path.join(source,'scripts/composition.cjs'));
    const record=downloads.find(d=>d.slug===c.slug),product=products.find(p=>p.slug===c.slug);
    const zip=fs.readFileSync(path.join(root,'backend/private/studio',product.filename));
    assert.equal(record.bytes,zip.length);
    assert.equal(sha(zip),product.sha256);
    assert.equal(record.sha256,product.sha256);
    assert.equal(sha(fs.readFileSync(path.join(root,'fe/public',skill.documents[0].href))),sha(fs.readFileSync(path.join(source,'editor.html'))));
    for(const [index,s] of c.samples.entries()){
      const b=require(path.join(source,'examples',s.id+'.json')),svg=engine.render(b);
      assert.match(svg,/<text /);assert.match(svg,/xlink:href="data:image\/jpeg;base64,/);
      assert.match(engine.render(b,true),/12:34/);assert.doesNotMatch(svg,/12:34/);
      assert.throws(()=>engine.render({...b,reviewed:false}),/Review/);
      assert.throws(()=>engine.render({...b,approvedCopy:'changed'}),/Review/);
      assert.throws(()=>engine.render({...b,source:''}),/Record/);
      assert.throws(()=>engine.render({...b,evidence:''}),/Record/);
      assert.match(engine.blueprint(b),/Composition:/);
      const edited={...b,lines:['NEW','HEADLINE'],approvedCopy:'NEW HEADLINE',accent:'#e9a839'};
      assert.match(engine.render(edited),/HEADLINE/);assert.match(engine.render(edited),/#e9a839/);
      const file=path.join(dest,'outputs',s.id+'.png');
      const meta=await sharp(file).metadata();assert.deepEqual([meta.width,meta.height],[1280,720]);
      const a=media.find(a=>a.id===skill.examples[index].assetId);
      assert.equal(a.sourceSha256,sha(fs.readFileSync(file)));
      for(const f of a.files)assert.equal(sha(fs.readFileSync(path.join(root,'fe/public',f.url))),f.sha256);
      for(const width of [320,200,160]){
        const proof=await sharp(path.join(dest,'outputs',s.id+'-'+width+'.png')).metadata();
        assert.deepEqual([proof.width,proof.height],[width,Math.round(width*9/16)]);
      }
    }
  }
});
