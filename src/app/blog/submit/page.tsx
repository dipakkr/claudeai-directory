import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import BlogSubmitForm from "./BlogSubmitForm";

export default function SubmitBlogPostPage() {
  return <BlogSubmitForm preview={directoryLayoutEnabled} />;
}
