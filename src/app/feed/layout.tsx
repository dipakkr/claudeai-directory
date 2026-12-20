import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";

export default function FeedLayout({ children }: { children: React.ReactNode }) {
  return directoryLayoutEnabled ? <DirectoryShell>{children}</DirectoryShell> : children;
}
