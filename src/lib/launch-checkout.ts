import { api } from "@/lib/api";

export async function openLaunchCheckout(action: "upgrade" | "publish", slug: string) {
  const result = await api.post<{ url: string }>(`/sponsors/launch-${action}/${encodeURIComponent(slug)}/checkout`);
  const url = new URL(result.url);
  if (url.origin !== "https://checkout.stripe.com") throw new Error("Invalid checkout URL");
  window.location.assign(url.href);
}
