import type { ResourceInstall } from "@/lib/install";

export interface User {
  id: string;
  email: string;
  username: string;
  name?: string;
  avatar?: string;
  bio?: string;
  website?: string;
  twitter?: string;
  github?: string;
  linkedin?: string;
  profession?: string;
  profession_detail?: string;
  country?: string;
  /** Set by the API for new accounts that have not finished the first-run step. */
  needs_onboarding?: boolean;
  role: string;
  plan: string;
  email_notifications?: boolean;
  /** Weekly plain-text digest of launches, new resources and discussions. On unless false. */
  weekly_digest?: boolean;
  profile_hidden?: boolean;
  created_at: string;
}

export interface PublicProfile {
  id: string;
  username: string;
  name?: string;
  avatar?: string;
  bio?: string;
  website?: string;
  twitter?: string;
  github?: string;
  linkedin?: string;
  profession?: string;
  profession_detail?: string;
  country?: string;
  created_at: string;
  apps?: ShowcaseProject[];
  launch_count?: number;
  latest_launch?: { id: string; title: string };
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Skill {
  id: string;
  name: string;
  title: string;
  description: string;
  content?: string;
  category: string;
  tags: string[];
  source: string;
  location?: string;
  github_url?: string;
  triggers: string[];
  downloads: number;
  rating: number;
  review_count: number;
  verified: boolean;
  featured: boolean;
  install?: ResourceInstall | null;
  created_at: string;
  updated_at: string;
}

export interface Plugin {
  id: string;
  name: string;
  title: string;
  description: string;
  category: string;
  author?: { name?: string; url?: string };
  homepage?: string | null;
  github_url?: string | null;
  /** Counted from the plugin's files; absent when not checked. */
  contents?: { skills: number; agents: number; commands: number; hooks: boolean; mcp: boolean } | null;
  /** What the plugin ships, read from its repo (detail endpoint only). */
  components?: PluginComponents | null;
  /** The published marketplace.json entry it installs from. */
  marketplace: { name: string; source: string; plugin_name: string };
  works_in?: { claude_code?: boolean; cowork_url?: string | null };
  /** Its listing on Claude Marketplace (claude.com). Installs are Anthropic's count. */
  official?: { url: string; anthropic_verified?: boolean; installs?: number | null } | null;
  created_at: string;
  updated_at?: string;
}

export interface Agent {
  id: string;
  name: string;
  title: string;
  description: string;
  content?: string;
  category: string;
  tags: string[];
  author?: { name: string; url?: string };
  github_url?: string;
  stars?: number;
  license?: string;
  tools?: string[];
  model?: string;
  install?: ResourceInstall | null;
  created_at: string;
  updated_at: string;
}

export interface MCPAuthor {
  name: string;
  url: string;
}

export interface MCPBranding {
  icon_url: string;
  logo: string;
  background_pattern: string;
  images: Array<{ prompt: string; imageUrl: string }>;
  hero_video_id: string;
  hero_video_preview: string;
}

export interface MCPConnection {
  url: string;
  transport: string;
  is_authless: boolean;
  required_fields: Array<Record<string, unknown>>;
  server_label: string;
  claude_code_command: string;
  claude_code_setup_link: string;
}

export interface MCPCapabilities {
  tools: string[];
  prompts: string[];
  permissions: string;
  use_cases: string[];
  works_with: string[];
  has_mcp_app: boolean;
}

export interface MCPLinks {
  directory_url: string;
  documentation: string;
  support: string;
  privacy_policy: string;
  repository: string;
  website: string;
}

export interface MCPServer {
  id: string;
  name: string;
  slug: string;
  one_liner: string;
  description: string;
  html_content: string;
  version: string;
  category: string;
  branding: MCPBranding;
  connection: MCPConnection;
  capabilities: MCPCapabilities;
  author: MCPAuthor;
  links: MCPLinks;
  // Legacy fields
  full_name?: string;
  install_command?: string;
  compatibility: string[];
  official: boolean;
  github_url?: string;
  documentation_url?: string;
  stars: number;
  trending: boolean;
  features: string[];
  config_example?: Record<string, unknown>;
  use_cases: string[];
  tags: string[];
  published_on?: string;
  updated_on?: string;
  install?: ResourceInstall | null;
  created_at: string;
  updated_at: string;
}

export interface Prompt {
  id: string;
  title: string;
  description: string;
  category: string;
  prompt: string;
  variables: Array<Record<string, unknown>>;
  example_input?: string;
  example_output?: string;
  complexity: string;
  use_cases: string[];
  tags: string[];
  upvotes: number;
  author_id?: string;
  verified: boolean;
  created_at: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  logo?: string;
  location: string;
  salary_range?: string;
  type: string;
  experience?: string;
  skills_required: string[];
  description: string;
  apply_url: string;
  featured: boolean;
  source: string;
  source_url?: string;
  expires_at?: string;
  created_at: string;
}

export interface ShowcaseProject {
  /** Optional list of editorially approved destinations. */
  followed_external_urls?: string[];
  id: string;
  title: string;
  /** Page views, one per visitor per day. */
  views?: number;
  /** The maker's current profile photo, added by the API. */
  author_avatar?: string;
  tagline?: string;
  description: string;
  images: string[];
  app_url?: string;
  demo_url?: string;
  github_url?: string;
  category?: string;
  /** What it is for, from TOPICS. */
  topics?: string[];
  /** Optional: how the maker used Claude to build it. Markdown. */
  built_with_claude?: string | null;
  claude_stack?: string[];
  claude_prompt?: string | null;
  tech_stack: string[];
  skills_used: string[];
  use_cases?: string[];
  feedback_prompt?: string;
  badge_page_url?: string;
  badge_html?: string;
  author_id?: string;
  author_username?: string;
  author_name?: string;
  /** Admin-supplied external attribution when the maker has no local account. */
  author_profile_url?: string;
  show_author_profile?: boolean;
  /** Exact same-site URL reviewed by an editor in built_with_claude. */
  reviewed_story_url?: string;
  upvotes: number;
  featured: boolean;
  status?: "pending_badge" | "queued" | "listed" | "rejected" | string;
  queued_at?: string | null;
  scheduled_at?: string | null;
  /** The Wednesday UTC date for launches that entered a weekly vote. */
  launch_week?: string | null;
  weekly_upvotes?: number | null;
  /** The final rank and winner flag are set when voting closes. */
  weekly_rank?: number | null;
  weekly_winner?: boolean | null;
  badge_verified?: boolean;
  entry_required?: boolean;
  /** Admin-reviewed listing with a tick and dofollow link, independent of payment/backlink checks. */
  admin_verified?: boolean;
  /** Includes existing paid listings and one-time website link upgrades. */
  paid_listing?: boolean;
  /** Paid perk: pinned to the top of launch lists until this time. */
  featured_until?: string | null;
  /** Set by rankedLaunches: currently pinned as a paid placement. */
  promoted?: boolean;
  badge_verified_at?: string;
  listed_at?: string;
  gallery_images?: string[];
  demo_video_url?: string;
  overview?: {
    audience?: string;
    problem?: string;
    solution?: string;
    unique?: string;
  };
  collections?: string[];
  platforms?: string[];
  comparisons?: string[];
  blog_post_url?: string;
  logo_url?: string | null;
  video_url?: string | null;
  creator_socials?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
  created_at: string;
  updated_at?: string;
}

export interface BlogPost {
  /** Optional list of editorially approved destinations. */
  followed_external_urls?: string[];
  id: string;
  title: string;
  category: string;
  difficulty?: string;
  tags: string[];
  content: string;
  author: string;
  author_avatar?: string;
  cover_image?: string;
  cover_image_alt?: string;
  cover_image_caption?: string;
  read_time: number;
  featured: boolean;
  seo_description?: string;
  related_skills: string[];
  related_mcps: string[];
  published_at?: string;
  updated_at?: string;
  created_at: string;
  // Community posts (approved submissions) carry the real author's details.
  summary?: string;
  author_id?: string;
  author_username?: string;
  author_bio?: string;
  canonical_url?: string;
  sources?: string[];
  source?: "community";
}

export type BlogSubmissionStatus = "pending" | "approved" | "rejected";

export interface BlogSubmission {
  id: string;
  status: BlogSubmissionStatus;
  title: string;
  summary: string;
  category: string;
  read_time: number;
  post_slug?: string;
  reject_reason?: string;
  created_at: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  user_id: string;
  target_type: string;
  target_id: string;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  target_type: string;
  target_id: string;
  created_at: string;
}

export interface APIPricing {
  id: string;
  provider: string;
  model: string;
  input_price: number;
  output_price: number;
  context_window: number;
  features: string[];
  best_for: string[];
}

export interface CostComparison {
  provider: string;
  model: string;
  input_cost: number;
  output_cost: number;
  total_cost: number;
}

export interface Stat {
  id: string;
  label: string;
  value: string;
  description: string;
}

export interface LinkPreview {
  url: string;
  title?: string;
  description?: string;
  image?: string | null;
  site?: string;
}

export interface PluginPart {
  name: string;
  /** Its page: /skills/{slug} or /agents/{slug}. Absent for commands and rows read before parts had pages. */
  slug?: string;
  description: string;
  url: string;
}

export type PluginPartKind = "skills" | "agents";

/** A skill, agent or command shipped inside a plugin, with what list rows need from its plugin. */
export interface PluginPartDoc extends PluginPart {
  id: string;
  slug: string;
  plugin_id: string;
  kind: PluginPartKind;
  /** The file's markdown after its frontmatter (detail endpoint only). */
  body?: string;
  body_len?: number;
  plugin: { title: string; category: string; author: string; verified: boolean; installs: number };
  /** Other plugins that ship this same file. */
  also_in?: { id: string; title: string }[];
  created_at: string;
}

export interface PluginComponents {
  skills: PluginPart[];
  agents: PluginPart[];
  commands: PluginPart[];
  /** mcp_slug: our /mcp/{slug} page for the same server, when there is one. */
  mcp_servers: { name: string; type: string; url?: string | null; command?: string | null; mcp_slug?: string | null }[];
  hooks: boolean;
}

/** A feed post (formerly a forum thread). Quick posts have no title. */
export interface Thread {
  id: string;
  /** Filled by the API when a maker shares their listing on the feed. */
  launch_id?: string | null;
  title?: string | null;
  /** Title, or the post's first words when it has none. */
  display_title?: string;
  body: string;
  link_url?: string | null;
  link_preview?: LinkPreview | null;
  author: string;
  author_username?: string;
  author_avatar?: string;
  tags: string[];
  replies: number;
  views: number;
  upvotes?: number;
  author_headline?: string | null;
  created_at: string;
  /** Set when the author edited the post. */
  edited_at?: string | null;
}

export interface Reply {
  id: string;
  thread_id: string;
  body: string;
  author: string;
  author_username?: string;
  author_avatar?: string;
  parent_id?: string;
  upvotes: number;
  author_headline?: string | null;
  created_at: string;
}

export type ResourceType = "skill" | "prompt" | "mcp";

export interface ResourceReply {
  id: string;
  resource_type: ResourceType;
  resource_id: string;
  body: string;
  link?: string;
  author: string;
  author_avatar?: string;
  created_at: string;
}

// Legacy aliases kept for any existing backend compatibility
export type SkillReply = ResourceReply;
export type PromptReply = ResourceReply;

export interface FeedItem {
  id: string;
  type: "skill" | "mcp" | "job" | "prompt" | "showcase" | "blog" | "post" | "news" | "resource";
  title: string;
  description: string;
  url?: string;
  points: number;
  author: string;
  tags: string[];
  created_at: string;
}

export interface FeedTweet {
  id: string;
  url: string;
  text: string;
  author: {
    name: string;
    screen_name: string;
    avatar?: string;
    verified?: boolean;
  };
  media: { type: string; url: string }[];
  article?: { title: string; preview: string; cover?: string | null } | null;
  likes: number;
  replies: number;
  tweeted_at?: string | null;
  source: "curated" | "community";
  status: "published" | "hidden";
  highly_bookmarked: boolean;
  pinned: boolean;
  upvotes: number;
  added_by_name?: string;
  created_at: string;
}

export interface FeedTweetPage {
  items: FeedTweet[];
  total: number;
}

export interface SearchResult {
  _type: string;
  id?: string;
  _id?: string;
  slug?: string;
  title?: string;
  name?: string;
  description: string;
  [key: string]: unknown;
}

export interface GuideLessonSummary {
  id: string;
  title: string;
  /** Short sidebar label, e.g. "Context" for "Context is the real prompt". */
  nav_title?: string;
  order: number;
  is_free: boolean;
  estimated_time: number;
}

export interface GuideChapterSummary {
  id: string;
  title: string;
  /** Short sidebar label for the chapter. */
  nav_title?: string;
  order: number;
  lessons: GuideLessonSummary[];
}

export interface Guide {
  id: string;
  title: string;
  description: string;
  category: string;
  cover_image?: string;
  author: string;
  difficulty: string;
  tags: string[];
  is_free: boolean;
  price: number;
  total_lessons: number;
  estimated_time: number;
  featured: boolean;
  created_at: string;
}

export interface GuideDetail extends Guide {
  chapters: GuideChapterSummary[];
}

export interface GuideLesson {
  id: string;
  title: string;
  order: number;
  is_free: boolean;
  content: string;
  estimated_time: number;
  chapter_id: string;
  chapter_title: string;
  guide_id: string;
  guide_title: string;
  prev_lesson?: { id: string; title: string; chapter_id: string };
  next_lesson?: { id: string; title: string; chapter_id: string };
}

export interface GuideProgress {
  id?: string;
  user_id: string;
  guide_id: string;
  completed_lessons: string[];
  last_lesson_id?: string;
  last_accessed_at?: string;
  started_at?: string;
  completed_at?: string;
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  author?: string | null;
  author_url?: string | null;
  author_avatar?: string | null;
  source?: string | null;
  body?: string | null;
  cover_image?: string | null;
  curated: boolean;
  status: "pending" | "approved" | "rejected";
  upvotes: number;
  published_at?: string | null;
  curated_at?: string | null;
  created_at: string;
}
