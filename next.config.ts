import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import courseRedirects from "./src/data/course-redirects.json";

// Courses moved to /guides: every old lesson URL goes to the matching guide lesson.
const courseLessonRedirects = Object.entries(courseRedirects as Record<string, Record<string, string>>).flatMap(([slug, lessons]) => [
  ...Object.entries(lessons).map(([from, to]) => ({
    source: `/courses/${slug}/learn/${from}`,
    destination: `/guides/${slug}/${to}`,
    permanent: true,
  })),
  { source: `/courses/${slug}/:path*`, destination: `/guides/${slug}`, permanent: true },
  { source: `/courses/${slug}`, destination: `/guides/${slug}`, permanent: true },
]);

function apiRewrites() {
  const base = process.env.API_INTERNAL_URL
    ? `${process.env.API_INTERNAL_URL.replace(/\/$/, "")}/api`
    : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "");
  return [
    { source: "/api/:path*", destination: `${base}/:path*` },
    // Existing MCP clients and saved curl commands may not follow redirects.
    { source: "/websites/mcp", destination: "/web-design-systems/mcp" },
    { source: "/websites/:slug/:file", destination: "/web-design-systems/:slug/:file" },
  ];
}

const nextConfig: NextConfig = {
  output: "standalone",
  // The runner already copies public/ and mounts large examples separately.
  // Dynamic image reads must not duplicate the entire media library.
  outputFileTracingExcludes: {
    "/share/**": ["./public/**/*"],
    "/mcp/*/opengraph-image": ["./public/**/*"],
  },
  async redirects() {
    return [
      ...courseLessonRedirects,
      { source: "/websites", destination: "/web-design-systems", permanent: true },
      { source: "/websites/:slug((?!mcp$)[^/]+)", destination: "/web-design-systems/:slug", permanent: true },
      { source: "/websites/:slug/preview", destination: "/web-design-systems/:slug/preview", permanent: true },
      // Match only former gallery pages. Guide assets under /examples/xlsx/
      // and /examples/filesystem/ still live at their original URLs.
      { source: "/examples", destination: "/explore", permanent: true },
      { source: "/examples/:slug", destination: "/explore/:slug", permanent: true },
      // Public pages moved to /skills. Match pages explicitly so /studio/media,
      // standalone demos, host icons and existing download URLs remain intact.
      { source: "/studio", destination: "/skills", permanent: true },
      { source: "/studio/for/ecommerce-founder", destination: "/skills/for/ecommerce-founders", permanent: true },
      { source: "/studio/for/:path*", destination: "/skills/for/:path*", permanent: true },
      { source: "/studio/membership", destination: "/skills", permanent: true },
      { source: "/skills/membership", destination: "/skills", permanent: true },
      { source: "/studio/:slug", destination: "/skills/:slug", permanent: true },
      { source: "/skills/for/ecommerce-founder", destination: "/skills/for/ecommerce-founders", permanent: true },
      // Preserve bookmarks that used the community directory's query names.
      { source: "/skills", has: [{ type: "query", key: "category" }], destination: "/skills/community", permanent: true },
      { source: "/skills", has: [{ type: "query", key: "search" }], destination: "/skills/community", permanent: true },
      // Junk URLs (stray symbols, "undefined", old index pages) go home. Real unknown pages stay 404.
      { source: "/:junk([^a-zA-Z0-9]+)", destination: "/", permanent: true },
      { source: "/:junk(%2[0-9A-Fa-f].*|%3[A-Fa-f].*|%5[B-Fb-f].*|%7[B-Eb-e].*)", destination: "/", permanent: true },
      { source: "/:junk(undefined|null|index\\.html|index\\.php|index|home|default\\.aspx)", destination: "/", permanent: true },
      // One submit flow for launches.
      { source: "/showcase/submit", destination: "/launches/submit", permanent: true },
      // The forum merged into the feed: posts keep their ids.
      { source: "/community", destination: "/feed", permanent: true },
      { source: "/community/:id", destination: "/feed/:id", permanent: true },
      // Launch slug renamed after a duplicate was removed.
      { source: "/launches/tooljunction-2", destination: "/launches/tooljunction", permanent: true },
      // Courses without written lessons, and the old index, go to the guides list.
      { source: "/courses/:path*", destination: "/guides", permanent: true },
      { source: "/courses", destination: "/guides", permanent: true },
      // One host for search engines: send claudeai.directory to www (nginx
      // passes the real Host header through). Localhost is never matched.
      {
        source: "/:path*",
        has: [{ type: "host", value: "claudeai.directory" }],
        destination: "https://www.claudeai.directory/:path*",
        permanent: true,
      },
      {
        source: "/mcp-servers",
        destination: "/mcp",
        permanent: true,
      },
      {
        source: "/mcp-servers/:slug",
        destination: "/mcp/:slug",
        permanent: true,
      },
      {
        source: "/showcase/:path*",
        destination: "/launches/:path*",
        permanent: true,
      },
      {
        source: "/showcase",
        destination: "/launches",
        permanent: true,
      },
      {
        source: "/setup",
        destination: "/claude-md-generator",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Derivative URLs contain a source/recipe hash and are never overwritten.
        source: "/studio/media/:digest/:file",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Share images are renamed when they change, so edges and crawlers can keep them forever.
      {
        source: "/og/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default function config(phase: string): NextConfig {
  // One identity per built artifact, including rebuilds of the same commit.
  // Standalone stores this config; `next start` reads the same ID from disk.
  const deploymentId = phase === PHASE_PRODUCTION_BUILD
    ? process.env.NEXT_DEPLOYMENT_ID || randomUUID()
    : phase === PHASE_PRODUCTION_SERVER
      ? readFileSync(join(__dirname, ".next/BUILD_ID"), "utf8").trim()
      : undefined;

  return {
    ...nextConfig,
    rewrites: async () => apiRewrites(),
    deploymentId,
    ...(deploymentId ? { generateBuildId: async () => deploymentId } : {}),
  };
}
