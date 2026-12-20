import type { ProjectTemplate, TemplateFamily } from "./types";
import { photographs } from "./portfolio-art";

const icon = (path: string) =>
  `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const arrow = icon("M5 19 19 5M5 5h14v14");
const next = icon("M3 12h18m-7-7 7 7-7 7");
const previous = icon("M21 12H3m7-7-7 7 7 7");
const close = icon("M5 5 19 19M5 19 19 5");
const expand = icon("M3 10V3h7M14 3h7v7M21 14v7h-7M10 21H3v-7");

const base = `
  :root { --gutter: clamp(18px, 5vw, 80px); }
  body { font-size: 16px; line-height: 1.45; -webkit-font-smoothing: antialiased; }
  body:has(dialog[open]) { overflow: hidden; }
  main, header, footer { max-width: 1540px; margin: auto; padding-inline: var(--gutter); }
  section, footer { scroll-margin-block-start: 20px; }
  [hidden] { display: none !important; }
  button { padding: 0; border: none; text-align: inherit; background: transparent; color: inherit; }
  button, a { touch-action: manipulation; }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
  p { text-wrap: pretty; }
  h1, h2, h3 { line-height: 1; letter-spacing: -.055em; text-wrap: balance; }
  svg { display: block; flex: none; }
  .micro { font: 500 11px/1.4 ui-monospace, 'SFMono-Regular', Consolas, monospace; letter-spacing: .065em; text-transform: uppercase; }
  .row, header, header nav, .brand, .action, .chip, .buttons, footer { display: flex; align-items: center; }
  header, .row, footer { justify-content: space-between; gap: 18px; }
  header { min-height: 82px; }
  .brand { font-weight: 650; gap: 9px; font-size: 20px; letter-spacing: -.045em; line-height: 1; }
  header nav { gap: clamp(16px, 3vw, 44px); font-size: 14px; font-weight: 500; }
  header nav > * { padding-block: 12px; }
  header nav > *:hover, footer a:hover { text-decoration: underline; text-underline-offset: .35em; }
  .action { display: inline-flex; gap: 14px; padding: 12px 19px; color: var(--on-accent); background: var(--accent); font-size: 14px; font-weight: 550; justify-content: center; border-radius: var(--radius); }
  .action svg { width: 17px; }
  .action:hover { filter: brightness(.9); }
  .chip { border: 1px solid var(--line); border-radius: 99px; padding: 7px 16px; min-height: 36px; font-size: 13px; }
  .chip[aria-pressed=true] { background: var(--ink); color: var(--bg); border-color: var(--ink); }
  .chip:hover { border-color: var(--ink); }
  .buttons { gap: 6px; flex-wrap: wrap; }
  .round { width: 40px; height: 40px; border: 1px solid var(--line); display: grid; place-items: center; border-radius: 50%; flex-shrink: 0; }
  .round:hover { background: var(--ink); color: var(--bg); border-color: var(--ink); }
  .copy { font-size: clamp(16px, 1.6vw, 22px); letter-spacing: -.022em; line-height: 1.4; max-width: 40ch; }
  .dim { color: var(--muted); }
  .chapter { margin-block: clamp(46px, 7vw, 96px); }
  .inquiry { padding-block: clamp(38px, 6vw, 90px); border-block: 1px solid var(--line); }
  .inquiry h2 { font-size: clamp(32px, 5vw, 80px); }
  .inquiry .action { flex-shrink: 0; }
  footer { gap: 12px; font-size: 13px; color: var(--muted); padding-block: 30px; }
  dialog { color: var(--ink); background: var(--bg); width: min(530px, 94vw); padding: clamp(20px, 4vw, 40px); border: 1px solid var(--line); max-height: 92dvh; border-radius: var(--radius); }
  dialog::backdrop { background: #0f101697; }
  dialog h2 { font-size: clamp(28px, 3.8vw, 48px); }
  dialog h3 { margin: 22px 0 6px; font-size: 18px; letter-spacing: -.025em; }
  #contact p { margin: 16px 0 22px; font-size: 14px; }
  #contact label { display: block; font-size: 13px; font-weight: 600; }
  #contact input, #contact textarea { width: 100%; border: 1px solid var(--line); background: var(--surface); color: var(--ink); padding: 12px; font: 400 16px/1.5 var(--font); border-radius: var(--radius); margin: 6px 0 16px; }
  #contact textarea { resize: vertical; display: block; }
  #contact output { font-size: 13px; }
  @media (max-width: 620px) {
    header { min-height: 68px; gap: 10px; }
    .brand { font-size: 16px; gap: 6px; }
    header nav { font-size: 13px; gap: 14px; }
    .chip { padding-inline: 12px; }
    .inquiry { display: grid; justify-items: start; }
    .optional { display: none; }
    footer { font-size: 12px; }
  }
`;

// The exported page keeps contact details local, including in an opaque sandbox.
function contact(label: string, address: string, subject: string) {
  return `<section class="inquiry row">
    <h2>${label}</h2>
    <button class="action" data-contact>Get in touch ${arrow}</button>
  </section>
  <dialog id="contact" aria-labelledby="contact-title">
    <div class="row"><h2 id="contact-title">Get in touch</h2><button class="round" data-close aria-label="Close contact">${close}</button></div>
    <p class="dim">Prepare an email to <strong class="address">${address}</strong>. This example stays on your device and sends nothing.</p>
    <form>
      <label>Subject<input name="subject" maxlength="140" required value="${subject}"></label>
      <label>Message<textarea name="message" rows="4" placeholder="Write your message here…" maxlength="2000" required></textarea></label>
      <button type="button" class="action">Prepare email ${next}</button>
    </form>
    <div id="draft" hidden>
      <label>Your draft<textarea readonly rows="7"></textarea></label>
      <div class="row"><button class="chip" data-edit>Edit message</button><button class="action" data-copy>Copy draft</button></div>
      <output role="status"></output>
    </div>
  </dialog>`;
}

const interactions = `
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const contact = one('#contact'), form = one('form'), draft = one('#draft');
  // Fragment URLs in an embedded document may resolve against the parent.
  all('a[href^="#"]').forEach(link => link.onclick = event => {
    event.preventDefault();
    const section = one(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView();
  });
  all('[data-contact]').forEach(button => button.onclick = () => contact.showModal());
  all('[data-close]').forEach(button => button.onclick = () => button.closest('dialog').close());
  // Native form submissions are blocked in the scripts-only preview.
  one('form button').onclick = () => {
    if (!form.reportValidity()) return;
    const message = form.elements.message;
    if (!message.value.trim() || !form.elements.subject.value.trim()) {
      const field = message.value.trim() ? form.elements.subject : message;
      field.setCustomValidity('Please add text.');
      field.reportValidity();
      field.oninput = () => field.setCustomValidity('');
      return;
    }
    one('#draft textarea').value = 'To: ' + one('.address').textContent + '\\nSubject: ' + form.elements.subject.value.trim() + '\\n\\n' + message.value.trim();
    form.hidden = true;
    draft.hidden = false;
    one('[data-copy]').focus();
  };
  form.elements.subject.onkeydown = event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      form.elements.message.focus();
    }
  };
  one('[data-edit]').onclick = () => {
    draft.hidden = true;
    form.hidden = false;
    one('#draft output').textContent = '';
    form.elements.message.focus();
  };
  one('[data-copy]').onclick = async () => {
    const field = one('#draft textarea');
    try {
      if (document.featurePolicy && !document.featurePolicy.allowsFeature('clipboard-write')) throw new Error('Use manual copy');
      await navigator.clipboard.writeText(field.value);
      one('#draft output').textContent = 'Draft copied.';
    } catch {
      field.focus();
      field.select();
      one('#draft output').textContent = 'Text selected. Use your device’s Copy command.';
    }
  };
  `;

const builds = [
  {
    name: "Oscillator",
    type: "Audio instrument",
    year: 2026,
    color: "#cac6fc",
    path: "M2 12h4l3-8 5 16 3-8h5",
    brief:
      "Musicians needed to see how small tuning changes affect a sound while their hands were on a keyboard.",
    work: "I paired a Web Audio synth with an SVG oscilloscope, then mapped the same controls to keyboard shortcuts and MIDI input. A still trace replaces animation when reduced motion is enabled.",
    stack: "TypeScript · Web Audio · SVG",
  },
  {
    name: "Wayline",
    type: "Transit map",
    year: 2025,
    color: "#fcaf73",
    path: "M5 20 16 4m-6 16 10-15M4 15h16",
    brief:
      "At a crowded station a rider has a few seconds to find the next train and check for a platform change.",
    work: "I made route labels part of the map, paired platform colours with numbers and built a departure board that works on slow connections. It shows the age of the last timetable when the live connection drops.",
    stack: "React · MapLibre · Service workers",
  },
  {
    name: "Proof",
    type: "Typeface inspector",
    year: 2024,
    color: "#d5ed88",
    path: "M4 19 12 4l8 15M7 14h10",
    brief:
      "Type designers were exporting separate specimens for every optical size just to spot small spacing issues.",
    work: "I built a split preview that links two samples to a single text field. Each side can vary its weight and width, and a print style sheet gives the studio a permanent review copy.",
    stack: "Variable fonts · JavaScript · CSS",
  },
];

const developer: ProjectTemplate = {
  slug: "developer-portfolio",
  title: "Developer portfolio",
  example: "Theo Park",
  summary:
    "A creative developer’s portfolio with a playable waveform, engineering case studies and a work history.",
  components: [
    {
      name: "Introduction",
      selector: "#intro",
      description: "Pair a short specialty statement with a live demonstration of the work.",
    },
    {
      name: "Waveform",
      selector: "#wave",
      description: "Tune a visual signal with a range control and switch between three wave shapes.",
    },
    {
      name: "Selected work",
      selector: "#work",
      description: "Expand a project to read its design constraint, implementation and stack.",
    },
    {
      name: "Experience",
      selector: "#experience",
      description: "Show role, studio and dates on a compact timeline.",
    },
    {
      name: "Contact",
      selector: ".inquiry",
      description: "Turn a project idea into an editable, copyable email draft.",
    },
  ],
  tasks: [
    "Adjust frequency, switch from Sine to Pulse, then reset the waveform.",
    "Open Wayline in Selected work to inspect its offline approach and technology choices.",
    "Prepare a project enquiry, edit the subject and copy the revised draft.",
  ],
  integrations: [
    "The oscillator draws a visual trace only. Connect Web Audio if you need sound.",
    "Replace the sample projects and email address. Add a delivery service for sending enquiries directly.",
  ],
  body: `
  <header id="top">
    <a href="#top" class="brand"><svg width="28" height="28" viewBox="0 0 28 28" fill="var(--accent)" aria-hidden="true"><path d="M1 2h26v7H17l-8 17H1L9 9H1zM20 13h7l-6 13h-7z"/></svg>Theo Park</a>
    <nav aria-label="Portfolio"><a href="#work">Work</a><a class="optional" href="#experience">Experience</a><button data-contact>Contact ↗</button></nav>
  </header>
  <main>
    <section id="intro">
      <div class="intro-copy">
        <div class="micro"><span class="dot"></span> Open to new projects</div>
        <h1>Creative<br>developer<span>.</span></h1>
        <p class="copy dim">I’m Theo, a frontend engineer in Seoul building visual tools for music, maps and type.</p>
        <a class="action" href="#work">Explore work ${icon("M12 4v16m-6-6 6 6 6-6")}</a>
      </div>
      <div id="wave">
        <div class="row micro"><span>Fig. 01 &nbsp; / &nbsp; Wave study</span><button data-reset aria-label="Reset waveform" title="Reset waveform">${icon("M4 4v6h6m-6 0a8 8 0 1 1 .5 6")}</button></div>
        <svg id="signal" viewBox="0 0 500 330" aria-hidden="true" fill="none" stroke="currentColor"></svg>
        <div class="controls">
          <label for="frequency" class="micro">Frequency</label><input id="frequency" type="range" min="1" max="7" step=".1" value="2.4">
          <output for="frequency" class="micro" id="hertz"></output>
          <button data-shape aria-label="Change wave shape"><span>Sine</span>${icon("m7 10 5 5 5-5")}</button>
        </div>
      </div>
    </section>
    <section id="work" class="chapter">
      <div class="row sectionhead"><h2>Selected work</h2><span class="micro dim">2024 — 2026</span></div>
      ${builds
        .map(
          (b) => `<details name="projects">
        <summary>
          <span class="symbol" style="background:${b.color}">${icon(b.path)}</span>
          <span class="project">${b.name}</span><span class="type dim">${b.type}</span>
          <span class="year micro">${b.year}</span><span class="plus">${icon("M4 12h16M12 4v16")}</span>
        </summary>
        <div class="case">
          <p>${b.brief}</p>
          <div><p class="dim">${b.work}</p><p class="stack micro">${b.stack}</p></div>
        </div>
      </details>`,
        )
        .join("")}
    </section>
    <section id="experience" class="chapter">
      <h2>Experience</h2>
      <div><h3>Independent developer</h3><p class="dim">Seoul &amp; remote</p><span class="micro">2024 — Now</span></div>
      <div><h3>Frontend engineer</h3><p class="dim">Parkside Labs</p><span class="micro">2021 — 2024</span></div>
      <div><h3>Creative technologist</h3><p class="dim">Signal Works</p><span class="micro">2019 — 2021</span></div>
    </section>
    ${contact("Have a project in mind?", "theo@example.com", "Project enquiry")}
  </main>
  <footer><span>© Theo Park</span><a href="#top">Back to top ↑</a></footer>`,
  css:
    base +
    `
    #intro { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 4vw; border-top: 1px solid var(--line); padding-top: clamp(26px, 4vw, 70px); }
    .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; background: #32b56a; }
    h1 { font-size: clamp(62px, 8.5vw, 136px); line-height: .92; letter-spacing: -.05em; margin: .27em 0; }
    h1 span { color: var(--accent); }
    .intro-copy .copy { max-width: 36ch; }
    .intro-copy .action { margin-top: 1.8em; background: var(--ink); color: var(--bg); }
    .intro-copy .action:hover { background: var(--accent); color: var(--on-accent); }
    #wave { display: flex; flex-direction: column; justify-content: space-between; border-radius: var(--radius); background-color: var(--accent); color: var(--on-accent); background-image: radial-gradient(circle, color-mix(in srgb, currentColor 23%, transparent) .8px, transparent 1px); background-size: 20px 20px; overflow: hidden; }
    #wave :focus-visible { outline-color: currentColor; }
    #wave .row { padding: 12px 3% 0 5%; }
    #wave .row button { padding: 9px; }
    #signal { display: block; width: 100%; }
    .controls { display: grid; grid-template-columns: auto minmax(20px, 1fr) auto auto; grid-gap: 12px; align-items: center; margin: 0 5% 10px; padding-top: 8px; border-top: 1px solid color-mix(in srgb, currentColor 40%, transparent); }
    input[type=range] { width: 100%; min-height: 32px; margin: 0; cursor: ew-resize; accent-color: var(--on-accent); }
    [data-shape] { display: inline-flex; align-items: center; justify-content: space-between; gap: 5px; padding: 10px 0 10px 10px; font-size: 13px; min-width: 81px; }
    #hertz { min-width: 6ch; }
    .sectionhead { margin-bottom: 24px; }
    .sectionhead h2, #experience h2 { font-size: clamp(28px, 3.2vw, 52px); }
    details { border-top: 1px solid var(--line); }
    details:last-child { border-bottom: 1px solid var(--line); }
    summary { list-style: none; display: grid; grid-template-columns: 44px 1fr 1fr auto 36px; gap: 24px; align-items: center; padding: 24px 0; cursor: pointer; }
    summary::-webkit-details-marker { display: none; }
    summary:hover .project, details[open] .project { color: var(--accent); }
    .symbol { width: 44px; height: 44px; display: grid; place-items: center; color: #191917; border-radius: var(--radius); }
    .symbol svg { width: 25px; height: 25px; stroke-width: 2.2; }
    .project { font-size: clamp(22px, 2.5vw, 38px); letter-spacing: -.045em; font-weight: 550; }
    .plus { justify-self: end; transition: transform .25s; }
    details[open] .plus { transform: rotate(45deg); }
    .case { display: grid; grid-template-columns: 1fr 1.3fr; padding: 0 5% 30px 68px; gap: 28px; font-size: 16px; }
    .stack { margin-top: 22px; }
    #experience { display: grid; grid-template-columns: 1.25fr repeat(3,1fr); gap: 28px; }
    #experience h3 { font-size: 17px; letter-spacing: -.02em; }
    #experience p { margin: 6px 0 17px; font-size: 15px; }
    @media(max-width: 870px) {
      #experience { grid-template-columns: repeat(3,1fr); }
      #experience h2 { grid-column: 1/-1; }
      #wave label { position: absolute; clip-path: inset(50%); }
      .controls { grid-template-columns: minmax(20px, 1fr) auto auto; }
    }
    @media (max-width: 700px) {
      #intro { grid-template-columns: 1fr; gap: 32px; }
      h1 { font-size: clamp(48px, 16.5vw, 95px); }
      .intro-copy .action { margin-top: 20px; }
      .sectionhead { gap: 8px; }
      .sectionhead .micro { font-size: 10px; letter-spacing: .02em; }
      summary { grid-template-columns: 44px 1fr auto; gap: 0 16px; padding: 18px 0; }
      .symbol { grid-row: 1/3; }
      .plus { grid-column: 3; grid-row: 1/3; }
      .type { font-size: 13px; }
      .year { display: none; }
      .case { grid-template-columns: 1fr; gap: 14px; padding: 0 8px 24px 0; }
      #experience { grid-template-columns: 1fr; }
      #experience div { display: grid; grid-template-columns: 1fr auto; }
      #experience p { margin-bottom: 0; }
      #experience span { grid-row: 1; grid-column: 2; }
    }`,
  js:
    interactions +
    `
  const slider = one('#frequency'), shapes = ['Sine', 'Pulse', 'Fold'];
  let shape = 0;
  function draw() {
    const hz = Number(slider.value);
    one('#hertz').textContent = hz.toFixed(1) + ' Hz';
    one('[data-shape] span').textContent = shapes[shape];
    const trace = [];
    for (let row = 0; row < 32; row++) {
      const points = [];
      for (let x = 0; x <= 500; x += 2) {
        const t = x / 500;
        const phase = (t * hz + row / 57) * 2 * Math.PI;
        const signal = Math.sin(phase);
        const offset = [signal, Math.tanh(2.5 * signal), 2 * Math.abs(signal) - 1][shape];
        const y = 109 + 3.6 * row + offset * (8 + 92 * Math.sin(Math.PI * t) ** 2);
        points.push(x + ',' + y.toFixed(2));
      }
      trace.push('<polyline points="' + points.join(' ') + '"/>');
    }
    one('#signal').innerHTML = trace.join('');
  }
  slider.oninput = draw;
  one('[data-shape]').onclick = () => { shape = (shape + 1) % shapes.length; draw(); };
  one('[data-reset]').onclick = () => { shape = 0; slider.value = slider.defaultValue; draw(); };
  draw();
  `,
};

const seal = `<svg aria-hidden="true" viewBox="0 0 100 100" fill="currentColor">
  ${Array.from({ length: 12 }, (_, i) => `<ellipse cx="50" cy="31" rx="8" ry="30" transform="rotate(${30 * i} 50 50)"/>`).join("")}
  <circle cx="50" cy="50" r="11" fill="var(--bg)"/>
</svg>`;
const cases = [
  {
    name: "Offset Journal",
    type: "Print",
    year: 2026,
    art: `<span class="art print"><span class="journal">Offset<small>Issue 05 — Composition</small>
      <svg viewBox="0 0 200 180">${Array.from({ length: 14 }, (_, n) => `<ellipse fill="none" stroke="currentColor" stroke-width="3" cx="100" cy="90" rx="25" ry="86" transform="rotate(${n * 13} 100 90)"/>`).join("")}</svg></span></span>`,
    story:
      "A quarterly on contemporary typography needed a cover readers could pick out from across a shop. I gave the masthead a fixed width and built a rotating set of line drawings from each issue’s theme.",
    delivery: "Art direction, cover series and a twelve-column grid for long reads.",
  },
  {
    name: "Maru Soda",
    type: "Packaging",
    year: 2026,
    art: `<span class="art soda">${["lime", "yuzu", "plum"].map((flavor) => `<span class="can ${flavor}">maru<small>${flavor}<br>sparkling tea</small></span>`).join("")}</span>`,
    story:
      "A small tea shop wanted to bring its three house sodas to grocery shelves. The curving wordmark follows the can, with one colour and one large flavour name per blend.",
    delivery: "Wordmark, can artwork, retail colour guide and launch materials.",
  },
  {
    name: "Signal Club",
    type: "Identity",
    year: 2025,
    art: `<span class="art pulse">${seal}<b>Signal<br>Club</b></span>`,
    story:
      "A community radio station had a different visual language for each show. A single flower built from twelve broadcast arcs ties the weekly schedule, cover art and live nights together.",
    delivery: "Identity, programme graphics and a kit of social layouts for hosts.",
  },
  {
    name: "Tidal",
    type: "Print",
    year: 2024,
    art: `<span class="art tidal"><span class="poster">Tidal<small>Exhibition 04<br>26 Jun — 12 Aug</small></span></span>`,
    story:
      "A summer exhibition about coastal habitats called for wayfinding visible from a distance. A tide chart became a repeated silhouette that carries from street posters to pocket programmes.",
    delivery: "Exhibition posters, schedules, signage and folded maps.",
  },
];

const designer: ProjectTemplate = {
  slug: "designer-portfolio",
  title: "Designer portfolio",
  example: "Kira Aoki",
  summary: "An independent designer’s project gallery with original print, packaging and identity studies.",
  components: [
    {
      name: "Studio introduction",
      selector: "#studio",
      description: "A large signature, custom seal and a concise description of the practice.",
    },
    {
      name: "Project filters",
      selector: "#filters",
      description: "Select a discipline to narrow the gallery and update its count.",
    },
    {
      name: "Case studies",
      selector: "#projects",
      description: "Open a project to inspect the artwork, brief and deliverables.",
    },
    {
      name: "Profile",
      selector: "#profile",
      description: "Describe the studio’s location, process and services.",
    },
    {
      name: "Project enquiry",
      selector: ".inquiry",
      description: "Prepare a local email draft with your own project details.",
    },
  ],
  tasks: [
    "Filter projects to Packaging and open Maru Soda to read the case study.",
    "Clear the filter, open Offset Journal and navigate to the next project.",
    "Check the studio profile and start a project enquiry.",
  ],
  integrations: [
    "Replace the illustrative artwork with licensed client work and approved case studies.",
    "Use your studio email address or connect a contact form endpoint. The preview only prepares a draft.",
  ],
  body: `
  <header id="top"><a href="#top" class="brand">${seal} Studio KA</a>
    <nav aria-label="Studio"><a class="optional" href="#work">Projects</a><a href="#profile">Profile</a><button data-contact>Enquire ↗</button></nav>
  </header>
  <main>
    <section id="studio" class="row">
      <h1>Kira Aoki</h1><p class="copy">Independent designer based in Kyoto, working across identity, packaging and print.</p>
    </section>
    <section id="work">
      <div class="row" id="filters">
        <h2 class="micro">Selected projects <span aria-live="polite">(04)</span></h2>
        <div class="buttons" role="group" aria-label="Filter discipline">
          ${["All", "Identity", "Packaging", "Print"].map((type, idx) => `<button class="chip" aria-pressed="${!idx}">${type}</button>`).join("")}
        </div>
      </div>
      <div id="projects">
        ${cases
          .map(
            (item) => `<article data-type="${item.type}">
          <button class="open-case" aria-label="View ${item.name}">
            <span aria-hidden="true">${item.art}</span>
            <span class="row"><span>${item.name}</span>${arrow}</span>
            <span class="micro dim">${item.type} · ${item.year}</span>
          </button>
          <template><p>${item.story}</p><h3>Deliverables</h3><p>${item.delivery}</p></template>
        </article>`,
          )
          .join("")}
      </div>
    </section>
    <dialog id="study" aria-labelledby="case-name">
      <div class="row"><h2 id="case-name"></h2><button data-close class="round" aria-label="Close project">${close}</button></div>
      <div id="case-body"></div>
      <button id="more" class="action">Next project ${next}</button>
    </dialog>
    <section id="profile" class="chapter">
      <h2>Studio profile</h2>
      <div><p class="copy">I work with independent publishers, food brands and cultural spaces. Each commission begins with a conversation and a stack of paper proofs.</p><p class="dim">Kyoto, Japan · Working in English and Japanese</p></div>
    </section>
    ${contact("Let’s work together.", "kira@example.com", "Studio enquiry")}
  </main>
  <footer><span>© Studio KA</span><a href="#top">Back to top ↑</a></footer>`,
  css:
    base +
    `
    .brand svg { width: 29px; color: var(--accent); }
    #studio { margin: 5vw 0 6vw; }
    h1 { font-size: clamp(74px, 14vw, 220px); letter-spacing: -.056em; line-height: .94; }
    #studio p { width: 29%; }
    #filters { border-top: 1px solid var(--line); padding: 18px 0; flex-wrap: wrap; }
    #filters span { color: var(--muted); }
    #projects { display: grid; grid-template-columns: 1fr 1fr; gap: 40px 20px; }
    .open-case { width: 100%; }
    .open-case .row { font-size: clamp(20px,2vw,32px); letter-spacing: -.04em; font-weight: 550; margin: 12px 0 2px; }
    .open-case:hover .row { color: var(--accent); }
    .art { container-type: inline-size; display: flex; align-items: center; justify-content: center; aspect-ratio: 1.4; width: 100%; overflow: hidden; border-radius: var(--radius); position: relative; isolation: isolate; }
    .art > * { transition: scale .5s; }
    .open-case:hover .art > * { scale: 1.035; }
    .art small { display: block; font: 500 1.6cqw/1.2 Arial, sans-serif; letter-spacing: -.04em; }
    .print { background: linear-gradient(130deg,#f4b3aa,#ec7764); }
    .journal, .poster { position: relative; display: block; transform: rotate(-11deg); background: linear-gradient(90deg,#dbdcc8,#fffee2 2%,#d5cbb9 3%,#fff6e5 5%,#f7f5df); color: #132ae2; padding: 2cqw 3cqw; box-shadow: 0 .6cqw #e0e0cd,0 1cqw #c6c0a5,0 1.1cqw #6c504b,0 2cqw 3cqw #54270b55,2cqw 6cqw 6cqw #51231148; width: 43cqw; height: 56cqw; font: 800 13.5cqw/.96 Arial,sans-serif; letter-spacing: -.068em; text-align: center; }
    .journal svg { margin-top: 1.4cqw; width: 100%; }
    .soda { background: radial-gradient(ellipse at top left,#f2f0bd,#a4c980 60%,#639857); }
    .can { color: #22361f; background: linear-gradient(90deg,#0a131a45,#ffffff44 15%,#ffffff08 35%,#ffffff00 52%,#0002 82%,#14211445 93%,#fff3),var(--tin); width: 21cqw; height: 44cqw; border-radius: 12% / 9%; text-align: center; position: relative; font: italic bold 6.6cqw/.8 Georgia,serif; letter-spacing: -.065em; display: grid; align-content: center; padding-right: .6cqw; box-shadow: 2cqw 4cqw 4cqw #2c2c124f; }
    .can:before, .can:after { content:""; position:absolute; left:7%; width:86%; top:-1%; height:3.5%; background:linear-gradient(90deg,#565d52,#ddd,#fff,#828473,#565e50,#ddd); border-radius:30%; box-shadow:0 -.2cqw .15cqw #f2f3ed; }
    .can:after { top: auto; bottom:-1%; height:2%; }
    .can small { font-size: 1.4cqw; text-transform: uppercase; letter-spacing: .08em; position: absolute; bottom: 4cqw; width: 100%; }
    .lime { --tin: #cced72; transform: rotate(-13deg) translateY(4cqw); }
    .yuzu { --tin: #ffcb57; transform: translateY(-4cqw); z-index: 1; }
    .plum { --tin: #ffc0be; transform: rotate(13deg) translateY(4cqw); }
    .pulse { color: #eefaff; background: #2635e8; gap: 2cqw; }
    .pulse svg { width: 34cqw; color: #e3fc6c; --bg: #2635e8; }
    .pulse b { font-size: 16cqw; letter-spacing: -.045em; line-height: .78; }
    .tidal { background: #d5c7fe; }
    .poster { transform: rotate(10deg); background: #193e3b; color: #d7fdda; font: 500 18cqw/.95 Georgia,serif; }
    .poster:after { content: ""; position: absolute; inset: 25cqw 0 0; background: repeating-radial-gradient(ellipse at left bottom,#ffa955 0 1.1cqw,transparent 1.2cqw 2.3cqw); }
    #study { width: min(620px,94vw); }
    #study .art, #study .action { margin-top: 20px; }
    #study .art { margin-bottom: 22px; }
    #profile { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; border-top: 1px solid var(--line); padding-top: 44px; }
    #profile h2 { font-size: clamp(32px, 4vw, 70px); }
    #profile p + p { margin-top: 20px; font-size: 14px; }
    @media (max-width: 700px) {
      #studio { display: block; margin: 32px 0; }
      #studio p { width: auto; margin-top: 22px; max-width: 32ch; }
      h1 { font-size: 21vw; }
      #projects, #profile { grid-template-columns: 1fr; }
      #filters .chip { padding-inline: clamp(8px, 2.5vw, 13px); }
    }`,
  js:
    interactions +
    `
  const study = one('#study');
  const visible = () => all('article:not([hidden])');
  const filters = all('#filters button');
  filters.forEach(button => button.onclick = () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    all('article').forEach(item => item.hidden = button !== filters[0] && item.dataset.type !== button.textContent);
    one('#filters span').textContent = '(0' + visible().length + ')';
  });
  function displayCase(project) {
    one('#case-name').textContent = project.querySelector('.row span').textContent;
    const art = project.querySelector('.art').cloneNode(true);
    art.setAttribute('aria-hidden','true');
    one('#case-body').replaceChildren(art, project.querySelector('template').content.cloneNode(true));
    one('#more').hidden = visible().length < 2;
    one('#more').onclick = () => displayCase(visible()[(visible().indexOf(project)+1) % visible().length]);
    if (!study.open) study.showModal();
    study.scrollTop = 0;
    study.querySelector('[data-close]').focus();
  }
  all('.open-case').forEach(button => button.onclick = () => displayCase(button.closest('article')));
  `,
};

const frames = [
  {
    image: photographs.G01,
    name: "The Tetons and the Snake River",
    state: "Wyoming",
    ref: "519904",
    alt: "A bright river curves towards the Grand Tetons under dark storm clouds.",
  },
  {
    image: photographs.E06,
    name: "Lake McDonald at dusk",
    state: "Montana",
    ref: "519861",
    alt: "A bank of mountains reflects in a still lake.",
  },
  {
    image: photographs.F01,
    name: "Grand Canyon",
    state: "Arizona",
    ref: "519879",
    alt: "Layers of rock recede into the haze below the rim.",
  },
  {
    image: photographs.E13,
    name: "Glacier National Park",
    state: "Montana",
    ref: "519867",
    alt: "Sunlit clouds rise between two snowy peaks.",
  },
  {
    image: photographs.C02,
    name: "Canyon de Chelly",
    state: "Arizona",
    ref: "519852",
    alt: "A riverbed winds around a tall sandstone outcrop.",
  },
  {
    image: photographs.F14,
    name: "North Rim",
    state: "Arizona",
    ref: "519890",
    alt: "The rim of the Grand Canyon catches the sunlight under long, streaked clouds.",
  },
];

const controls = `<div class="buttons">
  <button class="round" data-step="-1" aria-label="Previous photograph">${previous}</button>
  <button class="round" data-step="1" aria-label="Next photograph">${next}</button>
</div>`;
const photographer: ProjectTemplate = {
  slug: "photographer-portfolio",
  title: "Photographer portfolio",
  example: "Open Range",
  summary:
    "A landscape archive with a full-width slideshow, a location filter and a keyboard-friendly lightbox.",
  components: [
    {
      name: "Featured photographs",
      selector: "#feature",
      description: "Step through the collection or open a photograph at its full aspect ratio.",
    },
    {
      name: "Location filters",
      selector: "#locations",
      description: "Show photographs from one state or restore the whole collection.",
    },
    {
      name: "Contact sheet",
      selector: "#sheet",
      description: "Select a thumbnail to browse related work at full size.",
    },
    {
      name: "Archive notes",
      selector: "#notes",
      description: "Identify the photographer, collection and source of the images.",
    },
    { name: "Enquiries", selector: ".inquiry", description: "Prepare an email for the archive curator." },
  ],
  tasks: [
    "Step through featured photographs and open a full frame with the expand control.",
    "Filter to Arizona, open a thumbnail and browse the filtered selection with the arrow keys.",
    "Close the lightbox with Escape, restore all photographs and check the archive credit.",
  ],
  integrations: [
    "The six public-domain Ansel Adams photographs come from the U.S. National Archives, series 79-AA, via Wikimedia Commons. Keep source credits with each photograph.",
    "Replace the sample archive contact before publication. The enquiry form prepares a local draft only.",
  ],
  body: `
  <header id="top">
    <a class="brand" href="#top"><svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="14" cy="14" r="12.5"/>${Array.from({ length: 6 }, (_, i) => `<path d="M11 2 7 14" transform="rotate(${i * 60} 14 14)"/>`).join("")}</svg> Open Range</a>
    <nav aria-label="Archive"><a href="#archive">Index</a><a class="optional" href="#notes">About</a><button data-contact>Contact</button></nav>
  </header>
  <main>
    <section id="feature" aria-label="Selected images">
      <img id="cover" alt="">
      <div class="caption row"><span class="micro" id="count"></span><button aria-label="Show full photograph" id="expand" class="round">${expand}</button></div>
      <div class="exhibition">
        <p class="micro">Photographs by Ansel Adams</p>
        <h1>The American <em>West</em></h1>
      </div>
      <div class="caption row"><p id="caption" aria-live="polite"></p>${controls}</div>
    </section>
    <section id="archive" class="chapter">
      <div class="row" id="locations">
        <h2>Photo index</h2><div class="buttons" role="group" aria-label="Location filter">
          ${["All", "Arizona", "Montana", "Wyoming"].map((state, i) => `<button class="chip" aria-pressed="${!i}">${state}</button>`).join("")}
        </div>
      </div>
      <div id="sheet">
        ${frames
          .map(
            (f, i) => `<button data-state="${f.state}" data-ref="${f.ref}" aria-label="View ${f.name}">
          <img src="${f.image}" alt="${f.alt}">
          <span class="row"><strong>${f.name}</strong><span class="micro">0${i + 1}</span></span>
          <span class="dim">${f.state}</span>
        </button>`,
          )
          .join("")}
      </div>
    </section>
    <dialog id="viewer" aria-labelledby="full-caption">
      <div class="row"><span class="micro">Ansel Adams · 1941 – 1942</span><button data-close aria-label="Close lightbox" class="round">${close}</button></div>
      <img id="full" alt="">
      <div class="row"><div aria-live="polite"><p id="full-caption"></p><span class="micro dim" id="record"></span></div>${controls}</div>
    </dialog>
    <section id="notes" class="chapter"><h2>Archive notes</h2>
      <div><p class="copy">In 1941, the National Park Service commissioned Ansel Adams to photograph the American landscape for a mural. The project stopped during the war. These six images came from that collection.</p>
      <p class="dim">Independent portfolio study · Public-domain photographs by Ansel Adams, 1941 – 1942. U.S. National Archives, National Park Service records, series 79-AA. Scans via Wikimedia Commons. Open any image for its catalogue number.</p></div>
    </section>
    ${contact("Archive enquiries", "archive@example.com", "Photograph enquiry")}
  </main>
  <footer><span>Open Range · Photo archive</span><a href="#top">Back to top ↑</a></footer>`,
  css:
    base +
    `
    .brand, h1, #locations h2, #notes h2, .inquiry h2 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; }
    .brand { font-size: clamp(21px,2.1vw,32px); }
    #feature { position: relative; isolation: isolate; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; min-height: clamp(460px,47vw,730px); color: white; background: #272624; padding: clamp(18px, 3vw, 50px); }
    #feature :focus-visible { outline-color: white; }
    #cover, #feature::after { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; }
    #cover { scale: 1.025; }
    #feature::after { content:""; z-index:-1; background:linear-gradient(#11111163, #11111130 26%, #0a0a0a55 52%, #11111133 68%, #060606a8); }
    .caption { font-size: 14px; }
    .caption .round { border-color: #ffffff9c; }
    .caption .round:hover { background: white; color: black; }
    .exhibition { text-align: center; margin: 44px auto; text-shadow: 0 2px 18px #0006; }
    .exhibition .micro { letter-spacing: .16em; }
    h1 { letter-spacing: -.04em; font-size: clamp(56px,7.65vw,120px); margin-top: 12px; }
    #locations { flex-wrap: wrap; margin-bottom: 26px; }
    #locations h2, #notes h2 { font-size: clamp(32px,4vw,58px); }
    #sheet { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 32px 18px; }
    #sheet button { align-self: start; font-size: 14px; }
    #sheet img { display: block; width: 100%; object-fit: cover; aspect-ratio: 1.28; }
    #sheet button:hover img { opacity: .82; }
    #sheet strong { font-size: 17px; letter-spacing: -.035em; font-weight: 500; }
    #sheet .row { margin: 11px 0 2px; align-items: baseline; }
    #viewer { width: min(1100px,96vw); max-height: 96dvh; padding: 16px; }
    #viewer img { display: block; width: 100%; height: 67dvh; object-fit: contain; margin: 14px auto; }
    #viewer .buttons, #feature .buttons { flex-wrap: nowrap; }
    #notes { display: grid; grid-template-columns: 1fr 1.2fr; gap: 25px; padding-top: 40px; border-top: 1px solid var(--line); }
    #notes .dim { margin-top: 18px; max-width: 60ch; font-size: 14px; }
    @media (max-width: 840px) { #sheet { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 620px) {
      #feature { min-height: 490px; }
      #feature .row { gap: 8px; }
      .caption { font-size: 13px; }
      #feature .micro { font-size: 10px; }
      h1 { max-width: 10ch; font-size: clamp(46px, 16vw, 72px); margin: 16px auto 0; }
      #sheet, #notes { grid-template-columns: 1fr; }
      #locations .chip { font-size: 12px; padding: 6px clamp(6px,2vw,12px); }
      #viewer img { height: 54dvh; }
      #viewer .row { gap: 10px; }
      #full-caption { font-size: 13px; }
    }`,
  js:
    interactions +
    `
  const frames = all('#sheet button');
  const viewer = one('#viewer');
  const selection = () => frames.filter(frame => !frame.hidden);
  let selected = 0, current = 0;
  function displayPhoto(index, full) {
    const choices = full ? selection() : frames;
    const position = (index + choices.length) % choices.length;
    const frame = choices[position], image = frame.querySelector('img');
    const target = one(full ? '#full' : '#cover');
    target.src = image.src;
    target.alt = image.alt;
    one(full ? '#full-caption' : '#caption').textContent = frame.querySelector('strong').textContent + ' · ' + frame.dataset.state;
    if (full) {
      selected = position;
      one('#record').textContent = 'National Archives · ' + frame.dataset.ref;
      if (!viewer.open) viewer.showModal();
    } else {
      current = position;
      one('#count').textContent = '0' + (position + 1) + ' / 0' + frames.length;
    }
  }
  all('[data-step]').forEach(button => button.onclick = () => {
    displayPhoto((viewer.open ? selected : current) + Number(button.dataset.step), viewer.open);
  });
  viewer.onkeydown = e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      displayPhoto(selected + (e.key === 'ArrowRight' ? 1 : -1), true);
    }
  };
  const filters = all('#locations button');
  filters.forEach(button => button.onclick = () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    frames.forEach(item => item.hidden = button !== filters[0] && item.dataset.state !== button.textContent);
    one('#viewer .buttons').hidden = selection().length < 2;
  });
  frames.forEach(button => button.onclick = () => displayPhoto(selection().indexOf(button), true));
  one('#expand').onclick = () => {
    if (frames[current].hidden) filters[0].click();
    displayPhoto(selection().indexOf(frames[current]), true);
  };
  displayPhoto(0, false);
  `,
};

export const portfolio: TemplateFamily = {
  category: "Portfolio",
  system: {
    slug: "folio-press",
    brand: "Folio Press",
    category: "Design tools",
    summary: "A spacious portfolio system with crisp project imagery, oversized type and compact captions.",
    light: ["#f9f8f4", "#ffffff", "#191918", "#625f5a", "#d6d5ce", "#233de7", "#ffffff"],
    dark: ["#17171a", "#222226", "#faf9f5", "#b9bac4", "#404146", "#a6b4ff", "#101637"],
    font: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    display: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    weight: 550,
    radius: 6,
    rules: [
      "Align each introduction, project grid and footer to a shared 5vw margin bounded between 18 and 80 pixels.",
      "Pair tightly spaced, oversized headings with short plain-language introductions. Reserve serif display type for photographic essays.",
      "Use the accent on a focal object or selected detail. Preserve the original colours of featured work across both themes.",
      "Use fine dividing lines and small monospaced captions for dates and disciplines. Keep controls distinct from labels.",
      "Make each project keyboard accessible, with a full detail view and a direct path back to the collection.",
      "Stack wide introductions and grids at narrow widths. Keep the full artwork available even when its thumbnail is cropped.",
    ],
  },
  templates: [developer, designer, photographer],
};
