export type ArtifactFormat =
  | "websites"
  | "web-apps"
  | "presentations"
  | "images"
  | "launch-videos"
  | "mobile"
  | "backgrounds"
  | "og-images";

export const artifactFormats: { id: ArtifactFormat; label: string; description: string }[] = [
  { id: "websites", label: "Websites", description: "Website and browser app examples to learn from and adapt." },
  { id: "web-apps", label: "Interactive tools & web apps", description: "Try interactive Claude artifacts and apps that run in your browser." },
  { id: "presentations", label: "Presentations", description: "Editable decks for launches, pitches, and brand strategy." },
  { id: "images", label: "Images", description: "Product photography concepts, diagrams, and illustrations." },
  { id: "launch-videos", label: "Launch videos", description: "Product demos and launch films you can play." },
  { id: "mobile", label: "Mobile apps", description: "Mobile web apps and phone-first interfaces." },
  { id: "backgrounds", label: "Animated backgrounds", description: "Looping patterns and particle effects." },
  { id: "og-images", label: "OG images", description: "Social sharing graphics for link previews." },
];

export type ArtifactExample = {
  slug: string;
  title: string;
  description: string;
  format: ArtifactFormat;
  image?: string;
  thumbnail?: string;
  video?: string;
  slidesHref?: string;
  preview?: { href: string; label: string; embedded?: boolean };
  downloads?: { href: string; label: string; kind: "source" | "output" }[];
  inputs?: { label: string; placeholder: string }[];
  tags?: string[];
  skillHref?: string;
  community?: { author?: string; thread?: string; video?: string };
  recipe: string;
  tools: string[];
};

export const artifactExamples: ArtifactExample[] = [
  {
    slug: "launchline-release-checklist",
    title: "Launchline release checklist",
    description: "A responsive web app for tracking release tasks, stage progress, and follow-up.",
    format: "websites",
    image: "/example-starters/launchline/preview.webp",
    preview: { href: "/example-starters/launchline/index.html", label: "Open live example", embedded: true },
    downloads: [
      { href: "/example-starters/launchline/index.html", label: "HTML source", kind: "source" },
      { href: "/example-starters/launchline/BUILD.md", label: "adaptation guide", kind: "source" },
    ],
    tags: ["checklist", "release", "responsive", "web app", "launch planning"],
    recipe: "Open the attached index.html and BUILD.md. Adapt the seed tasks and stages to my release, using the project details below. Keep the progress summaries, mobile layout, accessible controls, and browser-local persistence working. Return a single offline HTML file, and test adding a task, checking it off, and reloading it.",
    inputs: [
      { label: "Project and launch tasks", placeholder: "What are you releasing, and which tasks or stages matter to your team?" },
    ],
    tools: ["Browser", "HTML", "CSS", "JavaScript"],
  },
  {
    slug: "shopify-product-hero-01",
    title: "Amber fragrance storefront image",
    description: "A concept product photo for a storefront, featuring an amber glass bottle.",
    format: "images",
    image: "/studio/media/d635bd1dcadfbb970a25/960.webp",
    skillHref: "/skills/shopify-product-hero?example=shopify-product-hero-01",
    recipe: "Supply a product reference and describe the storefront layout. Ask for a composition that preserves the bottle's silhouette and leaves room for the page copy. Check how the image crops in your theme.",
    tools: ["Image generation", "Theme preview"],
    inputs: [
      { label: "Product", placeholder: "e.g. An amber glass fragrance bottle" },
      { label: "Storefront layout", placeholder: "e.g. Product on the right, copy on the left" },
    ],
  },
  {
    slug: "product-launch-deck-01",
    title: "Relay product launch deck",
    description: "Four slides explain a fictional handoff tool through its problem, demo, and launch plan.",
    format: "presentations",
    image: "/studio/media/63a2238a0155693ea8f8/960.webp",
    slidesHref: "/downloads/studio-examples/product-launch-deck/e9f1a70c2ea600c4/relay.html",
    skillHref: "/skills/product-launch-deck?example=product-launch-deck-01",
    recipe: "Supply your audience, their problem, one demo moment, and a launch goal. Draft a cover, problem, demo, and launch plan. Label concept screens and export editable HTML or PowerPoint.",
    tools: ["Python", "python-pptx", "Browser"],
    inputs: [
      { label: "Product and audience", placeholder: "e.g. A handoff tool for product leads" },
      { label: "Demo moment", placeholder: "e.g. Turn a research note into a handoff card" },
    ],
  },
  {
    slug: "motion-product-demo-01",
    title: "FORMA · TIDE print plan",
    description: "A fictional magazine issue moves from an editorial brief to three print deadlines with named owners.",
    format: "launch-videos",
    image: "/studio/media/90cc2a96cd6004c901de/960.webp",
    video: "/studio/media/54d972e4c625a948523a/film.mp4",
    skillHref: "/skills/motion-product-demo?example=motion-product-demo-01",
    recipe: "Supply three approved milestones, dates and owners. Show the brief, highlight a deadline and reveal the schedule. Check all three rows in the film against the editable CSV. Label reconstructed interfaces.",
    tools: ["Remotion", "FFmpeg"],
    inputs: [
      { label: "Issue and milestones", placeholder: "e.g. First issue, cover proof and print handoff" },
      { label: "Approved dates and owners", placeholder: "e.g. Friday cover proof with the art director" },
    ],
  },
  {
    slug: "luminous-gradient-og-02",
    title: "Clarity, in motion",
    description: "An atmospheric link preview with a short headline and sculptural light.",
    format: "og-images",
    image: "/studio/media/0c92c005b237677ef88e/960.webp",
    skillHref: "/skills/luminous-gradient-og?example=luminous-gradient-og-02",
    recipe: "Supply one headline and a palette. Ask for a wide share image with one sculptural light source and room for legible text. Review the result at thumbnail size.",
    tools: ["Image generation"],
    inputs: [
      { label: "Exact headline", placeholder: "e.g. Clarity, in motion." },
      { label: "Palette", placeholder: "e.g. Plum, cobalt, and warm ivory" },
    ],
  },
  {
    slug: "motion-seamless-patterns-02",
    title: "A rhythm of moving tiles",
    description: "A repeating geometric background with a stable central caption.",
    format: "backgrounds",
    image: "/studio/media/ee20ff829bfc9a9fb048/960.webp",
    video: "/studio/media/145d328d00a27e1f8e9d/film.mp4",
    skillHref: "/skills/motion-seamless-patterns?example=motion-seamless-patterns-02",
    recipe: "Pick one tile motif, a palette, and a short caption. Animate the tiles over a repeating cycle while keeping the caption stable. Render the loop and check the join between its end and start.",
    tools: ["Python", "Pillow", "FFmpeg"],
    inputs: [
      { label: "Motif and colors", placeholder: "e.g. Rounded coral tiles on a cream background" },
      { label: "Caption", placeholder: "e.g. Make space to think" },
    ],
  },
  {
    slug: "product-feature-callouts-01",
    title: "Reading lamp feature diagram",
    description: "A concept product graphic that uses leader lines to show parts of a reading lamp.",
    format: "images",
    image: "/studio/media/7082545ab2362c24e9ce/960.webp",
    skillHref: "/skills/product-feature-callouts?example=product-feature-callouts-01",
    recipe: "Provide a product photo and a short list of verified features, or label a fictional brief as a concept. Add one readable label per feature and verify that each leader line points to the correct part.",
    tools: ["Image generation"],
  },
  {
    slug: "investor-pitch-deck-01",
    title: "Loop investor pitch deck",
    description: "An editable deck for a fictional reusable packaging operation.",
    format: "presentations",
    image: "/studio/media/adc3630048ba9211380a/960.webp",
    slidesHref: "/downloads/studio-examples/investor-pitch-deck/7a1c6a84daf0c910/loop.html",
    skillHref: "/skills/investor-pitch-deck?example=investor-pitch-deck-01",
    recipe: "Provide a company brief, the investor audience, and the evidence you can stand behind. Build the pitch around the customer problem, the operating model, and the next milestone. Label assumptions and export editable slides.",
    tools: ["Python", "python-pptx", "Browser"],
  },
  {
    slug: "motion-cinematic-launch-04",
    title: "PULSE cinematic launch film",
    description: "Follow the kick, clap, bass and keys into an illustrated eight-bar arrangement.",
    format: "launch-videos",
    image: "/studio/media/c2696ea0b4a3d2f4e911/960.webp",
    video: "/studio/media/20c110cd9da8c45bf5ae/film.mp4",
    skillHref: "/skills/motion-cinematic-launch?example=motion-cinematic-launch-04",
    recipe: "Give the agent one launch message and an approved next step. Plan a sequence that builds anticipation, reveals the product, and holds on the final message. Render the cut and check timing on the encoded MP4.",
    tools: ["Remotion", "FFmpeg"],
  },
  {
    slug: "bold-cutout-og-03",
    title: "Good stories deserve a mic",
    description: "A podcast link preview with a photo cutout and oversized typography.",
    format: "og-images",
    image: "/studio/media/bccc0fa9d245f0debc3b/960.webp",
    skillHref: "/skills/bold-cutout-og?example=bold-cutout-og-03",
    recipe: "Bring an exact headline and an authorized photo or product reference. Compose a strong cutout with bold type, then shrink the image to a link preview and check that the headline still reads.",
    tools: ["Image generation"],
  },
  {
    slug: "motion-orbital-particles-01",
    title: "A thousand ways to connect",
    description: "An orbital particle loop with a static headline.",
    format: "backgrounds",
    image: "/studio/media/65980d4c7d7bcb1c71d9/960.webp",
    video: "/studio/media/d56055f42a1c98228b5c/film.mp4",
    skillHref: "/skills/motion-orbital-particles?example=motion-orbital-particles-01",
    recipe: "Choose the headline, accent colors, and how densely the particles should cluster. Animate the field on a closed cycle while keeping the words still. Verify that the loop resets without a visible jump.",
    tools: ["Python", "Pillow", "FFmpeg"],
  },
  {
    slug: "linkedin-data-story-01",
    title: "Workshop topic preferences",
    description: "A square LinkedIn graphic for a synthetic survey about workshop topics.",
    format: "images",
    image: "/studio/media/681d4ed324414d5b2fb3/960.webp",
    skillHref: "/skills/linkedin-data-story?example=linkedin-data-story-01",
    recipe: "Supply a small dataset with its units and source. Ask for a square graphic with one takeaway and a readable source label. Check each number against the input and label synthetic data as illustrative.",
    tools: ["Image generation"],
  },
  {
    slug: "brand-strategy-deck-01",
    title: "ROAM coffee brand strategy deck",
    description: "An editable deck that presents the positioning and visual direction of a fictional coffee brand.",
    format: "presentations",
    image: "/studio/media/7d7e1d49949637f59b76/960.webp",
    slidesHref: "/downloads/studio-examples/brand-strategy-deck/6d7931c0fa78f2d7/roam.html",
    skillHref: "/skills/brand-strategy-deck?example=brand-strategy-deck-01",
    recipe: "Supply your audience, positioning, visual references, and brand assets. Convert them into a short narrative with specific design choices and examples of where each choice applies. Export an editable deck.",
    tools: ["Python", "python-pptx", "Browser"],
  },
  {
    slug: "workflow-crew-launch-02",
    title: "Meet your design crew",
    description: "A pottery class request travels from brief to booking screen to confirmation review.",
    format: "launch-videos",
    image: "/studio/media/491245af457195699047/960.webp",
    video: "/studio/media/7533d4f2b126fd4dc480/film.mp4",
    skillHref: "/skills/workflow-crew-launch?example=workflow-crew-launch-02",
    recipe: "Describe the workflow, its three roles, and one next step for the viewer. Give each character a task, show how the work passes between them, and end on human review. Export a silent MP4 and an editable brief.",
    tools: ["Python", "Pillow", "FFmpeg"],
  },
];
