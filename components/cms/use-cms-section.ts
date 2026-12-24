"use client";

import { useCallback, useState } from "react";

/**
 * Shared fetch/save plumbing for a CMS content section.
 * Authentication is handled by <CmsShell /> at the workspace layout level.
 */
export function useCmsSection<T>(endpoint: string) {
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.error || "Failed to load content");
      }
      return body as T;
    } finally {
      setFetching(false);
    }
  }, [endpoint]);

  const save = useCallback(
    async (form: FormData) => {
      setSaving(true);
      setSavedAt(null);
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: form,
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          const details = body?.details
            ? ` ${JSON.stringify(body.details)}`
            : "";
          throw new Error(
            `${body?.error || "Failed to save content"}${details}`
          );
        }
        setSavedAt(Date.now());
        return body as T;
      } finally {
        setSaving(false);
      }
    },
    [endpoint]
  );

  const clearSaved = useCallback(() => setSavedAt(null), []);

  return { fetching, saving, savedAt, clearSaved, load, save };
}
