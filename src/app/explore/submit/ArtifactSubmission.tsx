import { artifactFormats } from "../artifacts";
import ArtifactForm from "./ArtifactForm";

export default function ArtifactSubmission({ compact = false }: { compact?: boolean }) {
  return (
    <ArtifactForm
      formats={artifactFormats.map(({ id, label }) => ({ id, label }))}
      compact={compact}
    />
  );
}
