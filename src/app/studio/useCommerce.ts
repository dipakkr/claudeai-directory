"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { TOKEN_KEY } from "@/lib/auth-session";
import { commerceError, studioRequest, type StudioConfig, type StudioLibrary } from "@/lib/studio-commerce";

function watchSession(check: () => void) {
  window.addEventListener("storage", check);
  return () => window.removeEventListener("storage", check);
}

// Another tab may have signed out or changed accounts. Never adopt its token
// here. The auth provider resolves the new session on a full page load.
function sessionChanged() {
  try { return localStorage.getItem(TOKEN_KEY) !== api.getToken(); }
  catch { return api.getToken() !== null; }
}

export function useCommerce() {
  const { user, isLoading: authLoading, viewOnly } = useAuth();
  const mismatch = useSyncExternalStore(watchSession, sessionChanged, () => false);
  const needsReload = !authLoading && !viewOnly && mismatch;
  const [revision, setRevision] = useState(0);
  const [configState, setConfigState] = useState<{ value?: StudioConfig; error?: string; revision: number }>({ revision: -1 });
  // Match both the auth snapshot and the refresh. Even a second sign-in
  // with the same member ID must wait for its own library response.
  const request = useMemo(() => ({ owner: user?.id, authLoading, viewOnly, needsReload, revision }),
    [user, authLoading, viewOnly, needsReload, revision]);
  const [libraryState, setLibraryState] = useState<{ value?: StudioLibrary; error?: string; request: typeof request }>();
  useEffect(() => {
    // A single tab return can dispatch both visibilitychange and focus.
    let away = document.hidden || !document.hasFocus();
    const leave = () => { away = true; };
    const resume = () => {
      if (document.hidden) return leave();
      if (away) setRevision(value => value + 1);
      away = false;
    };
    window.addEventListener("blur", leave);
    window.addEventListener("focus", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  // Ignore stale reads on navigation and Strict Mode replay. Aborting these
  // small requests during cleanup can surface AbortError in Next dev.
  useEffect(() => {
    let current = true;
    studioRequest<StudioConfig>("/config").then(value => { if (current) setConfigState({ value, revision }); }).catch(error => {
      if (current) setConfigState({ error: commerceError(error), revision });
    });
    return () => { current = false; };
  }, [revision]);
  useEffect(() => {
    if (!request.owner || request.authLoading || request.needsReload) return;
    let current = true;
    studioRequest<StudioLibrary>("/library").then(value => { if (current) setLibraryState({ value, request }); }).catch(error => {
      if (current) setLibraryState({ error: commerceError(error), request });
    });
    return () => { current = false; };
  }, [request]);
  const currentLibrary = libraryState?.request === request ? libraryState : undefined;
  const currentConfig = !needsReload && configState.revision === revision ? configState : undefined;
  const refresh = useCallback(() => {
    if (needsReload) return window.location.reload();
    setRevision(value => value + 1);
  }, [needsReload]);
  const deadline = currentConfig?.value?.products.find(item => item.free_until)?.free_until;
  useEffect(() => {
    if (!deadline) return;
    const delay = Date.parse(deadline) - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(refresh, delay + 100);
    return () => window.clearTimeout(timer);
  }, [deadline, refresh]);
  return {
    user, authLoading, viewOnly,
    config: currentConfig?.value,
    configError: currentConfig?.error,
    library: currentLibrary?.value,
    libraryError: needsReload ? "Your sign-in changed in another tab. Reload to continue." : currentLibrary?.error,
    needsReload,
    loading: !needsReload && (authLoading || !currentConfig || Boolean(user && !currentLibrary)),
    refresh,
  };
}
