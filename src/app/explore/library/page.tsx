import ExampleBrowser, { type ExampleParams } from "../example-browser";
import { exploreMetadata } from "../metadata";

export const metadata = exploreMetadata(
  "/explore/library",
  "Claude artifact library",
  "Browse public examples of websites, illustrations, videos and presentations. Open a project to see the prompt, workflow or files its maker shared.",
);

export default function ArtifactLibraryPage({ searchParams }: { searchParams: Promise<ExampleParams> }) {
  return <ExampleBrowser searchParams={searchParams} />;
}
