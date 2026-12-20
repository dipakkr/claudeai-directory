import { shareMetadata } from "@/lib/seo";
import ResourceFrame from "@/components/directory/ResourceFrame";
import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import indexStyles from "@/components/directory/directory-index.module.css";

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return <ResourceFrame>{directoryLayoutEnabled ? <div className={indexStyles.calculator}>{children}</div> : children}</ResourceFrame>;
}

export const metadata = shareMetadata("/llm-api-pricing/cost-calculator", "API cost calculator");
