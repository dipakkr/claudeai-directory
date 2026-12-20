import { trackSkillAction, type ZipSurface } from "./analytics";
import packs from "@/data/studio/pack-downloads.json";
import { API_BASE, ApiError, api } from "./api";

export interface StudioConfig {
  enabled: boolean;
  currency: string;
  products: { slug: string; name: string; amount: number | null; free_until?: string | null; purchasable: boolean }[];
  subscription: { amount: number | null; interval: "month"; purchasable: boolean };
}
export interface StudioLibrary {
  premium: boolean;
  subscription_status: string | null;
  cancel_at_period_end: boolean;
  current_period_end: number | null;
  can_manage_billing: boolean;
  saved_skills?: { slug: string; name: string }[];
  skills: { slug: string; name: string; access: "purchased" | "premium" | null; downloadable: boolean }[];
}

export async function studioRequest<T>(endpoint: string, body?: unknown, signal?: AbortSignal, method: "POST" | "PUT" = "POST"): Promise<T> {
  const token = endpoint === "/config" && body === undefined ? null : api.getToken();
  const response = await fetch(`${API_BASE}/studio${endpoint}`, {
    method: body === undefined ? "GET" : method,
    cache: "no-store",
    signal,
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new ApiError(response.status, await response.json().catch(() => null));
  return response.json() as Promise<T>;
}

export function commerceError(error: unknown): string {
  if (error instanceof ApiError && typeof error.data === "object" && error.data !== null && "detail" in error.data && typeof error.data.detail === "string") return error.data.detail;
  return "Something went wrong. Please try again.";
}

export function money(amount: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase(), minimumFractionDigits: amount % 100 ? 2 : 0 }).format(amount / 100);
}

export function paymentRedirect(url: string) {
  const destination = new URL(url);
  if (destination.protocol !== "https:" || !["checkout.stripe.com", "billing.stripe.com"].includes(destination.hostname)) throw new Error("Unexpected payment destination");
  window.location.assign(destination.href);
}

export function isSkillPack(slug: string) {
  return packs.some(pack => pack.slug === slug);
}

export async function downloadSkill(slug: string, surface: ZipSurface = "skill_detail") {
  const token = api.getToken();
  if (!token) throw new Error("Sign in to download this skill.");
  const response = await fetch(`${API_BASE}/studio/skills/${encodeURIComponent(slug)}/download`, {
    method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new ApiError(response.status, await response.json().catch(() => null));
  const contentType = response.headers.get("content-type") || "";
  if (response.status !== 200 || contentType.split(";")[0].trim().toLowerCase() !== "application/zip") throw new Error("Unexpected download format");
  const blob = await response.blob();
  if (!blob.size) throw new Error("Empty ZIP response");
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slug}.zip`;
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  // One event per browser handoff. The browser cannot confirm a disk save.
  if (!isSkillPack(slug)) trackSkillAction(slug, "zip_download_started", surface);
  window.dispatchEvent(new CustomEvent("studio:downloaded", { detail: { slug } }));
}

export function skillInstallPrompt(slug: string, name: string, target?: { agent: string; folder: string }) {
  if (target) return `Set up ${name} for ${target.agent} from ~/Downloads/${slug}.zip in this project. Ask for the file if missing. Inspect the archive first, reject unsafe paths and links, and copy the full skill folder to ${target.folder}/ without overwriting or running scripts. Verify ${target.folder}/SKILL.md and ask for my brief.`;
  const destination = "Keep each skill folder together and use the project skills directory for this agent.";
  return `Help me set up ${name} from ${slug}.zip. Ask me for the local archive or extracted folder if needed. Inspect SKILL.md and any bundled setup notes first. Explain the dependencies and ask before overwriting files, running scripts or using paid services. ${destination} Then suggest a small test using my brief.`;
}

// Only produce a local command for a known package and digest. The downloaded
// bytes are verified in memory before extraction into a new project directory.
export function skillInstallCommand(slug: string, folder: string, digest?: string) {
  if (!digest || !/^[a-f0-9]{64}$/.test(digest) || !/^[a-z0-9-]+$/.test(slug) ||
      !/^\.(claude|cursor|agents)\/skills\/[a-z0-9-]+$/.test(folder)) return null;
  const steps = [
    'import hashlib,io,zipfile,sys', 'from pathlib import Path',
    `d=Path("${folder}")`, `b=(Path.home()/"Downloads/${slug}.zip").read_bytes()`,
    `hashlib.sha256(b).hexdigest()=="${digest}" or sys.exit("Wrong ZIP version. Download again.")`,
    'z=zipfile.ZipFile(io.BytesIO(b))',
    'd.resolve()==Path.cwd()/d and not d.is_symlink() or sys.exit("Unexpected install path")',
    'd.name+"/SKILL.md" in z.namelist() and all(n.startswith(d.name+"/") and ".." not in Path(n).parts for n in z.namelist()) or sys.exit("Unexpected ZIP layout")',
    'd.mkdir(parents=True)', 'z.extractall(d.parent)', 'print(d/"SKILL.md")',
  ];
  return `python3 -c '${steps.join(";")}'`;
}
