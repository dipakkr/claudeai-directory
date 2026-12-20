/* eslint-disable @typescript-eslint/no-require-imports -- Offline source-backed delivery regression. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),source=path.join(root,'docs/products/studio/quality-pass/digital-seller/source/cad-digital-product-preview-pack'),scene=require(path.join(source,'scripts/scene.cjs')),zip=require(path.join(source,'scripts/fflate.js'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const load=id=>JSON.parse(fs.readFileSync(path.join(source,'examples',id,'brief.json')));
for(const [id,pages,files]of [['clear-handoff',6,3],['first-interview',4,2]])test(id+' binds preview pages and inventory to actual delivered product files',()=>{
 const b=load(id),folder=path.join(source,'products',id),archive=zip.unzipSync(new Uint8Array(fs.readFileSync(path.join(source,'examples',id,'product-files.zip'))));
 assert.equal(b.facts.pages,pages);assert.equal(b.facts.templates,files);assert.equal(hash(fs.readFileSync(path.join(folder,'guide.pdf'))),b.proof.pdfSha256);assert.equal(b.proof.pageText.length,pages);
 for(const f of b.proof.files){const bytes=fs.readFileSync(path.join(folder,f.name));assert.equal(bytes.length,f.bytes);assert.equal(hash(bytes),f.sha256);assert.deepEqual(Buffer.from(archive[f.name]),bytes);}
 assert.deepEqual(Buffer.from(archive['guide.pdf']),fs.readFileSync(path.join(folder,'guide.pdf')));assert.equal(Object.keys(archive).length,files+1);
 for(const image of Object.values(b.images))assert.equal(hash(Buffer.from(image.data.split(',')[1],'base64')),image.sha256);
 assert.doesNotThrow(()=>scene.validate(b));const broken=structuredClone(b);broken.facts.pages++;assert.throws(()=>scene.validate(broken),/source inventory/);
 const quote=structuredClone(b);quote.excerpt='Invented claim not in this PDF';assert.throws(()=>scene.validate(quote),/selected source page/);
});
test('second brief replaces source content, audience, counts, price and offer across all placements',()=>{
 const a=load('clear-handoff'),b=load('first-interview');assert.notEqual(a.proof.pdfSha256,b.proof.pdfSha256);assert.notEqual(a.images.focus.data,b.images.focus.data);
 const first=scene.render(a,25),second=scene.render(b,25);assert.match(first,/USD 19/);assert.match(second,/USD 12/);assert.match(second,/4-page PDF \+ 2 editable files/);assert.doesNotMatch(second,/Clear Handoff/);
 assert.match(scene.render(b,2),/podcast hosts/);assert.match(scene.render(b,12),/What happened just/);assert.match(scene.render(b,18),/question-map.csv/);
 for(const p of ['cover','square','contents'])assert.notEqual(scene.still(a,p),scene.still(b,p));
 const decimal=structuredClone(a);decimal.price=19.75;assert.match(scene.render(decimal,25),/USD 19.75/);
});
test('drafts remain visible while export review and unsupported claims are blocked',()=>{
 const b=load('clear-handoff');b.approved=false;b.price=17;assert.match(scene.render(b,25),/USD 17/);assert.throws(()=>scene.validate(b),/before export/);b.approved=true;b.claims.price='';assert.throws(()=>scene.validate(b),/claim basis/);b.claims.price='Approved offer';b.testimonials=['Invented'];assert.throws(()=>scene.validate(b),/testimonials/);
});
test('listing and still placements are separately composed; full delivered MP4s have the required streams',()=>{
 const b=load('clear-handoff');assert.match(scene.render(b,10,'etsy'),/width="1600" height="800"/);assert.doesNotMatch(scene.render(b,10,'etsy'),/clearhandoff.example/);assert.match(scene.still(b,'cover'),/width="1280" height="720"/);assert.match(scene.still(b,'square'),/width="1080" height="1080"/);
 for(const id of ['clear-handoff','first-interview'])for(const kind of ['main','etsy']){const f=path.join(source,'examples',id,kind+'.mp4'),p=JSON.parse(fs.readFileSync(path.join(source,'examples',id,kind+'-probe.json'))),v=p.streams.find(s=>s.codec_type==='video'),audio=p.streams.filter(s=>s.codec_type==='audio');assert.equal(v.codec_name,'h264');assert.equal(v.height,1080);assert.equal(v.width,kind==='main'?1920:2160);assert.equal(v.nb_frames,kind==='main'?'840':'360');assert.equal(audio.length,kind==='main'?1:0);assert.equal(Number(p.format.duration),kind==='main'?28:12);assert.ok(fs.statSync(f).size<100000000);}
});
