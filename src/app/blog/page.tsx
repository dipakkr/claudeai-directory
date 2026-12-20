import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PenLine, Rss } from "lucide-react";
import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import indexStyles from "@/components/directory/directory-index.module.css";
import { AuthorAvatar, PostMeta } from "@/components/blog/PostMeta";
import { BlogBreadcrumbSchema, BlogIndexSchema } from "@/components/blog/BlogSchema";
import { fetchApi } from "@/lib/api-server";
import { BLOG_DESCRIPTION, SITE_URL, categoriesOf, postSummary } from "@/lib/blog";
import BlogCover from "@/components/blog/BlogCover";
import BlogSponsor from "@/components/blog/BlogSponsor";
import styles from "@/components/blog/blog.module.css";
import type { BlogPost } from "@/types";

type SearchParams = Promise<{ category?: string }>;

const TITLE = "Claude Blog: Guides for Claude Code, MCP and Skills";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { category } = await searchParams;
  return {
    title: { absolute: TITLE },
    description: BLOG_DESCRIPTION,
    alternates: {
      canonical: "/blog",
      types: { "application/rss+xml": `${SITE_URL}/blog/rss.xml` },
    },
    // Filtered views are for browsing, not for the index (CLAUDE.md technical SEO).
    robots: category ? { index: false, follow: true } : undefined,
    openGraph: { title: TITLE, description: BLOG_DESCRIPTION, url: "/blog", type: "website", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: TITLE, description: BLOG_DESCRIPTION, images: ["/opengraph-image"] },
  };
}

function PostByline({ post }: { post: BlogPost }) {
  return (
    <div className="flex items-center gap-2.5">
      <AuthorAvatar post={post} />
      <div className="min-w-0">
        <p className="truncate text-[13px] text-foreground">{post.author}</p>
        <PostMeta post={post} short />
      </div>
    </div>
  );
}

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const { category } = await searchParams;
  const posts = (await fetchApi<BlogPost[]>("/blog?limit=100")) ?? [];
  const categories = categoriesOf(posts);
  const active = category && categories.includes(category) ? category : null;
  const visible = active ? posts.filter((post) => post.category === active) : posts;
  const featured = active ? null : (posts.find((post) => post.featured) ?? posts[0] ?? null);
  const list = featured ? visible.filter((post) => post.id !== featured.id) : visible;

  return (
    <>
      <BlogIndexSchema posts={posts} />
      <BlogBreadcrumbSchema
        items={[
          { name: "Home", url: SITE_URL },
          { name: "Blog", url: `${SITE_URL}/blog` },
        ]}
      />
      <main className="flex-1">
        <div className={directoryLayoutEnabled ? indexStyles.index : styles.container}>
          <BlogSponsor />
          <section className={directoryLayoutEnabled ? `${indexStyles.heading} mb-5` : styles.intro}>
            <div>
              {!directoryLayoutEnabled && <p className={styles.eyebrow}>The Claude Directory blog</p>}
              <h1 className={directoryLayoutEnabled ? indexStyles.title : undefined}>{directoryLayoutEnabled ? "Blog" : "Ideas worth building on."}</h1>
              <p className={directoryLayoutEnabled ? indexStyles.description : styles.description}>Practical guides, new discoveries, and field notes from people building with Claude.</p>
            </div>
            <div className={styles.actions}>
              <Link href="/blog/submit" className={styles.button}><PenLine size={15} aria-hidden="true" /> Write for the blog</Link>
              <a href="/blog/rss.xml" className={styles.iconButton} aria-label="Subscribe via RSS"><Rss size={17} aria-hidden="true" /></a>
            </div>
          </section>

          {featured ? (
            <article className={styles.featured}>
              <Link href={`/blog/${featured.id}`} className={styles.featuredImage} aria-label={featured.title}>
                <BlogCover post={featured} priority />
              </Link>
              <div className={styles.featuredBody}>
                <p className={styles.eyebrow}>{featured.featured ? "Featured story" : "Latest story"}<span> / {featured.category}</span></p>
                <h2><Link href={`/blog/${featured.id}`}>{featured.title}</Link></h2>
                <p className={styles.summary}>{postSummary(featured)}</p>
                <div className={styles.featuredFoot}><PostByline post={featured} /><Link href={`/blog/${featured.id}`} className={styles.readLink} aria-label={`Read ${featured.title}`}><ArrowRight size={20} aria-hidden="true" /></Link></div>
              </div>
            </article>
          ) : null}

          <section className={styles.articles} aria-labelledby="articles-heading">
            <div className={styles.sectionHead}>
              <h2 id="articles-heading">{active || "Latest articles"}<span>{list.length}</span></h2>
              <nav aria-label="Filter by category" className={styles.filters}>
                {[null, ...categories].map((cat) => <Link key={cat ?? "all"} href={cat ? `/blog?category=${encodeURIComponent(cat)}` : "/blog"} scroll={false} aria-current={cat === active ? "page" : undefined}>{cat ?? "All articles"}</Link>)}
              </nav>
            </div>
            {list.length ? <ul className={styles.grid}>
              {list.map(post => <li key={post.id}>
                <article className={styles.card}>
                  <Link href={`/blog/${post.id}`} className={styles.cardImage} aria-label={post.title}><BlogCover post={post} /></Link>
                  <div className={styles.cardBody}>
                    <p className={styles.eyebrow}>{post.category}{post.source === "community" ? " · Community" : ""}</p>
                    <h3><Link href={`/blog/${post.id}`}>{post.title}</Link></h3>
                    <p className={styles.summary}>{postSummary(post)}</p>
                    <div className={styles.cardFoot}><PostByline post={post} /></div>
                  </div>
                </article>
              </li>)}
            </ul> : !featured ? <div className={styles.empty}><h2>No articles yet</h2><p>Share something you have learned with Claude.</p><Link href="/blog/submit" className={styles.button}>Write the first post <ArrowRight size={16} /></Link></div> : null}
          </section>

          <section className={styles.contribute} aria-labelledby="write">
            <div><p className={styles.eyebrow}>From the community</p><h2 id="write">Your experience could be someone’s next breakthrough.</h2><p>Share a workflow, a useful discovery, or a lesson from building with Claude. Published under your name, reviewed by our team.</p></div>
            <Link href="/blog/submit" className={styles.button}>Share your story <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
        </div>
      </main>
    </>
  );
}
