import { Layers, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import shell from "@/components/directory/directory-shell.module.css";
import ArtifactSubmission from "./ArtifactSubmission";
import styles from "./artifact-form.module.css";

export default function ArtifactDialog({ className }: { className?: string }) {
  return (
    <Dialog>
      <DialogTrigger className={className}><Plus size={16} aria-hidden /> Submit an artifact</DialogTrigger>
      <DialogContent className={`${shell.tokens} ${styles.dialog} max-w-[516px] gap-0 p-0 rounded-2xl sm:rounded-2xl`}>
        <header>
          <DialogTitle><Layers size={19} aria-hidden /> Submit an artifact</DialogTitle>
          <DialogDescription className="sr-only">Add a public link, then review your project details.</DialogDescription>
        </header>
        <div className={styles.scroll}>
          <ArtifactSubmission compact />
        </div>
      </DialogContent>
    </Dialog>
  );
}
