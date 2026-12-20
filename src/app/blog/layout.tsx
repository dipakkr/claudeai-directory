import ResourceFrame from "@/components/directory/ResourceFrame";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <ResourceFrame className="cad-shell flex flex-col">{children}</ResourceFrame>;
}
