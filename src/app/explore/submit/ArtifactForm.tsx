"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Link2, LoaderCircle } from "lucide-react";
import { useSignIn } from "@/components/auth/SignInDialog";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { findPublicArtifact, publicClaudeArtifactUrl } from "../public-artifacts";
import type { ArtifactFormat } from "../artifacts";
import styles from "./artifact-form.module.css";

const limits = { title: 120, description: 1000, prompt: 5000, url: 2048 };
const urlFields = ["artifact_url", "thread_url", "image_url", "video_url"] as const;
const privateLinkKeys = new Set([
  "token", "accesstoken", "refreshtoken", "idtoken", "authtoken", "auth", "authorization",
  "apikey", "accesskey", "secret", "secretkey", "clientsecret", "password", "passcode",
  "credential", "credentials", "key", "keypairid", "signature", "sig", "policy", "session",
  "sessionid", "jwt", "awsaccesskeyid", "googleaccessid",
]);
type UrlField = (typeof urlFields)[number];
type TextField = "title" | "description" | "format" | "prompt" | UrlField;
type FieldName = TextField | "permission";
type FieldErrors = Partial<Record<FieldName, string>>;
type FormatOption = { id: ArtifactFormat; label: string };
type Submission = { id: string; status: "pending" };

const fieldId = (name: FieldName) => `artifact-${name}`;

function getPublicUrl(value: string) {
  if (!/^https:\/\/[^\s\\]+$/i.test(value) || value.length > limits.url) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (
      url.protocol !== "https:" ||
      url.username || url.password ||
      value.slice(8).split(/[/?#]/, 1)[0].includes("@") ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(host) ||
      host.split(".").includes("localhost") ||
      /\.(?:local|internal|lan|home|test|invalid|onion)$/.test(host)
    ) return null;
    const parameterKeys = [url.search, url.hash].flatMap((part) =>
      [...new URLSearchParams(part.slice(1).replace(/[?;]/g, "&")).keys()],
    );
    const hasPrivateKey = parameterKeys.some((key) => {
      const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      return privateLinkKeys.has(normalized) || normalized.startsWith("xamz") || normalized.startsWith("xgoog");
    });
    if (hasPrivateKey) return null;
    return url;
  } catch {
    return null;
  }
}

function readForm(form: HTMLFormElement, formats: readonly FormatOption[]) {
  const data = new FormData(form);
  const read = (name: TextField) => String(data.get(name) ?? "").trim();
  const title = read("title");
  const description = read("description");
  const format = formats.find(({ id }) => id === read("format"))?.id;
  const prompt = read("prompt");
  const links = {} as Record<UrlField, string>;
  const errors: FieldErrors = {};

  for (const name of urlFields) {
    const value = read(name);
    links[name] = value;
    if (!value) {
      if (name === "artifact_url") errors.artifact_url = "Enter a public project or artifact URL.";
      continue;
    }
    const url = getPublicUrl(value);
    if (!url) {
      errors[name] = "Enter a public HTTPS link without credentials or access tokens.";
      continue;
    }
    const host = url.hostname.replace(/\.$/, "");
    const isPlainClaudeLink = host === "claude.ai" && !url.port && !url.search && !url.hash;
    if (name === "thread_url") {
      if (!isPlainClaudeLink || !/^\/share\/[\w-]+\/?$/.test(url.pathname)) {
        errors[name] = "Use a public thread link like https://claude.ai/share/…";
      }
    } else if (host === "claude.ai" || host === "www.claude.ai") {
      const clean = publicClaudeArtifactUrl(value);
      if (!clean || (name !== "artifact_url" && url.search)) {
        errors[name] = "Use https://claude.ai/artifact/… or https://claude.ai/public/artifacts/… with only optional UTM tags.";
      } else {
        links[name] = clean;
      }
    }
  }
  if (!title || title.length > limits.title) errors.title = "Enter a title of up to 120 characters.";
  if (!format) errors.format = "Choose a format.";
  if (!description || description.length > limits.description) errors.description = "Enter a description of up to 1,000 characters.";
  if (prompt.length > limits.prompt) errors.prompt = "Use up to 5,000 characters.";
  if (!data.has("permission")) errors.permission = "Confirm that you have permission to share this work.";

  return {
    errors,
    payload: {
      title,
      description,
      format,
      permission: data.has("permission"),
      artifact_url: links.artifact_url,
      thread_url: links.thread_url || undefined,
      image_url: links.image_url || undefined,
      video_url: links.video_url || undefined,
      prompt: prompt || undefined,
    },
  };
}

function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: FieldName;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={fieldId(name)}>{label}</label>
      {hint && <p id={`${fieldId(name)}-hint`} className={styles.hint}>{hint}</p>}
      {children}
      {error && <p id={`${fieldId(name)}-error`} className={styles.error}>{error}</p>}
    </div>
  );
}

const additionalLinks = [
  { name: "thread_url", label: "Public Claude thread", placeholder: "https://claude.ai/share/…", hint: "Use the link from Claude’s Share option." },
  { name: "image_url", label: "Cover image URL", placeholder: "https://example.com/cover.webp" },
  { name: "video_url", label: "Demo video URL", placeholder: "https://example.com/demo.mp4" },
] as const;

function submissionError(error: unknown) {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401: return "Your session expired. Sign in again, then resubmit.";
      case 403: return "This account doesn’t have permission to submit artifacts.";
      case 409: return "This artifact is already submitted or listed.";
      case 422: return "Check that your links are public and your text is within the field limits.";
      case 429: return "Too many submissions. Wait a moment, then try again.";
    }
  }
  return "We couldn’t confirm your submission. Your draft is still here.";
}

export default function ArtifactForm({
  formats,
  compact,
}: {
  formats: readonly FormatOption[];
  compact: boolean;
}) {
  const { isAuthenticated, isLoading, viewOnly, viewExpired, logout } = useAuth();
  const { requireAuth } = useSignIn();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [editingLink, setEditingLink] = useState(compact);
  function switchStep(form: HTMLFormElement, toLink: boolean) {
    setEditingLink(toLink);
    setErrors({});
    setSubmitError("");
    requestAnimationFrame(() => {
      form.querySelector<HTMLInputElement>(toLink ? 'input[name="artifact_url"]' : 'input[name="title"]')?.focus();
    });
  }
  const [link, setLink] = useState("");
  const known = findPublicArtifact(link);
  // A manual edit, including clearing a suggestion, always takes precedence.
  const [title, setTitle] = useState<string>();
  const [description, setDescription] = useState<string>();
  const sending = useRef(false);
  const isCheckingAccount = isLoading;
  const readOnly = viewOnly || viewExpired;
  const needsSignIn = !isAuthenticated;

  const field = (name: FieldName, hasHint = false) => ({
    id: fieldId(name),
    name,
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": [
      hasHint ? `${fieldId(name)}-hint` : "",
      errors[name] ? `${fieldId(name)}-error` : "",
    ].filter(Boolean).join(" ") || undefined,
  });

  const clearFieldError = (event: FormEvent<HTMLFormElement>) => {
    const fieldName = (event.target as HTMLInputElement).name as FieldName;
    if (fieldName === "artifact_url") {
      const current = (event.target as HTMLInputElement).value;
      const match = findPublicArtifact(current);
      if (match) {
        setErrors(previous => ({
          ...previous,
          ...(title === undefined && { title: undefined }),
          ...(description === undefined && match.description && { description: undefined }),
        }));
      }
    }
    if (!errors[fieldName]) return;
    setErrors((current) => ({ ...current, [fieldName]: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current || readOnly || isCheckingAccount) return;
    const form = event.currentTarget;
    if (editingLink) {
      const error = readForm(form, formats).errors.artifact_url;
      if (error) {
        setErrors({ artifact_url: error });
        form.querySelector<HTMLInputElement>('input[name="artifact_url"]')?.focus();
        return;
      }
    }
    // Keep the draft mounted during sign-in. Never send it as a login side effect.
    if (needsSignIn) {
      await requireAuth("submit an artifact", () => {
        if (!form.isConnected) return;
        if (editingLink) switchStep(form, false);
        else {
          setSubmitError("");
          form.querySelector<HTMLInputElement>('input[name="title"]')?.focus();
        }
      });
      return;
    }
    if (editingLink) {
      switchStep(form, false);
      return;
    }

    setSubmitError("");
    const { errors: validation, payload } = readForm(form, formats);
    setErrors(validation);
    const firstError = Array.from(form.elements).find(el => validation[el.getAttribute("name") as FieldName]);
    if (firstError) {
      requestAnimationFrame(() => {
        const invalid = firstError;
        if (invalid instanceof HTMLElement) {
          const details = invalid.closest("details");
          if (details) details.open = true;
          invalid.focus();
        }
      });
      return;
    }
    const token = api.getToken();
    if (!token) { logout(); return; }
    sending.current = true;
    setSubmitting(true);
    try {
      const result = await api.post<Submission>("/artifacts", payload);
      if (!result?.id || result.status !== "pending") throw new Error("Unexpected submission result");
      setSubmitted(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 && token === api.getToken()) logout();
      setSubmitError(submissionError(error));
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.success} role="status">
        <CheckCircle2 size={24} aria-hidden="true" />
        <h2>Submitted for review</h2>
        <p>Your artifact is pending review. Approved submissions appear in Explore.</p>
        <Link href="/explore/library" className={styles.primary}>Browse artifacts <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    );
  }

  const materials = (
    <fieldset className={styles.section} disabled={isSubmitting}>
      <legend className={compact ? "sr-only" : undefined}>How you made it <span>Optional</span></legend>
      <div className={styles.materialsGrid}>
        {additionalLinks.map((link) => {
          const hint = "hint" in link ? link.hint : undefined;
          return (
            <Field key={link.name} name={link.name} label={link.label} hint={hint} error={errors[link.name]}>
              <input {...field(link.name, Boolean(hint))} type="url" maxLength={limits.url} placeholder={link.placeholder} />
            </Field>
          );
        })}
        <Field name="prompt" label="Prompt or workflow" error={errors.prompt}>
          <textarea {...field("prompt")} rows={4} maxLength={limits.prompt} placeholder="Share the prompt you used or the steps someone can follow." />
        </Field>
      </div>
    </fieldset>
  );

  return (
    <form className={styles.form} onSubmit={submit} onChange={clearFieldError} noValidate aria-busy={isSubmitting}>
      <div hidden={compact && !editingLink}>
        <Field name="artifact_url" label="Public link" error={errors.artifact_url}>
          <div className={styles.linkInput}>
            <Link2 size={17} aria-hidden />
            <input {...field("artifact_url", true)} type="url" maxLength={limits.url} placeholder="https://claude.ai/artifact/…"
              value={link} onChange={event => setLink(event.target.value)} required />
          </div>
          <p className={styles.hint} id={`${fieldId("artifact_url")}-hint`}>Paste a Claude artifact, live demo or public X post.</p>
        </Field>
      </div>
      {editingLink && <button className={styles.primary} type="submit" disabled={readOnly || isCheckingAccount}>
        {isCheckingAccount ? "Checking sign-in…" : needsSignIn ? "Sign in to continue" : "Continue"} <ArrowRight size={16} aria-hidden />
      </button>}
      <div hidden={editingLink} className={styles.steps}>
        {compact && <div className={styles.source}>
          <button type="button" disabled={isSubmitting} onClick={event => switchStep(event.currentTarget.form!, true)}>
            <ArrowLeft size={15} aria-hidden /> Edit link
          </button>
          <span title={link}>{link.replace(/^https?:\/\//i, "")}</span>
        </div>}
        {known && <p role="status" className={styles.hint}>Suggested from our collection · {known.title} by {known.creator}</p>}
        <fieldset className={styles.section} disabled={isSubmitting}>
          <legend className={compact ? "sr-only" : undefined}>Project details</legend>
          <div className={styles.detailsGrid}>
            <Field name="title" label="Title" error={errors.title}>
              <input {...field("title")} value={title ?? known?.title ?? ""} onChange={event => setTitle(event.target.value)} maxLength={limits.title} placeholder="Project name" required />
            </Field>
            <Field name="format" label="Format" error={errors.format}>
              <select {...field("format")} defaultValue="" required>
                <option value="" disabled>Choose a format</option>
                {formats.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <Field name="description" label="Description" error={errors.description}>
              <textarea {...field("description")} value={description ?? known?.description ?? ""} onChange={event => setDescription(event.target.value)} rows={3} placeholder="What does it do and how can people use it?" maxLength={limits.description} required />
            </Field>
          </div>
        </fieldset>

        {compact ? (
          <details className={styles.optional}>
            <summary>How you made it <span>Optional</span><ChevronDown size={16} aria-hidden /></summary>
            {materials}
          </details>
        ) : materials}

        <div className={styles.confirmation}>
          <label className={styles.check}>
            <input {...field("permission")} type="checkbox" disabled={isSubmitting} required />
            <span>I own this work or have permission to share it. My links are public and contain no sensitive information.</span>
          </label>
          {errors.permission && <p id={`${fieldId("permission")}-error`} className={styles.error}>{errors.permission}</p>}
        </div>

        {Object.values(errors).some(Boolean) && <p className={styles.error} role="alert">Check the highlighted fields before submitting.</p>}
        {submitError && <p className={styles.error} role="alert">{submitError}</p>}
        <div className={styles.footer}>
          <button className={styles.primary} type="submit" disabled={isSubmitting || isCheckingAccount || readOnly}>
            {isSubmitting ? <><LoaderCircle size={15} className="motion-safe:animate-spin" aria-hidden="true" /> Submitting…</> : (
              <>{isCheckingAccount ? "Checking sign-in…" : needsSignIn ? "Sign in to submit" : "Submit for review"} <ArrowRight size={15} aria-hidden="true" /></>
            )}
          </button>
          {readOnly && <p className={styles.hint}>Exit the account preview to submit.</p>}
        </div>
      </div>
    </form>
  );
}
