import { exploreMetadata } from "../metadata";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Link2, MessageSquareText } from "lucide-react";
import ArtifactSubmission from "./ArtifactSubmission";
import styles from "./artifact-form.module.css";

export const metadata = exploreMetadata(
  "/explore/submit",
  "Submit an artifact to Claude Explore",
  "Share a public Claude artifact, a project link or your X post showing what you built. Submissions are reviewed before listing.",
);

export default function SubmitArtifactPage() {
  return (
    <div className={styles.page}>
      <Link href="/explore" className={styles.back}>
        <ArrowLeft size={15} aria-hidden="true" /> Explore
      </Link>
      <header className={styles.heading}>
        <h1>Submit an artifact</h1>
        <p>Share something you made with Claude and show other builders how you made it.</p>
      </header>

      <div className={styles.layout}>
        <ArtifactSubmission />
        <aside className={styles.guide} aria-labelledby="submission-guide">
          <h2 id="submission-guide">Before you submit</h2>
          <ul>
            <li>
              <Link2 size={16} aria-hidden="true" />
              <div>
                <strong>Link to the finished work</strong>
                <p>Share your Claude artifact, a live demo or an X post showing your project. Check that it opens while signed out.</p>
              </div>
            </li>
            <li>
              <MessageSquareText size={16} aria-hidden="true" />
              <div>
                <strong>Show how it was made</strong>
                <p>A shared Claude thread, a prompt, or a few steps can help someone make their own version.</p>
              </div>
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              <div>
                <strong>Check your permissions</strong>
                <p>Share work you own or have permission to share. Remove private chats, secrets, and personal details.</p>
              </div>
            </li>
          </ul>
          <p className={styles.reviewNote}>Submissions are reviewed before they appear in the artifact library.</p>
        </aside>
      </div>
    </div>
  );
}
