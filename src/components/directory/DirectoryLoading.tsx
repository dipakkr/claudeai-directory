import type { ComponentProps } from "react";
import { DirectorySkeleton } from "./DirectorySkeleton";
import DirectoryShell, { directoryLayoutEnabled } from "./DirectoryShell";

/** Older routes still supply their own page frame after data has arrived. */
export default function DirectoryLoading({
  variant,
  framed = false,
}: ComponentProps<typeof DirectorySkeleton> & { framed?: boolean }) {
  if (!directoryLayoutEnabled) return <p className="sr-only" role="status">Loading…</p>;
  const skeleton = <DirectorySkeleton variant={variant} />;
  return framed ? <DirectoryShell>{skeleton}</DirectoryShell> : skeleton;
}
