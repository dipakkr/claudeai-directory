import DesignCatalog, { type DesignSearch } from "@/app/web-design-systems/DesignCatalog";

export default function Page({ searchParams }: { searchParams: DesignSearch }) {
  return <DesignCatalog catalog="web-design-systems" searchParams={searchParams} />;
}
