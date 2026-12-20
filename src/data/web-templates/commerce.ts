import { fieldSheet, moriSheet, orbitSheet } from "./commerce-art";
import type { TemplateFamily } from "./types";

const arrow =
  '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 10h15m-6-6 6 6-6 6"/></svg>';
const bag =
  '<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><path d="M4 8h16l1 13H3zM8 11V6a4 4 0 0 1 8 0v5"/></svg>';

// One photographic sheet per document, shared across product cards, options and cart lines.
function artwork(source: string) {
  return `<svg aria-hidden="true" width="0" height="0" style="position:absolute">
  <defs><image id="products" href="${source}" width="1254" height="1254"/></defs>
</svg>`;
}

function photo(frame: string, label = "", align = "xMidYMid") {
  return `<svg class="photo" viewBox="${frame}" preserveAspectRatio="${align} slice" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#products"/></svg>`;
}
const quadrants = ["1 1 625 625", "628 1 625 625", "1 628 625 625", "628 628 625 625"];
const cartButton = `<button class="cart" data-cart aria-haspopup="dialog">${bag} Bag (<span id="count">0</span>)</button>`;

type Product = {
  name: string;
  description: string;
  frame: string;
  options: [string, number][];
};

function collection(products: Product[]) {
  return products
    .map(
      (item, i) => `
    <button data-product="${i}" aria-haspopup="dialog" class="card">
      <span class="image">${photo(item.frame)}<span class="plus" aria-hidden="true">+</span></span>
      <span class="caption"><strong>${item.name}</strong><span>$${item.options[0][1]}</span></span>
      <span class="description">${item.description}</span>
    </button>`,
    )
    .join("");
}

function drawers(optionLabel?: string) {
  return `
  ${
    optionLabel
      ? `<dialog id="item" aria-labelledby="product-name">
    <div class="bar"><span>Product details</span><button class="close" data-close aria-label="Close product details">×</button></div>
    <div id="product-image"></div>
    <h2 id="product-name"></h2>
    <p id="product-copy"></p>
    <fieldset>
      <legend>${optionLabel}</legend>
      <div id="options"></div>
    </fieldset>
    <button class="buy" data-add>Add to bag <span id="variant-price"></span></button>
  </dialog>`
      : ""
  }
  <dialog id="bag" aria-labelledby="bag-title">
    <div class="bar"><h2 id="bag-title">Your bag</h2><button class="close" data-close aria-label="Close bag">×</button></div>
    <div id="basket"></div>
    <div id="totals" aria-live="polite"></div>
    <button class="buy" id="review">Review order ${arrow}</button>
    <div id="summary" hidden>
      <h3>Order preview</h3>
      <p>This offline example stops here. Prices are in US dollars. No payment is taken and no order is sent.</p>
      <button class="buy" data-close>Continue shopping ${arrow}</button>
    </div>
    <button class="text" data-close id="back">Continue shopping</button>
  </dialog>`;
}

// The export is standalone. Only authored products and numeric quantities enter its HTML.
function shopping(products: Product[], freeShipping: number) {
  return `
const products = ${JSON.stringify(products, null, 2)};
const freeShipping = ${freeShipping};
const one = selector => document.querySelector(selector);
const bag = one('#bag');
const item = one('#item');
const lines = [];
let product = 0, option = 0;

function showBag() {
  const quantity = lines.reduce((total, line) => total + line.qty, 0);
  one('#count').textContent = quantity;
  one('#bag-title').textContent = 'Your bag (' + quantity + ')';
  let subtotal = 0;
  one('#basket').innerHTML = lines.map((line, i) => {
    const entry = products[line.product];
    const [choice, price] = entry.options[line.option];
    subtotal += price * line.qty;
    return '<div class="line">' +
      '<svg aria-hidden="true" viewBox="' + entry.frame + '" preserveAspectRatio="xMidYMid slice"><use href="#products"/></svg>' +
      '<div><strong>' + entry.name + '</strong><small>' + choice + '</small>' +
      '<div class="quantity"><button data-minus="' + i + '" aria-label="Decrease ' + entry.name + ' quantity">−</button>' +
      '<span>' + line.qty + '</span><button data-plus="' + i + '" aria-label="Increase ' + entry.name + ' quantity">+</button></div></div>' +
      '<div><strong>$' + line.qty * price + '</strong><button class="text" data-remove="' + i + '" aria-label="Remove ' + entry.name + ' from bag">Remove</button></div></div>';
  }).join('') || '<p>Your bag is empty.</p>';
  const shipping = subtotal >= freeShipping ? 0 : 8;
  one('#totals').innerHTML = quantity ? '<p>Subtotal <span>$' + subtotal + '</span></p>' +
    '<p>Shipping <span>' + (shipping ? '$' + shipping : 'Free') + '</span></p>' +
    '<p><strong>Estimated total</strong><strong>$' + (subtotal + shipping) + '</strong></p>' +
    (shipping ? '<small>Add $' + (freeShipping - subtotal) + ' for free shipping.</small>' : '') : '';
  one('#review').hidden = !quantity;
  one('#summary').hidden = true;
  one('#back').hidden = false;
  if (!bag.open) {
    bag.showModal();
    bag.scrollTop = 0;
  }
}
function choose(index) {
  option = index;
  document.querySelectorAll('#options button').forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  one('#variant-price').textContent = '$' + products[product].options[index][1];
}
function showItem(index) {
  product = index;
  const entry = products[index];
  one('#product-image').innerHTML = '<svg class="photo" aria-hidden="true" viewBox="' + entry.frame + '" preserveAspectRatio="xMidYMid slice"><use href="#products"/></svg>';
  one('#product-name').textContent = entry.name;
  one('#product-copy').textContent = entry.description;
  one('#options').innerHTML = entry.options.map(([label], n) =>
    '<button data-option="' + n + '">' + label + '</button>').join('');
  choose(0);
  item.showModal();
  item.scrollTop = 0;
}
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if ('close' in data) button.closest('dialog').close();
  if ('cart' in data) showBag();
  if ('product' in data) showItem(Number(data.product));
  if ('option' in data) choose(Number(data.option));
  if ('add' in data) {
    const same = lines.find(line => line.product === product && line.option === option);
    if (same) same.qty++;
    else lines.push({product, option, qty: 1});
    if (item?.open) item.close();
    showBag();
  }
  if ('plus' in data || 'minus' in data || 'remove' in data) {
    const index = Number(data.plus ?? data.minus ?? data.remove);
    const line = lines[index];
    line.qty += 'plus' in data ? 1 : -1;
    if ('remove' in data || line.qty <= 0) lines.splice(index, 1);
    showBag();
    const operation = 'plus' in data ? 'plus' : 'minus' in data ? 'minus' : 'remove';
    const target = one('[data-' + operation + '="' + Math.min(index, lines.length - 1) + '"]');
    (target || one('#back')).focus();
  }
});
one('#review').onclick = () => {
  one('#review').hidden = one('#back').hidden = true;
  one('#summary').hidden = false;
  one('#summary button').focus();
};
`;
}

const base = `
:root { --gutter:clamp(18px,4.5vw,90px); --button:var(--ink); --label:var(--bg) }
body { font-size:15px; line-height:1.45 }
body:has(dialog[open]) { overflow:hidden }
button { color:inherit; background:none; padding:0; border:0; letter-spacing:inherit }
[hidden] { display:none !important }
a:hover,button:hover { text-underline-offset:4px }
a:focus-visible,button:focus-visible,summary:focus-visible { outline-offset:3px }
header,nav,footer,.bar,.caption,.line,.cart,.buy,.quantity { display:flex; align-items:center }
header,footer,.bar,.caption,.buy { justify-content:space-between }
header,footer { padding:0 var(--gutter); flex-wrap:wrap; gap:12px }
header { min-height:76px; font-size:14px; border-bottom:1px solid var(--line) }
nav { gap:clamp(16px,2.6vw,52px) }
nav a:hover,.text,footer a:hover { text-decoration:underline; text-underline-offset:3px }
footer { margin-top:60px; border-top:1px solid var(--line); padding-block:28px; font-size:13px; color:var(--muted) }
.cart { min-height:42px }
.cart svg { margin-right:7px }
h1,h2 { line-height:1.02; letter-spacing:-.035em }
h2 { font-size:clamp(31px,3vw,60px) }
.buy { background:var(--button); color:var(--label); border-radius:var(--radius); padding:0 22px; min-height:50px; width:100%; gap:24px; font:500 15px var(--font) }
.buy:hover { opacity:.86 }
.buy:focus-visible { outline-color:var(--ink) }
a.buy { display:inline-flex; width:auto }
.photo { display:block; width:100%; height:100%; overflow:hidden }
.card { text-align:left; min-width:0; align-self:start }
.image { position:relative; display:block; overflow:hidden; background:var(--surface) }
.image svg { transition:transform .4s }
.card:hover svg { transform:scale(1.035) }
.caption { gap:8px; font-size:15px; align-items:baseline; margin:15px 0 3px }
.caption strong { font-weight:500 }
.description { font-size:13px; color:var(--muted); display:block }
.plus { position:absolute; display:grid; place-items:center; bottom:12px; right:12px; background:var(--bg); width:36px; height:36px; font-size:22px; border-radius:50% }
.card:hover .plus { color:var(--label); background:var(--button) }
dialog { border:0; border-left:1px solid var(--line); margin:0 0 0 auto; width:min(430px,100%); max-width:100%; padding:0 24px 28px; height:100dvh; max-height:100dvh; background:var(--bg); color:var(--ink); overscroll-behavior:contain }
dialog::backdrop { background:rgb(8 8 7 / .5) }
dialog .bar { position:sticky; top:0; background:var(--bg); padding:14px 0; z-index:1; border-bottom:1px solid var(--line); margin-bottom:22px }
dialog h2 { font-size:30px }
dialog p { color:var(--muted); margin:9px 0 0 }
.close { width:40px; height:40px; font-size:26px }
.close:hover { background:var(--surface) }
#product-image { height:min(35vh,375px); margin-bottom:18px }
fieldset { border:0; margin:22px 0; padding:0 }
legend { margin-bottom:10px; font-size:14px; font-weight:600; padding:0 }
#options,.quantity { display:flex; gap:8px; align-items:center; flex-wrap:wrap }
#options button { min-height:42px; min-width:44px; padding-inline:14px; border-radius:var(--radius); border:1px solid var(--line) }
#options button[aria-pressed=true] { border-color:var(--button); color:var(--label); background:var(--button) }
.line { padding:18px 0; align-items:start; gap:14px; border-bottom:1px solid var(--line); font-size:14px }
.line svg { width:23%; flex:none; aspect-ratio:4/5 }
.line>div:last-child { text-align:right; margin-left:auto }
.line small,.line .text { display:block; color:var(--muted); margin-top:5px; font-size:13px }
.line .text { padding:6px 0 }
.quantity { width:max-content; margin-top:10px; font-variant-numeric:tabular-nums; border:1px solid var(--line); border-radius:var(--radius) }
.quantity button { width:34px; height:34px; font-size:17px }
.quantity span { min-width:20px; text-align:center }
#totals { margin:26px 0 }
#totals p { display:flex; justify-content:space-between; color:var(--ink) }
#totals small { display:block; margin-top:16px }
#back { display:block; font-size:14px; margin:18px auto }
#summary p { margin-bottom:18px }
summary { cursor:pointer; font-weight:500; padding:17px 0; display:flex; align-items:center; justify-content:space-between; gap:12px }
summary::after { content:"+"; font-size:20px }
summary::-webkit-details-marker { display:none }
details[open] summary::after { content:"−" }
details { border-bottom:1px solid var(--line) }
details p { color:var(--muted); margin-bottom:20px; max-width:65ch }
@media(max-width:650px) {
  header { padding-block:10px; gap:6px; min-height:62px; font-size:13px }
  nav { gap:15px }
  footer { margin-top:34px }
  dialog { padding-inline:16px }
  .caption { font-size:14px; flex-wrap:wrap; gap:2px 8px; margin-top:9px }
  .description { font-size:12px }
  .plus { width:31px; height:31px; bottom:8px; right:8px }
  .line { gap:10px }
  .quantity { gap:2px }
}
`;

const apparel: Product[] = [
  ["Ridge shell", "Cinnabar · Waxed cotton", 248],
  ["Alpine knit", "Oat · Merino wool", 168],
  ["Pleat trouser", "Ink · Wool twill", 184],
  ["Arc bag", "Espresso · Leather", 208],
].map(([name, description, price], i) => ({
  name: String(name),
  description: String(description),
  frame: `${i * 313.5 + 2} 629 309 622`,
  options: (i === 3 ? ["One size"] : ["XS", "S", "M", "L", "XL"]).map((size) => [size, Number(price)]),
}));

const audio = ["Chalk", "Graphite", "Moss"].map<Product>((color, index) => ({
  name: "Orbit One",
  description: color,
  frame: quadrants[index],
  options: [
    [color + " · Standard", 329],
    [color + " · Travel set", 369],
  ],
}));

const teas: Product[] = [
  {
    name: "First Light",
    description: "Ceremonial matcha · Fresh and silky",
    frame: quadrants[1],
    options: [
      ["30 g", 34],
      ["60 g", 60],
    ],
  },
  {
    name: "Afterglow",
    description: "Roasted hojicha · Nutty and mellow",
    frame: quadrants[2],
    options: [
      ["30 g", 26],
      ["60 g", 46],
    ],
  },
  {
    name: "Whisk & bowl",
    description: "Bamboo whisk and stoneware bowl",
    frame: quadrants[3],
    options: [["Two-piece set", 48]],
  },
];

export const commerce: TemplateFamily = {
  category: "E-commerce",
  system: {
    slug: "counterform",
    brand: "Counterform",
    category: "E-commerce",
    summary:
      "Image-led storefronts with clear product options, compact pricing and a cart that opens alongside the collection.",
    light: ["#fdfbf6", "#f2efe7", "#1c201d", "#65655e", "#d9d7ce", "#234a38", "#ffffff"],
    dark: ["#171b19", "#242a26", "#f5f3e9", "#b9bcb3", "#454941", "#c9e6ac", "#152419"],
    font: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    display: "Georgia, 'Times New Roman', serif",
    weight: 400,
    radius: 4,
    rules: [
      "Lead with a full-width campaign or a split product photograph. Keep the product and primary action visible together.",
      "Use generous serif headlines for seasonal stories and compact sans serif lettering for specifications, options and prices.",
      "Align product names to the left and prices to the right. Use tight captions for material or flavor and leave the images uncluttered.",
      "Keep selected options visible in the product view and on each bag line. Group only identical variants when changing quantities.",
      "Open the bag from the right on desktop and use its full width on phones. Keep a keyboard-accessible way to return to the collection.",
      "Show shipping before order review. Label the offline review clearly and connect checkout only after server-side price and stock checks.",
    ],
  },
  templates: [
    {
      slug: "fashion-store",
      title: "Fashion storefront",
      example: "Orva",
      summary:
        "Shop an outerwear collection, filter the edit by category and compare sizes in a slide-out bag.",
      components: [
        {
          name: "Seasonal campaign",
          selector: "#campaign",
          description: "A photograph links directly to the jacket in the campaign.",
        },
        {
          name: "Collection filters",
          selector: "#edit",
          description: "Switch between the full edit, clothing and accessories.",
        },
        {
          name: "Product gallery",
          selector: "#pieces",
          description: "Choose a piece to see the details, select a size and add it to your bag.",
        },
        {
          name: "Fabric & fit",
          selector: "#care",
          description: "Open the sizing, garment care and delivery notes.",
        },
      ],
      tasks: [
        "Open the featured Ridge shell, select M and add it to the bag. Confirm the size and $248 subtotal.",
        "Add another size of the same jacket and verify both sizes remain on separate lines.",
        "Filter to Accessories, add the Arc bag, change its quantity and review the estimated total.",
      ],
      integrations: ["Catalog with size-specific inventory", "Shipping and checkout provider"],
      body: `${artwork(fieldSheet)}
<header id="top">
  <nav><a href="#edit" data-group="0">Collection</a><a href="#edit" data-group="2">Accessories</a></nav>
  <a class="wordmark" href="#top">ORVA</a>
  <nav><a href="#care">Fabric &amp; fit</a>${cartButton}</nav>
</header>
<main>
  <section id="campaign">
    ${photo("1 1 1252 625", "The cinnabar Ridge shell on a windswept black sand beach", "xMaxYMin")}
    <div class="intro">
      <p>Autumn / Winter 26</p>
      <h1>Out in the<br><em>elements.</em></h1>
      <a class="buy" href="#edit" data-group="0">Shop the edit ${arrow}</a>
    </div>
    <button data-product="0" class="spot" aria-haspopup="dialog">Ridge shell &nbsp; $248 <span>+</span></button>
  </section>
  <section class="bar" id="edit">
    <h2>The edit <sup id="piece-count" aria-live="polite">04</sup></h2>
    <div id="categories" role="group" aria-label="Filter collection">
      <button data-group="0" aria-pressed="true">All</button>
      <button data-group="1" aria-pressed="false">Clothing</button>
      <button data-group="2" aria-pressed="false">Accessories</button>
    </div>
  </section>
  <div id="pieces">${collection(apparel)}</div>
  <section id="care"><h2>Fabric &amp; fit</h2>
    <div>
      <details><summary>Finding your size</summary><p>Choose your regular size for a relaxed fit. For a closer fit in the shell or knit, size down.</p>
        <p>XS, S, M, L and XL correspond to chest measurements of 80, 86, 92, 98 and 104 cm, and trouser waist measurements of 64, 70, 76, 82 and 88 cm.</p></details>
      <details><summary>Caring for your pieces</summary><p>Brush down the shell after wear and rewax it each autumn. Wash the knit by hand and dry flat. Dry clean the trousers and keep leather away from direct heat.</p></details>
      <details><summary>Delivery &amp; returns</summary><p>Standard US shipping is free on orders of $200 or more. Otherwise delivery is $8. Return unworn pieces within 14 days.</p></details>
    </div>
  </section>
</main>
<footer><span>Orva · Studio collection</span><a href="#top">Back to top ↑</a></footer>
${drawers("Size")}`,
      css:
        base +
        `
:root { --radius:0px }
header { position:relative; min-height:68px }
.wordmark { position:absolute; left:50%; transform:translateX(-50%); font:500 34px var(--display); letter-spacing:-.05em }
#campaign { position:relative; isolation:isolate; overflow:hidden; background:#373732; color:white; height:clamp(418px,41vw,750px); display:flex; align-items:center }
#campaign>.photo,#campaign::after { position:absolute; inset:0; z-index:-2 }
#campaign::after { content:""; z-index:-1; background:linear-gradient(95deg,#15191991,transparent 65%) }
.intro { margin-left:calc(var(--gutter) * 1.5) }
.intro p { font-size:11px; font-weight:500; text-transform:uppercase; letter-spacing:.22em }
h1 { font-size:clamp(66px,7.6vw,144px); margin:19px 0 32px; letter-spacing:-.035em; line-height:.98 }
.intro .buy { --button:white; --label:#171919; font-size:14px; min-height:45px }
.intro .buy:focus-visible { outline-color:white }
.spot { position:absolute; bottom:25px; right:var(--gutter); background:#17171782; padding:2px 3px 2px 13px; border-radius:50px; backdrop-filter:blur(12px); display:flex; gap:10px; align-items:center; font-size:13px }
.spot span { width:30px; height:30px; display:grid; place-items:center; font-size:20px; background:#ffffff35; border:1px solid #ffffff80; border-radius:50% }
.spot:hover span { color:#202020; background:white }
#edit { padding:34px var(--gutter) 20px; gap:14px; flex-wrap:wrap }
#edit h2 { font-size:clamp(32px,3.4vw,64px) }
sup { font:12px var(--font); color:var(--muted); vertical-align:top; position:relative; top:5px }
#categories { display:flex; gap:22px; font-size:14px }
#categories button { border-bottom:1px solid transparent; padding:7px 0; color:var(--muted) }
#categories button[aria-pressed=true] { color:var(--ink); border-bottom-color:currentColor }
#pieces { margin:0 var(--gutter); display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:24px 16px }
.image { aspect-ratio: .73 }
#care { margin:60px var(--gutter) 0; border-top:1px solid var(--line); padding-top:35px; display:grid; grid-template-columns:1fr 1.2fr; gap:15px }
#care h2 { margin-top:10px }
#product-image { height:min(40vh,510px); width:min(100%,34vh); margin-inline:auto }
@media(max-width:850px) {
  #campaign { height:440px }
  .intro { margin-left:var(--gutter) }
  #pieces { grid-template-columns:repeat(2,minmax(0,1fr)) }
}
@media(max-width:650px) {
  header nav:first-child,header nav:last-child>a { display:none }
  .wordmark { position:static; transform:none; font-size:29px }
  header { min-height:60px }
  #campaign { height:clamp(440px,116vw,525px); align-items:end; padding-bottom:28px }
  #campaign::after { background:linear-gradient(0deg,#181913ba,transparent 80%) }
  .intro p { font-size:10px }
  h1 { font-size:clamp(53px,14vw,78px); margin:10px 0 20px }
  .spot { top:15px; bottom:auto; font-size:12px; padding-left:10px }
  #edit { padding-block:25px 15px }
  #categories { font-size:13px; gap:16px }
  #care { display:block; margin-top:34px; padding-top:14px }
}
`,
      js:
        shopping(apparel, 200) +
        `
const pieces = document.querySelectorAll('#pieces .card');
document.querySelectorAll('[data-group]').forEach(control => {
  control.onclick = () => {
    const category = Number(control.dataset.group);
    pieces.forEach((piece, i) => {
      piece.hidden = category !== 0 && (category === 2 ? i !== 3 : i === 3);
    });
    document.querySelectorAll('#categories button').forEach((button, i) => button.setAttribute('aria-pressed', i === category));
    one('#piece-count').textContent = String(one('#pieces').querySelectorAll('.card:not([hidden])').length).padStart(2, '0');
  };
});
`,
    },
    {
      slug: "electronics-product",
      title: "Electronics product page",
      example: "Orbit Audio",
      summary:
        "Preview wireless headphones in three finishes, configure the travel set and compare what comes in each box.",
      components: [
        {
          name: "Interactive gallery",
          selector: "#gallery",
          description: "Switch the product finish or inspect the weave and aluminum detail.",
        },
        {
          name: "Product configurator",
          selector: "#configuration",
          description: "Choose a color and bundle to update the bag action and price.",
        },
        {
          name: "Tech specs",
          selector: "#specs",
          description: "Compare battery life, audio hardware, weight and connectivity.",
        },
        {
          name: "Buying guide",
          selector: "#guide",
          description: "Check the contents of each set and read the pairing instructions.",
        },
      ],
      tasks: [
        "Choose Moss. Check the product photo and selected finish change together.",
        "Choose the Travel set and add it to the bag. Verify Moss and Travel set appear together at $369.",
        "Add a second pair in Graphite with the Standard bundle. Check the total is $698 and remove one pair.",
      ],
      integrations: ["Variant pricing and inventory", "Secure checkout and fulfillment"],
      body: `${artwork(orbitSheet)}
<header id="top">
  <a class="wordmark" href="#top"><svg width="34" height="34" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="18" r="12"/><ellipse cx="18" cy="18" rx="19" ry="6" transform="rotate(-45 18 18)"/></svg>orbit</a>
  <nav><a href="#one">Headphones</a><a href="#specs">Tech specs</a><a href="#guide">Support</a></nav>
  ${cartButton}
</header>
<main>
  <section id="one">
    <div id="gallery">
      <div id="main-shot" aria-live="polite">${photo(quadrants[0], "Orbit One in Chalk")}</div>
      <div class="thumbnails">
        ${["Chalk", "Graphite", "Moss", "Chalk fabric detail"].map((label, i) => `<button data-shot="${i}" aria-label="View ${label}" aria-pressed="${!i}">${photo(quadrants[i])}</button>`).join("")}
      </div>
    </div>
    <div id="configuration">
      <p class="model">Wireless headphones</p>
      <h1>Orbit One</h1>
      <p class="lead">Deep, balanced sound. A soft woven fit. Switch on adaptive noise cancellation to hear every last detail.</p>
      <div class="finishes">
        <p>Finish <span id="finish">Chalk</span></p>
        <div role="group" aria-label="Headphone finish">
          ${audio.map((p, i) => `<button class="dot" data-color="${i}" aria-label="${p.description}" aria-pressed="${!i}"></button>`).join("")}
        </div>
      </div>
      <div role="group" class="bundles" aria-label="Bundle">
        <button data-bundle="0" aria-pressed="true"><strong>Standard</strong><small>Headphones &amp; cable</small><span>$329</span></button>
        <button data-bundle="1" aria-pressed="false"><strong>Travel set</strong><small>Includes hard case</small><span>$369</span></button>
      </div>
      <button class="buy" data-add>Add to bag <span id="price" aria-live="polite">$329 ${arrow}</span></button>
      <p class="delivery">Free delivery &nbsp; · &nbsp; 30-day returns</p>
    </div>
  </section>
  <section id="specs" aria-label="Tech specs">
    <div><h2>48 hr</h2>Battery life</div><div><h2>40 mm</h2>Dynamic drivers</div>
    <div><h2>248 g</h2>Weight</div><div><h2>5.4</h2>Bluetooth</div>
  </section>
  <section id="guide">
    <div class="texture">${photo(quadrants[3], "Detail of the woven cushions and metal arm")}</div>
    <div><h2>Get to know One.</h2>
      <details><summary>What’s in the box?</summary><p>The standard set includes Orbit One and a one-meter braided USB-C charging cable. The travel set adds a molded hard case with room for your cable.</p></details>
      <details><summary>How do I pair my headphones?</summary><p>Hold the button on the right ear cup for three seconds. When the two orange lights flash, select Orbit One in your Bluetooth settings.</p></details>
      <details><summary>How long does a charge last?</summary><p>Up to 48 hours of music playback, or 36 hours with noise cancellation enabled. A ten-minute charge delivers four hours of listening.</p></details>
    </div>
  </section>
</main>
<footer><span>Orbit Audio · Wireless headphones</span><a href="#top">Back to top ↑</a></footer>
${drawers()}`,
      css:
        base +
        `
:root { --display:var(--font); --weight:550; --radius:12px; --button:var(--ink); --label:var(--bg) }
.wordmark { font-size:32px; letter-spacing:-.055em; font-weight:650; display:flex; gap:6px; align-items:center; line-height:1 }
.cart { border:1px solid var(--line); border-radius:24px; padding-inline:16px }
header { min-height:74px }
#one,#guide { max-width:1500px; margin:auto; display:grid; grid-template-columns:1.08fr 1fr; padding:clamp(28px,3.5vw,64px) var(--gutter); align-items:center; gap:clamp(34px,6vw,106px) }
#main-shot,.texture { aspect-ratio:1; overflow:hidden; border-radius:20px }
#gallery { min-width:0 }
.thumbnails { display:flex; justify-content:center; margin-top:14px; gap:12px }
.thumbnails button { width:clamp(50px,5vw,80px); aspect-ratio:1; border-radius:10px; overflow:hidden }
.thumbnails button[aria-pressed=true] { outline:1.5px solid var(--ink); outline-offset:3px }
.model { text-transform:uppercase; font-size:11px; letter-spacing:.14em; font-weight:500; display:flex; align-items:center; gap:10px }
.model::before { content:""; width:8px; height:8px; border-radius:50%; background:#f37020; box-shadow:12px 0 #f37020; margin-right:12px }
h1 { margin:14px 0; font-size:clamp(50px,6vw,104px); letter-spacing:-.045em }
.lead { font-size:clamp(15px,1.5vw,21px); color:var(--muted); max-width:42ch; line-height:1.5 }
.finishes { margin-block:24px; font-weight:500 }
#finish { color:var(--muted); margin-left:6px; font-weight:400 }
.finishes>div { display:flex; gap:16px; padding:12px 4px 0 }
.dot { width:32px; height:32px; background:#d3c9bb; border-radius:50%; box-shadow:inset 0 0 0 1px #0001; outline-offset:3px }
.dot[aria-pressed=true] { outline:1.5px solid currentColor }
.dot:nth-child(2) { background:#343539 }
.dot:nth-child(3) { background:#686c4c }
.dot:focus-visible,.thumbnails button:focus-visible { outline:3px dashed var(--ink) }
.bundles { display:grid; grid-template-columns:repeat(2,1fr); gap:10px; margin-block:0 18px }
.bundles button { display:grid; padding:14px; gap:4px; text-align:left; border-radius:var(--radius); border:1px solid var(--line) }
.bundles button[aria-pressed=true] { box-shadow:0 0 0 1px currentColor; border-color:currentColor }
.bundles button:hover { background:var(--surface) }
.bundles span { margin-top:7px; font-weight:500 }
.bundles small,.delivery { color:var(--muted) }
#price { display:flex; align-items:center; gap:14px }
.delivery { margin-top:12px; font-size:13px; text-align:center }
#specs { display:grid; grid-template-columns:repeat(4,1fr); padding:50px var(--gutter); margin:18px 0; gap:25px 0; background:var(--surface); text-align:center }
#specs>div { color:var(--muted); font-size:14px }
#specs>div+div { border-left:1px solid var(--line) }
#specs h2 { color:var(--ink); margin-bottom:8px }
#guide h2 { margin-bottom:20px }
.texture { aspect-ratio:1.45 }
@media(max-width:930px) {
  #one,#guide { gap:25px; grid-template-columns:1fr 1.1fr }
  .bundles button { padding:10px; font-size:14px }
}
@media(max-width:710px) {
  header { min-height:60px }
  .wordmark { font-size:26px }
  nav { order:3; justify-content:space-between; width:100%; padding:7px 0 3px }
  #one,#guide { display:block; padding-top:22px }
  #gallery { margin:0 auto 28px; max-width:410px }
  #configuration { max-width:500px; margin:auto }
  #specs { grid-template-columns:repeat(2,1fr); padding-block:32px }
  #specs>div:nth-child(3) { border:0 }
  #guide h2 { margin:26px 0 12px }
}
`,
      js:
        shopping(audio, 300) +
        `
function photograph(i) {
  const image = one('#main-shot svg');
  image.setAttribute('viewBox', one('[data-shot="' + i + '"] svg').getAttribute('viewBox'));
  image.setAttribute('aria-label', i === 3 ? 'Close-up of the Chalk headband' : 'Orbit One in ' + products[i].description);
  document.querySelectorAll('[data-shot]').forEach((button, n) => button.setAttribute('aria-pressed', n === i));
  if (i === 3) return;
  product = i;
  one('#finish').textContent = products[i].description;
  document.querySelectorAll('[data-color]').forEach((button, n) => button.setAttribute('aria-pressed', n === product));
}
document.querySelectorAll('[data-shot],[data-color]').forEach(control => {
  control.onclick = () => photograph(Number(control.dataset.shot ?? control.dataset.color));
});
document.querySelectorAll('[data-bundle]').forEach((button, i, group) => {
  button.onclick = () => {
    option = i;
    group.forEach(el => el.setAttribute('aria-pressed', el === button));
    one('#price').firstChild.textContent = '$' + products[product].options[option][1] + ' ';
  };
});
`,
    },
    {
      slug: "shopify-storefront",
      title: "Shopify storefront",
      example: "Mori",
      summary:
        "A standalone tea shop prototype with a shipping announcement, selectable tin sizes, a cart drawer and a brew guide.",
      components: [
        {
          name: "Store announcement",
          selector: "#shipping",
          description: "Jump to shipping terms from the offer above the navigation.",
        },
        {
          name: "Collection hero",
          selector: "#welcome",
          description: "A warm still life and oversized headline introduce the tea collection.",
        },
        {
          name: "Featured products",
          selector: "#tea",
          description: "Open a tea, choose a tin size and check how shipping changes with your bag.",
        },
        {
          name: "Brew guide",
          selector: "#brew",
          description: "Switch between two recipes and open the featured blend.",
        },
      ],
      tasks: [
        "Select the 30 g First Light tin and check the $8 shipping fee on a $34 bag.",
        "Increase the quantity to two. Check the total is $68 with free shipping.",
        "Switch the brew guide to Iced hojicha and open the Afterglow product from the recipe.",
      ],
      integrations: [
        "Convert the HTML prototype into Liquid sections for a Shopify theme",
        "Connect Shopify products, variants, cart and hosted checkout",
      ],
      body: `${artwork(moriSheet)}
<div id="shipping"><a href="#delivery">Free US shipping on orders of $60 or more &nbsp;↘</a></div>
<header id="top">
  <nav><a href="#tea">Shop</a><a href="#brew">Brew guide</a></nav>
  <a class="wordmark" href="#top">MORI</a>
  ${cartButton}
</header>
<main>
  <section id="welcome">
    <div class="intro">
      <p class="place">
        <svg width="32" height="24" viewBox="0 0 34 25" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 20h32M6 24h21m-20-7a10 10 0 0 1 20 0M17 1v4M2 13l4 1m-1-9 4 4m23 4-4 1m1-9-4 4"/></svg>
        Japanese tea club
      </p>
      <h1>Morning<br><em>in green.</em></h1>
      <p class="copy">Stone-ground matcha and slow-roasted hojicha from the hills of Uji, Japan.</p>
      <a class="buy" href="#tea">Shop the teas ${arrow}</a>
    </div>
    <div class="still">${photo(quadrants[0], "Mori matcha tin with a bamboo whisk and a bowl of whisked tea")}</div>
  </section>
  <section id="tea">
    <h2>Meet your matcha.</h2>
    <div class="shelf">${collection(teas)}</div>
  </section>
  <section id="brew">
    <div class="bowl">${photo(quadrants[3], "A stoneware matcha bowl and a bamboo whisk")}</div>
    <div class="recipe">
      <h2>Make a cup.</h2>
      <div role="group" aria-label="Choose tea recipe">
        <button aria-pressed="true" data-recipe="0">Hot matcha</button>
        <button aria-pressed="false" data-recipe="1">Iced hojicha</button>
      </div>
      <div aria-live="polite">
        <div id="hot">
          <ol><li>Sift 2 g of matcha into a warmed bowl.</li><li>Pour in 70 ml of water at 75°C.</li><li>Whisk in a zigzag motion until a fine foam forms.</li></ol>
          <button class="text" data-product="0" aria-haspopup="dialog">Shop First Light ↗</button>
        </div>
        <div id="iced" hidden>
          <ol><li>Whisk 3 g of hojicha with 40 ml of hot water.</li><li>Fill a glass with ice and add 150 ml of milk.</li><li>Pour the roasted tea over the milk and stir.</li></ol>
          <button class="text" data-product="1" aria-haspopup="dialog">Shop Afterglow ↗</button>
        </div>
      </div>
    </div>
  </section>
  <div id="delivery">
    <details><summary>How much does delivery cost?</summary><p>Standard US shipping is $8. When the bag subtotal reaches $60, shipping is free.</p></details>
    <details><summary>How do I store my tea?</summary><p>Keep the tin sealed, cool and away from direct sunlight. After opening, enjoy it within four weeks for the freshest flavor.</p></details>
  </div>
</main>
<footer><span>Mori · Shopify storefront prototype</span><a href="#top">Back to top ↑</a></footer>
${drawers("Choose your pack")}`,
      css:
        base +
        `
:root { --radius:40px; --button:var(--accent); --label:var(--on-accent) }
#shipping { color:var(--label); background:var(--button); text-align:center; padding:8px; font-size:12px }
header { color:var(--accent); position:relative; min-height:72px }
.wordmark { position:absolute; left:50%; transform:translateX(-50%); font:900 39px var(--display); letter-spacing:-.06em }
#welcome,#brew { display:grid; grid-template-columns:1fr 1fr; align-items:center; background:#fff0bc; color:#1b3b1c }
.still,.bowl { aspect-ratio:1 }
.intro { padding:clamp(24px,5vw,85px) }
.place { display:flex; align-items:center; gap:12px; text-transform:uppercase; letter-spacing:.13em; font-size:11px; font-weight:650 }
h1 { font-size:clamp(58px,8.3vw,156px); letter-spacing:-.045em; margin:2.3vw 0; line-height:.96 }
h1 em { font-weight:400 }
.copy { max-width:36ch; font-size:clamp(15px,1.55vw,23px); margin-bottom:2.5vw; text-wrap:balance }
.intro a { --button:#1b3b1c; --label:#fff6cd; padding-inline:26px }
#tea { margin:0 var(--gutter); padding-top:42px }
#tea h2 { color:var(--accent); text-align:center; font-size:clamp(37px,4.6vw,90px); margin-bottom:28px }
.shelf { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(16px,2vw,36px) }
.image { aspect-ratio:1; border-radius:14px }
.caption { align-items:center; color:var(--accent); font-size:18px }
.caption strong { font:400 clamp(24px,2.5vw,46px) var(--display); letter-spacing:-.05em }
.description { font-size:14px }
#product-image { width:min(100%,35vh); height:auto; aspect-ratio:1; margin-inline:auto }
#product-image svg { border-radius:14px }
#brew { margin:60px var(--gutter); border-radius:16px; overflow:hidden; background:#e9efce }
.bowl { height:100%; width:100% }
.recipe { padding:3.8vw }
.recipe h2 { font-size:clamp(32px,4.7vw,80px); margin-bottom:18px }
.recipe [role=group] { display:flex; gap:10px }
.recipe button { font-size:14px }
.recipe [aria-pressed] { padding:10px 16px; border:1px solid; border-radius:40px }
.recipe [aria-pressed=true] { background:#1b3b1c; color:#f3f6e6 }
ol { list-style:decimal; padding-left:20px; margin-block:26px; line-height:1.6 }
li+li { margin-top:9px }
#delivery { max-width:810px; margin:auto; padding-inline:var(--gutter) }
#delivery summary { font-size:17px }
@media(max-width:820px) {
  #brew { margin-block:34px }
  .recipe [aria-pressed] { padding:9px 12px }
  .still,.bowl { height:100%; min-height:0 }
  .recipe ol { font-size:14px; margin-block:16px }
  .intro { padding:26px }
}
@media(max-width:700px) {
  header { min-height:60px }
  nav a+a { display:none }
  .wordmark { font-size:31px }
  #welcome,#brew,.shelf { grid-template-columns:1fr }
  .still { height:auto; aspect-ratio:1.08 }
  .intro { padding:34px var(--gutter); text-align:center }
  .place { justify-content:center }
  h1 { font-size:clamp(57px,15vw,91px); margin:20px 0 }
  .copy { margin:0 auto 18px }
  #tea { margin-inline:auto; max-width:470px; padding:32px var(--gutter) 0 }
  .shelf { gap:25px }
  #tea h2 { margin-bottom:20px }
  .bowl { display:none }
  .recipe { padding:24px 18px }
  .recipe [aria-pressed] { font-size:13px; padding:9px 10px }
}
`,
      js:
        shopping(teas, 60) +
        `
document.querySelectorAll('[data-recipe]').forEach((button, index, group) => {
  button.onclick = () => {
    one('#hot').hidden = index === 1;
    one('#iced').hidden = index === 0;
    group.forEach(el => el.setAttribute('aria-pressed', el === button));
  };
});
`,
    },
  ],
};
