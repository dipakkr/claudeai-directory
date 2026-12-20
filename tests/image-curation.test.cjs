/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'docs/products/studio/quality-pass/image-curation/source');
const launch=require(path.join(base,'cad-product-launch-image-system/scripts/composition.cjs'));
const thumb=require(path.join(base,'cad-story-reveal-thumbnails/scripts/composition.cjs'));
function state(pkg,name){const folder=path.join(base,pkg);const s=JSON.parse(fs.readFileSync(path.join(folder,'examples',name+'.json')));const bytes=fs.readFileSync(path.resolve(folder,'examples',s.asset));s.image='data:image/png;base64,'+bytes.toString('base64');return s;}
const master=state('cad-product-launch-image-system','brief');
test('launch outputs preserve editable copy, source-linked details and separate placement geometry',()=>{
 for(const [mode,[width,height]]of Object.entries(launch.placements)){
  const svg=launch.renderSvg(master,mode);assert.ok(svg.includes(`width="${width}" height="${height}"`));assert.ok(svg.includes('<text'));assert.ok(svg.includes(master.image));assert.ok(!svg.includes('COPY SAFE / GUIDE ONLY'));assert.ok(launch.renderSvg(master,mode,true).includes('COPY SAFE / GUIDE ONLY'));
  if(mode!=='detail')assert.ok(launch.renderSvg({...master,headline:'A changed brief'},mode).includes('A changed brief'));
 }
 assert.ok(launch.renderSvg(master,'detail').includes('Orange pivot cover'));
 assert.notEqual(launch.renderSvg(master,'portrait'),launch.renderSvg(master,'hero'));
});
test('launch invalid crops, missing evidence, unreviewed changes and overflowing copy fail before export',()=>{
 for(const edit of [{hingeCrop:[.9,.1,.3,.3]},{headCrop:[0,0,0,.5]},{facts:[{text:'Tested faster',source:''}]},{reviewed:false},{headline:'W'.repeat(25)},{sourceWidth:'bad'}])assert.throws(()=>launch.renderSvg({...master,...edit}));
});
test('story sources bind their premise and proof, preserve clear areas and export editable text',()=>{
 for(const name of ['bridge','moth']){
  const s=state('cad-story-reveal-thumbnails',name);const sha=crypto.createHash('sha256').update(Buffer.from(s.image.split(',')[1],'base64')).digest('hex');assert.equal(sha,s.imageHash);assert.equal(sha,s.proofImageHash);
  const svg=thumb.renderSvg(s);assert.ok(svg.includes('width="1280" height="720"'));assert.ok(svg.includes(s.lines[0]));assert.ok(!svg.includes('12:34'));assert.ok(thumb.renderSvg(s,false,true).includes('12:34'));
  assert.equal(thumb.overlaps(s.subjectBox,thumb.copyBox),false);assert.equal(thumb.overlaps(s.subjectBox,thumb.timestampBox),false);
  assert.ok(thumb.renderSvg(s,true).includes('DURATION CLEAR'));
 }
});
test('story exporter rejects unsupported wording, source mismatch, hidden qualifications and overlay collisions',()=>{
 const s=state('cad-story-reveal-thumbnails','bridge');
 for(const edit of [{lines:['TEN','TONS']},{proofImageHash:'wrong'},{qualification:'REAL RESULT'},{subjectBox:[1100,620,170,90]},{subjectBox:[0,170,500,400]},{reviewed:false},{id:'../outside'}])assert.throws(()=>thumb.renderSvg({...s,...edit}));
 const revised={...s,lines:['PAPER','LOAD?'],approvedCopy:'PAPER LOAD?'};assert.ok(thumb.renderSvg(revised).includes('LOAD?'));
});
test('actual rendered master and small-proof PNGs have the promised dimensions',()=>{
 for(const name of ['bridge','moth'])for(const w of [1280,320,200,160]){
  const p=path.join(base,'cad-story-reveal-thumbnails/examples/exports',name+(w===1280?'':'-'+w+'-proof')+'.png');const b=fs.readFileSync(p);
  assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),Math.round(w*9/16));
 }
 for(const [name,[w,h]]of Object.entries(launch.placements)){
  const b=fs.readFileSync(path.join(base,'cad-product-launch-image-system/examples/exports',name+'.png'));assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);
 }
});
test('three narrow image holds retain source and archives while Video Thumbnails stays present',()=>{
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'fe/src/data/studio/edition-catalog.json'))),products=JSON.parse(fs.readFileSync(path.join(root,'backend/app/data/studio-products.json')));
 for(const slug of ['signup-funnel-review','voice-take-picker','camera-blocking-map']){
  assert.equal(catalog.skills.find(s=>s.slug===slug).examples.length,1);const p=products.find(p=>p.slug===slug);assert.equal(p.catalog_hidden,true);assert.ok(fs.existsSync(path.join(root,'backend/private/studio',p.filename)));
 }
 const video=catalog.skills.find(s=>s.slug==='video-thumbnail-studio');assert.equal(video.name,'Video Thumbnails');assert.deepEqual(video.examples.map(e=>e.assetId),['video-thumbnail-studio-01','video-thumbnail-studio-02']);assert.ok(!products.find(p=>p.slug===video.slug).catalog_hidden);
});
