"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { commerceError, studioRequest, type StudioConfig, type StudioLibrary } from "@/lib/studio-commerce";

export function useCommerce() {
  const { user, isLoading: authLoading, viewOnly } = useAuth();
  const [revision, setRevision] = useState(0);
  const [configState, setConfigState] = useState<{ value?: StudioConfig; error?: string; revision: number }>({ revision: -1 });
  const [libraryState, setLibraryState] = useState<{ value?: StudioLibrary; error?: string; owner: string; revision: number }>();
  const owner = user?.id;
  useEffect(() => {
    const refreshOnFocus = () => setRevision(value => value + 1);
    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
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
    if (!owner || authLoading) return;
    let current = true;
    studioRequest<StudioLibrary>("/library").then(value => { if (current) setLibraryState({ value, owner, revision }); }).catch(error => {
      if (current) setLibraryState({ error: commerceError(error), owner, revision });
    });
    return () => { current = false; };
  }, [owner, authLoading, revision]);
  const currentLibrary = libraryState?.owner === owner && libraryState?.revision === revision ? libraryState : undefined;
  const currentConfig = configState.revision === revision ? configState : undefined;
  const refresh = useCallback(() => setRevision(value => value + 1), []);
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
    libraryError: currentLibrary?.error,
    loading: authLoading || !currentConfig || Boolean(owner && !currentLibrary),
    refresh,
  };
}
