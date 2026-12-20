/* eslint-disable @typescript-eslint/no-require-imports -- Local authoring regression. */
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const root=p.resolve(__dirname,'../..'),base=p.join(root,'docs/products/studio/quality-pass/new-slide-systems/source'),json=f=>JSON.parse(fs.readFileSync(f)),catalog=json(p.join(root,'fe/src/data/studio/edition-catalog.json'));
for(const slug of ['exhibition-proposal-system','paired-pilot-readout']){
 const s=p.join(base,'cad-'+slug),z=require(p.join(s,'scripts/fflate.js')),runtime=require(p.join(s,'scripts/runtime.cjs'));
 test(slug+' has eight editable native pages and source-matched gallery',()=>{
  const skill=catalog.skills.find(s=>s.slug===slug),d=json(p.join(s,'examples/deck.json')),files=z.unzipSync(fs.readFileSync(p.join(s,'examples/deck.pptx')));a.equal(d.slides.length,8);a.equal(skill.slideDecks[0].slides.length,8);a.equal(Object.keys(files).filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k)).length,8);a.ok(files['ppt/notesMasters/notesMaster1.xml']);let textCount=0;
  for(let i=1;i<=8;i++){const page=z.strFromU8(files['ppt/slides/slide'+i+'.xml']),notes=z.strFromU8(files['ppt/notesSlides/notesSlide'+i+'.xml']);a.match(page,/Editable text/);a.match(notes,/Sources/);a.ok(notes.includes(d.slides[i-1].source));textCount+=(page.match(/<a:t>/g)||[]).length;a.equal(runtime.svg(d,i-1),fs.readFileSync(p.join(s,'examples/exports/'+String(i).padStart(2,'0')+'.svg'),'utf8'));}a.ok(textCount>70);
 });
 test(slug+' recalculates changed evidence and rejects invalid input',()=>{
  const tmp=fs.mkdtempSync(p.join(os.tmpdir(),'cad-data-')),input=json(p.join(s,'examples/input.json')),file=p.join(tmp,'input.json'),out=p.join(tmp,'out');
  if(slug.startsWith('exhibition')){input.stations=8;input.budget.Audio=6000;}else input.cells.forEach(r=>{r.missAfter=12;r.timeAfter=60;});
  fs.writeFileSync(file,JSON.stringify(input));cp.execFileSync(process.execPath,[p.join(s,'scripts/rebuild.cjs'),file,out]);const d=json(p.join(out,'deck.json')),words=d.slides.flatMap(s=>s.elements).filter(e=>e.type==='text').map(e=>e.text).join('\n');
  if(slug.startsWith('exhibition')){a.match(words,/Up to 32 visits an hour/);a.match(words,/£13,500/);a.equal(d.slides[2].elements.filter(e=>e.type==='rect'&&e.w===70).length,8);input.stations=0;}else{a.match(words,/12\.00%/);a.match(words,/sample misses a proposed pilot gate/);a.match(words,/60 seconds/);a.match(words,/Cell results vary/);input.cells[0].missAfter=101;}
  fs.writeFileSync(file,JSON.stringify(input));const bad=cp.spawnSync(process.execPath,[p.join(s,'scripts/rebuild.cjs'),file,p.join(tmp,'invalid')]);a.notEqual(bad.status,0);a.ok(!fs.existsSync(p.join(tmp,'invalid/deck.pptx')));fs.rmSync(tmp,{recursive:true});
 });
}
test('comparison thumbnail preserves Story & Reveal and Video Thumbnails',()=>{for(const slug of ['story-reveal-thumbnails','video-thumbnail-studio','product-contrast-thumbnails'])a.ok(catalog.skills.find(s=>s.slug===slug));const skill=catalog.skills.find(s=>s.slug==='product-contrast-thumbnails');a.equal(skill.examples.length,1);a.match(skill.story,/key profile/);a.match(skill.boundaries.join(' '),/No winner/);});
