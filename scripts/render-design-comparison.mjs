// Run from fe with local dev server, Chromium (QA_PLAYWRIGHT_MODULE) and FFmpeg.
// The 'before' pages are illustrations. Each 'after' is the actual downloadable HTML.
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile, copyFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const { chromium } = await import(process.env.QA_PLAYWRIGHT_MODULE || "playwright");
const scenes = [
  { slug: "nike", name: "Strida", product: "Velocity 03", note: "Race-day speed. Everyday comfort.", artwork: "main svg", cta: "Select size", type: "Running shoes" },
  { slug: "apple", name: "Forma Audio", product: "Forma One", note: "Wireless headphones. Closer to the music.", artwork: ".headset", cta: "Choose finish", type: "Headphones", target: '[aria-label="Champagne"]' },
  { slug: "figma", name: "Jellypad", product: "Design out loud.", note: "Pick a palette. Play with shapes.", artwork: ".flower", cta: "Open playground", type: "Design tool", target: '[aria-label="Sky"]' },
];

const frame = `<!doctype html><style>
  * { box-sizing:border-box }
  body { margin:0; font-family:Arial,sans-serif; background:#202023; color:#fcfcfc }
  main,iframe,#before { width:1100px;height:680px;position:absolute;inset:0;border:0;overflow:hidden }
  #before { background:radial-gradient(ellipse at 80% 20%,#f1ecff,transparent 55%),#fbfcff;color:#1e2440;padding:0 64px }
  header,section,article,footer { display:flex;align-items:center;justify-content:space-between }
  header { height:84px;border-bottom:1px solid #dde0ed }
  b { font-size:24px;letter-spacing:-1px }
  nav { font-size:16px;color:#5a617d;word-spacing:24px }
  button { padding:16px 23px;font:600 17px Arial;border-radius:12px;background:#7053ea;color:white;border:none }
  header button { font-size:15px;padding:12px 22px }
  section { height:425px }
  small { background:#ede7ff;color:#643ac6;font-size:15px;font-weight:bold;border-radius:20px;padding:7px 16px }
  h1 { font-size:58px;letter-spacing:-.055em;margin:28px 0 12px;max-width:490px }
  p { font-size:20px;color:#636b82;margin:0 0 32px }
  aside { width:415px;height:282px;background:#ffffffcc;border:1px solid #e6e2fa;border-radius:24px;box-shadow:0 28px 68px #5e4f9c18;display:grid;place-items:center }
  aside svg { width:310px;max-height:230px }
  article div { width:31.6%;padding:22px;background:#fff;border:1px solid #e4e5f0;border-radius:15px;font-size:17px;font-weight:600 }
  article div::before { content:"✧";display:block;font-size:28px;color:#7053ea;margin-bottom:12px }
  #wipe { position:absolute;width:5px;inset-block:0;background:#f39360;box-shadow:0 0 26px #22130255 }
  #pointer { position:absolute;filter:drop-shadow(0 2px 4px #0004);opacity:0 }
  footer { position:absolute;bottom:0;width:100%;height:84px;justify-content:flex-start;padding:0 112px 0 32px;gap:22px;color:#a6a6ad;font-size:34px;letter-spacing:-.8px;font-weight:500 }
  footer i { width:35px;height:2px;background:currentColor;position:relative }
  footer i:after { content:'';position:absolute;right:0;top:-6px;width:12px;height:12px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg) }
  footer em { margin-left:auto;font:normal 29px Arial;color:#cdccd3 }
  footer span.active { color:#fff;font-weight:600 }
  footer span.active:last-of-type { color:#ff9b69 }
</style>
<main>
<div id="before">
  <header><b></b><nav>Overview Features Pricing</nav><button>Get started</button></header>
  <section><div><small>New release</small><h1></h1><p></p><button></button></div><aside></aside></section>
  <article><div>Premium quality</div><div>Intuitive design</div><div>Built for everyone</div></article>
</div>
<iframe></iframe><div id="wipe"></div>
<svg id="pointer" width="42" height="51" viewBox="0 0 42 51"><path d="M3 3L38 27L23 29L16 46Z" stroke="white" fill="#16161a" stroke-width="3" stroke-linejoin="round"/></svg>
</main>
<footer><span>Without skill</span><i></i><span>With skill</span><em></em></footer>`;

const browser = await chromium.launch();
const dir = await mkdtemp(join(tmpdir(), "design-comparison-"));
const out = "public/design-previews/skill-comparison";
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 764 }, reducedMotion: "reduce" });
  await page.route("**/*", route => route.abort());
  let number = 0;
  for (const scene of scenes) {
    const response = await fetch(`http://localhost:3000/web-design-systems/${scene.slug}/index.html`);
    if (!response.ok) throw Error(`Missing template ${scene.slug}`);
    await page.setContent(frame);
    await page.evaluate(async ({ html, scene }) => {
      const iframe = document.querySelector("iframe");
      await new Promise(resolve => {
        iframe.onload = resolve;
        iframe.srcdoc = html;
      });
      const doc = iframe.contentDocument;
      await doc.fonts.ready;
      document.querySelector("aside").append(doc.querySelector(scene.artwork).cloneNode(true));
      for (const [selector, value] of Object.entries({
        b: scene.name, h1: scene.product, p: scene.note, "section button": scene.cta,
      })) document.querySelector(selector).textContent = value;

      const target = scene.target && doc.querySelector(scene.target);
      const position = target && target.getBoundingClientRect();
      const pointer = document.querySelector("#pointer");
      const wipe = document.querySelector("#wipe");
      const labels = document.querySelectorAll("footer span");
      const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(x, 1)));
      window.draw = n => {
        const edge = Math.round(1100 * (1 - ease((n - 21) / 14)));
        iframe.style.clipPath = "inset(0 0 0 " + edge + "px)";
        wipe.style.left = edge - 2 + "px";
        wipe.style.opacity = edge && edge < 1100 ? 1 : 0;
        labels[0].classList.toggle("active", edge > 550);
        labels[1].classList.toggle("active", edge <= 550);
        document.querySelector("em").textContent = edge > 550 ? scene.type
          : scene.slug.charAt(0).toUpperCase() + scene.slug.slice(1) + " style";
        if (!target) return;
        const t = ease((n - 37) / 12);
        pointer.style.opacity = t * (1 - ease((n - 52) / 6));
        pointer.style.left = position.x + position.width / 2 + 70 * (1 - t) + "px";
        pointer.style.top = position.y + position.height / 2 - 105 * (1 - t) + "px";
        if (n === 49) target.click();
      };
    }, { html: await response.text(), scene });
    let last;
    for (let n = 0; n < 66; n++) {
      const file = join(dir, number++ + ".png");
      // Encode still holds without rasterizing the same browser frame again.
      if (n === 0 || (n > 21 && n <= 35) || (scene.target && n > 37 && n <= 58)) {
        await page.evaluate(n => window.draw(n), n);
        await writeFile(file, await page.screenshot());
        last = file;
      } else await copyFile(last, file);
    }
  }
  const settings = ["-loglevel", "error", "-y", "-framerate", "24", "-i", join(dir, "%d.png"), "-an", "-pix_fmt", "yuv420p"];
  execFileSync("ffmpeg", [...settings, "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-movflags", "+faststart", out + ".mp4"]);
  execFileSync("ffmpeg", [...settings, "-c:v", "libvpx-vp9", "-row-mt", "1", "-b:v", "0", "-crf", "27", out + ".webm"]);
  await sharp(join(dir, "35.png")).webp({ quality: 90 }).toFile(out + ".webp");
} finally {
  await browser.close();
  await rm(dir, { recursive: true, force: true });
}
