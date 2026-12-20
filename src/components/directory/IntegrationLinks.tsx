import Link from "next/link";
import { Boxes, Compass, Plug, Puzzle, Workflow } from "lucide-react";

export default function IntegrationLinks({ from }: { from: "plugins" | "connectors" }) {
  const links = [
    from === "plugins"
      ? { href: "/connectors", label: "Set up connectors", icon: Workflow }
      : { href: "/plugins", label: "Browse plugins", icon: Puzzle },
    { href: "/skills", label: "Find a skill", icon: Boxes },
    { href: "/mcp", label: "Browse MCP servers", icon: Plug },
    { href: "/explore/library", label: "Explore artifacts", icon: Compass },
  ];
  return (
    <nav aria-label="Related resources" className="my-6 flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-border py-2">
      {links.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} prefetch={false}
          className="inline-flex min-h-9 items-center gap-2 text-[13px] font-medium text-foreground hover:text-primary">
          <Icon size={15} className="text-primary" aria-hidden />{label}
        </Link>
      ))}
    </nav>
  );
}
