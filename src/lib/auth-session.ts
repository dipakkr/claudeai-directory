/** Resolve admin handoffs before the regular account, with tab-scoped storage. */
// Isolate development sessions by API origin. Never send a token issued by a
// different backend to the configured API. Public session keys stay unchanged.
const scope = process.env.NODE_ENV === "development" ? `:${process.env.NEXT_PUBLIC_API_URL}` : "";
export const VIEW_TOKEN_KEY = "cad_view_token" + scope;
export const TOKEN_KEY = "cc_token" + scope;

type Store = Pick<Storage, "getItem" | "setItem">;

export function resolveAuthSession(
  location: Pick<Location, "pathname" | "hash">,
  tab: Store,
  persistent: Store,
): { token: string | null; view: boolean } {
  const landing = location.pathname === "/view-as";
  try {
    const incoming = landing ? new URLSearchParams(location.hash.slice(1)).get("t") : null;
    if (incoming) tab.setItem(VIEW_TOKEN_KEY, incoming);
    const viewToken = tab.getItem(VIEW_TOKEN_KEY);
    if (landing || viewToken) return { token: viewToken, view: true };
    return { token: persistent.getItem(TOKEN_KEY), view: false };
  } catch {
    return { token: null, view: true };
  }
}
