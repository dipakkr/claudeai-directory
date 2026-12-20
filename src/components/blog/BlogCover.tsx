import Image from "next/image";
import { BookOpen } from "lucide-react";
import type { BlogPost } from "@/types";
import styles from "./blog.module.css";

export default function BlogCover({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  return post.cover_image ? (
    <Image src={post.cover_image} alt={post.cover_image_alt || ""} width={1200} height={750} unoptimized priority={priority} className={styles.cover} />
  ) : (
    <div className={styles.coverFallback} aria-hidden="true"><BookOpen size={40} strokeWidth={1} /><span>{post.category}</span><small>Claude Directory / Field notes</small></div>
  );
}
