import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DirectoryShell, { directoryLayoutEnabled } from "./DirectoryShell";

/** Server boundary for resources that share the homepage navigation. */
export default function ResourceFrame({
  children,
  className = "flex min-h-screen flex-col bg-background",
}: {
  children: ReactNode;
  className?: string;
}) {
  if (directoryLayoutEnabled) return <DirectoryShell>{children}</DirectoryShell>;
  return (
    <div className={className}>
      <Header />
      {children}
      <Footer />
    </div>
  );
}
